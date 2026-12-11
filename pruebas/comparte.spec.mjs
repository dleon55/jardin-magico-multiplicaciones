// «Comparte el juego» (docs/comparte.html): mensajes listos para docentes y familias,
// materiales para imprimir y la imagen para estados. Para llegar a más escuelas sin
// medir a nadie: la página no pide nada a otros sitios al abrirse.
import { test, expect } from "@playwright/test";

test("dice por qué sirve, cómo empezar y trae dos mensajes listos; no pide nada a otros sitios", async ({ page }) => {
  const pedidos = [];
  page.on("request", (r) => pedidos.push(new URL(r.url()).host));
  await page.goto("docs/comparte.html");
  await expect(page.locator("h1")).toHaveText("Comparte Lumi y las tablas");
  await expect(page.locator(".razones li")).toHaveCount(6);
  await expect(page.locator(".pasos li")).toHaveCount(3);
  await expect(page.locator(".mensaje h3")).toHaveText(["Para docentes, dirección o supervisión", "Para familias"]);
  for (const id of ["m-docentes", "m-familias"]) await expect(page.locator(`#${id}`)).toContainText("https://dleon55.github.io/jardin-magico-multiplicaciones/");
  expect([...new Set(pedidos)]).toEqual(["localhost:4173"]);
  // Nada de precios ni de cobros: el juego es gratuito.
  expect(await page.locator("main").innerText()).not.toMatch(/precio|\$\s?\d|cobr/i);
});

test("«Enviar por WhatsApp» lleva el mismo texto que se lee, y «Copiar» lo copia igual", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("docs/comparte.html");
  for (const id of ["m-docentes", "m-familias"]) {
    const texto = (await page.locator(`#${id}`).innerText()).trim();
    const href = await page.locator(`[data-whatsapp="${id}"]`).getAttribute("href");
    expect(href).toBe(`https://wa.me/?text=${encodeURIComponent(texto)}`);
    await page.click(`[data-copiar="${id}"]`);
    await expect(page.locator("#estado-copia")).toHaveText("Mensaje copiado. Pégalo donde quieras.");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(texto);
  }
});

test("cada enlace propio existe y la imagen de estados es vertical, 1080 × 1920", async ({ page }) => {
  await page.goto("docs/comparte.html");
  const rutas = await page.locator("main a[href]").evaluateAll((as) => as.map((a) => a.href).filter((h) => h.includes("localhost")));
  expect(rutas.length).toBeGreaterThan(8);
  for (const r of rutas) expect((await page.request.get(r.split("#")[0])).status(), r).toBe(200);
  const img = await page.request.get("medios/estado-whatsapp.jpg");
  expect(img.headers()["content-type"]).toBe("image/jpeg");
  const b = await img.body();
  expect(b.length).toBeLessThan(250_000);
  await page.goto("medios/estado-whatsapp.jpg");
  expect(await page.evaluate(() => [document.images[0].naturalWidth, document.images[0].naturalHeight])).toEqual([1080, 1920]);
});

test("desde la presentación y desde la sección de adultos se llega a «Comparte el juego»", async ({ page }) => {
  await page.goto("presentacion.html");
  await expect(page.locator('a[href="docs/comparte.html"]')).toHaveCount(1);
  await page.goto("./");
  await expect(page.locator('#ayuda-adultos a[href="docs/comparte.html"]')).toHaveCount(1);
});
