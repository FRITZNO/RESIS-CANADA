import { createPrivateAuth } from "@/server/private-auth";
import { privateActor, privateCache, privateConfig, privateJson, validMutation, withPrivateDatabase } from "@/server/private-space";

const allowed = new Set([
  "/api/auth/sign-in/email", "/api/auth/sign-out", "/api/auth/two-factor/enable",
  "/api/auth/two-factor/verify-totp", "/api/auth/two-factor/verify-backup-code",
]);
const enrollment = "/api/auth/two-factor/enable";
const recovery = "/api/auth/two-factor/verify-backup-code";

export async function POST(request: Request) {
  const path = new URL(request.url).pathname;
  const signIn = path === "/api/auth/sign-in/email";
  if (!allowed.has(path)) return privateJson({}, 404);

  const config = privateConfig();
  if (!config) return privateJson({}, 503);
  if (!validMutation(request, config)) return privateJson({}, 403);

  try {
    return await withPrivateDatabase(config, async (database) => {
      const auth = createPrivateAuth(database, config.origin, config.secret);
      if (path === enrollment && await privateActor(database, config, request.headers) !== "enroll") {
        return privateJson({}, 403);
      }
      // Les codes de secours sont réservés à un défi après connexion, jamais à l’enrôlement.
      if (path === recovery && await auth.api.getSession({ headers: request.headers })) {
        return privateJson({}, 403);
      }
      let forwarded = request;
      if (path.startsWith("/api/auth/two-factor/")) {
        const input: unknown = await request.json().catch(() => null);
        if (!input || typeof input !== "object") return privateJson({}, 400);
        const value = input as Record<string, unknown>;
        const body = path === enrollment
          ? { method: "totp", password: value.password }
          : { code: value.code, trustDevice: false, ...(path === recovery ? { disableSession: false } : {}) };
        const requestHeaders = new Headers(request.headers);
        requestHeaders.delete("Content-Length");
        forwarded = new Request(request.url, { method: "POST", headers: requestHeaders, body: JSON.stringify(body) });
      }
      const result = await auth.handler(forwarded);
      const headers = new Headers({ "Cache-Control": privateCache });
      const retryAfter = result.headers.get("Retry-After") ?? result.headers.get("X-Retry-After");
      if (retryAfter) headers.set("Retry-After", retryAfter);
      for (const cookie of result.headers.getSetCookie()) headers.append("Set-Cookie", cookie);
      if (result.ok && (signIn || path === enrollment)) {
        const data = await result.json();
        if (signIn && data.twoFactorRedirect === true) {
          return Response.json({ mfa: true }, { headers });
        }
        if (path === enrollment && typeof data.totpURI === "string" && Array.isArray(data.backupCodes)) {
          return Response.json({ totpURI: data.totpURI, backupCodes: data.backupCodes }, { headers });
        }
        return new Response(null, { status: 204, headers });
      }
      // Le jeton de connexion ne sort que dans le cookie HttpOnly.
      await result.body?.cancel();
      return new Response(null, { status: result.ok ? 204 : result.status, headers });
    });
  } catch {
    return privateJson({}, 503);
  }
}
