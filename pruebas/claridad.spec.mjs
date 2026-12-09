// Claridad para quien juega (diciembre de 2026, tras ver los recorridos grabados):
// un solo número principal en el inicio, tiempo para leer la explicación de un error
// y una victoria con un solo mensaje a la vista.
import { test, expect } from "@playwright/test";
import { entrarATabla, responder } from "./ayudas.mjs";

test("el inicio cuenta las tablas que sabe; las cosechas, en el mundo; los tramos, no", async ({ page }) => {
  await page.goto("./");
  await page.click("#screen-welcome button");
  await page.evaluate(() => { almacen.guardar("diagnostico", "saltado"); sembrarJardinDeEjemplo(); cargarPerfilActual(); backToSelector(); });
  await expect(page.locator("#progreso-resumen")).toHaveText(/^Sabes \d de 9 tablas$/);
  await expect(page.locator("#btn-huerto .mosaico-sub")).toContainText("de 54");
  const inicio = await page.locator("#screen-selector").innerText();
  expect(inicio).not.toMatch(/tramos/);
});

test("tras un error, la espera automática alcanza para leer: medio segundo por palabra, de 3,5 a 12 s", async ({ page }) => {
  await page.goto("./");
  const r = await page.evaluate(() => [esperaParaLeer("Casi."), esperaParaLeer(Array(20).fill("palabra").join(" ")), esperaParaLeer(Array(60).fill("x").join(" "))]);
  expect(r).toEqual([3500, 10000, 12000]);
  await page.evaluate(() => { document.body.dataset.tono = "brote"; });
  expect(await page.evaluate(() => esperaParaLeer(Array(20).fill("palabra").join(" ")))).toBe(13300);   // en Brote, un tercio más
});

test("tras un error real, la pregunta no cambia antes de poder leer la explicación", async ({ page }) => {
  await entrarATabla(page, 3);
  await responder(page, false);
  const antes = (await page.textContent("#question-text")).trim();
  const palabras = (await page.textContent("#game-feedback")) || "";
  await page.waitForTimeout(4000);   // más que los 3,5 s de antes
  expect((await page.textContent("#question-text")).trim(), palabras).toBe(antes);
});

test("la victoria: un mensaje a la vista y el resto en «Más de esta partida»", async ({ page }) => {
  await entrarATabla(page, 3);
  await page.evaluate(() => { score = targetScore; endGameSuccess(); });
  const visibles = await page.locator("#victoria-principal > p:visible").count();
  expect(visibles).toBe(1);
  const mas = page.locator("#victoria-mas");
  const resto = await page.locator("#victoria-mas-lista > p:not(.hidden)").evaluateAll((ps) => ps.filter((p) => p.textContent.trim()).length);
  if (resto) {
    await expect(mas).toBeVisible();
    await expect(mas.locator("summary")).toHaveText(`Más de esta partida (${resto})`);
    await expect(page.locator("#victoria-mas-lista > p:not(.hidden)").first()).toBeHidden();   // plegado
    await mas.locator("summary").click();
    await expect(page.locator("#victoria-mas-lista > p:not(.hidden)").first()).toBeVisible();
  } else await expect(mas).toBeHidden();
  // La siguiente victoria vuelve a empezar plegada.
  await page.evaluate(() => { startTable(3); cancelarEspera(); score = targetScore; endGameSuccess(); });
  expect(await mas.evaluate((d) => d.open)).toBe(false);
});

test("en Pro, el mensaje principal de la victoria es el tiempo contra la marca propia", async ({ page }) => {
  await entrarATabla(page, 3);
  await page.evaluate(() => { document.body.dataset.tono = "pro"; document.getElementById("victoria-tiempo").textContent = "Tiempo: 1:12."; document.getElementById("victoria-tiempo").classList.remove("hidden"); ordenarVictoria(); });
  await expect(page.locator("#victoria-principal > p")).toHaveId("victoria-tiempo");
});
