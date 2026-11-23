import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fortawesome/fontawesome-free/css/fontawesome.min.css";
import "@fortawesome/fontawesome-free/css/solid.min.css";
import "@fortawesome/fontawesome-free/css/brands.min.css";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { siteTitle, siteUrl } from "@/lib/site";

// La base d’URL et le modèle de titre s’appliquent aux métadonnées de chaque page.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `RESIS | ${siteTitle}`, template: "%s | RESIS" },
  icons: { icon: "/image/logo_resis.jpg" },
};

// Cet habillage reste commun à toutes les pages. Next.js insère la page courante dans children.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr-CA">
      <body>
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[1100] focus:bg-white focus:p-3"
        >
          Aller au contenu
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
