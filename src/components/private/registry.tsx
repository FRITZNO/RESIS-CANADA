"use client";

import { useState } from "react";

type Entry = {
  given_name: string;
  family_name: string;
  membership: "régulier" | "associé";
};

function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function Registry({ entries }: { entries: Entry[] }) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const words = normalize(query).trim().split(/\s+/);
  const matches = entries.filter((entry) => {
    const name = normalize(entry.given_name + " " + entry.family_name);
    return (!type || entry.membership === type) && words.every((word) => name.includes(word));
  });
  return (
    <section className="desk">
      <h2>Registre sans accès</h2>
      <p>Ces fiches sont réservées aux administrateurs. Elles ne donnent aucun accès au site et restent hors de l’annuaire des membres.</p>
      <div className="my-5 grid gap-4 sm:grid-cols-2">
        <label>Nom ou prénom
          <input type="search" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <label>Type de membre
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">Tous les types</option>
            <option value="régulier">Régulier</option>
            <option value="associé">Associé</option>
          </select>
        </label>
      </div>
      <p role="status" className="mb-3">{matches.length === 0 ? "Aucune fiche trouvée." : matches.length + (matches.length === 1 ? " fiche" : " fiches")}</p>
      <ul className="grid list-none gap-3 md:grid-cols-2">
        {matches.map((entry) => (
          <li key={JSON.stringify([entry.family_name, entry.given_name])} className="panel">
            <h3>{entry.given_name} {entry.family_name}</h3>
            <p>Membre {entry.membership}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
