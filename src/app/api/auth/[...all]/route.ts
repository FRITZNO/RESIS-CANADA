import { createPrivateAuth } from "@/server/private-auth";
import { privateCache, privateConfig, privateJson, validMutation, withPrivateDatabase } from "@/server/private-space";

export async function POST(request: Request) {
  const path = new URL(request.url).pathname;
  const signIn = path === "/api/auth/sign-in/email";
  if (!signIn && path !== "/api/auth/sign-out") return privateJson({}, 404);

  const config = privateConfig();
  if (!config) return privateJson({}, 503);
  if (!validMutation(request, config)) return privateJson({}, 403);

  try {
    return await withPrivateDatabase(config, async (database) => {
      const auth = createPrivateAuth(database, config.origin, config.secret);
      const result = await auth.handler(request);
      const headers = new Headers({ "Cache-Control": privateCache });
      const retryAfter = result.headers.get("Retry-After") ?? result.headers.get("X-Retry-After");
      if (retryAfter) headers.set("Retry-After", retryAfter);
      for (const cookie of result.headers.getSetCookie()) headers.append("Set-Cookie", cookie);
      // Le jeton de connexion ne sort que dans le cookie HttpOnly.
      await result.body?.cancel();
      return new Response(null, { status: result.ok ? 204 : result.status, headers });
    });
  } catch {
    return privateJson({}, 503);
  }
}
