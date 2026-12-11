import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { hiddenFromSearch, PrivateShell, PrivateUnavailable } from "@/components/private/shell";
import { LoginForm, MfaSetupForm, SignOut } from "@/components/private/forms";
import { privateDestination } from "@/lib/private-space";
import { privateOperation } from "@/server/private-space";

export const metadata = { title: "Connexion", robots: hiddenFromSearch };

export default async function LoginPage({ searchParams }: PageProps<"/connexion">) {
  const destination = privateDestination((await searchParams).suite);
  const access = await privateOperation(await headers(), "member", async () => null);
  if (access.state === "ready") redirect(access.role === "admin" ? destination : "/membres");

  return (
    <PrivateShell title="Connexion à l’espace RESIS">
      {access.state === "unavailable" ? <PrivateUnavailable /> :
        access.state === "enroll" ? <MfaSetupForm destination={destination} /> :
        access.state === "challenge" ? <div className="grid gap-4"><p>Reconnectez-vous pour confirmer le second facteur.</p><SignOut /></div> :
        access.state === "denied" ? <div className="grid gap-4"><p role="alert">Ce compte n’a pas accès à l’espace RESIS. Communiquez avec l’association.</p><SignOut /></div> :
          <LoginForm destination={destination} />}
    </PrivateShell>
  );
}
