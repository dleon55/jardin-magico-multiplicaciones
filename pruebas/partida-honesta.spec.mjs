// La partida, honesta y a la vista (piloto de enero de 2027):
//  - Un acierto con la ayuda abierta (el dibujo deja contar los puntos) se
//    guarda marcado y no cuenta para «casi» ni para florecer: dos así ya no
//    dejaban la tabla en «arbolito», que es «tabla sabida», el número que ven
//    la docente, «Mi grupo», las hojas y el diploma.
//  - En una laptop o un proyector (de 610 a 820 px de alto), tras un error,
//    las opciones, lo que pasó y «Siguiente» se ven sin desplazarse, y el
//    aviso de que equivocarse no quita nada ya no mueve las opciones.
import { test, expect } from "@playwright/test";
import { preguntaActual, responder } from "./ayudas.mjs";

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-01-12T10:00:00"));
});

async function alMenu(page) {
  await page.goto("./");
  await page.fill("#player-name", "Ana");
  await page.click("#screen-welcome button:has-text('A jugar')");
  await expect(page.locator("#screen-selector")).toBeVisible();
}

async function aLaPartida(page, tabla = 3) {
  await alMenu(page);
  await page.evaluate((t) => startTable(t), tabla);
  await expect(page.locator("#screen-game")).toBeVisible();
}

const ultimos = (page, a, b, n = 2) => page.evaluate(([a, b, n]) => intentosDe(a, b).slice(-n), [a, b, n]);
const estado = (page, a, b) => page.evaluate(([a, b]) => estadoHecho(a, b), [a, b]);

test.describe("lo que se acierta con la ayuda abierta", () => {
  test("dos aciertos con la ayuda abierta quedan marcados y no dan «casi», tampoco al volver a abrir el juego", async ({ page }) => {
    await aLaPartida(page);
    // Con la ayuda cerrada, el acierto no lleva marca: cuenta como siempre.
    const antes = await preguntaActual(page);
    await responder(page, true);
    expect((await ultimos(page, antes.a, antes.b, 1))[0]).toMatchObject({ ok: 1 });
    expect((await ultimos(page, antes.a, antes.b, 1))[0].a).toBeUndefined();
    await page.evaluate(() => continuar());
    await page.click("#btn-help");
    await expect(page.locator("#help-panel")).toBeVisible();
    const { a, b } = await preguntaActual(page);
    await responder(page, true);
    // La misma multiplicación otra vez, con la ayuda aún abierta.
    await page.evaluate(([a, b]) => { programarRepaso(a, b, 1, 0); continuar(); }, [a, b]);
    expect(await preguntaActual(page)).toMatchObject({ a, b });
    await responder(page, true);
    const dos = await ultimos(page, a, b);
    expect(dos.map((i) => [i.ok, i.a])).toEqual([[1, 1], [1, 1]]);
    expect(["casi", "florecida"]).not.toContain(await estado(page, a, b));
    // Lo guardado pasa por limpiarIntento al cargar: la marca no se pierde.
    await page.reload();
    await page.evaluate(() => cargarPerfilActual());
    expect((await ultimos(page, a, b)).map((i) => i.a)).toEqual([1, 1]);
    expect(["casi", "florecida"]).not.toContain(await estado(page, a, b));
  });

  test("una tabla acertada con la ayuda abierta no es «tabla sabida»: ni arbolito, ni el camino, ni «Sin prisa»", async ({ page }) => {
    await alMenu(page);
    const r = await page.evaluate(() => {
      // Cada caso con el jardín vacío: las tablas comparten plantas (3 × 4 es 4 × 3).
      const caso = (llenar) => { hechos = {}; for (let b = 1; b <= MULTIPLICADORES; b++) llenar(b); guardarHechos(); cargarHechos(); };
      const dia = (k) => new Date(Date.parse(hoy()) - k * 86400000).toISOString().slice(0, 10);
      const escrita = (d, extra) => ({ d, m: "e", ok: 1, ms: null, ...extra });
      const r = {};
      caso((b) => { registrarIntento(3, b, true, { ayuda: true }); registrarIntento(3, b, true, { ayuda: true }); });
      Object.assign(r, { conAyuda: estatusTabla(3), sabidaConAyuda: tablaSabida(3), tramo: estadoTramo({ tabla: 3 }).estado });
      caso((b) => { registrarIntento(3, b, true); registrarIntento(3, b, true); });
      Object.assign(r, { sinAyuda: estatusTabla(3), sabidaSinAyuda: tablaSabida(3) });
      // «Sin prisa» no mide el tiempo: escrita bien en dos días cuenta, si fue sin la ayuda.
      caso((b) => { hechos[claveHecho(6, b)] = [escrita(dia(2), { a: 1 }), escrita(dia(1), { a: 1 })]; });
      r.sinPrisaConAyuda = estatusTabla(6, true);
      caso((b) => { hechos[claveHecho(6, b)] = [escrita(dia(2)), escrita(dia(1))]; });
      r.sinPrisaSinAyuda = estatusTabla(6, true);
      return r;
    });
    expect(r).toEqual({
      conAyuda: "semilla", sabidaConAyuda: false, tramo: "abierto",
      sinAyuda: "arbolito", sabidaSinAyuda: true,
      sinPrisaConAyuda: "semilla", sinPrisaSinAyuda: "arbol",
    });
  });

  test("lo guardado antes, sin la marca, sigue contando aunque traiga «ms: null»", async ({ page }) => {
    await alMenu(page);
    const r = await page.evaluate(() => {
      const viejo = { d: "2027-01-11", m: "o", ok: 1, ms: null };
      hechos[claveHecho(8, 7)] = [viejo, viejo];
      hechos[claveHecho(8, 9)] = [{ ...viejo, a: 1 }, { ...viejo, a: 1 }];
      guardarHechos();
      cargarHechos();
      return [estadoHecho(8, 7), estadoHecho(8, 9)];
    });
    expect(r).toEqual(["casi", "practica"]);
  });
});

