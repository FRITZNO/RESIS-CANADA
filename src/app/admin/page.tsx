import { Registry } from "@/components/private/registry";
import { loadPanel, simulationEnabled } from "@/server/editorial";
import { Panel } from "@/components/private/panel";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  AnnouncementForm,
  ContactStatusForm,
  SignOut,
} from "@/components/private/forms";
import {
  hiddenFromSearch,
  PrivateNav,
  PrivateShell,
  PrivateUnavailable,
} from "@/components/private/shell";
import { contactRegions, contactSubjects } from "@/lib/contact";
import { statusLabels, type StatusFilter } from "@/lib/private-space";
import { announcement, contacts } from "@/server/private-data";
import { privateOperation } from "@/server/private-space";

export const metadata = { title: "Administration", robots: hiddenFromSearch };
const filters = Object.keys(statusLabels) as StatusFilter[];
const dateFormat = new Intl.DateTimeFormat("fr-CA", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Toronto",
});

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const params = await searchParams;
  const tabs = {
    requests: "Demandes",
    editor: "Publications",
    documents: "Gouvernance",
    members: "Membres",
    registre: "Registre sans accès",
    ...(simulationEnabled() ? { mail: "Courriels" } : {}),
  };
  const tab =
    typeof params.vue === "string" && Object.hasOwn(tabs, params.vue)
      ? (params.vue as keyof typeof tabs)
      : "requests";
  const filter =
    filters.find((candidate) => candidate === params.etat) ?? "new";
  const page =
    typeof params.page === "string" && /^[1-9][0-9]{0,5}$/.test(params.page)
      ? Number(params.page)
      : 1;
  const result = await privateOperation(
    await headers(),
    "admin",
    async (database) => ({
      messages:
        tab === "requests"
          ? await contacts(database, filter, page)
          : { rows: [], hasMore: false },
      // Aucune lecture de fiches avant la validation du rôle et du second facteur.
      registry: tab === "registre" ? (await database.query<{
        given_name: string; family_name: string; membership: "régulier" | "associé";
      }>("SELECT given_name, family_name, membership FROM public.resis_registry ORDER BY family_name, given_name")).rows : null,
      panel: tab === "requests" || tab === "registre" ? null : await loadPanel(database, tab),
      home:
        tab === "requests"
          ? await announcement(database)
          : { title: "", body: "", visible: false },
    }),
  );
  if (result.state === "anonymous") redirect("/connexion?suite=%2Fadmin");
  if (result.state === "enroll" || result.state === "challenge")
    redirect("/connexion?suite=%2Fadmin");

  return (
    <PrivateShell title="Administration">
      {result.state === "unavailable" && <PrivateUnavailable />}
      {result.state === "denied" && (
        <div className="grid justify-items-start gap-4">
          <p role="alert">Un accès administrateur est requis.</p>
          <Link href="/membres" prefetch={false}>
            Ouvrir l’annuaire
          </Link>
          <SignOut />
        </div>
      )}
      {result.state === "ready" && (
        <>
          <PrivateNav admin current="/admin" />
          <nav className="space-tabs" aria-label="Rubriques administratives">
            {Object.entries(tabs).map(([key, label]) => (
              <a
                key={key}
                href={"/admin?vue=" + key}
                aria-current={tab === key ? "page" : undefined}
              >
                {label}
              </a>
            ))}
          </nav>
          {result.data.registry ? (
            <Registry entries={result.data.registry} />
          ) : tab !== "requests" ? (
            result.data.panel ? (
              <Panel key={tab} tab={tab} data={result.data.panel} />
            ) : (
              <PrivateUnavailable />
            )
          ) : (
            <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <section aria-labelledby="messages-heading" className="min-w-0">
                <h2
                  id="messages-heading"
                  className="mb-3 text-2xl font-bold text-resis-navy"
                >
                  Demandes reçues
                </h2>
                <nav
                  aria-label="Filtrer les demandes"
                  className="mb-5 flex flex-wrap gap-2"
                >
                  {filters.map((value) => (
                    <Link
                      key={value}
                      href={`/admin?etat=${value}`}
                      prefetch={false}
                      aria-current={value === filter ? "page" : undefined}
                      className="rounded-full border border-solid border-resis-blue px-3 py-1.5 font-semibold text-resis-blue no-underline aria-[current=page]:bg-resis-blue aria-[current=page]:text-white"
                    >
                      {statusLabels[value]}
                    </Link>
                  ))}
                </nav>
                {filter === "historical" && (
                  <p className="mb-4">
                    Ces demandes précèdent le suivi. Leur traitement est à
                    confirmer.
                  </p>
                )}
                {result.data.messages.rows.length === 0 && (
                  <p>Aucune demande dans cette liste.</p>
                )}
                <ul className="grid list-none gap-4">
                  {result.data.messages.rows.map((message) => (
                    <li
                      key={`${message.id}:${message.processing_status}`}
                      className="rounded-2xl bg-white p-5 shadow-sm [overflow-wrap:anywhere]"
                    >
                      <h3 className="text-lg font-bold text-resis-navy">
                        {contactSubjects[message.subject] ?? "Demande"}
                      </h3>
                      <p>
                        {message.name} · {message.email}
                      </p>
                      {message.phone && <p>{message.phone}</p>}
                      {message.region && contactRegions[message.region] && (
                        <p>{contactRegions[message.region]}</p>
                      )}
                      <time dateTime={message.created_at.toISOString()}>
                        {dateFormat.format(message.created_at)}
                      </time>
                      <p className="mt-3 whitespace-pre-wrap">
                        {message.message}
                      </p>
                      <ContactStatusForm
                        id={message.id}
                        status={message.processing_status}
                      />
                    </li>
                  ))}
                </ul>
                {(page > 1 || result.data.messages.hasMore) && (
                  <nav
                    aria-label="Pages des demandes"
                    className="mt-4 flex flex-wrap gap-4"
                  >
                    {page > 1 && (
                      <Link
                        prefetch={false}
                        href={`/admin?etat=${filter}&page=${page - 1}`}
                      >
                        Page précédente
                      </Link>
                    )}
                    <span>Page {page}</span>
                    {result.data.messages.hasMore && (
                      <Link
                        prefetch={false}
                        href={`/admin?etat=${filter}&page=${page + 1}`}
                      >
                        Page suivante
                      </Link>
                    )}
                  </nav>
                )}
              </section>
              <section
                aria-labelledby="annonce-heading"
                className="min-w-0 rounded-2xl bg-white p-5 shadow-sm"
              >
                <h2
                  id="annonce-heading"
                  className="mb-3 text-2xl font-bold text-resis-navy"
                >
                  Annonce d’accueil
                </h2>
                <AnnouncementForm initial={result.data.home} />
              </section>
            </div>
          )}
        </>
      )}
    </PrivateShell>
  );
}
