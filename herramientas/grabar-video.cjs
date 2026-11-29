// Graba los videos de promoción: el juego de verdad, recorrido por un guion, con rótulos encima.
//
//   node herramientas/grabar-video.cjs vertical    [carpeta]   un minuto, 720 × 1280 (teléfono, redes)
//   node herramientas/grabar-video.cjs horizontal  [carpeta]   un minuto, 1280 × 720 (proyector, YouTube)
//   node herramientas/grabar-video.cjs familias    [carpeta]   veinte segundos, 720 × 1280
//
// Necesita el servidor de pruebas en marcha (node pruebas/servidor.mjs) y Playwright con Chromium
// (su ruta, en CHROMIUM_RUTA). Deja <carpeta>/<variante>.webm; para MP4:
//   ffmpeg -i vertical.webm -c:v libx264 -crf 27 -pix_fmt yuv420p -movflags +faststart -r 25 vertical.mp4
// Sin sonido: el navegador no graba audio. Los nombres que salen son inventados.
// Si falla con «Video rendering requires ffmpeg», el Playwright del proyecto no trae grabador:
// copia este archivo fuera del repositorio y ejecútalo allí, para que use el Playwright del sistema.
//
// El video se graba al tamaño de la ventana. Para que el juego se vea como en un teléfono y llene
// el cuadro, la página lleva zoom (la primera grabación, sin él, dejó el juego en un cuarto del cuadro).
const { chromium } = require("playwright");
const fs = require("fs"), os = require("os"), path = require("path");

const VARIANTES = { vertical: { ancho: 720, alto: 1280, zoom: 2 }, horizontal: { ancho: 1280, alto: 720, zoom: 1.5 }, familias: { ancho: 720, alto: 1280, zoom: 2 } };
const variante = process.argv[2] || "vertical";
const carpeta = path.resolve(process.argv[3] || os.tmpdir());
const BASE = process.env.BASE || "http://localhost:4173/jardin-magico-multiplicaciones/";
if (!VARIANTES[variante]) { console.error(`Variantes: ${Object.keys(VARIANTES).join(", ")}`); process.exit(1); }
const { ancho, alto, zoom } = VARIANTES[variante];

