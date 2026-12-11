import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { createRequire } from "node:module";
import { Pool } from "pg";
import { base32 } from "@better-auth/utils/base32";
import { createOTP } from "@better-auth/utils/otp";
import { createPrivateAuth } from "../src/server/private-auth.ts";

const origin = process.env.RESIS_PRIVATE_ORIGIN;
const dsn = process.env.RESIS_PRIVATE_DATABASE_URL;
const secret = process.env.BETTER_AUTH_SECRET;
assert.equal(process.env.RESIS_PRIVATE_MODE, "local");
assert.equal(new URL(origin).hostname, "127.0.0.1");
assert.equal(new URL(dsn).hostname, "127.0.0.1");
assert.equal(new URL(dsn).pathname, "/resis_private_local");
assert.equal(process.env.DATABASE_URL, dsn);
assert.ok(secret?.length >= 32);

const pool = new Pool({ connectionString: dsn });
const now = randomBytes(5).toString("hex");
const fakeMessage = `Message fictif RESIS ${now}`;
const historical = `Historique fictif RESIS ${now}`;
const title = `Annonce fictive ${now}`;
const password = randomBytes(24).toString("base64url");
const json = { "Content-Type": "application/json", Origin: origin };
const auth = createPrivateAuth(pool, origin, secret);

async function provision(label, role, active = true) {
  const email = `${label}-${now}@example.test`;
  const { user } = await auth.api.createUser({ body: { email, password, name: label, role: "user" } });
  await pool.query(
    `INSERT INTO public.resis_member_profiles (user_id, display_name, approved_function, access_role, active)
     VALUES ($1, $2, $3, $4, $5)`,
    [user.id, `${label} ${now}`, "Fonction fictive approuvée", role, active],
  );
  return { email, id: user.id, label: `${label} ${now}` };
}

function get(path, cookie = "") {
  return fetch(origin + path, { redirect: "manual", headers: { Cookie: cookie } });
}

function send(path, body, { cookie = "", method = "POST", headers = json } = {}) {
  return fetch(origin + path, {
    method, redirect: "manual", headers: { ...headers, Cookie: cookie }, body: JSON.stringify(body),
  });
}

function noStore(response) {
  assert.match(response.headers.get("cache-control") ?? "", /\bprivate\b.*\bno-store\b/);
}

async function login(user, ip) {
  const response = await send("/api/auth/sign-in/email", {
    email: user.email, password, rememberMe: false,
  }, { headers: { ...json, "CF-Connecting-IP": ip } });
  assert.equal(response.status, 204, "connexion fictive");
  assert.equal(await response.text(), "", "aucun jeton exposé dans le corps");
  noStore(response);
  const cookies = response.headers.getSetCookie();
  const session = cookies.find((cookie) => cookie.includes(".session_token="));
  assert.match(session, /HttpOnly/i);
  assert.match(session, /SameSite=Lax/i);
  return cookies.map((cookie) => cookie.split(";")[0]).join("; ");
}

async function enroll(cookie) {
  assert.equal((await get("/admin", cookie)).status, 307);
  assert.equal((await patch("annonce", { action: "reset" }, cookie)).status, 403);
  const response = await send("/api/auth/two-factor/enable", { password }, { cookie });
  assert.equal(response.status, 200);
  noStore(response);
  const { totpURI, backupCodes } = await response.json();
  const otp = createOTP(base32.decode(new URL(totpURI).searchParams.get("secret")));
  assert.equal((await send("/api/auth/two-factor/verify-backup-code", { code: backupCodes[0] }, { cookie })).status, 403);
  const verification = await send("/api/auth/two-factor/verify-totp",
    { code: await otp.totp(), trustDevice: true }, { cookie });
  assert.equal(verification.status, 204);
  const cookies = verification.headers.getSetCookie();
  assert.ok(cookies.some((value) => value.includes(".session_token=")));
  assert.ok(cookies.every((value) => !value.includes("trust_device")));
  assert.equal((await get("/admin", cookie)).status, 307, "la session d’enrôlement est révoquée");
  return { cookie: cookies.map((value) => value.split(";")[0]).join("; "), backupCodes };
}

async function startAdminChallenge(user, ip) {
  const res = await send("/api/auth/sign-in/email", { email: user.email, password },
    { headers: { ...json, "CF-Connecting-IP": ip } });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { mfa: true });
  return res.headers.getSetCookie().map((value) => value.split(";")[0]).join("; ");
}

function patch(path, body, cookie, headers = json) {
  return send(`/api/espace/${path}`, body, { method: "PATCH", cookie, headers });
}

