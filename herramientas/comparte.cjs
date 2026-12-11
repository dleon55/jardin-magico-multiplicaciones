// Arma lo que usa docs/comparte.html: el código QR del juego (medios/qr-juego.svg,
// dibujado con js/qr.js) y la imagen vertical para estados de WhatsApp
// (medios/estado-whatsapp.jpg, 1080 × 1920), con una captura del juego.
//
//   node herramientas/comparte.cjs        (necesita playwright; CHROMIUM_RUTA si hace falta)
const fs = require("fs"), vm = require("vm"), path = require("path");
const { chromium } = require("playwright");
const RAIZ = path.join(__dirname, "..");
const ctx = { TextEncoder }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(RAIZ, "js/qr.js"), "utf8") + "\nthis.svgQR = svgQR;", ctx);
const URL_ = "https://dleon55.github.io/jardin-magico-multiplicaciones/";
const qr = ctx.svgQR(URL_);
fs.writeFileSync(path.join(RAIZ, "medios/qr-juego.svg"), qr.startsWith("<svg") && !qr.includes("xmlns") ? qr.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"') : qr);

const captura = "data:image/jpeg;base64," + fs.readFileSync(path.join(RAIZ, "medios/pres-partida.jpg")).toString("base64");
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;width:1080px;height:1920px;font-family:system-ui,sans-serif;background:linear-gradient(170deg,#14532d,#0f766e);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:110px 80px 100px;box-sizing:border-box}
h1{font-size:118px;line-height:1;margin:0;font-weight:900;text-align:center}
.lema{font-size:52px;font-weight:700;margin:24px 0 0;text-align:center;color:#ecfdf5}
.telefono{width:470px;border-radius:52px;border:14px solid #052e16;overflow:hidden;box-shadow:0 30px 60px rgba(0,0,0,.35);background:#fff}
.telefono img{display:block;width:100%;height:640px;object-fit:cover;object-position:top}
.sellos{display:flex;flex-wrap:wrap;justify-content:center;gap:18px;font-size:40px;font-weight:800}
.sellos span{border:3px solid rgba(255,255,255,.6);border-radius:999px;padding:8px 30px}
.qr{display:flex;align-items:center;gap:40px;background:#fff;color:#14532d;border-radius:40px;padding:30px 44px}
.qr svg{width:260px;height:260px;flex:none}
.qr p{margin:0;font-size:44px;font-weight:800;line-height:1.2;max-width:420px}
</style></head><body>
<div><h1>Lumi y las tablas</h1><p class="lema">Aprende las tablas de multiplicar jugando</p></div>
<div class="telefono"><img src="${captura}" alt=""></div>
<div class="sellos"><span>Gratis</span><span>Sin anuncios</span><span>Sin cuentas</span></div>
<div class="qr">${qr}<p>Apunta la cámara y juega</p></div>
</body></html>`;

(async () => {
  const b = await chromium.launch(process.env.CHROMIUM_RUTA ? { executablePath: process.env.CHROMIUM_RUTA } : {});
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(RAIZ, "medios/estado-whatsapp.jpg"), type: "jpeg", quality: 82 });
  await b.close();
  console.log("medios/qr-juego.svg y medios/estado-whatsapp.jpg");
})();
