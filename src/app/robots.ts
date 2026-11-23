import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// Ces règles guident l’indexation. L’accès aux routes est décidé par le serveur.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/admin/", "/private/", "/tmp/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
