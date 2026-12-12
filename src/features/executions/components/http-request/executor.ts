import Handlebars from "handlebars";
import { NonRetriableError } from "inngest";
import ky, { type Options as KyOptions } from "ky";
import { Agent } from "undici";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import type { NodeExecutor } from "@/features/executions/types";
import { httpRequestChannel } from "@/inngest/channels/http-request";

Handlebars.registerHelper("json", (context) => {
  const jsonString = JSON.stringify(context, null, 2);
  return new Handlebars.SafeString(jsonString);
});

type HttpRequestData = {
  variableName?: string;
  endpoint?: string;
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: string;
};

function isPublicAddress(address: string): boolean {
  const version = isIP(address);
  if (version === 4) {
    const octets = address.split(".").map(Number);
    const [a, b, c] = octets;
    if (a === 0 || a === 10 || a === 127 || a >= 224) return false;
    if (a === 100 && b >= 64 && b <= 127) return false;
    if (a === 169 && b === 254) return false;
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 192 && (b === 168 || (b === 0) || (b === 88 && c === 99))) return false;
    if (a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100))) return false;
    if (a === 203 && b === 0 && c === 113) return false;
    return true;
  }
  if (version === 6) {
    const value = address.toLowerCase();
    // Only global-unicast space is permitted. Exclude documentation,
    // transition, unique-local, link-local, multicast and mapped addresses.
    if (value.startsWith("::ffff:") || value === "::1" || value === "::") return false;
    const first = parseInt(value.split(":")[0] || "0", 16);
    if ((first & 0xe000) !== 0x2000) return false; // 2000::/3
    const second = parseInt(value.split(":")[1] || "0", 16);
    if (
      (first === 0x2001 && second <= 0x01ff) ||
      value.startsWith("2001:db8:") ||
      value.startsWith("2002:") ||
      value.startsWith("3fff:")
    ) return false;
    return true;
  }
  return false;
}

async function validateEndpoint(raw: string): Promise<URL> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new NonRetriableError("HTTP Request node: Endpoint is not a valid URL");
  }
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
    throw new NonRetriableError("HTTP Request node: Only public HTTP(S) URLs without credentials are allowed");
  }
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host)) {
    if (!isPublicAddress(host)) throw new NonRetriableError("HTTP Request node: Private or reserved IP addresses are blocked");
  } else {
    const records = await lookup(host, { all: true, verbatim: true });
    if (!records.length || records.some((record) => !isPublicAddress(record.address))) {
      throw new NonRetriableError("HTTP Request node: Host resolves to a private or reserved address");
    }
  }
  return url;
}

// The dispatcher performs the same public-address check at connection time,
// pinning each socket lookup to vetted DNS answers to prevent rebinding.
const secureDispatcher = new Agent({
  connect: {
    lookup: (async (hostname: string, options: any, callback: (...args: any[]) => void) => {
      try {
        const records = await lookup(hostname, { all: true, verbatim: true });
        if (!records.length || records.some((record) => !isPublicAddress(record.address))) {
          throw new Error("Connection to a private or reserved address was blocked");
        }
        if (options?.all) callback(null, records);
        else callback(null, records[0].address, records[0].family);
      } catch (error) {
        callback(error);
      }
    }) as any,
  },
});

async function requestPublicEndpoint(rawUrl: string, options: KyOptions): Promise<Response> {
  let current = await validateEndpoint(rawUrl);
  for (let redirects = 0; redirects <= 5; redirects++) {
    const response = await ky(current, {
      ...options,
      dispatcher: secureDispatcher,
      redirect: "manual",
      throwHttpErrors: false,
    } as KyOptions);
    if (![301, 302, 303, 307, 308].includes(response.status)) return response;
    const location = response.headers.get("location");
    if (!location) return response;
    if (redirects === 5) throw new NonRetriableError("HTTP Request node: Too many redirects");
    current = await validateEndpoint(new URL(location, current).toString());
  }
  throw new NonRetriableError("HTTP Request node: Too many redirects");
}

export const httpRequestExecutor: NodeExecutor<HttpRequestData> = async ({
  data,
  nodeId,
  context,
  step,
  publish,
}) => {
  await publish(httpRequestChannel().status({ nodeId, status: "loading" }));
  try {
    const result = await step.run("http-request", async () => {
      if (!data.endpoint || !data.variableName || !data.method) {
        throw new NonRetriableError("HTTP Request node: Endpoint, variable name, and method are required");
      }
      const endpoint = Handlebars.compile(data.endpoint)(context);
      const method = data.method;
      const options: KyOptions = { method };
      if (["POST", "PUT", "PATCH"].includes(method)) {
        const resolved = Handlebars.compile(data.body || "{}")(context);
        JSON.parse(resolved);
        options.body = resolved;
        options.headers = { "Content-Type": "application/json" };
      }
      const response = await requestPublicEndpoint(endpoint, options);
      const contentType = response.headers.get("content-type");
      const responseData = contentType?.includes("application/json")
        ? await response.json()
        : await response.text();
      return {
        ...context,
        [data.variableName]: {
          httpResponse: {
            status: response.status,
            statusText: response.statusText,
            data: responseData,
          },
        },
      };
    });
    await publish(httpRequestChannel().status({ nodeId, status: "success" }));
    return result;
  } catch (error) {
    await publish(httpRequestChannel().status({ nodeId, status: "error" }));
    throw error;
  }
};
