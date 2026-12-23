// Lo que se cambió para que el juego enganche (diciembre de 2026, tras probarlo una niña
// de 8 años que lo dejó por aburrido): lo que crece se ve arriba y en la victoria, «casi»
// solo cuando quedó cerca, la competencia también para casa, y los cabos de las rondas de 5.
import { test, expect } from "@playwright/test";
import { entrarATabla, preguntaActual, responder, siguiente } from "./ayudas.mjs";

test("«casi» solo si quedó cerca (a un paso de la tabla); si quedó lejos, «todavía no»", async ({ page }) => {
  await page.goto("./");
  expect(await page.evaluate(() => [quedoCerca(7, 8, 48), quedoCerca(7, 8, 64), quedoCerca(7, 8, 63), quedoCerca(7, 8, 15), quedoCerca(7, 8, 72), quedoCerca(2, 3, 5), quedoCerca(7, 8, NaN)]))
    .toEqual([true, true, true, false, false, true, false]);
});

test("al fallar eligiendo, el mensaje dice «¡Casi!» o «Todavía no.» según lo lejos que quedó", async ({ page }) => {
  await entrarATabla(page, 7);
  const { a, b } = await preguntaActual(page);
  const dadas = await page.locator(".btn-option").evaluateAll((bs) => bs.map((x) => Number(x.dataset.valor ?? x.textContent.replace(/^\d\s+/, "").trim())));
  const mala = dadas.find((v) => v !== a * b);
  await page.locator(".btn-option").nth(dadas.indexOf(mala)).click();
  const cerca = Math.abs(mala - a * b) <= Math.max(a, b);
  await expect(page.locator("#game-feedback")).toContainText(cerca ? "¡Casi!" : "Todavía no.");
  await expect(page.locator("#game-feedback")).not.toContainText(cerca ? "Todavía no." : "¡Casi!");
});

test("en una pantalla vertical y alta, lo que crece va arriba de la pregunta; en un teléfono bajo y en dos columnas (laptop), al final", async ({ page }) => {
  const orden = () => page.evaluate(() => { const y = (s) => document.querySelector(s).getBoundingClientRect().top; return y("#partida-huerto") < y("#question-text"); });
  await page.setViewportSize({ width: 390, height: 844 });
  await entrarATabla(page, 3);
  expect(await orden()).toBe(true);
  await responder(page, true);
  await expect(page.locator("#garden-plot .animate-bloom")).toHaveCount(1);
  // Las respuestas siguen a la vista sin desplazarse.
  expect(await page.evaluate(() => Math.max(...[...document.querySelectorAll(".btn-option")].map((b) => b.getBoundingClientRect().bottom)) <= innerHeight)).toBe(true);
  for (const [ancho, alto, arriba] of [[1280, 720, false], [360, 640, false], [375, 667, false], [712, 1138, true], [740, 360, false]]) {
    await page.setViewportSize({ width: ancho, height: alto });
    expect(await orden(), `${ancho} × ${alto}`).toBe(arriba);
  }
});

test("la victoria muestra lo que creció en la ronda: una planta por acierto", async ({ page }) => {
  await entrarATabla(page, 4);
  for (let i = 0; i < 5; i++) { await responder(page, true); await siguiente(page); }
  await expect(page.locator("#screen-victory")).toBeVisible();
  await expect(page.locator("#victoria-crecio")).toHaveText("Esto creció en esta ronda:");
  await expect(page.locator("#victoria-plantas svg")).toHaveCount(5);
  // En equipo cada quien se lleva lo suyo a su mundo: ahí no se muestra.
  await page.evaluate(() => { equipo = { ids: [perfilActual, perfilActual], turno: -1, original: perfilActual }; endGameSuccess(); });
  await expect(page.locator("#victoria-plantas")).toBeHidden();
});

test("la competencia se presenta también para casa: un duelo de dos, cada quien con su tabla", async ({ page }) => {
  await page.goto("./");
  await page.fill("#player-name", "Ana");
  await page.click("#screen-welcome button:has-text('A jugar')");
  await page.evaluate(() => { almacen.guardar("diagnostico", "saltado"); cargarPerfilActual(); backToSelector(); });
  await expect(page.locator("#btn-competencia")).toContainText("en casa o en el salón: de 2 a 4, cada quien con su tabla");
  await expect(page.locator("#btn-competencia .mosaico-titulo")).toHaveText("Duelo");
  await page.click("#btn-competencia");
  await expect(page.locator("#comp-intro")).toContainText("Para un duelo en casa (dos personas, cada una con su tabla) o para proyectar en el salón.");
  await page.click('#comp-cuantos button:has-text("2")');
  await page.click('#comp-rondas button:has-text("3 por equipo")');
  await page.click("#comp-empezar");
  await expect(page.locator("#comp-marcador li")).toHaveCount(2);
});

test("en la competencia, el eco dice «Casi» solo si quedó cerca", async ({ page }) => {
  await page.goto("./");
  expect(await page.evaluate(() => {
    const eco = (a, b, v) => `${quedoCerca(a, b, v) ? "Casi" : "Todavía no"}. ${a} × ${b} = ${a * b}.`;
    return [eco(2, 2, 2), eco(9, 9, 18)];
  })).toEqual(["Casi. 2 × 2 = 4.", "Todavía no. 9 × 9 = 81."]);
});

test("en Pro, la marca de una tabla es de rondas de 5: no se compara con las de partidas de 10", async ({ page }) => {
  await entrarATabla(page, 7);
  const r = await page.evaluate(() => {
    perfilEnUso().tono = "pro";
    almacen.guardar("marcas", JSON.stringify({ 7: 40000 }));   // una marca vieja, de diez preguntas
    inicioPartida = Date.now() - 25000;
    marcarTiempo();
    return { texto: document.getElementById("victoria-tiempo").textContent, marcas: leerMarcas() };
  });
  expect(r.texto).toMatch(/^Tiempo: 0:2\d\. Es tu primera marca aquí: a vencerla\.$/);
  expect(r.marcas[7]).toBe(40000);
  expect(r.marcas["7r5"]).toBeGreaterThan(24000);
});

test("con el tiempo de la sesión cumplido, la victoria no ofrece «Otra ronda»", async ({ page }) => {
  await entrarATabla(page, 2);
  await page.evaluate(() => { ajustes.sesionFin = Date.now() - 1000; endGameSuccess(); });
  await expect(page.locator("#screen-victory")).toBeVisible();
  await expect(page.locator("#btn-otra-ronda")).toBeHidden();
  await page.evaluate(() => { ajustes.sesionFin = 0; endGameSuccess(); });
  await expect(page.locator("#btn-otra-ronda")).toBeVisible();
});

test("borrar un perfil corta la continuidad de la ronda: quien llegue con ese id empieza de cero", async ({ page }) => {
  await entrarATabla(page, 7);
  expect(await page.evaluate(() => rondaDe)).not.toBeNull();
  await page.evaluate(() => { const otro = nuevoPerfil("Beto", true); borrarPerfil(otro.id ?? otro); });
  expect(await page.evaluate(() => rondaDe)).toBeNull();
});
