// Parcours de recette. Exécuter avec des comptes éphémères, jamais en production.
import { createRequire } from "node:module";
import { base32 } from "@better-auth/utils/base32";
import { createOTP } from "@better-auth/utils/otp";
import assert from "node:assert/strict";
import fs from "node:fs";
import { randomBytes } from "node:crypto";

export async function verify(origin, accounts, dir) {
  assert(
    [
      "https://espace-prive.resis-canada.pages.dev",
      "http://127.0.0.1:3178",
    ].includes(origin),
  );
  const release =
    origin === "http://127.0.0.1:3178" &&
    process.env.RESIS_LOCAL_RELEASE === "1";
  const { chromium } = createRequire(import.meta.url)(
    process.env.RESIS_PLAYWRIGHT_PATH,
  );
  const browser = await chromium.launch({
    executablePath: process.env.RESIS_PLAYWRIGHT_EXE,
    headless: true,
  });
  fs.mkdirSync(dir, { recursive: true });
  const desktop = { width: 1440, height: 990 },
    mobile = { width: 390, height: 844 };
  const run = randomBytes(3).toString("hex");
  const button = (p, name) => p.getByRole("button", { name, exact: true });
  const label = (p, name) => p.getByLabel(name, { exact: true });
  const heading = (p, name) => p.getByRole("heading", { name, exact: true });
  const link = (p, name) => p.getByRole("link", { name, exact: true });
  const go = async (p, path) => {
    if (p.url().split("#")[0] === (origin + path).split("#")[0])
      await p.reload();
    else await p.goto(origin + path, { waitUntil: "domcontentloaded" });
    await p.waitForLoadState("load");
    await p.waitForTimeout(480);
  };
  async function shot(p, name) {
    await p.waitForTimeout(400);
    const width = await p.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    assert(width < 2, "débordement " + name + " " + width);
    await p.screenshot({
      path: dir + "/" + name + ".png",
      animations: "disabled",
    });
  }
  const page = async (viewport) => {
    const p = await browser.newPage({
      viewport,
      reducedMotion: "reduce",
      locale: "fr-CA",
    });
    p.setDefaultTimeout(13000);
    p.on("pageerror", (e) => console.log("page error", e.name));
    p.on("response", (r) => {
      if (r.status() >= 400 && r.url().startsWith(origin + "/api/"))
        console.log(
          "API",
          new URL(r.url()).pathname.split("/").slice(0, 4).join("/"),
          r.status(),
        );
    });
    return p;
  };
  const post = async (p, path, data) =>
    p.request.post(origin + path, { headers: { origin }, data });
  const change = async (p, control) => {
    const w = p.waitForResponse((r) => r.url() === origin + "/api/atelier");
    await control.click();
    const response = await w;
    if (!response.ok())
      console.log(
        "op rejected",
        response.status(),
        (await response.json().catch(() => ({}))).error,
      );
    assert.equal(response.status(), 200);
    await p.waitForEvent("domcontentloaded", { timeout: 1700 }).catch(() => {});
    await p.locator("#atelier > [role=status]").waitFor();
    await p.waitForTimeout(240);
  };
  async function login(p, account, admin) {
    const destination = admin ? "/admin" : "/membres";
    await go(p, destination);
    assert.equal(new URL(p.url()).pathname, "/connexion");
    await label(p, "Courriel").fill(account.email);
    await label(p, "Mot de passe").fill(account.password);
    await button(p, "Se connecter").click();
    if (admin) {
      await label(p, "Confirmer le mot de passe").fill(account.password);
      assert.equal(
        (await post(p, "/api/atelier", { action: "draft" })).status(),
        403,
      );
      await button(p, "Configurer le second facteur").click();
      // Facteur éphémère généré par le seul compte de recette, jamais écrit ni photographié.
      const generator = createOTP(
        base32.decode(await p.locator("main code").innerText()),
      );
      await label(p, "Code à six chiffres").fill(await generator.totp());
      await button(p, "Vérifier le code").click();
    }
    await p.waitForURL(origin + destination);
    await p.waitForLoadState("load");
    await p.waitForTimeout(400);
  }
  try {
    const visitor = await page(mobile),
      member = await page(mobile),
      admin = await page(desktop);
    await go(visitor, "/membres");
    assert.equal(new URL(visitor.url()).pathname, "/connexion");
    assert.equal(
      (await post(visitor, "/api/atelier", { action: "draft" })).status(),
      401,
    );
    console.log("VISITEUR OK");
    await login(member, accounts.member, false);
    assert.equal(await link(member, "Administration").count(), 0);
    assert.equal(
      await member
        .locator("main")
        .getByText(/@example.test/)
        .count(),
      0,
    );
    await shot(member, "annuaire-mobile");
    await member.setViewportSize(desktop);
    await shot(member, "annuaire-bureau");
    assert.equal(
      (await post(member, "/api/atelier", { action: "draft" })).status(),
      403,
    );
    await go(member, "/admin?vue=members");
    await member.getByText(/accès administrateur est requis/).waitFor();
    console.log("MEMBRE OK");
    await login(admin, accounts.admin, true);
    await heading(admin, "Demandes reçues").waitFor();
    console.log("MFA OK");
    if (!process.env.SECOND_HALF) {
      await go(visitor, "/contact");
      const form = visitor.locator(".contact-form");
      await form.locator("[name=name]").fill("Recette fictive");
      await form
        .locator("[name=email]")
        .fill("contact-" + run + "@example.test");
      await form.locator("[name=subject]").selectOption("info");
      await form
        .locator("[name=message]")
        .fill("Question de démonstration " + run);
      const contact = visitor.waitForResponse(
        (r) => r.url() === origin + "/api/contact",
      );
      await button(visitor, "Envoyer le message").click();
      assert.equal((await contact).status(), 201);
      await go(admin, "/admin");
      const message = admin.getByRole("listitem").filter({ hasText: run });
      await button(message, "Marquer comme traité").click();
      await message.getByText("Statut enregistré.").waitFor();
      await link(admin, "Traités").click();
      await button(message, "Marquer comme nouveau").waitFor();
      console.log("CONTACT OK");
      await go(admin, "/admin?vue=registre");
      assert.equal(admin.url(), origin + "/admin?vue=members");
      assert.equal(await link(admin, "Registre sans accès").count(), 0);
      const list = admin.locator("#member-list");
      await list.getByText("Avec accès", { exact: true }).first().waitFor();
      const imported = list
        .locator("article")
        .filter({ hasNot: button(admin, "Modifier") });
      const importedCount = await imported.count();
      if (importedCount) {
        await list.getByRole("button", { name: /^Sans accès/ }).click();
        assert.equal(await imported.count(), importedCount);
        assert.equal(
          await imported.getByText("Sans accès", { exact: true }).count(),
          importedCount,
        );
        await list.getByRole("button", { name: /^Avec accès/ }).click();
        assert.equal(await imported.count(), 0);
        await list.getByRole("button", { name: /^Tous/ }).click();
      }
      await shot(admin, "gestion-bureau");
      const newName = "Profil fictif " + run;
      await label(admin, "Nom d’affichage").fill(newName);
      await label(admin, "Fonction approuvée").fill("Médiation");
      await label(
        admin,
        release ? "Courriel de connexion" : "Courriel de test",
      ).fill(run + (release ? "@example.org" : "@example.test"));
      await admin.locator("[name=pw]").fill(randomBytes(25).toString("hex"));
      await admin.locator("[name=active]").check();
      await change(admin, button(admin, "Enregistrer le profil"));
      await go(member, "/membres");
      await heading(member, newName).waitFor();
      for (const active of [false, true, false]) {
        await admin.getByRole("searchbox").fill(newName);
        await button(
          admin.locator("article").filter({ hasText: newName }),
          "Modifier",
        ).click();
        await admin.locator("[name=active]").setChecked(active);
        await change(admin, button(admin, "Enregistrer le profil"));
        const updated = list.locator("article").filter({ hasText: newName });
        await updated
          .getByText(active ? "Avec accès" : "Sans accès", { exact: true })
          .waitFor();
        assert.equal(
          await updated.getByText(/Compte suspendu/).count(),
          Number(!active),
        );
        await go(member, "/membres");
        assert.equal(await heading(member, newName).count(), Number(active));
      }
      assert.equal(
        (
          await post(admin, "/api/atelier", {
            action: "profile",
            id: accounts.admin.id,
            name: "Test",
            active: false,
          })
        ).status(),
        400,
      );
      console.log("PROFILS OK");
    }
    const record = (p, name) =>
      p.locator("#atelier article").filter({ hasText: name });
    for (const [section, path, title, header] of [
      ["Page Actualités", "/news", "Nouvelles du réseau", true],
      ["Actualités", "/news", "Rencontre de quartier", false],
      ["Page Activités", "/activities", "Rendez-vous solidaires", true],
      ["Activités", "/activities", "Atelier découverte", false],
      ["Annonces", "/", "Invitation des bénévoles", false],
    ]) {
      if (process.env.SECOND_HALF && section !== "Annonces") continue;
      const name = title + " · " + run;
      await go(admin, "/admin?vue=editor");
      await button(admin, section).click();
      await label(admin, header ? "Grand titre" : "Titre").fill(name);
      await admin
        .locator("#composer textarea")
        .first()
        .fill(
          "Démonstration fictive du réseau RESIS. Retrouvons-nous pour une matinée de partage à Victoriaville.",
        );
      if (header) {
        await admin.locator("#composer summary").click();
        await admin
          .locator("#composer details textarea")
          .fill("Rubrique de démonstration " + run);
      }
      await change(admin, button(admin, "Enregistrer le brouillon"));
      await go(visitor, path);
      assert.equal(await heading(visitor, name).count(), 0);
      const article = record(admin, name);
      await change(admin, button(article, "Publier"));
      await go(visitor, path);
      await heading(visitor, name).waitFor();
      if (header) {
        await heading(visitor, "Rubrique de démonstration " + run).waitFor();
        await shot(
          visitor,
          section === "Page Actualités"
            ? "titre-actualites"
            : "titre-activites",
        );
      }
      if (!header && section === "Actualités") {
        await shot(visitor, "actualites-mobile");
        await shot(admin, "publications-bureau");
      }
      if (release || section !== "Annonces") {
        await change(admin, button(article, "Retirer"));
        await go(visitor, path);
        assert.equal(await heading(visitor, name).count(), 0);
      }
      console.log(section, "OK");
    }
    await admin.setViewportSize(mobile);
    await go(admin, "/admin?vue=documents");
    const title = "Compte rendu fictif " + run;
    const pdf = await browser.newPage();
    await pdf.setContent("<h1>Document fictif RESIS</h1><p>" + run + "</p>");
    const buffer = await pdf.pdf();
    await pdf.close();
    await label(admin, "Titre").fill(title);
    await label(admin, "Date du document").fill("2026-11-01");
    await label(admin, "Catégorie").fill("Procès-verbal");
    await label(admin, "Version").fill("v1");
    await admin.locator("input[type=file]").setInputFiles({
      name: "fictif.pdf",
      mimeType: "application/pdf",
      buffer,
    });
    await admin.locator("[name=internal]").check();
    await change(admin, button(admin, "Enregistrer le brouillon"));
    const card = record(admin, title);
    const draft = await card.locator("a").getAttribute("href");
    const url = origin + draft.split("?")[0];
    assert.equal((await visitor.request.get(url)).status(), 404);
    assert.equal((await member.request.get(origin + draft)).status(), 404);
    assert.equal(await button(card, "Publier").count(), 0);
    await button(card, "Modifier").click();
    await admin.locator("[name=internal]").uncheck();
    await change(admin, button(admin, "Enregistrer le brouillon"));
    assert.equal((await visitor.request.get(url)).status(), 404);
    await change(admin, button(card, "Publier"));
    await shot(admin, "documents-mobile");
    await go(visitor, "/governance#documents");
    const dl = visitor.waitForEvent("download");
    await link(
      visitor.locator("article").filter({ hasText: title }),
      "Télécharger le PDF",
    ).click();
    const download = await dl;
    assert(buffer.equals(fs.readFileSync(await download.path())));
    await button(card, "Remplacer").click();
    await label(admin, "Version").fill("v2");
    await change(admin, button(admin, "Enregistrer le brouillon"));
    assert.equal((await visitor.request.get(url)).status(), 200);
    await change(admin, button(card.filter({ hasText: "v2" }), "Publier"));
    assert.equal((await visitor.request.get(url)).status(), 404);
    const replacement = await card
      .filter({ hasText: "v2" })
      .locator("a")
      .getAttribute("href");
    await change(admin, button(card.filter({ hasText: "v2" }), "Retirer"));
    assert.equal(
      (await visitor.request.get(origin + replacement.split("?")[0])).status(),
      404,
    );
    await go(visitor, "/governance#documents");
    assert.equal(await heading(visitor, title).count(), 0);
    console.log("PDF OK");
    if (release) {
      await go(visitor, "/news");
      assert.equal(await visitor.locator("#abonnement").count(), 0);
      assert.equal(
        (
          await post(visitor, "/api/abonnement", {
            action: "subscribe",
            email: "demo@example.test",
            consent: true,
          })
        ).status(),
        403,
      );
      assert.equal(await link(admin, "Courriels").count(), 0);
      console.log("SIMULATION DÉSACTIVÉE OK");
    } else {
      const address = run + "@example.test",
        out = "out-" + address;
      assert.equal(
        (
          await post(visitor, "/api/abonnement", {
            action: "subscribe",
            email: "sans-" + address,
            consent: false,
          })
        ).status(),
        400,
      );
      for (const target of [out, address, address]) {
        await go(visitor, "/news#abonnement");
        await label(visitor, "Courriel fictif").fill(target);
        await visitor.locator("[name=optin]").check();
        await button(visitor, "Je m’abonne").click();
        await link(visitor, "Se désabonner").waitFor();
        if (target === out) {
          await link(visitor, "Se désabonner").click();
          await button(visitor, "Confirmer le désabonnement").click();
          await visitor.getByText(/a été prise en compte/).waitFor();
        }
      }
      await go(admin, "/admin?vue=mail");
      await admin
        .locator("#atelier select")
        .selectOption({ label: "Invitation des bénévoles · " + run });
      await admin.locator("#atelier input[type=checkbox]").check();
      await change(admin, button(admin, "Simuler l’envoi"));
      const sent = record(admin, "Invitation des bénévoles · " + run);
      assert.equal(await sent.getByText(address, { exact: true }).count(), 1);
      assert.equal(await sent.getByText(out, { exact: true }).count(), 0);
      assert.equal(
        await sent.getByText("sans-" + address, { exact: true }).count(),
        0,
      );
      await sent.first().scrollIntoViewIfNeeded();
      await shot(admin, "courriels-mobile");
      await go(admin, "/admin?vue=editor");
      await button(admin, "Annonces").click();
      await change(
        admin,
        button(record(admin, "Invitation des bénévoles · " + run), "Retirer"),
      );

      console.log("CONSENTEMENT OK");
    }
    for (const [size, name] of [
      [desktop, "bureau"],
      [mobile, "mobile"],
    ]) {
      await visitor.setViewportSize(size);
      let tiles = 0;
      visitor.on("response", (r) => {
        if (r.url().startsWith("https://tile.openstreetmap.org/") && r.ok())
          tiles++;
      });
      await go(visitor, "/contact");
      await visitor.locator("#regions-map canvas").first().waitFor();
      await visitor.locator(".map-section").scrollIntoViewIfNeeded();
      await visitor
        .locator("#regions-map")
        .evaluate((e) => e.scrollIntoView({ block: "center" }));
      await visitor.waitForTimeout(1700);
      await visitor.locator(".ol-attribution a").first().waitFor();
      assert(
        (
          await link(visitor, "Obtenir l’itinéraire").getAttribute("href")
        ).includes("Victoriaville"),
      );
      await shot(visitor, "carte-" + name);
      await button(visitor, "Zoomer sur Montréal").click();
      await visitor
        .locator(".map-container [role=status]")
        .filter({ hasText: "Montréal" })
        .waitFor();
      console.log("CARTE", name, tiles);
    }
  } finally {
    await browser.close();
  }
}
