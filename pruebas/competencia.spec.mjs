// Competencia por equipos en el salón: cada equipo con su tabla, turnos, marcador
// y ganador; sin tocar el avance de ningún jardín.
import { test, expect } from "@playwright/test";

async function alMenu(page) {
  await page.goto("./");
  await page.fill("#player-name", "Sofía");
  await page.click("#screen-welcome button:has-text('A jugar')");
  await page.evaluate(() => { almacen.guardar("diagnostico", "saltado"); cargarPerfilActual(); backToSelector(); });
}

/** Responde el turno: bien o con una opción equivocada. */
async function responder(page, bien) {
  const [a, b] = (await page.locator("#comp-op").textContent()).split("×").map((x) => Number(x.trim()));
  const boton = bien ? page.locator(`#comp-opciones button[data-valor="${a * b}"]`) : page.locator(`#comp-opciones button:not([data-valor="${a * b}"])`).first();
  await boton.click();
  return a * b;
}

test("las preguntas de cada equipo son de su tabla, sin repetirse mientras alcance", async ({ page }) => {
  await page.goto("./");
  const r = await page.evaluate(() => {
    const p = preguntasDeEquipo(7, 8);
    const m = preguntasDeEquipo("mix", 8);
    return { tabla: p.every((q) => q.a === 7), distintas: new Set(p.map((q) => q.b)).size, largo: [p.length, m.length], diez: preguntasDeEquipo(3, 12).length };
  });
  expect(r).toEqual({ tabla: true, distintas: 8, largo: [8, 8], diez: 12 });
});

test("se arma, se juega por turnos con su tabla y gana quien acierta más", async ({ page }) => {
  await alMenu(page);
  const antes = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])));
  await page.click("#btn-competencia");
  await page.click('#comp-cuantos button:has-text("3")');
  await expect(page.locator("#comp-equipos .comp-fila")).toHaveCount(3);
  await page.locator("#comp-equipos .comp-nombre").first().fill("Rojos");
  await page.locator("#comp-equipos .comp-tabla").nth(0).selectOption("2");
  await page.locator("#comp-equipos .comp-tabla").nth(1).selectOption("8");
  await page.locator("#comp-equipos .comp-tabla").nth(2).selectOption("mix");
  await page.click('#comp-rondas button:has-text("3 por equipo")');
  await page.click("#comp-empezar");
  await expect(page.locator("#comp-intro")).toBeHidden();
  // Ronda 1: Rojos bien, Cometas mal (se muestra la correcta), Ardillas bien.
  await expect(page.locator("#comp-turno")).toHaveText("Turno de Rojos · la del 2");
  expect((await page.locator("#comp-op").textContent()).startsWith("2 ×")).toBe(true);
  await responder(page, true);
  await expect(page.locator("#comp-eco")).toHaveText("¡Bien, Rojos! Un punto.");
  await page.click("#comp-siguiente");
  await expect(page.locator("#comp-turno")).toHaveText("Turno de Los Cometas · la del 8");
  const p = await responder(page, false);
  await expect(page.locator("#comp-eco")).toContainText(`= ${p}.`);
  await expect(page.locator("#comp-opciones .comp-correcta")).toHaveText(`${p} ✓`);   // marcada también sin color
  await page.click("#comp-siguiente");
  await expect(page.locator("#comp-turno")).toHaveText("Turno de Las Ardillas · todas");
  await responder(page, true);
  await page.click("#comp-siguiente");
  await expect(page.locator("#comp-ronda")).toHaveText("Ronda 2 de 3");
  // Rondas 2 y 3: Rojos siempre bien, los demás mal.
  for (let i = 0; i < 6; i++) { await responder(page, i % 3 === 0); await page.click("#comp-siguiente"); }
  await expect(page.locator("#comp-ganador")).toHaveText("¡Ganó Rojos!");
  await expect(page.locator("#comp-podio li").first()).toHaveText("Rojos: 3 de 3 (la del 2)");
  await expect(page.locator("#comp-todos")).toHaveText("Entre todos: 4 de 9 bien.");
  // Es un juego de clase: no toca el avance de nadie.
  expect(await page.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])))).toBe(antes);
});

test("un empate se dice como empate; no se responde dos veces el mismo turno", async ({ page }) => {
  await alMenu(page);
  await page.click("#btn-competencia");
  await page.click('#comp-rondas button:has-text("3 por equipo")');
  await page.click("#comp-empezar");
  await responder(page, true);
  await page.locator("#comp-opciones button").first().click({ force: true });
  await expect(page.locator("#comp-marcador li").first()).toHaveText("Los Girasoles: 1");
  await page.click("#comp-siguiente");
  for (let i = 0; i < 5; i++) { await responder(page, i === 0); await page.click("#comp-siguiente"); }
  await expect(page.locator("#comp-ganador")).toHaveText("¡Empate entre Los Girasoles y Los Cometas!");
  await page.click("#comp-otra");
  await expect(page.locator("#comp-armar")).toBeVisible();
  await expect(page.locator("#comp-intro")).toBeVisible();
});
