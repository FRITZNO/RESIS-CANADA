"use client";
import { useState, useEffect, type FormEvent } from "react";
export function Subscription({ withdraw = false }: { withdraw?: boolean }) {
  const [token, setToken] = useState(""),
    [pending, busy] = useState(false),
    [error, setError] = useState(""),
    [done, finish] = useState(false);
  useEffect(() => {
    if (withdraw) setToken(location.hash.slice(1));
  }, [withdraw]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    busy(true);
    setError("");
    const data = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/abonnement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          withdraw
            ? { action: "withdraw", token }
            : {
                action: "subscribe",
                email: data.get("email"),
                consent: data.has("optin"),
              },
        ),
      });
      if (!res.ok) {
        setError(
          res.status === 400
            ? "Vérifiez l’adresse ou le lien utilisé."
            : "Service indisponible. Réessayez.",
        );
        return;
      }
      if (!withdraw) setToken((await res.json()).token);
      finish(true);
    } catch {
      setError("Connexion interrompue.");
    } finally {
      busy(false);
    }
  }
  return (
    <section className="site-container py-8" id="abonnement">
      <div className="desk panel">
        <h2>
          {withdraw ? "Se désabonner" : "Recevoir les annonces du réseau"}
        </h2>
        <p>
          Simulation privée · Adresses @example.test uniquement. Aucun courriel
          réel.
        </p>
        {done ? (
          <p role="status">
            {withdraw ? (
              "La demande de désabonnement a été prise en compte."
            ) : (
              <>
                Abonnement de test enregistré.{" "}
                <a href={"/desabonnement#" + token}>Se désabonner</a>
              </>
            )}
          </p>
        ) : (
          <form onSubmit={submit} method="post">
            {!withdraw && (
              <>
                <label>
                  Courriel fictif
                  <input
                    type="email"
                    name="email"
                    placeholder="lecteur@example.test"
                    required
                    maxLength={76}
                  />
                </label>
                <label>
                  <input type="checkbox" name="optin" required /> Je souhaite
                  recevoir les annonces du RESIS par courriel. Je peux me
                  désabonner à tout moment.
                </label>
              </>
            )}
            <button disabled={pending}>
              {pending
                ? "Enregistrement…"
                : withdraw
                  ? "Confirmer le désabonnement"
                  : "Je m’abonne"}
            </button>
            {error && <p role="alert">{error}</p>}
          </form>
        )}
      </div>
    </section>
  );
}
