import "server-only";
import { Pool } from "pg";
import { createPrivateAuth } from "@/server/private-auth";

export type AccessRole = "member" | "admin";
export const privateCache = "private, no-store, max-age=0";
const loopbackHosts = ["127.0.0.1", "localhost", "[::1]"];

export function privateConfig() {
  const mode = process.env.RESIS_PRIVATE_MODE;
  const originValue = process.env.RESIS_PRIVATE_ORIGIN;
  const secret = process.env.BETTER_AUTH_SECRET;
  const connectionString =
    mode === "preview"
      ? process.env.RESIS_EDITORIAL_TEST_URL
      : process.env.RESIS_PRIVATE_DATABASE_URL;
  if (
    (mode !== "local" && mode !== "preview" && mode !== "production") ||
    !originValue ||
    !secret ||
    secret.length < 32 ||
    !connectionString
  )
    return null;

  try {
    const origin = new URL(originValue);
    const database = new URL(connectionString);
    if (origin.origin !== originValue || database.protocol !== "postgresql:")
      return null;
    if (
      Array.from(database.searchParams.keys()).some(
        (key) =>
          (key !== "sslmode" && key !== "channel_binding") ||
          database.searchParams.getAll(key).length !== 1,
      )
    )
      return null;
    if (mode === "local") {
      if (
        !loopbackHosts.includes(database.hostname) ||
        database.pathname !== "/resis_private_local" ||
        !loopbackHosts.includes(origin.hostname) ||
        !["http:", "https:"].includes(origin.protocol)
      )
        return null;
    } else if (mode === "preview") {
      // L’alias de branche Preview est distinct du domaine Pages de production.
      if (
        !/^espace-prive\.resis-canada\.pages\.dev$/.test(origin.hostname) ||
        origin.protocol !== "https:" ||
        origin.port ||
        database.hostname.replace("-pooler.", ".") !==
          "ep-long-sea-bdutcmne.c-8.us-east-2.aws.neon.tech" ||
        database.pathname !== "/resis_lab_editorial" ||
        database.username !== "resis_lab_editorial_app" ||
        database.searchParams.get("sslmode") !== "verify-full" ||
        process.env.CONTACT_GOOGLE_SCRIPT_URL
      )
        return null;
    } else {
      const publicDatabase = new URL(process.env.DATABASE_URL ?? "");
      if (
        origin.origin !== "https://resis-canada.pages.dev" ||
        !database.hostname.endsWith(".neon.tech") ||
        database.pathname !== "/neondb" ||
        database.username !== "resis_prod_app" ||
        database.searchParams.get("sslmode") !== "verify-full" ||
        publicDatabase.pathname !== database.pathname ||
        publicDatabase.hostname.replace("-pooler.", ".") !==
          database.hostname.replace("-pooler.", ".")
      )
        return null;
    }

    return { origin: origin.origin, secret, connectionString, mode };
  } catch {
    return null;
  }
}

type PrivateConfig = NonNullable<ReturnType<typeof privateConfig>>;

export async function withPrivateDatabase<T>(
  config: Pick<PrivateConfig, "connectionString">,
  operation: (database: Pool) => Promise<T>,
) {
  // Aucun socket conservé entre deux invocations dans le runtime Cloudflare.
  const database = new Pool({
    connectionString: config.connectionString,
    max: 1,
    connectionTimeoutMillis: 5000,
    statement_timeout: 5000,
  });
  try {
    return await operation(database);
  } finally {
    await database.end();
  }
}

export async function privateActor(
  database: Pool,
  config: PrivateConfig,
  headers: Headers,
): Promise<
  | { userId: string; role: AccessRole }
  | "denied"
  | "enroll"
  | "challenge"
  | null
> {
  const auth = createPrivateAuth(database, config.origin, config.secret);
  const session = await auth.api.getSession({ headers });
  if (!session) return null;

  const result = await database.query<{ access_role: AccessRole }>(
    "SELECT access_role FROM public.resis_member_profiles WHERE user_id = $1 AND active",
    [session.user.id],
  );
  const role = result.rows[0]?.access_role;
  if (role === "admin") {
    if (!session.user.twoFactorEnabled) return "enroll";
    if (session.session.mfaVerified !== true) return "challenge";
    const factor = await database.query(
      'SELECT 1 FROM public.resis_auth_two_factor WHERE "userId" = $1 AND verified',
      [session.user.id],
    );
    if (factor.rowCount !== 1) return "challenge";
  }
  return role === "member" || role === "admin"
    ? { userId: session.user.id, role }
    : "denied";
}

export function privateJson(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": privateCache },
  });
}

export function validMutation(request: Request, config: PrivateConfig) {
  return (
    request.headers.get("origin") === config.origin &&
    (request.headers.get("host") ?? new URL(request.url).host) ===
      new URL(config.origin).host &&
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() ===
      "application/json"
  );
}

export async function privateOperation<T>(
  headers: Headers,
  role: AccessRole,
  operation: (database: Pool) => Promise<T>,
) {
  const config = privateConfig();
  if (!config) return { state: "unavailable" } as const;
  try {
    return await withPrivateDatabase(config, async (database) => {
      const actor = await privateActor(database, config, headers);
      if (!actor) return { state: "anonymous" } as const;
      if (actor === "enroll" || actor === "challenge")
        return { state: actor } as const;
      if (actor === "denied" || (role === "admin" && actor.role !== "admin")) {
        return { state: "denied" } as const;
      }
      return {
        state: "ready",
        role: actor.role,
        data: await operation(database),
      } as const;
    });
  } catch {
    return { state: "unavailable" } as const;
  }
}
