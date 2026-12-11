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
  async rewrites() {
    return [
      { source: "/media/pique-nique.mp4", destination: "/image/pique-nique.mp4" },
      { source: "/media/projet-presentation.mp4", destination: "/image/projet-presentation.mp4" },
    ];
  },
  async headers() {
    return ["/connexion", "/membres", "/admin", "/api/auth/:path*", "/api/espace/:path*"].map((source) => ({
      source,
      headers: [
        { key: "Cache-Control", value: "private, no-store, max-age=0, must-revalidate" },
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
        { key: "Referrer-Policy", value: "same-origin" },
      ],
    }));
  },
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
