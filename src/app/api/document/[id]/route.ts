import { editorialConfig, uuid } from "@/server/editorial";
import {
  privateActor,
  privateCache,
  privateJson,
  withPrivateDatabase,
} from "@/server/private-space";

export async function GET(
  request: Request,
  context: RouteContext<"/api/document/[id]">,
) {
  const config = editorialConfig(),
    { id } = await context.params;
  if (!config || !uuid(id)) return privateJson({}, 404);
  try {
    return await withPrivateDatabase(config, async (db) => {
      const preview = new URL(request.url).searchParams.get("aperçu") === "1";
      if (preview) {
        const actor = await privateActor(db, config, request.headers);
        if (!actor || typeof actor === "string" || actor.role !== "admin")
          return privateJson({}, 404);
      }
      const file = (
        await db.query(
          "SELECT file_data FROM public.resis_editions WHERE id=$1 AND kind='pdf' AND ($2 OR (state='published' AND NOT internal))",
          [id, preview],
        )
      ).rows[0];
      if (!file) return privateJson({}, 404);
      return new Response(new Uint8Array(file.file_data), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'attachment; filename="resis-' + id + '.pdf"',
          "X-Content-Type-Options": "nosniff",
          "Content-Security-Policy": "default-src 'none'; sandbox",
          "Cache-Control": privateCache,
        },
      });
    });
  } catch {
    return privateJson({}, 503);
  }
}
