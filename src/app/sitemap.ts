import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://shortlst.cv",
      lastModified: new Date("2024-11-01"),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: "https://shortlst.cv/login",
      lastModified: new Date("2024-11-01"),
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];
}
