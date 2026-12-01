import { BASE_WEBSITE } from "@/config";
import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = BASE_WEBSITE || "http://localhost:3000";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin/",
          "/api/",
          "/_next/",
          "/static/",
          "/*?*", // Disallow query parameters to prevent canonical duplication
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
