const { chromium } = require("playwright"); const { execSync } = require("child_process");
(async () => { const [sal, previos = "20", salto = "2"] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const pg = await b.newPage({ viewport: { width: 1040, height: 760 } }); pg.on("pageerror", (e) => console.log("ERR", e.message));
  await pg.goto("http://localhost:4311/?paso&vista=lado&calidad=baja" + (process.argv[5] || "")); await pg.waitForFunction(() => window.LISTO === true, null, { timeout: 100000 });
  await pg.evaluate(() => { document.getElementById("hud").style.display = "none"; }); for (let i = 0; i < +previos; i++) await pg.evaluate(() => window.avanzar());
  for (let k = 0; k < 8; k++) { for (let i = 0; i < +salto; i++) await pg.evaluate(() => window.avanzar()); await pg.screenshot({ path: `/tmp/s_${k}.png`, clip: { x: 260, y: 260, width: 520, height: 300 } }); }
  await b.close(); execSync(`ffmpeg -loglevel error -y ${[...Array(8)].map((_, k) => `-i /tmp/s_${k}.png`).join(" ")} -filter_complex "${[...Array(8)].map((_, k) => `[${k}]`).join("")}xstack=inputs=8:layout=${[...Array(8)].map((_, k) => `${(k % 4) * 520}_${Math.floor(k / 4) * 300}`).join("|")}" ${sal}`); })();
