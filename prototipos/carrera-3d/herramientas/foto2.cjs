const { chromium } = require("playwright");
(async () => { const [url, sal, n = "60", w = "390", h = "844"] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1.5 }); const errs = []; p.on("pageerror", (e) => errs.push("ERR " + e.message)); p.on("requestfailed", (q) => errs.push("RED " + q.url().slice(0, 90)));
  await p.goto(url); await p.waitForFunction(() => window.LISTO === true, null, { timeout: 100000 }).catch(() => console.log("NO CARGÓ")); await p.waitForTimeout(1500);
  for (let i = 0; i < +n; i++) await p.evaluate(() => window.avanzar()); await p.screenshot({ path: sal });
  console.log(JSON.stringify(await p.evaluate(() => window.medir())), errs.slice(0, 5)); await b.close(); })();
