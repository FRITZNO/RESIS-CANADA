import Link from "next/link";
import type { ReactNode } from "react";
import { SignOut } from "./forms";

export const hiddenFromSearch = { index: false, follow: false };

export function PrivateShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main id="contenu" className="min-h-[65vh] pt-[var(--header-height)]">
      <div className="bg-resis-navy py-10 text-white sm:py-14">
        <div className="site-container">
          <h1 className="text-3xl leading-tight font-bold sm:text-5xl">{title}</h1>
          <div className="mt-4 h-1 w-14 rounded bg-resis-gold" aria-hidden="true" />
        </div>
      </div>
      <div className="site-container py-8">{children}</div>
    </main>
  );
}

export function PrivateNav({ admin, current }: { admin: boolean; current: "/membres" | "/admin" }) {
  return (
    <nav aria-label="Espace privé" className="mb-7 flex flex-wrap items-center gap-4">
      <Link href="/membres" prefetch={false} aria-current={current === "/membres" ? "page" : undefined}>Annuaire</Link>
      {admin && <Link href="/admin" prefetch={false} aria-current={current === "/admin" ? "page" : undefined}>Administration</Link>}
      <SignOut />
    </nav>
  );
}

export function PrivateUnavailable() {
  return <p role="alert">L’espace privé est temporairement indisponible. Réessayez dans un instant.</p>;
}
