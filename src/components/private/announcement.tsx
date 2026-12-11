import type { Announcement } from "@/lib/private-space";

export function AnnouncementCard({ title, body }: Pick<Announcement, "title" | "body">) {
  return (
    <section className="rounded-2xl border border-solid border-resis-gold bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-bold text-resis-navy sm:text-2xl">{title}</h2>
      <p className="mt-2 whitespace-pre-wrap [overflow-wrap:anywhere]">{body}</p>
    </section>
  );
}
