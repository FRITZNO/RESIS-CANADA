"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  announcementLimits, emptyAnnouncement, statusLabel,
  type Announcement, type ContactStatus,
} from "@/lib/private-space";
import { AnnouncementCard } from "./announcement";

const button = "cursor-pointer rounded-full border-0 bg-resis-blue px-5 py-2.5 font-semibold text-white hover:bg-resis-navy disabled:cursor-wait disabled:opacity-60";
const secondary = "cursor-pointer rounded-full border border-solid border-resis-blue bg-white px-5 py-2.5 font-semibold text-resis-blue hover:bg-resis-surface disabled:cursor-wait disabled:opacity-60";
const field = "mt-1 block w-full rounded-xl border border-solid border-[#a6b4c1] bg-white p-3 text-base text-resis-navy";
const json = { "Content-Type": "application/json" };

export function LoginForm({ destination }: { destination: "/admin" | "/membres" }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setBusy(true);
    const fields = new FormData(event.currentTarget);
    try {
      const result = await fetch("/api/auth/sign-in/email", {
        method: "POST", headers: json,
        body: JSON.stringify({
          email: String(fields.get("email")).trim(),
          password: String(fields.get("password")),
          rememberMe: false,
        }),
      });
      if (result.ok) {
        window.location.assign(destination);
        return;
      }
      setMessage(result.status === 429 ? "Trop de tentatives. Réessayez dans une minute."
        : result.status >= 500 ? "Connexion indisponible. Réessayez dans un instant."
        : "Le courriel ou le mot de passe est incorrect.");
    } catch {
      setMessage("Connexion indisponible. Réessayez dans un instant.");
    }
    setBusy(false);
  }

  return (
    <form method="post" action="/api/auth/sign-in/email" onSubmit={signIn} aria-busy={busy}
      className="grid max-w-md gap-5 rounded-2xl bg-white p-6 shadow-sm">
      <label className="font-semibold">Courriel
        <input className={field} name="email" type="email" autoComplete="username" maxLength={254} required />
      </label>
      <label className="font-semibold">Mot de passe
        <input className={field} name="password" type="password" autoComplete="current-password" maxLength={128} required />
      </label>
      {message && <p role="alert" className="text-[#922a29]">{message}</p>}
      <button className={button} disabled={busy}>{busy ? "Connexion en cours…" : "Se connecter"}</button>
    </form>
  );
}

export function SignOut() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function signOut() {
    setBusy(true);
    setError(false);
    try {
      const result = await fetch("/api/auth/sign-out", { method: "POST", headers: json, body: "{}" });
      if (result.ok) {
        window.location.replace("/connexion");
        return;
      }
    } catch {
      // Le bouton reste disponible si la connexion réseau est interrompue.
    }
    setError(true);
    setBusy(false);
  }

  return (
    <div className="sm:ml-auto">
      <button type="button" className={secondary} onClick={signOut} disabled={busy}>
        {busy ? "Déconnexion…" : "Se déconnecter"}
      </button>
      {error && <p role="alert">Déconnexion indisponible. Réessayez.</p>}
    </div>
  );
}

function mutationMessage(status: number) {
  if (status === 401) return "Session expirée. Reconnectez-vous.";
  if (status === 403) return "Accès administrateur requis.";
  if (status === 404) return "Cette demande n’est plus disponible.";
  if (status === 400) return "Vérifiez les informations saisies.";
  return "Enregistrement indisponible. Réessayez.";
}

export function ContactStatusForm({ id, status }: { id: string; status: ContactStatus | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [current, setCurrent] = useState(status);

  async function update(next: ContactStatus) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await fetch("/api/espace/contact", {
        method: "PATCH", headers: json, body: JSON.stringify({ id, status: next }),
      });
      if (result.ok) {
        setCurrent(next);
        setNotice("Statut enregistré.");
        return;
      }
      setError(mutationMessage(result.status));
    } catch {
      setError(mutationMessage(503));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 grid gap-2" aria-busy={busy}>
      <p className="font-semibold text-resis-blue">{statusLabel(current)}</p>
      <div className="flex flex-wrap gap-2">
        {current !== "new" && <button type="button" className={secondary} disabled={busy} onClick={() => update("new")}>Marquer comme nouveau</button>}
        {current !== "processed" && <button type="button" className={current === "new" ? button : secondary} disabled={busy} onClick={() => update("processed")}>Marquer comme traité</button>}
        {current !== status && <button type="button" className={secondary} onClick={() => router.refresh()}>Actualiser la liste</button>}
      </div>
      {notice && <p role="status">{notice}</p>}
      {error && <p role="alert" className="text-[#922a29]">{error}</p>}
    </div>
  );
}

export function AnnouncementForm({ initial }: { initial: Announcement }) {
  const [draft, setDraft] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function save(action: "save" | "reset") {
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const result = await fetch("/api/espace/annonce", {
        method: "PATCH", headers: json,
        body: JSON.stringify(action === "reset" ? { action } : { ...draft, action }),
      });
      if (result.ok) {
        setDraft(action === "reset" ? emptyAnnouncement : await result.json());
        setNotice(action === "reset" ? "L’accueil retrouve son état initial." : "Annonce enregistrée.");
        return;
      }
      setError(mutationMessage(result.status));
    } catch {
      setError(mutationMessage(503));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-w-0 gap-6">
      <form method="post" onSubmit={(event) => { event.preventDefault(); void save("save"); }}
        aria-busy={busy} className="grid min-w-0 gap-4">
        <label className="font-semibold">Titre
          <input className={field} required maxLength={announcementLimits.title} value={draft.title}
            onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
        </label>
        <label className="font-semibold">Texte
          <textarea className={field} required rows={5} maxLength={announcementLimits.body} value={draft.body}
            onChange={(event) => setDraft({ ...draft, body: event.target.value })} />
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={draft.visible}
            onChange={(event) => setDraft({ ...draft, visible: event.target.checked })} />
          Afficher sur l’accueil de cet environnement
        </label>
        <div className="flex flex-wrap gap-2">
          <button className={button} disabled={busy}>Enregistrer l’annonce</button>
          <button type="button" className={secondary} disabled={busy}
            onClick={() => save("reset")}>Rétablir l’accueil initial</button>
        </div>
        {notice && <p role="status">{notice}</p>}
        {error && <p role="alert" className="text-[#922a29]">{error}</p>}
      </form>
      <div>
        <h3 className="mb-2 font-semibold">Aperçu</h3>
        {(draft.title.trim() || draft.body.trim())
          ? <AnnouncementCard title={draft.title.trim()} body={draft.body.trim()} />
          : <p>L’accueil initial s’affiche sans annonce.</p>}
      </div>
    </div>
  );
}
