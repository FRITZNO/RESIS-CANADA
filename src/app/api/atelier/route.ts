import { hashPassword } from "better-auth/crypto";
import {
  edit,
  editorialConfig,
  simulationEnabled,
  transaction,
  testEmail,
} from "@/server/editorial";
import {
  privateActor,
  privateJson,
  validMutation,
  withPrivateDatabase,
} from "@/server/private-space";

export async function POST(request: Request) {
  const config = editorialConfig();
  if (!config || !validMutation(request, config)) return privateJson({}, 403);
  const size = Number(request.headers.get("content-length"));
  if (size <= 0 || size > 1450000) return privateJson({}, 413);
  try {
    return await withPrivateDatabase(config, async (db) => {
      const actor = await privateActor(db, config, request.headers);
      if (!actor || typeof actor === "string" || actor.role !== "admin")
        return privateJson({}, actor ? 403 : 401);
      const input = await request.json().catch(() => null);
      if (!input || typeof input !== "object" || Array.isArray(input))
        return privateJson({}, 400);
      if (input.action === "create") {
        const simulation = simulationEnabled();
        const email = simulation
          ? testEmail(input.email)
          : typeof input.email === "string"
            ? input.email.trim().toLowerCase()
            : null;
        const name = typeof input.name === "string" ? input.name.trim() : "";
        const job = typeof input.job === "string" ? input.job.trim() : "";
        const pw = input.password;
        if (
          !email ||
          email.length > 254 ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
          (!simulation && /\.(test|invalid|localhost)$/.test(email)) ||
          !name ||
          name.length > 120 ||
          job.length > 140 ||
          typeof pw !== "string" ||
          pw.trim().length < 16 ||
          pw.length > 128 ||
          typeof input.active !== "boolean"
        )
          return privateJson(
            {
              error: simulation
                ? "Utilisez une adresse @example.test et un mot de passe de 16 à 128 caractères."
                : "Vérifiez le courriel et le mot de passe (16 à 128 caractères).",
            },
            400,
          );
        // Le schéma 003 et le hachage Better Auth sont utilisés ensemble dans une transaction.
        const hash = await hashPassword(pw);
        return transaction(db, actor.userId, async (client) => {
          if (!simulation) {
            // Le rôle applicatif ne peut pas ajouter de crédentiel à un compte existant.
            await client.query(
              "SELECT public.resis_add_member($1,$2,$3,$4,$5,$6)",
              [actor.userId, name, email, hash, job || null, input.active],
            );
            return;
          }
          const id = crypto.randomUUID();
          await client.query(
            `INSERT INTO public.resis_auth_user(id,name,email,"emailVerified",role) VALUES($1,$2,$3,false,'user')`,
            [id, name, email],
          );
          await client.query(
            `INSERT INTO public.resis_auth_account(id,"accountId","providerId","userId",password,"updatedAt") VALUES($1,$2,'credential',$2,$3,now())`,
            [crypto.randomUUID(), id, hash],
          );
          await client.query(
            "INSERT INTO public.resis_member_profiles(user_id,display_name,approved_function,access_role,active) VALUES($1,$2,$3,'member',$4)",
            [id, name, job || null, input.active],
          );
          await client.query(
            "INSERT INTO public.resis_member_log(actor,target,action) VALUES($1,$2,$3)",
            [
              actor.userId,
              id,
              input.active ? "Création active" : "Création inactive",
            ],
          );
        });
      }
      return transaction(db, actor.userId, (client) =>
        edit(client, input, actor.userId),
      );
    });
  } catch {
    return privateJson(
      { error: "Enregistrement indisponible. Réessayez." },
      503,
    );
  }
}