test.describe("la partida en una laptop o un proyector", () => {
  const TAMANOS = [[1024, 700], [1280, 720], [1280, 610], [1366, 657]];

  for (const [ancho, alto] of TAMANOS) {
    test(`en ${ancho} × ${alto}, tras un error, las opciones, lo que pasó y «Siguiente» se ven sin desplazarse`, async ({ page }) => {
      await page.setViewportSize({ width: ancho, height: alto });
      await aLaPartida(page);
      const mala = await page.evaluate(() => [...document.querySelectorAll(".btn-option")].find((x) => Number(x.dataset.valor) !== correctAnswer).id);
      await page.click(`#${mala}`);
      await expect(page.locator("#btn-siguiente")).toBeVisible();
      const r = await page.evaluate(() => {
        const abajo = (s) => Math.max(...[...document.querySelectorAll(s)].map((e) => e.getBoundingClientRect().bottom));
        return { alto: innerHeight, desplazado: scrollY, opciones: abajo(".btn-option"), dicho: abajo("#game-feedback"), siguiente: abajo("#btn-siguiente") };
      });
      expect(r.desplazado).toBe(0);
      expect(r.opciones).toBeLessThanOrEqual(r.alto);
      expect(r.dicho).toBeLessThanOrEqual(r.alto);
      expect(r.siguiente).toBeLessThanOrEqual(r.alto);
      // La pregunta sigue siendo lo más grande, y la más larga cabe en el círculo.
      const g = await page.evaluate(() => {
        const q = document.getElementById("question-text");
        q.textContent = "9 × 10";
        const letra = (e) => parseFloat(getComputedStyle(e).fontSize);
        return { pregunta: letra(q), opcion: letra(document.getElementById("opt-0")), texto: q.getBoundingClientRect().width,
          circulo: document.getElementById("girasol").getBoundingClientRect().width * 0.52 };
      });
      expect(g.pregunta).toBeGreaterThan(g.opcion);
      expect(g.texto).toBeLessThanOrEqual(g.circulo);
    });
  }

  for (const [ancho, alto] of [...TAMANOS, [390, 844], [712, 1138]]) {
    test(`en ${ancho} × ${alto}, el aviso de que equivocarse no quita nada no mueve las opciones`, async ({ page }) => {
      await page.setViewportSize({ width: ancho, height: alto });
      await aLaPartida(page);
      await expect(page.locator("#aviso-repaso")).toBeVisible();
      const arriba = () => page.evaluate(() => [...document.querySelectorAll(".btn-option")].map((b) => Math.round(b.getBoundingClientRect().top + scrollY)));
      const conAviso = await arriba();
      await page.evaluate(() => document.getElementById("aviso-repaso").classList.add("hidden"));
      expect(await arriba()).toEqual(conAviso);
      // Y al responder (se quita el aviso, sale lo que pasó y «Siguiente»), tampoco.
      await page.evaluate(() => document.getElementById("aviso-repaso").classList.remove("hidden"));
      const mala = await page.evaluate(() => [...document.querySelectorAll(".btn-option")].find((x) => Number(x.dataset.valor) !== correctAnswer).id);
      await page.click(`#${mala}`);
      await expect(page.locator("#aviso-repaso")).toBeHidden();
      expect(await arriba()).toEqual(conAviso);
    });
  }
});
