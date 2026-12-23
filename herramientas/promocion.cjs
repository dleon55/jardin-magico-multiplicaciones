// Las imágenes de promoción, hechas con el juego mismo:
//   medios/promo-compartir.jpg   1200 × 630, la que sale al compartir el enlace
//   medios/captura-*.jpg         tres pantallas del juego, para la carta y la hoja para docentes
//
// Uso (con el servidor de pruebas en marcha: node pruebas/servidor.mjs):
//   node herramientas/promocion.cjs
// Necesita Playwright con Chromium; la ruta del navegador se puede dar en CHROMIUM_RUTA.
const { chromium } = require("playwright");
const path = require("path");
const MEDIOS = path.join(__dirname, "..", "medios");
const BASE = process.env.BASE || "http://localhost:4173/jardin-magico-multiplicaciones/";

(async () => {
  const b = await chromium.launch(process.env.CHROMIUM_RUTA ? { executablePath: process.env.CHROMIUM_RUTA } : {});
  const estado = { cookies: [], origins: [{ origin: new URL(BASE).origin, localStorage: [{ name: "jardin:guia", value: "1" }, { name: "jardin:ajustes", value: JSON.stringify({ voz: false, musica: false, efectos: false, candado: false }) }] }] };

  // Las capturas: un teléfono, con un jardín ya avanzado.
  const c = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, reducedMotion: "reduce", storageState: estado });
  const p = await c.newPage();
  await p.goto(BASE);
  await p.fill("#player-name", "Sofía");
  await p.evaluate(() => { almacen.guardar("diagnostico", "saltado"); saveNameAndGo(); sembrarJardinDeEjemplo(); cargarPerfilActual(); mostrarPantalla("screen-selector"); document.getElementById("mas-temas").open = true; });
  const lumi = await p.evaluate(() => document.querySelector("#lumi-expedicion svg, .lumi-caja svg").outerHTML);
  await p.evaluate(() => window.scrollTo(0, 330));
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(MEDIOS, "captura-mundo.jpg"), type: "jpeg", quality: 82 });
  // Una partida, con un error explicado.
  await p.evaluate(() => startTable(6));
  await p.waitForTimeout(400);
  if (await p.locator("#opt-0").isVisible()) {
    const i = await p.evaluate(() => ([0, 1, 2, 3].findIndex((k) => Number(document.getElementById(`opt-${k}`).dataset.valor) === correctAnswer) + 1) % 4);
    await p.click(`#opt-${i}`, { force: true });
  } else { await p.keyboard.type(String(await p.evaluate(() => correctAnswer + 1))); await p.keyboard.press("Enter"); }
  await p.waitForTimeout(700);
  await p.screenshot({ path: path.join(MEDIOS, "captura-partida.jpg"), type: "jpeg", quality: 82 });
  // La lista del grupo, con nombres inventados.
  await p.evaluate(() => {
    const k = (t, f, d, cu) => codigoDeAvance({ tablas: t, flores: f, dias: d, cuesta: cu, fecha: hoy() });
    agregarAlGrupo("Beto", k([2, 2, 2, 2, 2, 1, 0, 0, 0], 31, 9, [[7, 8], [6, 9]])); agregarAlGrupo("Carla", k([0, 2, 0, 0, 1, 0, 0, 0, 0], 8, 2, []));
    agregarAlGrupo("Diego", k([2, 2, 2, 1, 2, 0, 0, 0, 0], 22, 6, [[4, 7]])); agregarAlGrupo("Elena", k([2, 2, 2, 2, 2, 2, 1, 0, 0], 38, 11, [[8, 8]]));
    mostrarAdultos(); elegirTablaDeClase(6);
    document.getElementById("clase-adultos").scrollIntoView({ block: "start" });
  });
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(MEDIOS, "captura-docente.jpg"), type: "jpeg", quality: 82 });
  await c.close();

  // La imagen para compartir. Lumi sale del icono (iconos/icono.svg), que ya trae una sola
  // expresión y los colores resueltos: el dibujo del juego, fuera de su hoja de estilos,
  // muestra todas las expresiones encimadas (así salió la primera versión de esta imagen).
  const icono = require("fs").readFileSync(path.join(__dirname, "..", "iconos", "icono.svg"), "utf8");
  const lumiLimpia = `<svg viewBox="0 0 100 100" style="width:100%;height:100%;overflow:visible">${icono.match(/<g transform="[^"]*">([\s\S]*)<\/g>\s*<\/svg>/)[1]}</svg>`;
  const q = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await q.setContent(`<body style="margin:0;width:1200px;height:630px;background:#0f766e;color:#fff;font-family:system-ui,sans-serif;display:flex;align-items:center;gap:56px;padding:0 80px;box-sizing:border-box">
    <div style="width:320px;height:320px;flex:none;background:#fef3c7;border-radius:50%;display:flex;align-items:center;justify-content:center"><div style="width:240px;height:240px">${lumiLimpia}</div></div>
    <div><div style="font-size:120px;font-weight:900;line-height:1">Lumi</div>
    <div style="font-size:58px;font-weight:900;line-height:1.1">y las tablas</div>
    <div style="font-size:34px;font-weight:700;margin-top:22px;color:#fde68a">Aprende las tablas, crece tu mundo</div>
    <div style="font-size:25px;font-weight:700;margin-top:26px">Gratis · Sin publicidad · Sin cuentas</div></div></body>`);
  await q.screenshot({ path: path.join(MEDIOS, "promo-compartir.jpg"), type: "jpeg", quality: 86 });
  await b.close();
  console.log("hecho");
})().catch((e) => { console.error(e.message.slice(0, 300)); process.exit(1); });
