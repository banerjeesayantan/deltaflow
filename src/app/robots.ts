import type { MetadataRoute } from "next";

const siteUrl = "https://deltaflow-lime.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/pricing"],
      disallow: [
        "/api/",
        "/login",
        "/signup",
        "/workflows",
        "/credentials",
        "/executions",
        "/success",
        "/redirecting",
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}