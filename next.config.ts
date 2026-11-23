import type { NextConfig } from "next";

// Les favoris et liens hérités du site HTML restent valides après la migration.
const legacyRoutes = {
  "/index.html": "/",
  "/service.html": "/services",
  "/services.html": "/services",
  "/activities.html": "/activities",
  "/news.html": "/news",
  "/governance.html": "/governance",
  "/contact.html": "/contact",
  "/privacy.html": "/governance#confidentialite",
};

const nextConfig: NextConfig = {
  async redirects() {
    return Object.entries(legacyRoutes).map(([source, destination]) => ({
      source,
      destination,
      // Next.js émet une redirection permanente 308 vers l’URL canonique.
      permanent: true,
    }));
  },
};

export default nextConfig;
