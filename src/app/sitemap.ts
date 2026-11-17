import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/seo/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/privacidade`,
      lastModified: new Date("2026-11-17"),
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ];
}
