// La medición de entrada y salida: fija, sin decir si estuvo bien, visible para
// las personas adultas y en la tabla del grupo.
import { test, expect } from "@playwright/test";

async function entrar(page) {
  await page.goto("./");
  await page.fill("#player-name", "Sofía");
  await page.click("#screen-welcome button:has-text('A jugar')");
  await page.evaluate(() => { almacen.guardar("diagnostico", "saltado"); cargarPerfilActual(); mostrarAdultos(); });
}

/** Responde la medición: las de los índices de `mal` con «No la sé», las demás bien. */
async function responder(page, mal = []) {
  for (let i = 0; i < 16; i++) {
    await expect(page.locator("#med-progreso")).toHaveText(`Pregunta ${i + 1} de 16`);
    if (mal.includes(i)) { await page.click("#med-nose"); continue; }
    const [a, b] = (await page.locator("#med-op").textContent()).split("×").map((x) => Number(x.trim()));
    await page.click(`#med-opciones button[data-valor="${a * b}"]`);
  }
}

test("16 hechos distintos; la salida los voltea y cambia el orden", async ({ page }) => {
  await page.goto("./");
  const r = await page.evaluate(() => {
    const clave = ({ a, b }) => [a, b].sort().join();
    const e = preguntasDeMedicion("entrada"), s = preguntasDeMedicion("salida");
    return { distintos: new Set(e.map(clave)).size, mismos: e.map(clave).sort().join() === s.map(clave).sort().join(), primera: [e[0], s[0]] };
  });
  expect(r.distintos).toBe(16);
  expect(r.mismos).toBe(true);
  expect(r.primera[0]).not.toEqual(r.primera[1]);
});

test("entrada y salida: se guardan, se comparan y no se dice si estuvo bien", async ({ page }) => {
  await entrar(page);
  await expect(page.locator(".adulto-medicion")).toContainText("todavía no hay");
  await page.click(".btn-medir");
  await expect(page.locator("#med-titulo")).toHaveText("Medición de entrada");
  await responder(page, [0, 1, 2, 3, 4, 5]);
  await expect(page.locator("#med-resumen")).toHaveText("¡Listo! Gracias por responder.");
  // Quien respondió no ve el resultado ni vuelve a la sección de adultos: va a su inicio.
  await expect(page.locator("#screen-medicion")).not.toContainText("10 de 16", { useInnerText: true });
  await page.click("#med-seguir");
  await expect(page.locator("#screen-selector")).toBeVisible();
  await page.evaluate(() => mostrarAdultos());
  await expect(page.locator(".adulto-medicion")).toContainText("Medición de entrada (");
  await expect(page.locator(".adulto-medicion")).toContainText("10 de 16 bien");
  await expect(page.locator(".btn-medir")).toHaveText("Hacer la medición de salida");
  // La salida el mismo día que la entrada pide un segundo toque (ver medicion-segura.spec.mjs).
  await page.click(".btn-medir");
  await page.click(".btn-medir");
  await expect(page.locator("#med-titulo")).toHaveText("Medición de salida");
  await responder(page, [0]);
  await page.click("#med-seguir");
  await page.evaluate(() => mostrarAdultos());
  await expect(page.locator(".adulto-medicion")).toContainText("15 de 16 bien");
  await expect(page.locator(".adulto-medicion")).toContainText("Cambio: 5 más bien");
});

test("la medición viaja con el código de avance y aparece en Mi grupo", async ({ page }) => {
  await entrar(page);
  const med = await page.evaluate(() => {
    almacen.guardar("medicion-entrada", JSON.stringify({ bien: 9, total: 16, seg: 6.4, sabidas: [2, 5], fecha: "2026-12-01" }));
    almacen.guardar("medicion-salida", JSON.stringify({ bien: 14, total: 16, seg: 3.9, sabidas: [2, 3, 5], fecha: "2026-12-15" }));
    return medicionParaEnlace(perfilActual);
  });
  expect(med).toBe("9.64-14.39");
  const enlace = await page.evaluate((m) => enlaceDeAvance(codigoDeAvance(avanceDePerfil(perfilActual)), "Leo", location.href, m), med);
  await page.goto(enlace); await page.reload();
  await page.evaluate(() => recibirAvancePendiente());
  await expect(page.locator("#grupo-lista")).toContainText("9 (6,4 s) → 14 (3,9 s) de 16");
  // Un enlace sin medición (los códigos de antes) sigue funcionando y no borra la que había.
  const viejo = await page.evaluate(() => enlaceDeAvance(codigoDeAvance(avanceDePerfil(perfilActual)), "Leo"));
  await page.goto(viejo); await page.reload();
  await page.evaluate(() => recibirAvancePendiente());
  await expect(page.locator("#grupo-lista")).toContainText("9 (6,4 s) → 14 (3,9 s) de 16");
});

test("una medición mal escrita en el enlace se ignora", async ({ page }) => {
  await page.goto("./");
  expect(await page.evaluate(() => [leerMedicionDeEnlace("99.10"), leerMedicionDeEnlace("abc"), leerMedicionDeEnlace("12.52")?.entrada.bien])).toEqual([null, null, 12]);
});

test("la guía docente trae el piloto de dos semanas y nombra los botones como el juego", async ({ page }) => {
  await page.goto("docs/guia-docente.html");
  await expect(page.locator("#dos-semanas h2")).toHaveText("Si tiene dos semanas: un piloto");
  await expect(page.locator("#dos-semanas tr")).toHaveCount(7);
  await expect(page.locator("body")).toContainText("«Hacer la medición de entrada»");
  await expect(page.locator("body")).toContainText("«Medición: entrada → salida»");
  await page.goto("./");
  expect(await page.evaluate(() => COLUMNAS_GRUPO.some(([, t]) => t === "Medición: entrada → salida"))).toBe(true);
  await expect(page.locator('#ayuda-adultos a[href="docs/guia-docente.html"]')).toHaveCount(1);
});

test("un doble toque contesta una sola pregunta, en la medición y en el diagnóstico", async ({ page }) => {
  await entrar(page);
  await page.click(".btn-medir");
  await expect(page.locator("#med-progreso")).toHaveText("Pregunta 1 de 16");
  const [a, b] = (await page.locator("#med-op").textContent()).split("×").map((x) => Number(x.trim()));
  await page.locator(`#med-opciones button[data-valor="${a * b}"]`).dblclick();
  await expect(page.locator("#med-progreso")).toHaveText("Pregunta 2 de 16");
  expect(await page.evaluate(() => medicion.respuestas.length)).toBe(1);
  await page.locator("#med-nose").dblclick();
  await expect(page.locator("#med-progreso")).toHaveText("Pregunta 3 de 16");
  expect(await page.evaluate(() => medicion.respuestas.length)).toBe(2);
  // El diagnóstico tiene el mismo cuidado.
  await page.evaluate(() => empezarDiagnostico());
  await page.locator("#diag-nose").dblclick();
  expect(await page.evaluate(() => diag.hechas)).toBe(1);
});
