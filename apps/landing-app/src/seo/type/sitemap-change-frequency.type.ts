import type { MetadataRoute } from "next";

export type SitemapChangeFrequencyType = NonNullable<
  MetadataRoute.Sitemap[number]["changeFrequency"]
>;
