// Lo que Lumi recuerda (js/juego-recuerdos.js): el diario de Lumi, «tú contra ti» y las 10 rebeldes.
import { test, expect } from "@playwright/test";

async function alMenu(page) {
  await page.goto("./");
  await page.fill("#player-name", "Ana");
  await page.click("#screen-welcome button:has-text('A jugar')");
}

/**
 * Juega una partida de la tabla `n` sin pasar por las preguntas: `antes` son intentos de días
 * anteriores ({k: "7x8", ok, ms, m, hace}), `ahora` los de esta partida ([a, b, ok, ms, modo]).
 */
async function partida(page, n, { antes = [], ahora = [] } = {}) {
  await page.evaluate(([n, antes, ahora]) => {
    const dia = (k) => new Date(Date.parse(hoy()) - k * 86400000).toISOString().slice(0, 10);
    for (const { k, hace = 3, ok = 1, ms = 2000, m = "e" } of antes) {
      const [a, b] = k.split("x").map(Number);
      const clave = claveHecho(a, b);
      hechos[clave] = [...(hechos[clave] || []), { d: dia(hace), t: Date.now() - hace * 86400000, m, ok, ms }];
    }
    guardarHechos();
    startTable(n); cancelarEspera();
    for (const [a, b, ok, ms = 2000, modo = "e"] of ahora) registrarIntento(a, b, ok, { modo, ms });
    endGameSuccess();
  }, [n, antes, ahora]);
}

const diario = (page) => page.locator("#victoria-lumi span:last-child");

test.describe("el diario de Lumi", () => {
  test("lo más especial primero: algo que antes se le resistía y hoy salió", async ({ page }) => {
    await alMenu(page);
    await partida(page, 7, { antes: [{ k: "2x7", ok: 0, hace: 2 }, { k: "2x7", ok: 0, hace: 1 }], ahora: [[7, 2, true], [7, 3, true]] });
    await expect(page.locator("#victoria-lumi")).toBeVisible();
    // En la tabla del 7 se dice «7 × 2», como la vio, aunque se guarde junto con 2 × 7.
    await expect(diario(page)).toHaveText("Hoy por fin te salió 7 × 2. Antes se te resistía, y no te rendiste.");
    await expect(page.locator("#victoria-lumi svg.lumi")).toHaveCount(1);
  });

  test("si no, los días seguidos; si no, lo que costó hoy; si no, lo que le falta a Lumi", async ({ page }) => {
    await alMenu(page);
    await partida(page, 3, { antes: [{ k: "3x3", hace: 1 }, { k: "3x4", hace: 2 }], ahora: [[3, 5, true]] });
    await expect(diario(page)).toHaveText("Llevas 3 días seguidos jugando conmigo. Así es como crezco.");

    await page.evaluate(() => { hechos = {}; guardarHechos(); });
    await partida(page, 4, { ahora: [[4, 6, false], [4, 6, true]] });
    await expect(diario(page)).toHaveText("4 × 6 te costó hoy, pero la terminaste bien. Eso cuenta mucho.");

    await page.evaluate(() => { hechos = {}; guardarHechos(); });
    await partida(page, 2, { ahora: [[2, 2, true]] });
    await expect(diario(page)).toHaveText(/^Gracias por jugar conmigo\. Lumi es una semilla\. Con \d tablas? más será un brote\.$/);
  });

  test("en otros temas y en equipo no aparece", async ({ page }) => {
    await alMenu(page);
    await page.evaluate(() => { startTable("div"); cancelarEspera(); endGameSuccess(); });
    await expect(page.locator("#victoria-lumi")).toBeHidden();
    await expect(page.locator("#victoria-contigo")).toBeHidden();
    await expect(page.locator("#victoria-rebelde")).toBeHidden();
  });
});

