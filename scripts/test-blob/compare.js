/* eslint-disable @typescript-eslint/no-require-imports -- script de test hors application (Playwright global, CommonJS) */
const { chromium } = require("playwright");
const [a, b, tokA, tokB] = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch();
  const grab = async (base, token, path) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    if (token) await ctx.addCookies([{ name: "rs_suivi", value: token, url: base }]);
    const p = await ctx.newPage();
    await p.goto(base + path, { waitUntil: "networkidle" });
    await p.waitForTimeout(400);
    const t = (await p.locator("body").innerText()).replace(/\s+/g, " ").replace(/RS-[A-Z0-9]{4}-[A-Z0-9]{4}/g, "RS-CODE");
    await ctx.close(); return t;
  };
  let same = 0;
  for (const path of ["/mon-suivi/espace", "/mon-suivi/espace/dossier", "/mon-suivi/espace/gains", "/mon-suivi/espace/parrainer", "/mon-suivi/espace/offres", "/mon-suivi/espace/compte", "/mon-suivi", "/"]) {
    const [x, y] = [await grab(a, tokA, path), await grab(b, tokB, path)];
    if (x === y) { same++; console.log("identique ", path, `(${x.length} caractères)`); }
    else { console.log("DIFFÉRENT ", path); const i = [...x].findIndex((c, k) => c !== y[k]); console.log("  avant :", x.slice(Math.max(0,i-80), i+120)); console.log("  après :", y.slice(Math.max(0,i-80), i+120)); }
  }
  console.log(`${same}/8 écrans identiques`);
  await browser.close();
})();
