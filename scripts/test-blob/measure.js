/* eslint-disable @typescript-eslint/no-require-imports -- script de test hors application (Playwright global, CommonJS) */
// measure.js <base> <logfile> <sessionToken> : compte les opérations Blob par écran et par action.
const fs = require("fs");
const { chromium } = require("playwright");
const [base, logFile, token] = process.argv.slice(2);
const count = () => {
  const raw = fs.existsSync(logFile) ? fs.readFileSync(logFile, "utf8") : ""; if (process.env.DETAIL) console.log(raw.split("\n").filter(l=>l.startsWith("list")).join(" | "));
  const lines = fs.existsSync(logFile) ? fs.readFileSync(logFile, "utf8").trim().split("\n").filter(Boolean) : [];
  fs.writeFileSync(logFile, "");
  const c = {};
  for (const l of lines) { const op = l.split("\t")[0]; c[op] = (c[op] || 0) + 1; }
  return c;
};
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  // 1. Demande de code, adresse inconnue (anonyme)
  await page.goto(base + "/mon-suivi", { waitUntil: "networkidle" }); count();
  await page.fill('input[type="email"]', "inconnu@example.com");
  await page.click('button[type="submit"]');
  await page.waitForSelector("text=Si cette adresse a servi", { timeout: 15000 });
  await page.waitForTimeout(500);
  console.log("code adresse inconnue      ", JSON.stringify(count()));
  // 2. Écrans de l'espace, connecté
  await ctx.addCookies([{ name: "rs_suivi", value: token, url: base }]);
  for (const s of ["", "/dossier", "/gains", "/parrainer", "/offres", "/compte"]) {
    count();
    await page.goto(base + "/mon-suivi/espace" + s, { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    const ok = (await page.locator("body").innerText()).includes("Client A");
    console.log(("espace" + s).padEnd(27), JSON.stringify(count()), ok ? "" : "⚠ nom absent", page.url().includes("/espace") ? "" : "⚠ redirigé");
  }
  // 3. Écriture puis réaffichage : création du code de parrainage
  await page.goto(base + "/mon-suivi/espace/parrainer", { waitUntil: "networkidle" }); count();
  await page.click("text=Créer mon code de parrainage");
  await page.waitForSelector("text=Votre code", { state: "attached", timeout: 15000 });
  await page.waitForTimeout(800);
  const code = await page.locator(".rs-ticket-body .tnum").innerText();
  console.log("créer code parrainage      ", JSON.stringify(count()), "code affiché :", code.trim());
  console.log("erreurs page :", errs.length ? errs : "aucune");
  await browser.close();
})().catch((e) => { console.error("ÉCHEC", e.message); process.exit(1); });
