import type { MetadataRoute } from "next";
import { sitePages, siteUrl } from "@/lib/site";

// Le plan du site reprend la navigation canonique et se met à jour avec sitePages.
export default function sitemap(): MetadataRoute.Sitemap {
  return sitePages.map(({ href }) => ({ url: `${siteUrl}${href}` }));
}
