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
  const [challenge, setChallenge] = useState(false);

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
        if (result.status === 200) {
          const data = await result.json();
          if (data.mfa === true) {
            setChallenge(true);
            setBusy(false);
            return;
          }
        }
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

  if (challenge) return <MfaCodeForm destination={destination} allowRecovery />;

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

export function MfaSetupForm({ destination }: { destination: "/admin" | "/membres" }) {
  const [setup, setSetup] = useState<{ key: string; recovery: string[] }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const fields = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/two-factor/enable", {
        method: "POST", headers: json, body: JSON.stringify({ password: fields.get("password") }),
      });
      if (response.ok) {
        const data = await response.json();
        const key = new URL(data.totpURI).searchParams.get("secret");
        if (key && Array.isArray(data.backupCodes)) {
          setSetup({ key, recovery: data.backupCodes });
          return;
        }
      }
      setError(response.status === 429 ? "Trop de tentatives. Réessayez dans une minute." :
        response.status === 403 ? "Reconnectez-vous pour reprendre la configuration." :
        "La configuration a échoué. Vérifiez votre mot de passe et réessayez.");
    } catch {
      setError("La configuration est temporairement indisponible.");
    } finally {
      setBusy(false);
    }
  }

  if (setup) return (
    <div className="grid max-w-xl gap-5">
      <p>Dans votre application d’authentification, ajoutez un compte de type TOTP et saisissez cette clé en sélectionnant les codes basés sur l’heure.</p>
      <code className="rounded-xl bg-white p-4 break-all select-all">{setup.key}</code>
      <div className="rounded-xl bg-white p-4">
        <h2 className="font-bold text-resis-navy">Codes de secours</h2>
        <p>Conservez-les dans un endroit sûr. Chaque code est utilisable une seule fois.</p>
        <ul className="mt-2 grid list-none grid-cols-2 gap-2 font-mono">
          {setup.recovery.map((code) => <li key={code}>{code}</li>)}
        </ul>
      </div>
      <MfaCodeForm destination={destination} allowRecovery={false} />
    </div>
  );

  return (
    <div className="grid max-w-md gap-4">
      <p>Activez le second facteur pour accéder à l’administration. Préparez une application d’authentification.</p>
      <form method="post" action="/api/auth/two-factor/enable" aria-busy={busy} onSubmit={start}
        className="grid gap-4 rounded-2xl bg-white p-6 shadow-sm">
        <label className="font-semibold">Confirmer le mot de passe
          <input className={field} name="password" type="password" autoComplete="current-password" maxLength={128} required />
        </label>
        {error && <p role="alert" className="text-[#922a29]">{error}</p>}
        <button className={button} disabled={busy}>{busy ? "Configuration…" : "Configurer le second facteur"}</button>
      </form>
      <SignOut />
    </div>
  );
}

function MfaCodeForm({ destination, allowRecovery }: { destination: "/admin" | "/membres"; allowRecovery: boolean }) {
  const [recovery, setRecovery] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const method = recovery ? "verify-backup-code" : "verify-totp";

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const fields = new FormData(event.currentTarget);
    try {
      const response = await fetch(`/api/auth/two-factor/${method}`, {
        method: "POST", headers: json, body: JSON.stringify({ code: String(fields.get("code")).trim() }),
      });
      if (response.ok) {
        window.location.assign(destination);
        return;
      }
      setError(response.status === 429 ? "Trop de tentatives. Réessayez dans une minute." :
        "Code refusé. Vérifiez le code ou reconnectez-vous si la demande a expiré.");
    } catch {
      setError("La vérification est temporairement indisponible.");
    }
    setBusy(false);
  }

  return (
    <div className="grid max-w-md gap-4">
      <form key={method} method="post" action={`/api/auth/two-factor/${method}`} onSubmit={verify}
        aria-busy={busy} className="grid gap-4 rounded-2xl bg-white p-6 shadow-sm">
        <label className="font-semibold">{recovery ? "Code de secours" : "Code à six chiffres"}
          <input className={field} name="code" required inputMode={recovery ? "text" : "numeric"}
            autoComplete="one-time-code" pattern={recovery ? undefined : "[0-9]{6}"} maxLength={recovery ? 64 : 6} />
        </label>
        {error && <p role="alert" className="text-[#922a29]">{error}</p>}
        <button className={button} disabled={busy}>{busy ? "Vérification…" : "Vérifier le code"}</button>
      </form>
      {allowRecovery && <button type="button" className={secondary} disabled={busy}
        onClick={() => { setError(""); setRecovery(!recovery); }}>
        {recovery ? "Utiliser l’application d’authentification" : "Utiliser un code de secours"}
      </button>}
    </div>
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
