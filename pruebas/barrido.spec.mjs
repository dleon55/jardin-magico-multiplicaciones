// Barrido de calidad: cada pantalla, actividad y página en teléfono chico
// (320×568), teléfono (390×844) y tableta acostada (1024×700). Nada se sale de la pantalla, todo lo tocable mide 44 px (los radios y
// casillas viven dentro de etiquetas grandes), ninguna letra baja de 12 px, sin
// fallas automáticas de accesibilidad y sin errores.
import { test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { expect } from "@playwright/test";
const TAMANOS = [["chico", 320, 568], ["telefono", 390, 844], ["tableta-acostada", 1024, 700]];
const PANTALLAS = [
  ["bienvenida", null], ["inicio-mundo", "s=>{ajustes.lista=false;aplicarAjustes();mostrarPantalla('screen-selector')}"],
  ["inicio-lista", "s=>{ajustes.lista=true;aplicarAjustes();mostrarPantalla('screen-selector')}"],
  ...["huerto","bosque","rio","partes","mercado"].map((m) => [`modulo-${m}`, `s=>abrirModulo('${m}')`]),
  ["partida", "s=>{startTable(6);cancelarEspera()}"], ["descubrir", "s=>mostrarDescubrir(7)"], ["victoria", "s=>{startTable(3);cancelarEspera();endGameSuccess()}"],
  ["progreso", "s=>mostrarProgreso()"], ["camino", "s=>mostrarCamino()"], ["mi-lugar", "s=>mostrarJardin()"], ["mapa", "s=>mostrarMapa()"], ["tienda", "s=>mostrarVivero()"],
  ["aventura", "s=>mostrarAventura()"], ["aventura-nivel", "s=>{mostrarAventura();aventura.manual=true;empezarNivel(0,0)}"], ["equipo", "s=>mostrarEquipo()"], ["competencia", "s=>mostrarCompetencia()"], ["competencia-turno", "s=>{mostrarCompetencia();empezarCompetencia()}"],
  ["ensenar", "s=>mostrarEnsenar()"], ["semillero", "s=>mostrarSemillero()"], ["retos", "s=>mostrarRetos()"], ["fracciones", "s=>mostrarFracciones()"],
  ["tema-dinero", "s=>{startTable('dinero');cancelarEspera()}"], ["tema-tiempo", "s=>{startTable('tiempo');cancelarEspera()}"], ["tema-area", "s=>{startTable('area');cancelarEspera()}"],
  ...["div","residuo","problemas","multiplos","logica","decimales","porcentajes","calendario"].map((d) => [`actividad-${d}`, `s=>{abrirActividad('${d}');if(typeof cancelarEspera==='function')cancelarEspera()}`]),
  ["guia", "s=>mostrarGuia()"], ["medicion", "s=>empezarMedicion('entrada')"], ["diagnostico", "s=>empezarDiagnostico()"], ["fin-sesion", "s=>mostrarPantalla('screen-fin-sesion')"],
  ["mi-mundo", "s=>mostrarMiMundo()"], ["adultos", "s=>mostrarAdultos()"],
];
const hallazgos = [];
for (const [tam, w, h] of TAMANOS) {
  test(`barrido ${tam}`, async ({ page }, info) => {
    test.skip(info.project.name !== "escritorio");
    test.setTimeout(240000);
    await page.setViewportSize({ width: w, height: h });
    const errores = []; page.on("pageerror", (e) => errores.push(e.message));
    await page.goto("./");
    for (const [nombre, accion] of PANTALLAS) {
      if (nombre !== "bienvenida") {
        if (await page.locator("#screen-welcome:not(.hidden)").count()) { await page.fill("#player-name", "Sofía"); await page.click("#screen-welcome button:has-text('A jugar')"); await page.evaluate(() => { almacen.guardar("diagnostico", "saltado"); sembrarJardinDeEjemplo(); cargarPerfilActual(); }); }
        await page.evaluate(`(${accion})()`);
      }
      await page.waitForTimeout(350);
      const r = await page.evaluate(() => {
        const vis = (e) => e.offsetParent !== null && getComputedStyle(e).visibility !== "hidden";
        const pant = document.querySelector('[id^="screen-"]:not(.hidden)')?.id;
        const ancho = document.documentElement.clientWidth;
        const sale = [...document.querySelectorAll("main *, body > div *")].filter((e) => vis(e) && e.getBoundingClientRect().right > ancho + 1 && e.getBoundingClientRect().width > 0 && !e.closest("svg") && !e.closest(".sr-only")).slice(0, 4).map((e) => (e.id || e.className || e.tagName).toString().slice(0, 40));
        const chicos = [...document.querySelectorAll("button, a, summary, input, [role=button]")].filter((e) => vis(e) && !e.closest(".sr-only") && !(e.matches("input[type=radio], input[type=checkbox]") && e.closest("label"))).map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width > 0 && (r.height < 44 || r.width < 44)).slice(0, 6).map(([e, r]) => `${(e.id || e.textContent.trim().slice(0, 22) || e.outerHTML.slice(0, 140))} ${Math.round(r.width)}×${Math.round(r.height)}`);
        const letra = [...document.querySelectorAll("p, span, li, b, label, button, h2, h3, td")].filter((e) => vis(e) && e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12).slice(0, 4).map((e) => `${e.outerHTML.slice(0, 120)} ${getComputedStyle(e).fontSize} padre:${e.parentElement.className.toString().slice(0,40)}`);
        return { pant, desborde: document.documentElement.scrollWidth > ancho, sale, chicos, letra };
      });
      let axe = [];
      try { axe = (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze()).violations.map((v) => `${v.id}(${v.nodes.length}): ${v.nodes[0].target.join(" ")}`); } catch (e) { axe = ["axe falló: " + e.message.slice(0, 60)]; }
      hallazgos.push({ tam, nombre, ...r, axe, errores: errores.splice(0) });
    }
    expect(hallazgos.filter((x) => x.tam === tam && x.nombre.startsWith("actividad-") && ["screen-modulo", "screen-selector", undefined].includes(x.pant)).map((x) => x.nombre)).toEqual([]);
    expect(hallazgos.filter((x) => x.desborde || x.sale.length || x.chicos.length || x.letra.length || x.axe.length || x.errores.length)).toEqual([]);
  });
}

for (const [tam, w, h] of TAMANOS) {
  for (const pagina of ["presentacion.html", "privacidad.html", "docs/guia-docente.html", "docs/ficha-piloto.html", "docs/comparte.html", "docs/kit-piloto.html"]) {
    test(`${pagina} en ${tam}: sin desborde y accesible`, async ({ page }, info) => {
      test.skip(info.project.name !== "escritorio");
      await page.setViewportSize({ width: w, height: h });
      await page.goto(`./${pagina}`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
      const axe = (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze()).violations.map((v) => v.id);
      expect(axe).toEqual([]);
    });
  }
}
