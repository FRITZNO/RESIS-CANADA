import type { Edition } from "@/lib/editorial";
export function Publications({ items }: { items: Edition[] }) {
  if (!items.length) return null;
  return (
    <div className="site-container grid gap-4 py-7">
      {items.map((item) => (
        <article key={item.id} className="panel editorial-entry">
          <div className="rubric">
            {item.kind === "notice"
              ? "Annonce"
              : item.kind === "news"
                ? "Actualité"
                : "Activité"}
            {item.day && " · " + item.day}
          </div>
          <h2>{item.title}</h2>
          <p>{item.body}</p>
        </article>
      ))}
    </div>
  );
}
