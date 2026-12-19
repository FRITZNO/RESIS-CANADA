"use client";
import { useState } from "react";
export function Directory({
  people,
}: {
  people: { display_name: string; approved_function: string | null }[];
}) {
  const [q, set] = useState("");
  const matches = people.filter((p) =>
    [p.display_name, p.approved_function]
      .join(" ")
      .toLocaleLowerCase()
      .includes(q.trim().toLocaleLowerCase()),
  );
  return (
    <section className="desk">
      <div className="directory-top">
        <div>
          <h2>Notre réseau</h2>
          <p role="status">
            {matches.length}{" "}
            {matches.length !== 1 ? "membres actifs" : "membre actif"} · Réservé
            aux membres
          </p>
        </div>
        <label className="search">
          <span className="sr-only">Rechercher dans l’annuaire</span>
          <input
            type="search"
            placeholder="Rechercher un nom ou une fonction"
            value={q}
            onChange={(e) => set(e.target.value)}
          />
        </label>
      </div>
      {matches.length ? (
        <ul
          className="grid list-none gap-4 md:grid-cols-2 lg:grid-cols-3"
          aria-label="Membres actifs"
        >
          {matches.map((p, i) => (
            <li key={i} className="panel person">
              <span aria-hidden="true">
                {p.display_name
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((s) => s[0])
                  .join("")
                  .toUpperCase()}
              </span>
              <div>
                <h3>{p.display_name}</h3>
                <p>{p.approved_function || "Membre du réseau"}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="panel">
          {q
            ? "Aucun résultat pour cette recherche."
            : "Aucun membre actif dans l’annuaire."}
        </p>
      )}
    </section>
  );
}
