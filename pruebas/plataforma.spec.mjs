// La organización de la plataforma (diciembre de 2026): un inicio con «Hoy», «Aprender» (cinco
// módulos), «Jugar» y «Mi avance»; cada actividad vive en un solo módulo; los módulos están
// siempre abiertos; cada pantalla dice dónde se está, y al terminar se vuelve al módulo.
import { test, expect } from "@playwright/test";

const MODULOS = [["huerto", "Tablas"], ["bosque", "Dividir"], ["rio", "Números"], ["partes", "Fracciones"], ["mercado", "Medir"]];

async function alInicio(page, lista) {
  await page.goto("./");
  await page.fill("#player-name", "Ana");
  await page.click("#screen-welcome button:has-text('A jugar')");
  await page.evaluate((l) => { ajustes.lista = l; aplicarAjustes(); almacen.guardar("diagnostico", "saltado"); mostrarPantalla("screen-selector"); }, lista);
}

for (const lista of [false, true]) {
  const vista = lista ? "en lista" : "con el mundo";
  test(`el inicio, ${vista}: Hoy, Aprender, Jugar, Mi avance y, al final, las personas adultas`, async ({ page }) => {
    await alInicio(page, lista);
    const orden = await page.evaluate(() => ["hoy-titulo", ajustes.lista ? "modulos-titulo" : "mundo-titulo", "jugar-titulo", "btn-progreso", "btn-adultos-menu"]
      .map((id) => { const e = document.getElementById(id); return [id, e.offsetParent !== null, e.getBoundingClientRect().top]; }));
    for (const [id, visible] of orden) expect(visible, id).toBe(true);
    const tops = orden.map(([, , t]) => t);
    expect([...tops].sort((a, b) => a - b)).toEqual(tops);
    // Las cinco puertas, en el mismo orden en las dos vistas.
    const puertas = lista ? "#modulos-lista [data-modulo]" : ".lugar-mundo[data-lugar]";
    expect(await page.locator(puertas).evaluateAll((bs) => bs.map((b) => b.dataset.modulo || b.dataset.lugar))).toEqual(MODULOS.map(([id]) => id));
    // Jugar: la Aventura, En equipo y los retos; ningún tema suelto en el inicio.
    for (const id of ["#btn-aventura", "#btn-equipo", "#btn-reto"]) await expect(page.locator(id)).toBeVisible();
    expect(await page.evaluate(() => LUGARES.flatMap((l) => l.juegos.map((j) => j[4])).filter((id) => document.querySelector(`#screen-selector #${id}`)))).toEqual([]);
  });
}

test("recorrido completo: cada actividad de cada módulo empieza, y al salir se vuelve a su módulo", async ({ page }) => {
  test.setTimeout(120000);
  await alInicio(page, false);
  const actividades = await page.evaluate(() => LUGARES.flatMap((l) => l.juegos.map((j) => ({ modulo: l.id, nombre: l.corto, id: j[4], destino: j[3] }))));
  expect(actividades).toHaveLength(16);
  // «Practicar lo que me falta» solo aparece con algo pendiente.
  await page.evaluate(() => { registrarIntento(7, 8, false); });
  for (const a of actividades) {
    await page.evaluate(() => irAlInicio());
    await page.click(`.lugar-mundo[data-lugar="${a.modulo}"]`);
    await expect(page.locator("#modulo-ruta"), a.id).toHaveText(`Inicio › ${a.nombre}`);
    await page.click(`#${a.id}`);
    const pantalla = await page.evaluate(() => pantallaActual);
    expect(["screen-modulo", "screen-selector"], `${a.id} no empezó nada`).not.toContain(pantalla);
    // El botón de volver dice a dónde vuelve.
    const volver = page.locator(`#${pantalla} .volver-a`).first();
    if (await volver.count()) await expect(volver, a.id).toHaveText(a.nombre);
    await page.evaluate(() => backToSelector());
    expect(await page.evaluate(() => [pantallaActual, moduloActual]), a.id).toEqual(["screen-modulo", a.modulo]);
  }
  // Las nueve tablas, desde su módulo, también vuelven a él.
  await page.evaluate(() => irAlInicio());
  await page.click('.lugar-mundo[data-lugar="huerto"]');
  await page.locator("#grid-tablas-container button").nth(6).click();
  if (await page.locator("#screen-descubrir:not(.hidden)").count()) await page.click("#descubrir-practicar");
  await expect(page.locator("#screen-game")).toBeVisible();
  expect(await page.evaluate(() => currentTable)).toBe(7);
  await page.evaluate(() => backToSelector());
  await expect(page.locator("#modulo-ruta")).toHaveText("Inicio › Tablas");
});

test("los módulos están siempre abiertos: el que aún duerme sugiere qué tablas ayudan, sin cerrarse", async ({ page }) => {
  await alInicio(page, false);
  for (const [id, nombre] of MODULOS.slice(1)) {
    await page.click(`.lugar-mundo[data-lugar="${id}"]`);
    await expect(page.locator("#lugar-titulo")).toContainText(nombre);
    await expect(page.locator("#modulo-sugerencia")).toContainText("Te ayuda saber antes");
    expect(await page.locator("#lugar-juegos button:not(.hidden)").count()).toBeGreaterThanOrEqual(2);
    await page.keyboard.press("Escape");
    await expect(page.locator("#screen-selector")).toBeVisible();
  }
});

test("lo que se empieza desde el inicio vuelve al inicio, no a un módulo visitado antes", async ({ page }) => {
  await alInicio(page, false);
  await page.click('.lugar-mundo[data-lugar="partes"]');
  await page.keyboard.press("Escape");
  await page.click("#btn-aventura");
  await expect(page.locator("#screen-aventura .volver-a")).toHaveText("Inicio");
  await page.evaluate(() => backToSelector());
  await expect(page.locator("#screen-selector")).toBeVisible();
});
