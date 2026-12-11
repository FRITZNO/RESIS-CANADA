import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { hiddenFromSearch, PrivateNav, PrivateShell, PrivateUnavailable } from "@/components/private/shell";
import { directory } from "@/server/private-data";
import { privateOperation } from "@/server/private-space";

export const metadata = { title: "Annuaire des membres", robots: hiddenFromSearch };

export default async function MembersPage() {
  const result = await privateOperation(await headers(), "member", directory);
  if (result.state === "anonymous") redirect("/connexion?suite=%2Fmembres");
  if (result.state === "enroll" || result.state === "challenge") redirect("/connexion?suite=%2Fmembres");

  return (
    <PrivateShell title="Annuaire des membres">
      {result.state === "unavailable" && <PrivateUnavailable />}
      {result.state === "denied" && <p role="alert">Ce compte n’a pas accès à l’annuaire.</p>}
      {result.state === "ready" && <>
        <PrivateNav admin={result.role === "admin"} current="/membres" />
        {result.data.length === 0 ? <p>Aucun membre actif dans l’annuaire.</p> :
          <ul aria-label="Membres actifs" className="grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {result.data.map((entry, index) => (
              <li key={index} className="min-w-0 rounded-2xl bg-white p-5 shadow-sm [overflow-wrap:anywhere]">
                <h2 className="text-lg font-bold text-resis-navy">{entry.display_name}</h2>
                {entry.approved_function && <p className="mt-1">{entry.approved_function}</p>}
              </li>
            ))}
          </ul>}
      </>}
    </PrivateShell>
  );
}
