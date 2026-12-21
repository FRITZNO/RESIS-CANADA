import { pageTexts } from "@/lib/page-texts";
import "server-only";
import type { Pool, PoolClient } from "pg";
import {
  privateConfig,
  withPrivateDatabase,
  privateJson,
} from "./private-space";
import {
  sections,
  emptyPanel,
  maxFile,
  type Edition,
  type Kind,
  type PanelData,
  type RegistryEntry,
} from "@/lib/editorial";

// La recette locale peut exercer les règles de publication sans accès distant.
export function simulationEnabled() {
  const mode = process.env.RESIS_PRIVATE_MODE;
  return (
    mode === "preview" ||
    (mode === "local" && process.env.RESIS_LOCAL_RELEASE !== "1")
  );
}
export function editorialConfig() {
  const c = privateConfig();
  if (
    c?.mode === "production" &&
    new URL(c.connectionString).hostname.replace("-pooler.", ".") !==
      "ep-long-sea-bdutcmne.c-8.us-east-2.aws.neon.tech"
  )
    return null;
  return c;
}
export function labConfig() {
  const c = privateConfig();
  if (!c || !simulationEnabled()) return null;
  return c;
}

const projection =
  "id,series,kind,state,title,body,blocks,category,coalesce(event_day::text,'') as day,version,internal,updated::text as revision";
export async function publicItems(kinds: Kind[]) {
  const c = editorialConfig();
  if (!c) return [];
  try {
    return await withPrivateDatabase(
      c,
      async (db) =>
        (
          await db.query<Edition>(
            "SELECT " +
              projection +
              " FROM public.resis_editions WHERE kind=ANY($1) AND state='published' AND NOT internal ORDER BY updated DESC",
            [kinds],
          )
        ).rows,
    );
  } catch {
    return [];
  }
}
export async function loadPanel(
  db: Pool,
  tab: string,
): Promise<PanelData | null> {
  if (!editorialConfig() || (tab === "mail" && !simulationEnabled()))
    return null;
  try {
    const panel = { ...emptyPanel, simulation: simulationEnabled() };
    if (tab === "members") {
      // Lecture réservée au panneau admin après contrôle MFA. L'annuaire reste séparé.
      // Si le registre manque, signaler la liste incomplète sans bloquer les comptes.
      panel.registry = await db
        .query<RegistryEntry>(
          "SELECT given_name, family_name, membership FROM public.resis_registry",
        )
        .then(({ rows }) => rows)
        .catch(() => null);
      panel.members = (
        await db.query(
          "SELECT user_id,display_name,approved_function,access_role,active FROM public.resis_member_profiles ORDER BY active DESC,display_name",
        )
      ).rows;
      panel.log = (
        await db.query(`SELECT p.display_name AS name,a.display_name AS actor,l.action,to_char(l.happened AT TIME ZONE 'America/Toronto','YYYY-MM-DD HH24:MI') AS day
 FROM public.resis_member_log l JOIN public.resis_member_profiles p ON p.user_id=l.target JOIN public.resis_member_profiles a ON a.user_id=l.actor ORDER BY l.id DESC LIMIT 20`)
      ).rows;
    } else {
      panel.editions = (
        await db.query(
          "SELECT " +
            projection +
            " FROM public.resis_editions WHERE kind=ANY($1) ORDER BY updated DESC",
          [
            tab === "documents"
              ? ["pdf"]
              : tab === "mail"
                ? ["notice"]
                : [
                    "news",
                    "activities",
                    "notice",
                    "newsHeader",
                    "activitiesHeader",
                  ],
          ],
        )
      ).rows;
      if (tab === "mail") {
        panel.subscribers = (
          await db.query(
            "SELECT count(*)::int AS n FROM public.resis_subscribers WHERE withdrawn_at IS NULL",
          )
        ).rows[0].n;
        panel.campaigns = (
          await db.query(
            `SELECT c.edition,c.subject,r.recipient,r.unsubscribe_id FROM public.resis_campaigns c LEFT JOIN public.resis_captures r USING(edition) ORDER BY c.captured_at DESC,r.recipient`,
          )
        ).rows;
      }
    }
    return panel;
  } catch {
    return null;
  }
}
class Rejected extends Error {}
function requireInput(
  check: unknown,
  message = "Vérifiez les champs du formulaire.",
): asserts check {
  if (!check) throw new Rejected(message);
}
type Input = Record<string, unknown>;
function field(data: Input, key: string, max: number, optional = false) {
  const raw = data[key] ?? "";
  requireInput(
    typeof raw === "string" &&
      raw.trim().length <= max &&
      (optional || raw.trim()) &&
      !raw.includes("\0"),
  );
  return raw.trim();
}
export function testEmail(raw: unknown) {
  return typeof raw === "string" &&
    /^[a-z0-9][a-z0-9._+-]{0,62}@example\.test$/i.test(raw.trim())
    ? raw.trim().toLowerCase()
    : null;
}
export function uuid(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(value)
  );
}

