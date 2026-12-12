import type { MetadataRoute } from "next";

const siteUrl = "https://deltaflow-lime.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${siteUrl}/pricing`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}