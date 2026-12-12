import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://www.shortlst.cv",
      lastModified: new Date("2026-12-12"),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: "https://www.shortlst.cv/pricing",
      lastModified: new Date("2026-12-12"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: "https://www.shortlst.cv/terms",
      lastModified: new Date("2026-12-12"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: "https://www.shortlst.cv/privacy",
      lastModified: new Date("2026-12-12"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: "https://www.shortlst.cv/refund",
      lastModified: new Date("2026-12-12"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: "https://www.shortlst.cv/login",
      lastModified: new Date("2026-12-12"),
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];
}
