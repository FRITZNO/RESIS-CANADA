import { labConfig, testEmail, uuid } from "@/server/editorial";
import {
  privateJson,
  validMutation,
  withPrivateDatabase,
} from "@/server/private-space";

// Bac de démonstration fermé aux adresses réelles. Aucun appel à un fournisseur.
export async function POST(request: Request) {
  const c = labConfig();
  if (!c || !validMutation(request, c)) return privateJson({}, 403);
  const size = Number(request.headers.get("content-length"));
  if (!size || size > 1024) return privateJson({}, 400);
  const data = await request.json().catch(() => null);
  try {
    return await withPrivateDatabase(c, async (db) => {
      if (data?.action === "withdraw" && uuid(data.token)) {
        await db.query(
          "UPDATE public.resis_subscribers SET withdrawn_at=now() WHERE unsubscribe_id=$1 AND withdrawn_at IS NULL",
          [data.token],
        );
        return privateJson({ ok: true });
      }
      const email = testEmail(data?.email);
      if (!email || data?.action !== "subscribe" || data.consent !== true)
        return privateJson({}, 400);
      const result = await db.query(
        `INSERT INTO public.resis_subscribers(email,consent_at) VALUES($1,now())
 ON CONFLICT(email) DO UPDATE SET
 consent_at=CASE WHEN resis_subscribers.withdrawn_at IS NULL THEN resis_subscribers.consent_at ELSE now() END,
 withdrawn_at=NULL RETURNING unsubscribe_id`,
        [email],
      );
      return privateJson({ token: result.rows[0].unsubscribe_id });
    });
  } catch {
    return privateJson({}, 503);
  }
}
