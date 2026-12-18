// La versión del juego se ve al pie de «Para las personas adultas»: la docente la
// compara con la que Lion Systems anota en el kit del piloto. Solo el service worker
// la conoce (el sello de sw.js es el hash del contenido de la página).
import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

const leerSW = () => readFile(new URL("../sw.js", import.meta.url), "utf8");
const conServiceWorker = async (page) => {
  await page.goto("./");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
};

test("con el juego guardado, dice la versión de sw.js, al pie de la pantalla", async ({ page }) => {
  const version = (await leerSW()).match(/const VERSION = "([0-9a-f]{12})";/)[1];
  await conServiceWorker(page);
  await page.evaluate(() => mostrarAdultos());
  await expect(page.locator("#version-juego")).toHaveText(`Versión del juego: ${version}.`);
  // Al pie: es lo último de la pantalla de adultos, después de «Cuidar el progreso».
  expect(await page.evaluate(() => document.getElementById("screen-adultos").lastElementChild.id)).toBe("version-juego");
  await expect(page.locator("#version-juego")).not.toHaveAttribute("aria-live", /./);
});

test("si ya se descargó una versión más nueva, lo dice", async ({ page }) => {
  await conServiceWorker(page);
  await page.evaluate(() => { registroSW = { waiting: {} }; mostrarAdultos(); });
  await expect(page.locator("#version-juego")).toContainText("Ya se descargó una más nueva: se estrena al volver al inicio");
});

test("con un service worker que no responde la versión (uno viejo), no inventa una", async ({ page, context }) => {
  // El sw.js de antes de este cambio: sin respuesta al mensaje «version».
  const viejo = (await leerSW()).replace(/\n\s*else if \(evento\.data === "version"\)[^\n]*/, "");
  expect(viejo).not.toContain('"version"');
  await context.route("**/sw.js", (ruta) => ruta.fulfill({ body: viejo, contentType: "text/javascript" }));
  await conServiceWorker(page);
  await page.clock.install();
  await page.evaluate(() => mostrarAdultos());
  await page.clock.runFor(6000);
  await expect(page.locator("#version-juego")).toHaveText("Versión del juego: no se pudo saber.");
});

test("en la primera visita lo dice, y se corrige solo cuando el juego queda guardado", async ({ page }) => {
  await page.goto("./");
  await page.evaluate(() => mostrarAdultos());
  const primera = await page.locator("#version-juego").textContent();
  if (!(await page.evaluate(() => Boolean(navigator.serviceWorker.controller)))) {
    expect(primera).toMatch(/aún no se puede saber/);
  }
  // El service worker toma el control sin recargar: la línea se pone al día sola.
  await expect(page.locator("#version-juego")).toHaveText(/^Versión del juego: [0-9a-f]{12}\.$/, { timeout: 15000 });
});
