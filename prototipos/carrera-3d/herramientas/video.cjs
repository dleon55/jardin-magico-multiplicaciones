// Graba el prototipo cuadro por cuadro (1/30 s cada uno) y arma el video con ffmpeg.
const { chromium } = require("playwright"); const fs = require("fs"); const { execFileSync } = require("child_process");
(async () => { const [url, dir, n = "240", w = "390", h = "844"] = process.argv.slice(2);
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1.5 }); p.on("pageerror", (e) => console.log("ERR", e.message));
  await p.goto(url); await p.waitForFunction(() => window.LISTO === true, null, { timeout: 90000 }); await p.waitForTimeout(1500);
  for (let i = 0; i < +n; i++) { await p.evaluate(() => window.avanzar()); await p.screenshot({ path: `${dir}/c${String(i).padStart(4, "0")}.jpg`, type: "jpeg", quality: 88 }); }
  console.log(JSON.stringify(await p.evaluate(() => window.medir()))); await b.close(); })();
