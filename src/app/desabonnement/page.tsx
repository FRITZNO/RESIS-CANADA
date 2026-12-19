import { Subscription } from "@/components/private/subscription";
export const metadata = {
  title: "Désabonnement",
  robots: { index: false, follow: false },
};
export default function Page() {
  return (
    <main id="contenu" className="pt-24">
      <Subscription withdraw />
    </main>
  );
}
