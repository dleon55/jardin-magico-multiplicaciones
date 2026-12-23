// Orden y personalidad (diciembre de 2026): el saludo de Lumi, su frase en cada módulo, una
// victoria limpia, «Mi huerto» con las plantas primero y el botón de volver siempre coherente.
import { test, expect } from "@playwright/test";

async function alInicio(page) {
  await page.goto("./");
  await page.fill("#player-name", "Ana");
  await page.click("#screen-welcome button:has-text('A jugar')");
  await page.evaluate(() => { almacen.guardar("diagnostico", "saltado"); mostrarPantalla("screen-selector"); });
}
/** Pone intentos en días anteriores (0 = hoy). */
const jugoHace = (page, dias) => page.evaluate((ds) => {
  const dia = (k) => new Date(Date.parse(hoy()) - k * 86400000).toISOString().slice(0, 10);
  hechos = {}; ds.forEach((k, i) => { hechos[`2x${i + 1}`] = [{ d: dia(k), t: 1, m: "o", ok: 1, ms: 2000 }]; }); guardarHechos();
}, dias);
const saludo = (page, hora) => page.evaluate((h) => saludoDeLumi(new Date(2026, 11, 8, h)), hora);

test.describe("el saludo de Lumi", () => {
  test("según la hora, con el nombre, y la primera vez se presenta", async ({ page }) => {
    await alInicio(page);
    await page.evaluate(() => { hechos = {}; });
    expect(await saludo(page, 9)).toBe("¡Buenos días, Ana! Soy Lumi. ¡Qué bueno que llegaste!");
    expect(await saludo(page, 15)).toMatch(/^¡Buenas tardes, Ana! /);
    expect(await saludo(page, 21)).toMatch(/^¡Buenas noches, Ana! /);
  });

  test("recuerda: los días seguidos (contando ayer), si te extrañó, si ya jugaste hoy, y si no, un truco del día", async ({ page }) => {
    await alInicio(page);
    await jugoHace(page, [1, 2, 3]);
    expect(await saludo(page, 10)).toBe("¡Buenos días, Ana! Llevas 3 días seguidos. ¡Así crezco!");
    await jugoHace(page, [5]);
    expect(await saludo(page, 10)).toBe("¡Buenos días, Ana! ¡Te extrañé! Pasaron 5 días.");
    await jugoHace(page, [0]);
    expect(await saludo(page, 10)).toBe("¡Buenos días, Ana! ¿Otra ronda? Me encanta.");
    await jugoHace(page, [2]);
    const truco = await saludo(page, 10);
    expect(await page.evaluate(() => TRUCOS_DE_LUMI)).toContain(truco.replace("¡Buenos días, Ana! ", ""));
  });

  test("se ve en el inicio, en el mundo y en la lista, y es lo que Lumi dice al entrar", async ({ page }) => {
    await alInicio(page);
    for (const lista of [false, true]) {
      await page.evaluate((l) => { ajustes.lista = l; aplicarAjustes(); mostrarPantalla("screen-selector"); }, lista);
      await expect(page.locator("#cabecera-lema")).toBeVisible();
      await expect(page.locator("#cabecera-lema")).toHaveText(/^¡Buen(os días|as tardes|as noches), Ana! /);
    }
  });
});

test("cada módulo tiene su frase de Lumi, distinta", async ({ page }) => {
  await alInicio(page);
  const frases = [];
  for (const id of ["huerto", "bosque", "rio", "partes", "mercado"]) {
    await page.evaluate((m) => abrirModulo(m), id);
    await expect(page.locator("#modulo-lumi svg.lumi")).toHaveCount(1);
    frases.push(await page.locator("#modulo-lumi span:last-child").textContent());
  }
  expect(new Set(frases).size).toBe(5);
  expect(frases[1]).toBe("¡Me encanta repartir! Dividir es multiplicar al revés.");
});

test("la victoria: sin «Diploma» en cada partida, un botón grande (y, en una tabla, «Otra ronda») y lo demás como enlaces", async ({ page }) => {
  await alInicio(page);
  await page.evaluate(() => { startTable(3); cancelarEspera(); endGameSuccess(); });
  const v = page.locator("#screen-victory");
  await expect(v).not.toContainText("Diploma");
  await expect(v).not.toContainText("Premio especial");
  await expect(page.locator("#victory-table-name")).toHaveText("La tabla del 3");
  const grandes = await v.locator("button.bubble-font:visible").allTextContents();
  // Con las rondas de 5, una tabla ofrece además seguir con ella; va en segundo plano (contorno, no relleno).
  expect(grandes.map((t) => t.replace(/\s+/g, " ").trim())).toEqual(["Sigue jugando 🌱", "Otra ronda de la tabla del 3"]);
  await expect(page.locator("#btn-otra-ronda")).toHaveClass(/\bbg-white\b/);
  // En otros temas, un solo botón.
  await page.evaluate(() => { startTable("mix"); cancelarEspera(); endGameSuccess(); });
  expect((await v.locator("button.bubble-font:visible").allTextContents()).map((t) => t.replace(/\s+/g, " ").trim())).toEqual(["Sigue jugando 🌱"]);
  for (const t of ["Ver mi huerto", "Ver mi mapa de tablas", "¿Quién juega?"]) await expect(v.locator("button.enlace-tactil", { hasText: t })).toBeVisible();
});

test("«Mi huerto»: primero las plantas, luego las rebeldes y los amigos; las explicaciones, plegadas", async ({ page }) => {
  await alInicio(page);
  await page.evaluate(() => mostrarJardin());
  const orden = await page.evaluate(() => ["jardin-bancales", "rebeldes-titulo", "amigos-titulo", "jardin-como"].map((id) => document.getElementById(id).getBoundingClientRect().top));
  expect([...orden].sort((a, b) => a - b)).toEqual(orden);
  await expect(page.locator("#jardin-como")).not.toHaveAttribute("open", "");
  await expect(page.locator("#estatus-leyenda")).toBeHidden();
  await page.click("#jardin-como summary");
  await expect(page.locator("#estatus-leyenda")).toBeVisible();
});

test("lo que vive en el inicio vuelve al inicio, aunque antes se jugara en un módulo", async ({ page }) => {
  await alInicio(page);
  await page.evaluate(() => abrirModulo("huerto"));
  await page.click("#btn-desafio");
  await page.evaluate(() => { cancelarEspera(); endGameSuccess(); });
  await page.click("#screen-victory button:has-text('Ver mi huerto')");
  await expect(page.locator("#screen-jardin .volver-a")).toHaveText("Inicio");
  await page.evaluate(() => backToSelector());
  await expect(page.locator("#screen-selector")).toBeVisible();
});