// Les changements de version et la révocation des accès sont atomiques.
export async function transaction(
  db: Pool,
  actor: string,
  op: (client: PoolClient) => Promise<void>,
) {
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(5523005)");
    requireInput(
      (
        await client.query(
          "SELECT 1 FROM public.resis_member_profiles WHERE user_id=$1 AND active AND access_role='admin' FOR UPDATE",
          [actor],
        )
      ).rowCount,
      "Accès refusé.",
    );
    await op(client);
    await client.query("COMMIT");
    return privateJson({ ok: true });
  } catch (e) {
    await client.query("ROLLBACK");
    if (e instanceof Rejected) return privateJson({ error: e.message }, 400);
    if ((e as { code?: string }).code === "23505")
      return privateJson(
        {
          error:
            "Une fiche, un brouillon ou un envoi existe déjà. Actualisez la liste.",
        },
        409,
      );
    throw e;
  } finally {
    client.release();
  }
}

async function current(db: PoolClient, data: Input) {
  requireInput(uuid(data.id));
  const row = (
    await db.query<Edition>(
      "SELECT " +
        projection +
        " FROM public.resis_editions WHERE id=$1 FOR UPDATE",
      [data.id],
    )
  ).rows[0];
  requireInput(
    row && row.revision === data.revision,
    "Cette version a changé. Actualisez la page.",
  );
  return row;
}
export async function edit(db: PoolClient, data: Input, actor: string) {
  const { action } = data;
  if (action === "profile") {
    const name = field(data, "name", 120),
      job = field(data, "job", 140, true) || null;
    const user = field(data, "id", 150);
    requireInput(typeof data.active === "boolean");
    const p = (
      await db.query(
        "SELECT access_role,active FROM public.resis_member_profiles WHERE user_id=$1 FOR UPDATE",
        [user],
      )
    ).rows[0];
    requireInput(p, "Compte introuvable.");
    requireInput(
      p.access_role === "member" || data.active === p.active,
      "Un accès administrateur ne peut pas être suspendu ici.",
    );
    await db.query(
      "UPDATE public.resis_member_profiles SET display_name=$1,approved_function=$2,active=$3 WHERE user_id=$4",
      [name, job, data.active, user],
    );
    if (!data.active)
      await db.query(
        'DELETE FROM public.resis_auth_session WHERE "userId"=$1',
        [user],
      );
    await db.query(
      "INSERT INTO public.resis_member_log(actor,target,action) VALUES ($1,$2,$3)",
      [
        actor,
        user,
        p.active === data.active
          ? "Modification"
          : data.active
            ? "Réactivation"
            : "Suspension",
      ],
    );
    return;
  }
  const item = data.id ? await current(db, data) : undefined;
  if (action === "capture") {
    requireInput(
      simulationEnabled() &&
        item?.kind === "notice" &&
        item.state === "published" &&
        data.confirm === true,
    );
    // Le verrou ordonne l’envoi simulé par rapport aux retraits de consentement.
    await db.query("LOCK TABLE public.resis_subscribers IN SHARE MODE");
    await db.query(
      "INSERT INTO public.resis_campaigns(edition,actor,subject,message) VALUES($1,$2,$3,$4)",
      [item.id, actor, item.title, item.body],
    );
    const result = await db.query(
      `INSERT INTO public.resis_captures(edition,recipient,unsubscribe_id)
 SELECT $1,email,unsubscribe_id FROM public.resis_subscribers WHERE withdrawn_at IS NULL AND consent_at IS NOT NULL AND email LIKE '%@example.test'`,
      [item.id],
    );
    requireInput(result.rowCount, "Aucun abonnement actif.");
    return;
  }
  if (action === "publish" || action === "archive") {
    requireInput(item && item.state !== "archived");
    if (action === "publish") {
      requireInput(
        item.state === "draft" && !item.internal,
        "Un document interne reste privé.",
      );
      await db.query(
        "UPDATE public.resis_editions SET state='archived',updated=now() WHERE series=$1 AND state='published'",
        [item.series],
      );
    }
    await db.query(
      "UPDATE public.resis_editions SET state=$1,updated=now() WHERE id=$2",
      [action === "publish" ? "published" : "archived", item.id],
    );
    return;
  }
  requireInput(action === "draft");
  const kind = field(data, "kind", 32) as Kind;
  requireInput(Object.hasOwn(sections, kind) && (!item || item.kind === kind));
  const title = field(data, "title", 120),
    body = field(
      data,
      "body",
      kind.endsWith("Header") ? 500 : 5000,
      kind === "pdf",
    );
  const blocks: Record<string, string> = {};
  if (kind === "newsHeader" || kind === "activitiesHeader") {
    const entries = data.blocks;
    requireInput(
      entries && typeof entries === "object" && !Array.isArray(entries),
    );
    for (const [key, value] of Object.entries(entries)) {
      requireInput(
        Object.hasOwn(pageTexts[kind], key) &&
          typeof value === "string" &&
          value.trim().length > 0 &&
          value.length <= (key.startsWith("h") ? 180 : 1200),
      );
      blocks[key] = value.trim();
    }
  }
  const pdf = kind === "pdf";
  const category = pdf ? field(data, "category", 80) : "",
    version = pdf ? field(data, "version", 40) : "";
  const day = field(data, "day", 10, !pdf);
  requireInput(
    !day ||
      (/^\d{4}-\d\d-\d\d$/.test(day) &&
        Number.isFinite(Date.parse(day)) &&
        new Date(day).toISOString().slice(0, 10) === day),
  );
  let file: Buffer | null = null;
  if (pdf) {
    if (data.file) {
      const encoded = field(data, "file", Math.ceil(maxFile / 3) * 4);
      file = Buffer.from(encoded, "base64");
      requireInput(
        file.length >= 64 &&
          file.length <= maxFile &&
          /^%PDF-[12]\.\d/.test(file.subarray(0, 8).toString()) &&
          file.subarray(-1024).toString().trimEnd().endsWith("%%EOF"),
        "Fichier PDF invalide ou supérieur à 1 Mio.",
      );
    } else {
      requireInput(item, "Choisissez un PDF.");
      file = (
        await db.query(
          "SELECT file_data FROM public.resis_editions WHERE id=$1",
          [item.id],
        )
      ).rows[0].file_data;
    }
    const sum = await db.query(
      "SELECT coalesce(sum(octet_length(file_data)),0)::int AS n FROM public.resis_editions WHERE kind='pdf' AND id IS DISTINCT FROM $1",
      [item?.state === "draft" ? item.id : null],
    );
    requireInput(
      sum.rows[0].n + file!.length <= 20 * maxFile,
      "Quota de documents atteint (20 Mio).",
    );
  }
  const values = [
    title,
    body,
    category,
    day || null,
    version,
    pdf && data.internal === true,
    file,
    blocks,
  ];
  if (item?.state === "draft") {
    await db.query(
      "UPDATE public.resis_editions SET title=$1,body=$2,category=$3,event_day=$4,version=$5,internal=$6,file_data=$7,blocks=$8,updated=now() WHERE id=$9",
      [...values, item.id],
    );
  } else {
    const series = kind.endsWith("Header")
      ? (
          await db.query(
            "SELECT series FROM public.resis_editions WHERE kind=$1 LIMIT 1",
            [kind],
          )
        ).rows[0]?.series
      : item?.series;
    await db.query(
      "INSERT INTO public.resis_editions(title,body,category,event_day,version,internal,file_data,blocks,kind,series) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,COALESCE($10::uuid,gen_random_uuid()))",
      [...values, kind, series ?? null],
    );
  }
}