async function checkBrowser(member, operator, id, backupCode) {
  const spec = process.env.RESIS_PLAYWRIGHT_PATH;
  const executablePath = process.env.RESIS_PLAYWRIGHT_EXE;
  if (!spec || !executablePath) {
    console.log("Navigateur non exécuté (configuration Playwright facultative).");
    return;
  }

  const { chromium } = createRequire(import.meta.url)(spec);
  const browser = await chromium.launch({ executablePath, headless: true });
  try {
    const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await mobile.goto(origin + "/");
    await mobile.getByRole("button", { name: "Ouvrir le menu" }).click();
    await mobile.keyboard.press("Escape");
    assert.equal(await mobile.getByRole("button", { name: "Ouvrir le menu" }).getAttribute("aria-expanded"), "false");
    await mobile.getByRole("button", { name: "Ouvrir le menu" }).click();
    await mobile.getByRole("link", { name: "Espace membres" }).click();
    await mobile.getByRole("textbox", { name: "Courriel" }).fill(member.email);
    await mobile.getByLabel("Mot de passe").fill(password);
    await mobile.getByLabel("Mot de passe").press("Enter");
    await mobile.waitForURL("**/membres");
    await mobile.getByRole("heading", { name: member.label, exact: true }).waitFor();
    assert.equal(await mobile.getByRole("link", { name: "Administration" }).count(), 0);
    assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

    const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await desktop.goto(origin + "/admin");
    await desktop.getByRole("textbox", { name: "Courriel" }).fill(operator.email);
    await desktop.getByLabel("Mot de passe").fill(password);
    await desktop.getByRole("button", { name: "Se connecter" }).click();
    await desktop.getByRole("button", { name: "Utiliser un code de secours", exact: true }).click();
    await desktop.getByLabel("Code de secours", { exact: true }).fill(backupCode);
    await desktop.getByRole("button", { name: "Vérifier le code", exact: true }).click();
    await desktop.waitForURL("**/admin");
    const message = desktop.getByRole("listitem").filter({ hasText: fakeMessage });
    await message.getByRole("button", { name: "Marquer comme traité" }).click();
    await message.getByRole("status").getByText("Statut enregistré.").waitFor();
    await desktop.getByRole("link", { name: "Traités", exact: true }).click();
    await desktop.getByText(fakeMessage, { exact: true }).waitFor();
    const persisted = await pool.query("SELECT processing_status FROM public.contact_messages WHERE id = $1", [id]);
    assert.equal(persisted.rows[0].processing_status, "processed");
    await desktop.getByLabel("Titre", { exact: true }).fill(title);
    await desktop.getByLabel("Texte", { exact: true }).fill("Aperçu fictif du bloc RESIS.");
    await desktop.getByRole("heading", { name: title, exact: true }).waitFor();
    await desktop.getByRole("checkbox", { name: /Afficher sur l’accueil/ }).check();
    await desktop.getByRole("button", { name: "Enregistrer l’annonce" }).click();
    await desktop.getByRole("status").getByText("Annonce enregistrée.").waitFor();
    await desktop.goto(origin + "/");
    await desktop.getByRole("heading", { name: title, exact: true }).waitFor();

    await desktop.goto(origin + "/admin");
    await desktop.getByRole("button", { name: "Se déconnecter" }).click();
    await desktop.waitForURL("**/connexion");
    await desktop.goto(origin + "/admin");
    await desktop.waitForURL("**/connexion?suite=%2Fadmin");
    console.log("Edge : navigation et clavier mobile, connexion, annuaire, admin, annonce, déconnexion.");
  } finally {
    await browser.close();
  }
}