(async () => {
  const temporal = fs.mkdtempSync(path.join(os.tmpdir(), "video-"));
  const b = await chromium.launch(process.env.CHROMIUM_RUTA ? { executablePath: process.env.CHROMIUM_RUTA } : {});
  const c = await b.newContext({ viewport: { width: ancho, height: alto }, recordVideo: { dir: temporal, size: { width: ancho, height: alto } },
    storageState: { cookies: [], origins: [{ origin: new URL(BASE).origin, localStorage: [{ name: "jardin:guia", value: "1" }, { name: "jardin:ajustes", value: JSON.stringify({ voz: false, musica: false, efectos: false, candado: false }) }] }] } });
  const p = await c.newPage();
  const espera = (ms) => p.waitForTimeout(ms);
  const rotulo = (texto) => p.evaluate((t) => window.rotulo(t), texto);
  const tarjeta = (html) => p.evaluate((h) => window.tarjeta(h), html);
  const bajar = (y) => p.evaluate((y) => window.scrollTo({ top: y, behavior: "smooth" }), y);
  const aLaVista = (selector, donde = "start") => p.evaluate(([s, d]) => document.querySelector(s).scrollIntoView({ block: d, behavior: "smooth" }), [selector, donde]);

  await p.goto(BASE);
  await p.addStyleTag({ content: `html{zoom:${zoom}}
    #rotulo{position:fixed;left:0;right:0;bottom:0;z-index:99999;pointer-events:none;background:linear-gradient(transparent,rgba(20,83,45,.92) 35%);color:#fff;font:800 19px/1.25 system-ui,sans-serif;text-align:center;padding:38px 16px 18px;transition:opacity .35s;text-shadow:0 1px 3px rgba(0,0,0,.5)}
    #tarjeta{position:fixed;inset:0;z-index:100000;pointer-events:none;background:linear-gradient(160deg,#14532d,#0f766e);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:24px;transition:opacity .5s;font-family:system-ui,sans-serif}
    #tarjeta h1{font-size:34px;line-height:1.15;font-weight:900;margin:0} #tarjeta p{font-size:19px;font-weight:700;margin:0;opacity:.95} #tarjeta .u{font-size:14px;font-weight:700;background:#fff;color:#14532d;border-radius:999px;padding:8px 14px;margin-top:10px}
    #tarjeta .l{width:120px;height:120px}` });
  await p.evaluate(() => {
    const r = document.createElement("div"); r.id = "rotulo"; r.style.opacity = "0"; document.body.append(r);
    const t = document.createElement("div"); t.id = "tarjeta"; document.body.append(t);
    window.rotulo = (x) => { r.style.opacity = x ? "1" : "0"; if (x) r.textContent = x; };
    window.tarjeta = (html) => { t.style.opacity = html ? "1" : "0"; if (html) t.innerHTML = html; };
    window.__lumi = document.querySelector(".lumi-caja svg")?.outerHTML ?? "";
  });

  /** Responde la pregunta en pantalla, bien o mal, eligiendo o escribiendo según toque. */
  const responder = async (bien) => {
    if (await p.locator("#opt-0").isVisible()) {
      const i = await p.evaluate((bien) => { const ok = [0, 1, 2, 3].findIndex((k) => Number(document.getElementById(`opt-${k}`).dataset.valor) === correctAnswer); return bien ? ok : (ok + 1) % 4; }, bien);
      await p.click(`#opt-${i}`, { force: true });
    } else {
      const r = await p.evaluate(() => correctAnswer);
      await p.keyboard.type(String(bien ? r : r + 1), { delay: 260 });
      await espera(400);
      await p.keyboard.press("Enter");
    }
  };
  const portada = async (ms) => { await tarjeta(`<div class="l">${await p.evaluate(() => window.__lumi)}</div><h1>Jardín Mágico de las Multiplicaciones</h1><p>Aprende las tablas jugando</p>`); await espera(ms); await tarjeta(""); await espera(600); };
  const cierre = async (ms) => { await rotulo(""); await tarjeta(`<div class="l">${await p.evaluate(() => window.__lumi)}</div><h1>Gratis · Sin publicidad<br>Sin cuentas</h1><p>Funciona en teléfono, tableta y computadora,<br>también sin internet</p><div class="u">dleon55.github.io/jardin-magico-multiplicaciones</div>`); await espera(ms); };
  /** Entra con un nombre y deja un jardín ya avanzado, para que el mundo se vea vivo. */
  const entrar = async (teclear) => {
    if (teclear) { await p.click("#player-name"); await p.type("#player-name", "Sofía", { delay: 220 }); await espera(900); }
    else await p.fill("#player-name", "Sofía");
    await p.evaluate(() => { almacen.guardar("diagnostico", "saltado"); saveNameAndGo(); sembrarJardinDeEjemplo(); cargarPerfilActual(); mostrarPantalla("screen-selector"); });
  };
  const grupoDeEjemplo = () => p.evaluate(() => {
    const k = (t, f, d, cu) => codigoDeAvance({ tablas: t, flores: f, dias: d, cuesta: cu, fecha: hoy() });
    agregarAlGrupo("Beto", k([2, 2, 2, 2, 2, 1, 0, 0, 0], 31, 9, [[7, 8], [6, 9]])); agregarAlGrupo("Carla", k([0, 2, 0, 0, 1, 0, 0, 0, 0], 8, 2, []));
    agregarAlGrupo("Diego", k([2, 2, 2, 1, 2, 0, 0, 0, 0], 22, 6, [[4, 7]])); agregarAlGrupo("Elena", k([2, 2, 2, 2, 2, 2, 1, 0, 0], 38, 11, [[8, 8]]));
  });

  if (variante === "familias") {
    await portada(2200);
    await entrar(false);
    await p.evaluate(() => startTable(4));
    await rotulo("Aprende las tablas jugando, a su paso");
    await espera(1500);
    await responder(true); await espera(2200);
    await rotulo("Si se equivoca, el juego le explica por qué");
    await responder(false); await espera(3800);
    await p.evaluate(() => { backToSelector(); mostrarAdultos(); });
    await aLaVista(".tarjeta-adulto");
    await rotulo("Tú ves qué sabe y qué le cuesta");
    await espera(3200);
    await aLaVista(".btn-informe", "center");
    await rotulo("Hoja de práctica, nota y diploma para imprimir");
    await espera(3200);
    await cierre(3300);
  } else {
    await portada(3000);
    await rotulo("Sin cuentas ni contraseñas: escribe tu nombre y juega");
    await entrar(true);
    await espera(1500);
    await rotulo("Un mundo que despierta con cada tabla que aprendes");
    await espera(1200);
    for (const y of [260, 520, 780]) { await bajar(y); await espera(1300); }
    await bajar(0); await espera(1200);
    await rotulo("Cada día, una expedición corta hecha a tu medida");
    await espera(1500);
    await p.evaluate(() => startTable(4));
    await espera(1400);
    await rotulo("Cada acierto hace crecer tu jardín");
    await responder(true); await espera(2300);
    await responder(true); await espera(2300);
    await rotulo("Si te equivocas, el juego te explica por qué");
    await responder(false); await espera(3800);
    // Enséñale a Lumi: hasta ver una corrección (o tres dudas).
    await p.evaluate(() => { backToSelector(); mostrarEnsenar(); });
    await rotulo("Enséñale a Lumi: encuentra sus errores y corrígela");
    await espera(2200);
    for (let n = 0; n < 3; n++) {
      const d = await p.evaluate(() => {
        const [a, b2] = document.getElementById("ensenar-pregunta").textContent.match(/\d+/g).map(Number);
        const dicho = Number((document.getElementById("ensenar-dice").textContent.match(/\d+/) || [0])[0]);
        return { buena: a * b2, acierta: dicho === a * b2 };
      });
      const botones = p.locator("#ensenar-botones button");
      await (d.acierta ? botones.first() : botones.last()).click({ force: true, timeout: 2000 }).catch(() => {});
      await espera(1700);
      if (!d.acierta) { await p.locator(`.ensenar-opcion[data-valor="${d.buena}"]`).click({ force: true, timeout: 2000 }).catch(() => {}); await espera(2600); break; }
      await p.locator("#ensenar-sigue").click({ force: true, timeout: 2000 }).catch(() => {});
      await espera(1300);
    }
    await p.evaluate(() => mostrarProgreso());
    await rotulo("Tu progreso, en un solo lugar");
    await espera(1800);
    await bajar(330); await espera(1800);
    await tarjeta("<h1>Para docentes y familias</h1><p>Todo lo necesario para una clase,<br>sin instalar nada</p>");
    await espera(2300);
    await grupoDeEjemplo();
    await p.evaluate(() => { mostrarAdultos(); elegirTablaDeClase(6); empezarSesion(15); document.getElementById("clase-adultos").scrollIntoView({ block: "start" }); });
    await tarjeta("");
    await rotulo("Elige la tabla de la clase y cuánto dura la sesión");
    await espera(3200);
    await p.evaluate(() => abrirQRDeClase());
    await rotulo("Proyecta un código: todos los aparatos quedan listos");
    await espera(3600);
    await p.evaluate(() => { cerrarQRDeReto(false); document.getElementById("grupo-adultos").scrollIntoView({ block: "start" }); });
    await rotulo("Todo tu grupo en un solo aparato, sin servidor");
    await espera(3600);
    await aLaVista(".tarjeta-adulto");
    await rotulo("Informe, hoja de práctica, nota para la familia y diploma");
    await espera(1600);
    await aLaVista(".btn-informe", "center");
    await espera(2600);
    await cierre(4500);
  }
  await c.close(); await b.close();
  const crudo = fs.readdirSync(temporal).find((f) => f.endsWith(".webm"));
  fs.mkdirSync(carpeta, { recursive: true });
  const destino = path.join(carpeta, `${variante}.webm`);
  fs.copyFileSync(path.join(temporal, crudo), destino);
  fs.rmSync(temporal, { recursive: true, force: true });
  console.log(destino);
})().catch((e) => { console.error("FALLO", e.message.slice(0, 400)); process.exit(1); });
