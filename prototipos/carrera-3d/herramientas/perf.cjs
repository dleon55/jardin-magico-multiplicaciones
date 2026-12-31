const { chromium } = require("playwright");
(async () => { const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const e = []; p.on("pageerror", (x) => e.push(x.message));
  await p.goto("http://localhost:4311/?auto&paso"); await p.waitForFunction(() => window.LISTO === true, null, { timeout: 100000 });
  const r = []; await p.evaluate(() => window.avanzar()); r.push(await p.evaluate(() => window.medir().tri));
  await p.evaluate(() => { window.bajarCalidad(); window.avanzar(); }); r.push(await p.evaluate(() => window.medir().tri));
  await p.evaluate(() => { window.bajarCalidad(); window.avanzar(); }); r.push(await p.evaluate(() => window.medir().tri));
  console.log(JSON.stringify(r), e); await b.close(); })();
