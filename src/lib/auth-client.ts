import { polarClient } from "@polar-sh/better-auth";
import { multiSessionClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  plugins: [polarClient(), multiSessionClient()],
});