test.describe("tú contra ti", () => {
  test("compara con la primera vez que las escribió bien, otro día, y solo si mejoró", async ({ page }) => {
    await alMenu(page);
    await partida(page, 6, {
      antes: [{ k: "6x2", ms: 7000, hace: 5 }, { k: "6x3", ms: 8000, hace: 5 }, { k: "6x4", ms: 6000, hace: 5 }],
      ahora: [[6, 2, true, 3000], [6, 3, true, 4000], [6, 4, true, 5000]],
    });
    await expect(page.locator("#victoria-contigo")).toHaveText("⚡ Tú contra ti: en la tabla del 6 tardabas 7 segundos por respuesta la primera vez; hoy, 4 segundos.");
  });

  test("si fue más lento, o hay muy poco para comparar, no dice nada", async ({ page }) => {
    await alMenu(page);
    await partida(page, 6, {
      antes: [{ k: "6x2", ms: 3000 }, { k: "6x3", ms: 3000 }, { k: "6x4", ms: 3000 }],
      ahora: [[6, 2, true, 6000], [6, 3, true, 6000], [6, 4, true, 6000]],
    });
    await expect(page.locator("#victoria-contigo")).toBeHidden();
    await page.evaluate(() => { hechos = {}; guardarHechos(); });
    await partida(page, 6, { antes: [{ k: "6x2", ms: 9000 }, { k: "6x3", ms: 9000 }], ahora: [[6, 2, true, 2000], [6, 3, true, 2000]] });
    await expect(page.locator("#victoria-contigo")).toBeHidden();   // dos no bastan
  });

  test("los tiempos se dicen como se leen: «2,5 segundos», «12 segundos»", async ({ page }) => {
    await alMenu(page);
    expect(await page.evaluate(() => [2500, 4000, 12400, 1000].map(segundos))).toEqual(["2,5 segundos", "4 segundos", "12 segundos", "1 segundo"]);
  });
});

test.describe("las 10 rebeldes", () => {
  test("son las diez más difíciles, sin repetir, y se atrapan al sabérselas de memoria", async ({ page }) => {
    await alMenu(page);
    const r = await page.evaluate(() => ({ n: REBELDES.length, distintas: new Set(REBELDES.map(([a, b]) => claveHecho(a, b))).size }));
    expect(r).toEqual({ n: 10, distintas: 10 });
    // 7 × 8 escrita rápido otro día y hoy: atrapada en esta partida.
    await partida(page, 7, { antes: [{ k: "7x8", hace: 2 }], ahora: [[7, 8, true, 2000]] });
    await expect(page.locator("#victoria-rebelde")).toHaveText("🏆 ¡Atrapaste una rebelde: 7 × 8! Llevas 1 de 10.");
    // La siguiente partida no la vuelve a celebrar.
    await partida(page, 7, { ahora: [[7, 8, true, 2000]] });
    await expect(page.locator("#victoria-rebelde")).toBeHidden();
  });

  test("el álbum, en la pantalla del lugar: atrapadas con el dibujo de su mundo, las demás con su silueta", async ({ page }) => {
    await alMenu(page);
    await page.evaluate(() => {
      const dia = (k) => new Date(Date.parse(hoy()) - k * 86400000).toISOString().slice(0, 10);
      for (const [a, b] of [[7, 8], [6, 7]]) hechos[claveHecho(a, b)] = [1, 0].map((k) => ({ d: dia(k), t: 0, m: "e", ok: 1, ms: 2000 }));
      guardarHechos(); perfilEnUso().mundo = "dinos"; aplicarMundo(); mostrarJardin();
    });
    const cartas = page.locator("#rebeldes-album .rebelde");
    await expect(cartas).toHaveCount(10);
    await expect(page.locator("#rebeldes-album .atrapada")).toHaveCount(2);
    await expect(page.locator('[data-rebelde="7x8"] svg[data-mundo="dinos"]')).toHaveCount(1);
    await expect(page.locator('[data-rebelde="9x9"]')).toContainText("?");
    await expect(page.locator('[data-rebelde="9x9"]')).toContainText("por atrapar");
    await expect(page.locator("#rebeldes-cuenta")).toHaveText("Llevas 2 de 10.");
  });
});
