import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.APP_URL || "http://localhost:3000";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/admin", "/wounds", "/measures", "/api/", "/compare-board", "/settings", "/export"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