try {
  const member = await provision("Membre", "member");
  const operator = await provision("Gestionnaire", "admin");
  const inactive = await provision("Inactif", "member", false);

  const messages = await pool.query(
    `INSERT INTO public.contact_messages (name,email,subject,message,processing_status)
     VALUES ('Archive fictive','archive@example.test','info',$1,NULL) RETURNING id`, [historical],
  );
  const historicalId = messages.rows[0].id;
  for (const path of ["/", "/activities", "/news", "/governance", "/services", "/contact"]) {
    assert.equal((await get(path)).status, 200);
  }
  assert.equal((await get("/contact.html")).status, 308);
  assert.equal((await get("/api/contact")).status, 405);
  const form = await send("/api/contact", {
    name: "Contact fictif", email: "contact-fictif@example.test", phone: "", region: "",
    subject: "info", message: fakeMessage, website: "",
  });
  assert.equal(form.status, 201);
  const created = await pool.query("SELECT id, processing_status FROM public.contact_messages WHERE message = $1", [fakeMessage]);
  assert.equal(created.rows[0].processing_status, "new");
  const newId = created.rows[0].id;

  for (const path of ["/membres", "/admin"]) {
    const response = await get(path);
    assert.equal(response.status, 307);
    assert.match(response.headers.get("location"), /^\/connexion\?suite=/);
    noStore(response);
  }
  const anonymous = await patch("contact", { id: historicalId, status: "processed" }, "");
  assert.equal(anonymous.status, 401);
  noStore(anonymous);
  assert.equal((await send("/api/auth/sign-up/email", {})).status, 404);
  assert.equal((await send("/api/auth/admin/create-user", {})).status, 404);

  const memberCookie = await login(member, "192.0.2.10");
  const initialAdmin = await login(operator, "192.0.2.11");
  const { cookie: adminCookie, backupCodes } = await enroll(initialAdmin);
  assert.equal((await send("/api/auth/sign-in/email", {
    email: inactive.email, password,
  }, { headers: { ...json, "CF-Connecting-IP": "192.0.2.12" } })).ok, false);

  const memberPage = await get("/membres", memberCookie);
  noStore(memberPage);
  const directory = await memberPage.text();
  assert.ok(directory.includes(member.label) && directory.includes(operator.label));
  assert.ok(!directory.includes(inactive.label) && !directory.includes(member.email));
  const deniedPage = await get("/admin", memberCookie);
  noStore(deniedPage);
  const denied = await deniedPage.text();
  assert.ok(denied.includes("Un accès administrateur est requis.") && !denied.includes(fakeMessage));
  assert.ok((await (await get("/membres", adminCookie)).text()).includes(member.label));
  assert.equal((await patch("contact", { id: historicalId, status: "processed" }, memberCookie)).status, 403);
  assert.equal((await patch("annonce", { action: "reset" }, memberCookie)).status, 403);
  assert.equal((await patch("contact", { id: historicalId, status: "processed" }, adminCookie,
    { "Content-Type": "application/json" })).status, 403);
  assert.equal((await patch("contact", { id: historicalId, status: "unsupported" }, adminCookie)).status, 400);

  const archive = await (await get("/admin?etat=historical", adminCookie)).text();
  assert.ok(archive.includes(historical) && archive.includes("suivi inconnu"));
  assert.equal((await patch("contact", { id: historicalId, status: "processed" }, adminCookie)).status, 200);
  assert.ok((await (await get("/admin?etat=processed", adminCookie)).text()).includes(historical));
  assert.equal((await patch("contact", { id: historicalId, status: "new" }, adminCookie)).status, 200);
  assert.ok((await (await get("/admin", adminCookie)).text()).includes(historical));

  assert.equal((await patch("annonce", { action: "save", title: " ", body: "Texte", visible: true }, adminCookie)).status, 400);
  assert.equal((await patch("annonce", { action: "save", title, body: "Texte fictif", visible: false }, adminCookie)).status, 200);
  assert.ok(!(await (await get("/")).text()).includes(title));
  assert.equal((await patch("annonce", { action: "save", title, body: "Texte fictif", visible: true }, adminCookie)).status, 200);
  assert.ok((await (await get("/")).text()).includes(title));
  assert.equal((await patch("annonce", { action: "reset" }, adminCookie)).status, 200);
  assert.ok(!(await (await get("/")).text()).includes(title));

  await checkBrowser(member, operator, newId, backupCodes[0]);
  assert.equal((await patch("annonce", { action: "reset" }, adminCookie)).status, 200);
  const challenge = await startAdminChallenge(operator, "192.0.2.30");
  assert.equal((await get("/admin", challenge)).status, 307);
  assert.equal((await send("/api/auth/two-factor/disable", { password }, { cookie: adminCookie })).status, 404);
  const backup = await send("/api/auth/two-factor/verify-backup-code",
    { code: backupCodes[1] }, { cookie: challenge });
  assert.equal(backup.status, 204);
  const retryChallenge = await startAdminChallenge(operator, "192.0.2.31");
  const used = await send("/api/auth/two-factor/verify-backup-code",
    { code: backupCodes[1] }, { cookie: retryChallenge });
  assert.equal(used.ok, false);

  const rateStatuses = [];
  const rateIp = `198.51.100.${randomBytes(1)[0] || 1}`;
  for (let attempt = 0; attempt < 6; attempt++) {
    const response = await send("/api/auth/sign-in/email", { email: member.email, password: password + "0" },
      { headers: { ...json, "CF-Connecting-IP": rateIp } });
    rateStatuses.push(response.status);
    if (attempt === 5) assert.ok(Number(response.headers.get("retry-after")) > 0);
  }
  assert.deepEqual(rateStatuses, [401, 401, 401, 401, 401, 429]);

  const logout = await send("/api/auth/sign-out", {}, { cookie: memberCookie });
  assert.equal(logout.status, 204);
  assert.equal((await get("/membres", memberCookie)).status, 307);

  await pool.query('UPDATE public.resis_auth_session SET "expiresAt" = now() - interval \'1 minute\' WHERE "userId" = $1', [operator.id]);
  assert.equal((await get("/admin", adminCookie)).status, 307);
  assert.equal((await patch("contact", { id: historicalId, status: "processed" }, adminCookie)).status, 401);

  const memberLater = await login(member, "192.0.2.13");
  await pool.query("UPDATE public.resis_member_profiles SET active = false WHERE user_id = $1", [member.id]);
  assert.ok((await (await get("/membres", memberLater)).text()).includes("Ce compte n’a pas accès à l’annuaire"));
  console.log("HTTP et PostgreSQL : accès, cache privé, CSRF, inscription fermée, limite, révocation, expiration, suivi et annonce vérifiés.");
} finally {
  await pool.end();
}
