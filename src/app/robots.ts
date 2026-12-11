import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/"],
        disallow: ["/dashboard", "/api/", "/auth/"],
      },
    ],
    sitemap: "https://www.shortlst.cv/sitemap.xml",
    host: "https://www.shortlst.cv",
  };
}
