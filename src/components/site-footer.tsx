import Link from "next/link";
import { contactDetails, sitePages, siteTitle } from "@/lib/site";

export const socialLinks = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/ResisCanada",
    icon: "fab fa-facebook-f",
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@R%C3%89SISConnexions",
    icon: "fab fa-youtube",
  },
];

const footerLink =
  "text-[#ccc] no-underline transition-colors hover:text-resis-gold";

// Le pied de page reprend les mêmes routes et les mêmes coordonnées de référence que le site.
export function SiteFooter() {
  return (
    <footer className="bg-resis-navy px-5 pt-[50px] pb-5 text-white max-[768px]:pt-[35px]">
      <div className="mx-auto mb-[30px] grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] gap-10 max-[768px]:gap-6">
        <div>
          <h2 className="mb-[15px] text-lg">RESIS</h2>
          <p>{siteTitle}</p>
          <div className="mt-[15px] flex flex-wrap gap-[15px]">
            {socialLinks.map(({ href, label, icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className={`${footerLink} flex size-9 items-center justify-center rounded-full bg-white/10 hover:bg-resis-gold hover:text-resis-navy`}
              >
                <i className={icon} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
        <div>
          <h2 className="mb-[15px] text-base">Liens rapides</h2>
          <ul className="list-none space-y-2">
            {sitePages.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className={footerLink}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-[15px] text-base">Contact</h2>
          <p>
            <i className="fas fa-map-marker-alt" aria-hidden="true" />{" "}
            {contactDetails.address}
          </p>
          <p>
            <i className="fas fa-envelope" aria-hidden="true" />{" "}
            <a href={`mailto:${contactDetails.email}`} className={footerLink}>
              {contactDetails.email}
            </a>
          </p>
          <p>
            <i className="fas fa-phone" aria-hidden="true" />{" "}
            <a href={contactDetails.phoneUrl} className={footerLink}>
              {contactDetails.phone}
            </a>
          </p>
        </div>
      </div>
      <div className="border-0 border-t border-solid border-white/10 pt-5 text-center text-[0.8rem]">
        <p>© 2026 RESIS | {siteTitle}</p>
        <p>
          <Link
            href="/governance#confidentialite"
            className="text-resis-gold no-underline hover:underline"
          >
            Politique de confidentialité
          </Link>
        </p>
      </div>
    </footer>
  );
}
