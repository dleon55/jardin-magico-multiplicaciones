// El inicio con un solo sistema visual: una tarjeta para hoy, mosaicos iguales en
// «Jugar» y «Mi avance», y pestañas para pasar entre las pantallas de «Mi avance».
import { test, expect } from "@playwright/test";

async function alMenu(page, lista) {
  await page.goto("./");
  await page.click("#screen-welcome button");
  await page.evaluate((l) => { almacen.guardar("diagnostico", "saltado"); ajustes.lista = l; aplicarAjustes(); backToSelector(); }, lista);
}

for (const [vista, lista] of [["mundo", false], ["lista", true]]) {
  test(`vista ${vista}: lo de hoy (lo que sigue y la meta) va en una sola tarjeta`, async ({ page }) => {
    await alMenu(page, lista);
    const visible = lista ? "#seguir" : "#expedicion";
    await expect(page.locator(`#hoy ${visible}`)).toBeVisible();
    await expect(page.locator("#hoy #mision")).toBeVisible();
    await expect(page.locator("#hoy #lumi-crecio")).toHaveCount(1);
  });
}

test("Jugar y Mi avance: todos son mosaicos con la misma forma, cada uno con su acento", async ({ page }) => {
  await alMenu(page, false);
  const ids = ["btn-aventura", "btn-competencia", "btn-equipo", "btn-reto", "btn-progreso", "btn-camino", "btn-huerto", "btn-mapa", "btn-tienda"];
  for (const id of ids) {
    const m = page.locator(`#${id}`);
    await expect(m, id).toHaveClass(/\bmosaico\b/);
    await expect(m.locator(".mosaico-icono"), id).toHaveCount(1);
    await expect(m.locator(".mosaico-titulo"), id).toHaveCount(1);
  }
  const formas = await page.evaluate((ids) => [...new Set(ids.map((id) => { const c = getComputedStyle(document.getElementById(id)); return `${c.borderRadius}|${c.borderTopWidth}|${c.backgroundColor}`; }))], ids);
  expect(formas.length).toBe(1);
  // Los cuatro de Jugar, del mismo alto en cada renglón.
  const altos = await page.evaluate(() => ["btn-aventura", "btn-competencia", "btn-equipo", "btn-reto"].map((id) => Math.round(document.getElementById(id).getBoundingClientRect().height)));
  expect(altos[0]).toBe(altos[1]);
  expect(altos[2]).toBe(altos[3]);
});

test("las pestañas de Mi avance llevan de una pantalla a otra, con la abierta marcada", async ({ page }) => {
  await alMenu(page, false);
  await page.click("#btn-progreso");
  const barra = page.locator("#screen-progreso .pestanas-avance");
  await expect(barra.locator("button")).toHaveText(["Progreso", "Mi huerto", "Mapa", "Camino", "Tienda"]);
  await expect(barra.locator("button > svg")).toHaveCount(5);   // cada pestaña con su dibujo, sin emojis
  await expect(barra.locator('[aria-current="page"]')).toHaveText("Progreso");
  for (const [nombre, pantalla] of [["Mi huerto", "screen-jardin"], ["Mapa", "screen-mapa"], ["Camino", "screen-camino"], ["Tienda", "screen-vivero"], ["Progreso", "screen-progreso"]]) {
    await page.locator(`#${await page.evaluate(() => pantallaActual)} .pestana-avance`, { hasText: nombre }).click();
    await expect(page.locator(`#${pantalla}`)).toBeVisible();
    await expect(page.locator(`#${pantalla} .pestanas-avance [aria-current="page"]`)).toContainText(nombre);
    await expect(page.locator(`#${pantalla} .pestanas-avance`)).toHaveCount(1);
  }
});

test("Para las personas adultas: tres partes en orden, con un índice que lleva a cada una", async ({ page }) => {
  await alMenu(page, false);
  await page.evaluate(() => mostrarAdultos());
  await expect(page.locator(".indice-adulto")).toHaveText(["Cada estudiante", "Mi clase", "Ayuda y ajustes"]);
  await expect(page.locator(".parte-adultos")).toHaveText(["Cada estudiante", "Mi clase", "Ayuda y ajustes"]);
  // Cada sección queda en su parte: lo de la clase después de «Mi clase», la ayuda después de «Ayuda y ajustes».
  const orden = await page.evaluate(() => [...document.querySelectorAll("#screen-adultos > .parte-adultos, #screen-adultos > section, #adultos-perfiles")].map((e) => e.id));
  expect(orden).toEqual(["adultos-estudiantes", "adultos-perfiles", "adultos-clase", "clase-adultos", "grupo-adultos", "adultos-ayuda", "ayuda-adultos", "inicio-adultos", "cuidar"]);
  await page.locator(".indice-adulto", { hasText: "Ayuda y ajustes" }).click();
  await expect(page.locator("#adultos-ayuda")).toBeInViewport();
  expect(await page.evaluate(() => location.hash)).toBe("");   // no toca la dirección: ahí viajan los avances y la clase
});

test("la tarjeta de cada estudiante: tres datos a la vista y el detalle plegado", async ({ page }) => {
  await alMenu(page, false);
  await page.evaluate(() => { sembrarJardinDeEjemplo(); cargarPerfilActual(); mostrarAdultos(); });
  const tarjeta = page.locator(".tarjeta-adulto").first();
  await expect(tarjeta.locator(".adulto-dato")).toHaveCount(3);
  await expect(tarjeta.locator(".adulto-dato-tablas")).toHaveText(/^Sabe \d de 9 tablas$/);
  await expect(tarjeta.locator(".adulto-dato-cuesta")).toHaveText(/^(Le cuesta: \d+ × \d+(, \d+ × \d+)?|Nada le cuesta por ahora)$/);
  await expect(tarjeta.locator(".adulto-dato-dias")).toHaveText(/^Practicó \d+ de 14 días$/);
  await expect(tarjeta.locator(".adulto-medicion")).toBeVisible();
  await expect(tarjeta.locator(".btn-informe")).toBeVisible();
  // El detalle (flores, estrellas, actividad…) está, pero plegado.
  await expect(tarjeta.locator(".adulto-resumen")).toBeHidden();
  await tarjeta.locator(".adulto-detalle > summary").click();
  await expect(tarjeta.locator(".adulto-resumen")).toBeVisible();
  await expect(tarjeta.locator(".adulto-estrellas")).toBeVisible();
});

test("los puntitos de cada tabla se explican arriba de las tablas, con los tres pasos en orden", async ({ page }) => {
  await alMenu(page, false);
  await page.evaluate(() => abrirModulo("huerto"));
  const leyenda = page.locator("#pasos-menu-leyenda");
  await expect(leyenda).toBeVisible();
  await expect(leyenda.locator(".pasos-explica-lista li")).toHaveText(["1 Descubrir", "2 Practicar", "3 Recordar"]);
  await expect(leyenda).toContainText("verde: hecho");
  await expect(leyenda).toContainText("azul: el que toca");
  const [l, g] = await page.evaluate(() => [document.getElementById("pasos-menu-leyenda").getBoundingClientRect().top, document.getElementById("grid-tablas-container").getBoundingClientRect().top]);
  expect(l).toBeLessThan(g);
});
