import { simulationEnabled } from "@/server/editorial";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Subscription } from "@/components/private/subscription";
export const metadata = {
  title: "Désabonnement",
  robots: { index: false, follow: false },
};
export default async function Page() {
  await connection();
  if (!simulationEnabled()) notFound();
  return (
    <main id="contenu" className="pt-24">
      <Subscription withdraw />
    </main>
  );
}
