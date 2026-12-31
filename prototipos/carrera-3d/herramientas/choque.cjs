const { chromium } = require("playwright");
(async () => { const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: 200, height: 300 } }); p.on("pageerror", (e) => console.log("ERR " + e.message));
  await p.goto("http://localhost:4311/?auto=choca&paso&calidad=baja"); await p.waitForFunction(() => window.LISTO === true, null, { timeout: 100000 });
  let visto = null, bomba = null, golpe = null;
  for (let i = 0; i < 900 && !golpe; i++) { const r = await p.evaluate(() => { window.avanzar(); const o = window.JUEGO.obstaculos(), c = o.find((x) => x.falta > 0 && x.falta < 9); if (c) window.JUEGO.elegirCarril(c.carril); return { o, e: window.JUEGO.estado() }; });
    if (r.o.length && !visto) visto = r.o; const bb = r.o.find((x) => x.bomba && x.y > 3); if (bb && !bomba) bomba = bb; if (r.e.invulnerable > 0) golpe = r.e; }
  console.log(JSON.stringify({ visto, bomba, golpe })); await b.close(); })();
