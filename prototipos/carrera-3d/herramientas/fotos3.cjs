const { chromium } = require("playwright"); const { execSync } = require("child_process");
(async () => { const [url, sal, ...ns] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }); p.on("pageerror", (e) => console.log("ERR " + e.message));
  await p.goto(url); await p.waitForFunction(() => window.LISTO === true, null, { timeout: 100000 }); await p.waitForTimeout(1200); let k = 0;
  for (const n of ns) { for (let i = 0; i < +n; i++) await p.evaluate(() => window.avanzar()); await p.screenshot({ path: `/tmp/g_${k++}.png` }); }
  await b.close(); execSync(`ffmpeg -loglevel error -y ${ns.map((_, i) => `-i /tmp/g_${i}.png`).join(" ")} -filter_complex "hstack=${ns.length}" ${sal}`); })();
