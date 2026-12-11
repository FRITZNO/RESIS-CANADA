"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { sitePages } from "@/lib/site";

export function SiteHeader() {
  // Le chemin courant permet de signaler la page active dans la navigation.
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  // Les écouteurs servent au menu mobile pendant son ouverture et sont retirés à la fermeture.
  useEffect(() => {
    if (!open) return;

    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !nav.current?.contains(event.target))
        setOpen(false);
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-[1000] bg-[#f6f7f8] shadow-[0_2px_10px_#0000001a]">
      <nav
        ref={nav}
        aria-label="Navigation principale"
        className="mx-auto flex h-[var(--header-height)] w-[90%] max-w-[1200px] items-center justify-between"
      >
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="flex items-center"
          aria-label="RESIS – Accueil"
        >
          <img
            src="/image/logo_resis.jpg"
            alt="RESIS"
            className="h-auto max-h-[60px] w-[180px] max-[575px]:w-[145px] object-contain"
          />
        </Link>
        <button
          ref={toggle}
          type="button"
          className="cursor-pointer border-0 bg-transparent text-[1.8rem] text-resis-navy lg:hidden"
          aria-controls="navigation"
          aria-expanded={open}
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? "✕" : "☰"}
        </button>
        <ul
          id="navigation"
          className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full list-none flex-col gap-[15px] bg-[#f6f7f8] p-5 text-center shadow-lg lg:static lg:flex lg:flex-row lg:items-center lg:gap-[25px] lg:p-0 lg:shadow-none`}
        >
          {sitePages.map(({ href, label }) => {
            const active = href === pathname;
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className="block border-0 border-b-2 border-solid border-transparent p-2.5 font-semibold text-resis-navy no-underline transition-colors hover:border-resis-gold aria-[current=page]:border-resis-gold lg:px-0 lg:py-2"
                >
                  {label}
                </Link>
              </li>
            );
          })}
          <li>
            <Link href="/membres" prefetch={false}
              aria-current={pathname === "/membres" ? "page" : undefined}
              onClick={() => setOpen(false)}
              className="block rounded-full bg-resis-navy px-3 py-2 font-semibold whitespace-nowrap text-white no-underline hover:bg-resis-blue">
              Espace membres
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
