import { announcementLimits } from "@/lib/private-space";
import { privateActor, privateConfig, privateJson, validMutation, withPrivateDatabase } from "@/server/private-space";

export async function PATCH(request: Request, context: RouteContext<"/api/espace/[resource]">) {
  const { resource } = await context.params;
  if (resource !== "contact" && resource !== "annonce") return privateJson({}, 404);

  const config = privateConfig();
  if (!config) return privateJson({}, 503);
  if (!validMutation(request, config)) return privateJson({}, 403);

  try {
    return await withPrivateDatabase(config, async (database) => {
      const actor = await privateActor(database, config, request.headers);
      if (!actor) return privateJson({}, 401);
      if (typeof actor === "string" || actor.role !== "admin") return privateJson({}, 403);

      const raw: unknown = await request.json().catch(() => null);
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) return privateJson({}, 400);
      const input = raw as Record<string, unknown>;

      if (resource === "contact") {
        const { id, status } = input;
        if (typeof id !== "string" || !/^[1-9][0-9]{0,18}$/.test(id) ||
            BigInt(id) > BigInt("9223372036854775807") ||
            (status !== "new" && status !== "processed")) return privateJson({}, 400);

        const result = await database.query(
          `UPDATE public.contact_messages SET processing_status = $2
            WHERE id = $1 AND EXISTS (
              SELECT 1 FROM public.resis_member_profiles
               WHERE user_id = $3 AND active AND access_role = 'admin'
            )`,
          [id, status, actor.userId],
        );
        return result.rowCount ? privateJson({ status }) : privateJson({}, 404);
      }

      const reset = input.action === "reset";
      if (!reset && input.action !== "save") return privateJson({}, 400);
      const title = reset ? "" : typeof input.title === "string" ? input.title.trim() : null;
      const body = reset ? "" : typeof input.body === "string" ? input.body.trim() : null;
      const visible = reset ? false : input.visible;
      if (title === null || body === null || typeof visible !== "boolean" ||
          title.length > announcementLimits.title || body.length > announcementLimits.body ||
          (!reset && (!title || !body))) return privateJson({}, 400);

      const result = await database.query(
        `INSERT INTO public.resis_home_announcement (singleton, title, body, visible)
         SELECT true, $1, $2, $3 WHERE EXISTS (
           SELECT 1 FROM public.resis_member_profiles
            WHERE user_id = $4 AND active AND access_role = 'admin'
         )
         ON CONFLICT (singleton) DO UPDATE
         SET title = EXCLUDED.title, body = EXCLUDED.body, visible = EXCLUDED.visible`,
        [title, body, visible, actor.userId],
      );
      return result.rowCount ? privateJson({ title, body, visible }) : privateJson({}, 403);
    });
  } catch {
    return privateJson({}, 503);
  }
}
