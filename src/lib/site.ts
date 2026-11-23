import type { Metadata } from "next";

export const siteName = "RESIS";
export const siteUrl = "https://resis.ca";
export const siteTitle =
  "Réseau Solidaire Intergénérationnel et Socio-économique";

// Cette liste alimente l’en-tête, le pied de page et le sitemap.
export const sitePages = [
  { href: "/", label: "Accueil" },
  { href: "/services", label: "Nos services" },
  { href: "/activities", label: "Activités" },
  { href: "/news", label: "Actualités" },
  { href: "/governance", label: "Gouvernance" },
  { href: "/contact", label: "Contact" },
] as const;

// Ces coordonnées sont partagées entre les composants qui importent cet objet.
export const contactDetails = {
  address: "233 Rue Notre-Dame Est, Victoriaville",
  email: "info@resis.ca",
  phone: "+1 (438) 866-2462",
  phoneUrl: "tel:+14388662462",
};

// Chaque page fournit son titre, sa description et son chemin aux métadonnées de recherche et de partage.
export function pageMetadata(
  title: string,
  description: string,
  pathname: string,
): Metadata {
  const socialTitle =
    pathname === "/" ? `${siteName} | ${siteTitle}` : `${title} | ${siteName}`;

  return {
    title,
    description,
    alternates: { canonical: pathname },
    openGraph: {
      title: socialTitle,
      description,
      url: pathname,
      siteName,
      locale: "fr_CA",
      type: "website",
      images: [{ url: "/image/accueil_resis.jpg", alt: siteName }],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: ["/image/accueil_resis.jpg"],
    },
  };
}
