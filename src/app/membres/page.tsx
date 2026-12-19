import { Directory } from "@/components/private/directory";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  hiddenFromSearch,
  PrivateNav,
  PrivateShell,
  PrivateUnavailable,
} from "@/components/private/shell";
import { directory } from "@/server/private-data";
import { privateOperation } from "@/server/private-space";

export const metadata = {
  title: "Annuaire des membres",
  robots: hiddenFromSearch,
};

export default async function MembersPage() {
  const result = await privateOperation(await headers(), "member", directory);
  if (result.state === "anonymous") redirect("/connexion?suite=%2Fmembres");
  if (result.state === "enroll" || result.state === "challenge")
    redirect("/connexion?suite=%2Fmembres");

  return (
    <PrivateShell title="Annuaire des membres">
      {result.state === "unavailable" && <PrivateUnavailable />}
      {result.state === "denied" && (
        <p role="alert">Ce compte n’a pas accès à l’annuaire.</p>
      )}
      {result.state === "ready" && (
        <>
          <PrivateNav admin={result.role === "admin"} current="/membres" />
          <Directory people={result.data} />
        </>
      )}
    </PrivateShell>
  );
}
