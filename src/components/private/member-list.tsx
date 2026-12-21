"use client";

import { useState } from "react";
import type { Profile, RegistryEntry } from "@/lib/editorial";

function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function nameOf(row: Profile | RegistryEntry) {
  return "user_id" in row
    ? row.display_name
    : row.given_name + " " + row.family_name;
}

function hasAccess(row: Profile | RegistryEntry) {
  return "user_id" in row && row.active;
}

export function MemberList({
  profiles,
  registry,
  openForm,
}: {
  profiles: Profile[];
  registry: RegistryEntry[] | null;
  openForm: (profile?: Profile) => void;
}) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [access, setAccess] = useState<"all" | "with" | "without">("all");
  const words = normalize(query).trim().split(/\s+/);
  // Ne jamais rattacher un homonyme à un compte sur la seule base de son nom.
  const rows = [...profiles, ...(registry ?? [])].filter((row) => {
    if (type && (!("membership" in row) || row.membership !== type))
      return false;
    const job = "user_id" in row ? row.approved_function : "";
    const text = normalize(nameOf(row) + " " + (job ?? ""));
    return words.every((word) => text.includes(word));
  });
  const count = rows.filter(hasAccess).length;
  const filters = [
    ["all", "Tous", rows.length],
    ["with", "Avec accès", count],
    ["without", "Sans accès", rows.length - count],
  ] as const;
  const matches = rows
    .filter((row) => access === "all" || hasAccess(row) === (access === "with"))
    .sort((a, b) => nameOf(a).localeCompare(nameOf(b), "fr-CA"));

  return (
    <section id="member-list" aria-labelledby="members-title">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="members-title">Gestion des membres</h2>
        <button
          className="member-jump"
          type="button"
          onClick={() => openForm()}
        >
          Ajouter un compte
        </button>
      </div>
      {registry === null && (
        <p role="alert">
          Registre indisponible. Seuls les comptes sont affichés. Rechargez la
          page.
        </p>
      )}
      <div className="member-search">
        <label>
          Recherche
          <input
            type="search"
            autoComplete="off"
            value={query}
            placeholder="Nom ou fonction"
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          Type de membre
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">Tous les types</option>
            <option value="régulier">Régulier</option>
            <option value="associé">Associé</option>
          </select>
        </label>
      </div>
      <div
        className="member-filters"
        role="group"
        aria-label="Filtrer par accès"
      >
        {filters.map(([value, text, total]) => (
          <button
            type="button"
            key={value}
            aria-pressed={access === value}
            onClick={() => setAccess(value)}
          >
            {text} <span>{total}</span>
          </button>
        ))}
      </div>
      <p role="status" className={matches.length ? "sr-only" : ""}>
        {matches.length === 0
          ? "Aucun résultat."
          : matches.length === 1
            ? "1 résultat"
            : matches.length + " résultats"}
      </p>
      <div className="grid gap-3">
        {matches.map((row) => {
          const profile = "user_id" in row ? row : null;
          const active = hasAccess(row);
          return (
            <article
              className="panel directory-top"
              key={
                "user_id" in row
                  ? "profile:" + row.user_id
                  : JSON.stringify([row.given_name, row.family_name])
              }
            >
              <div>
                <span
                  className={"badge " + (active ? "published" : "archived")}
                >
                  {active ? "Avec accès" : "Sans accès"}
                </span>
                <h3>{nameOf(row)}</h3>
                {"membership" in row ? (
                  <p>Membre {row.membership}</p>
                ) : (
                  <p>
                    {row.access_role === "admin" ? "Admin" : "Membre"}
                    {!row.active && " · Compte suspendu"}
                    {row.approved_function && " · " + row.approved_function}
                  </p>
                )}
              </div>
              {profile && (
                <button type="button" onClick={() => openForm(profile)}>
                  Modifier
                </button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
