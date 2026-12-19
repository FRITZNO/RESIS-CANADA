"use client";
import { pageTexts } from "@/lib/page-texts";
import { useEffect, useState, type FormEvent } from "react";
import {
  defaults,
  sections,
  statuses,
  maxFile,
  type Edition,
  type Kind,
  type PanelData,
  type Profile,
} from "@/lib/editorial";

const destinations = {
  news: "/news",
  newsHeader: "/news",
  activities: "/activities",
  activitiesHeader: "/activities",
  notice: "/",
  pdf: "/governance#documents",
};
const labels = {
  news: "Actualités",
  activities: "Activités",
  notice: "Annonces",
  newsHeader: "Page Actualités",
  activitiesHeader: "Page Activités",
  pdf: "Documents",
};
type Send = (fields: Record<string, unknown>, notice: string) => Promise<void>;
export function Panel({ tab, data }: { tab: string; data: PanelData }) {
  const [busy, setBusy] = useState(false),
    [error, fail] = useState(""),
    [success, done] = useState("");
  useEffect(() => {
    done(sessionStorage.getItem("resisNotice") || "");
    sessionStorage.removeItem("resisNotice");
  }, []);
  const send: Send = async (fields, notice) => {
    if (busy) return;
    setBusy(true);
    fail("");
    done("");
    try {
      const response = await fetch("/api/atelier", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      if (response.ok) {
        sessionStorage.setItem("resisNotice", notice);
        if (fields.kind && tab === "editor")
          sessionStorage.setItem("resisSection", String(fields.kind));
        location.reload();
        return;
      }
      const result = await response.json().catch(() => ({}));
      fail(
        result.error ||
          ([401, 403].includes(response.status)
            ? "Reconnectez-vous à l’administration."
            : "Enregistrement impossible. Vérifiez les champs."),
      );
    } catch {
      fail(
        "Connexion interrompue. Actualisez la page pour vérifier l’enregistrement.",
      );
    }
    setBusy(false);
    document.getElementById("atelier")?.scrollIntoView();
  };
  return (
    <div className="desk" id="atelier" aria-busy={busy}>
      {error && <p role="alert">{error}</p>}
      {(busy || success) && (
        <p role="status">{busy ? "Enregistrement…" : success}</p>
      )}
      <fieldset className="border-0 min-w-0" disabled={busy}>
        {tab === "members" ? (
          <Members data={data} send={send} />
        ) : tab === "mail" ? (
          <Mail data={data} send={send} />
        ) : (
          <Editor docs={tab === "documents"} data={data} send={send} />
        )}
      </fieldset>
    </div>
  );
}

function Editor({
  docs,
  data,
  send,
}: {
  docs: boolean;
  data: PanelData;
  send: Send;
}) {
  const [kind, setKind] = useState<Kind>(docs ? "pdf" : "news");
  const [item, choose] = useState<Edition>();
  const items = data.editions.filter((x) => x.kind === kind);
  const header = kind === "newsHeader" || kind === "activitiesHeader";
  const original = header
    ? (items.find((x) => x.state === "draft") ??
      items.find((x) => x.state === "published"))
    : undefined;
  const selected = item ?? original;
  useEffect(() => {
    const saved = sessionStorage.getItem("resisSection");
    if (!docs && saved && saved !== "pdf" && Object.hasOwn(labels, saved))
      setKind(saved as Kind);
    sessionStorage.removeItem("resisSection");
  }, [docs]);
  const [archived, toggle] = useState(false);
  const visible = items.filter((e) =>
    archived ? e.state === "archived" : e.state !== "archived",
  );
  return (
    <>
      {!docs && (
        <div className="actions mb-5">
          {(Object.keys(labels) as Kind[])
            .filter((k) => k !== "pdf")
            .map((k) => (
              <button
                aria-pressed={kind === k}
                key={k}
                onClick={() => {
                  setKind(k);
                  choose(undefined);
                  toggle(false);
                }}
              >
                {labels[k]}
              </button>
            ))}
        </div>
      )}
      <div className="work-grid">
        <Composer
          key={kind + (selected?.id || "")}
          item={selected}
          kind={kind}
          send={send}
          reset={() => choose(undefined)}
        />
        <section>
          <div className="directory-top">
            <h2>{labels[kind]}</h2>
            <a href={destinations[kind]} target="_blank" rel="noopener">
              Voir la page ↗
            </a>
          </div>
          <label className="mb-4 block">
            <input
              type="checkbox"
              checked={archived}
              onChange={(e) => toggle(e.target.checked)}
            />{" "}
            Afficher les archives
          </label>
          {!visible.length && (
            <p className="panel">
              {archived
                ? "Aucune archive."
                : header
                  ? "Le texte d’origine est en ligne."
                  : "Aucun élément ajouté."}
            </p>
          )}
          <div className="grid gap-4">
            {visible.map((e) => (
              <article className="panel" key={e.id}>
                <span className={"badge " + e.state}>
                  {e.internal ? "Interne · " : ""}
                  {statuses[e.state]}
                </span>
                <h3>{e.title}</h3>
                <p>
                  {[e.category, e.day, e.version].filter(Boolean).join(" · ")}
                </p>
                {docs ? (
                  <a href={"/api/document/" + e.id + "?aperçu=1"}>
                    Télécharger pour vérification
                  </a>
                ) : (
                  <p className="whitespace-pre-wrap">{e.body}</p>
                )}
                {Object.values(e.blocks).map((text, i) => (
                  <p className="mt-2" key={i}>
                    {text}
                  </p>
                ))}
                <div className="actions mt-4">
                  {(!header || e.state !== "archived") && (
                    <button
                      onClick={() => {
                        choose(e);
                        document.getElementById("composer")?.scrollIntoView();
                      }}
                    >
                      {e.state === "draft"
                        ? "Modifier"
                        : docs
                          ? "Remplacer"
                          : "Créer une révision"}
                    </button>
                  )}
                  {e.state === "draft" && !e.internal && (
                    <button
                      className="primary"
                      onClick={() =>
                        send(
                          { ...e, action: "publish" },
                          "Publication effectuée.",
                        )
                      }
                    >
                      Publier
                    </button>
                  )}
                  {e.state !== "archived" && (
                    <button
                      onClick={() =>
                        send({ ...e, action: "archive" }, "Version archivée.")
                      }
                    >
                      {e.state === "published" ? "Retirer" : "Archiver"}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
function Composer({
  item,
  kind,
  send,
  reset,
}: {
  item?: Edition;
  kind: Kind;
  send: Send;
  reset: () => void;
}) {
  const header = kind === "newsHeader" || kind === "activitiesHeader",
    pdf = kind === "pdf";
  const [blocks, setBlocks] = useState<Record<string, string>>(
    item?.blocks ?? {},
  );
  const options = header ? Object.entries(pageTexts[kind]) : [];
  const [block, selectBlock] = useState(options[0]?.[0] ?? "");
  const original = options.find(([key]) => key === block)?.[1] ?? "";
  const initial = item ?? (header ? defaults[kind] : undefined);
  const [title, setTitle] = useState(initial?.title ?? ""),
    [body, setBody] = useState(initial?.body ?? ""),
    [issue, setIssue] = useState("");
  const [version, setVersion] = useState(item?.version ?? ""),
    [category, setCategory] = useState(item?.category ?? ""),
    [day, setDay] = useState(item?.day ?? "");
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const file = form.get("pdf");
    let encoded = "";
    if (file instanceof File && file.size) {
      if (file.type !== "application/pdf" || file.size > maxFile) {
        setIssue("Choisissez un PDF de 1 Mio maximum.");
        return;
      }
      try {
        encoded = await new Promise<string>((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result).split(",")[1]);
          r.onerror = reject;
          r.readAsDataURL(file);
        });
      } catch {
        setIssue("Impossible de lire le fichier.");
        return;
      }
    }
    await send(
      {
        id: item?.id,
        revision: item?.revision,
        action: "draft",
        kind,
        title,
        body,
        version,
        day,
        category,
        internal: form.has("internal"),
        file: encoded,
        blocks,
      },
      "Brouillon enregistré. Vérifiez-le avant publication.",
    );
  }
  return (
    <section className="panel" id="composer">
      <div className="rubric">{item ? "Révision" : "Nouveau brouillon"}</div>
      <h2>{sections[kind]}</h2>
      <form method="post" onSubmit={save}>
        <label>
          {header ? "Grand titre" : "Titre"}
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
          />
        </label>
        {!pdf && (
          <label>
            {header ? "Introduction" : "Texte"}
            <textarea
              required
              rows={5}
              maxLength={header ? 500 : 5000}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </label>
        )}
        {header && (
          <details className="min-w-0">
            <summary className="cursor-pointer font-bold text-resis-blue">
              Textes de la page ({options.length})
            </summary>
            <label>
              Passage à modifier
              <select
                value={block}
                onChange={(e) => selectBlock(e.target.value)}
              >
                {options.map(([key, text], i) => (
                  <option key={key} value={key}>
                    {i + 1}. {text.slice(0, 55)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Contenu du passage
              <textarea
                rows={4}
                maxLength={block.startsWith("h") ? 180 : 1200}
                value={blocks[block] ?? original}
                onChange={(e) =>
                  setBlocks({ ...blocks, [block]: e.target.value })
                }
              />
            </label>
            <button
              type="button"
              className="mt-2"
              onClick={() => {
                const copy = { ...blocks };
                delete copy[block];
                setBlocks(copy);
              }}
            >
              Rétablir ce passage
            </button>
          </details>
        )}
        {!header && (
          <label>
            {pdf ? "Date du document" : "Date (facultatif)"}
            <input
              type="date"
              value={day}
              onChange={(e) => setDay(e.target.value)}
              required={pdf}
            />
          </label>
        )}
        {pdf && (
          <>
            <label>
              Catégorie
              <input
                required
                maxLength={80}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </label>
            <label>
              Version
              <input
                required
                maxLength={40}
                value={version}
                onChange={(e) => setVersion(e.target.value)}
              />
            </label>
            <label>
              PDF vérifié · 1 Mio maximum
              <input
                type="file"
                name="pdf"
                accept="application/pdf"
                required={!item}
              />
            </label>
            {item && (
              <p>Sans nouveau fichier, le PDF précédent est conservé.</p>
            )}
            <label>
              <input
                type="checkbox"
                name="internal"
                defaultChecked={item?.internal}
              />{" "}
              Interne · accès réservé aux administrateurs
            </label>
          </>
        )}
        <div className="preview">
          <div className="rubric">Aperçu</div>
          <h3>{title || "Votre titre"}</h3>
          <p className="whitespace-pre-wrap">
            {[category, day, version].filter(Boolean).join(" · ")}
          </p>
          <p className="whitespace-pre-wrap">{body}</p>
          {Object.entries(blocks).map(([key, text]) => (
            <p className="mt-2" key={key}>
              {text}
            </p>
          ))}
        </div>
        {issue && <p role="alert">{issue}</p>}
        <div className="actions">
          <button className="primary">Enregistrer le brouillon</button>
          {item && !header && (
            <button type="button" onClick={reset}>
              Annuler
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
function Members({ data, send }: { data: PanelData; send: Send }) {
  const [q, search] = useState(""),
    [item, choose] = useState<Profile>();
  const results = data.members.filter((x) =>
    [x.display_name, x.approved_function]
      .join(" ")
      .toLowerCase()
      .includes(q.trim().toLowerCase()),
  );
  return (
    <div className="work-grid">
      <section>
        <h2>Gestion des membres</h2>
        <label className="block my-4">
          Recherche
          <input
            type="search"
            value={q}
            placeholder="Nom ou fonction"
            onChange={(e) => search(e.target.value)}
          />
        </label>
        {!results.length && <p>Aucun résultat.</p>}
        <div className="grid gap-3">
          {results.map((p) => (
            <article className="panel directory-top" key={p.user_id}>
              <div>
                <span
                  className={"badge " + (p.active ? "published" : "archived")}
                >
                  {p.active ? "Actif" : "Suspendu"} ·{" "}
                  {p.access_role === "admin" ? "Admin" : "Membre"}
                </span>
                <h3>{p.display_name}</h3>
                <p>{p.approved_function}</p>
              </div>
              <button
                onClick={() => {
                  choose(p);
                  document.getElementById("member-form")?.scrollIntoView();
                }}
              >
                Modifier
              </button>
            </article>
          ))}
        </div>
      </section>
      <div className="grid gap-5">
        <section className="panel" id="member-form">
          <h2>{item ? "Modifier le profil" : "Ajouter un membre"}</h2>
          <form
            method="post"
            autoComplete="off"
            key={item?.user_id ?? "new"}
            onSubmit={(e) => {
              e.preventDefault();
              const d = new FormData(e.currentTarget);
              void send(
                {
                  action: item ? "profile" : "create",
                  name: d.get("name"),
                  job: d.get("job"),
                  id: item?.user_id,
                  email: d.get("email"),
                  password: d.get("pw"),
                  active:
                    item?.access_role === "admin"
                      ? item.active
                      : d.has("active"),
                },
                "Profil enregistré.",
              );
            }}
          >
            <label>
              Nom d’affichage
              <input
                name="name"
                required
                maxLength={120}
                defaultValue={item?.display_name}
              />
            </label>
            <label>
              Fonction approuvée
              <input
                name="job"
                maxLength={140}
                defaultValue={item?.approved_function ?? ""}
              />
            </label>
            {!item && (
              <>
                <label>
                  {data.simulation
                    ? "Courriel de test"
                    : "Courriel de connexion"}
                  <input
                    name="email"
                    type="email"
                    placeholder={
                      data.simulation ? "membre@example.test" : undefined
                    }
                    maxLength={254}
                    required
                  />
                </label>
                <label>
                  {data.simulation
                    ? "Mot de passe de test"
                    : "Mot de passe initial unique"}{" "}
                  (16 caractères min.)
                  <input
                    name="pw"
                    type="password"
                    minLength={16}
                    maxLength={128}
                    required
                    autoComplete="new-password"
                  />
                </label>
              </>
            )}
            {!item && !data.simulation && (
              <p>
                Vérifiez l’identité et l’accord du membre avant activation.
                Remettez ses accès par un canal privé. Aucun courriel
                automatique.
              </p>
            )}
            {item?.access_role === "admin" ? (
              <p>Le rôle et l’accès administrateur sont protégés.</p>
            ) : (
              <>
                <label>
                  <input
                    name="active"
                    type="checkbox"
                    defaultChecked={item?.active ?? false}
                  />{" "}
                  Activer l’accès et afficher dans l’annuaire
                </label>
                <p>La suspension ferme les sessions ouvertes.</p>
              </>
            )}
            <div className="actions">
              <button className="primary">Enregistrer le profil</button>
              {item && (
                <button type="button" onClick={() => choose(undefined)}>
                  Annuler
                </button>
              )}
            </div>
          </form>
        </section>
        <section className="panel">
          <h2>Journal des accès</h2>
          {!data.log.length && <p>Aucun changement.</p>}
          {data.log.map((l, i) => (
            <p key={i} className="mt-3">
              <strong>
                {l.action} · {l.name}
              </strong>
              <br />
              {l.day} · {l.actor}
            </p>
          ))}
        </section>
      </div>
    </div>
  );
}
function Mail({ data, send }: { data: PanelData; send: Send }) {
  const choices = data.editions.filter(
    (x) =>
      x.state === "published" &&
      !data.campaigns.some((c) => c.edition === x.id),
  );
  const [id, pick] = useState(choices[0]?.id);
  const selected = choices.find((x) => x.id === id);
  return (
    <div className="work-grid">
      <section className="panel">
        <div className="rubric">Simulation · aucun envoi externe</div>
        <h2>Courriel d’annonce</h2>
        <p>
          {data.subscribers}{" "}
          {data.subscribers === 1 ? "abonnement actif" : "abonnements actifs"} ·{" "}
          <a href="/news#abonnement" target="_blank">
            Inscription de test ↗
          </a>
        </p>
        {selected ? (
          <form
            key={id}
            onSubmit={(e) => {
              e.preventDefault();
              void send(
                { ...selected, action: "capture", confirm: true },
                "Simulation terminée. Consultez la boîte de capture.",
              );
            }}
          >
            <label>
              Annonce publiée
              <select value={id} onChange={(e) => pick(e.target.value)}>
                {choices.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>
            <div className="preview">
              <div className="rubric">Aperçu</div>
              <h3>{selected.title}</h3>
              <p className="whitespace-pre-wrap">{selected.body}</p>
              <p className="underline mt-4">Se désabonner</p>
            </div>
            <label>
              <input type="checkbox" required /> Je confirme la simulation pour
              les abonnés consentants.
            </label>
            <button className="primary" disabled={!data.subscribers}>
              Simuler l’envoi
            </button>
          </form>
        ) : (
          <p className="mt-4">
            Publiez une nouvelle annonce pour préparer un envoi.
          </p>
        )}
      </section>
      <section>
        <h2>Boîte de capture</h2>
        <p>
          {data.campaigns.length}{" "}
          {data.campaigns.length === 1 ? "message simulé" : "messages simulés"}
        </p>
        {data.campaigns.map((c, i) => (
          <article className="panel mt-3" key={i}>
            <span className="badge published">Capturé</span>
            <h3>{c.subject}</h3>
            <p>{c.recipient}</p>
            <a href={"/desabonnement#" + c.unsubscribe_id}>Se désabonner</a>
          </article>
        ))}
      </section>
    </div>
  );
}
