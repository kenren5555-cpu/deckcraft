import type { MetadataRoute } from "next";
import { siteUrlFromEnv } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = siteUrlFromEnv();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/app/", "/login"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
