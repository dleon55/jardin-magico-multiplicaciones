const { chromium } = require("playwright"); const { execSync } = require("child_process");
(async () => { const [sal, vista = "lado", p = "{}", fases = "0,45,90,135,180,225,270,315"] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const pg = await b.newPage({ viewport: { width: 560, height: 360 } }); const errs = []; pg.on("pageerror", (e) => errs.push(e.message)); pg.on("console", (m) => { if (m.type() === "error") errs.push(m.text().slice(0, 200)); });
  const fs = fases.split(","); let i = 0;
  await pg.goto(`http://localhost:4311/droma.html?vista=${vista}&${p}`); await pg.waitForFunction(() => window.LISTO === true, null, { timeout: 90000 });
  for (const f of fs) { await pg.evaluate((f) => window.pose(+f), f); await pg.waitForTimeout(150); await pg.screenshot({ path: `/tmp/f_${i++}.png` }); }
  console.log(JSON.stringify(await pg.evaluate(() => [window.SUELTOS, window.HUESOS])), errs.slice(0, 5)); await b.close();
  execSync(`ffmpeg -loglevel error -y ${fs.map((_, k) => `-i /tmp/f_${k}.png`).join(" ")} -filter_complex "${fs.map((_, k) => `[${k}]`).join("")}xstack=inputs=${fs.length}:layout=${fs.map((_, k) => `${(k % 4) * 560}_${Math.floor(k / 4) * 360}`).join("|")}" ${sal}`); })();
