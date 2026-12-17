// La partida, honesta y a la vista (piloto de enero de 2027):
//  - Un acierto con la ayuda abierta (el dibujo deja contar los puntos) se
//    guarda marcado y no cuenta para «casi» ni para florecer: dos así ya no
//    dejaban la tabla en «arbolito», que es «tabla sabida», el número que ven
//    la docente, «Mi grupo», las hojas y el diploma. Tampoco cuenta como
//    «salió bien la última vez» («Seguir» no pasa a otra tabla, y la próxima
//    vez se elige en vez de escribirse) ni saca de la lista lo que sí cuenta.
//  - En una laptop o un proyector (de 600 a 820 px de alto), la pregunta va a
//    la izquierda y la respuesta a la derecha: tras un error, con opciones o
//    con el teclado y la explicación más larga, «Siguiente» se ve sin
//    desplazarse, y el aviso de que equivocarse no quita nada no mueve las
//    opciones ni, con el teléfono acostado, tapa el botón de la ayuda.
import { test, expect } from "@playwright/test";
import { preguntaActual, responder, escribir } from "./ayudas.mjs";

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-01-12T10:00:00"));
});

async function entrar(page, nombre) {
  await page.fill("#player-name", nombre);
  await page.click("#screen-welcome button:has-text('A jugar')");
  await expect(page.locator("#screen-selector")).toBeVisible();
}

async function alMenu(page) {
  await page.goto("./");
  await entrar(page, "Ana");
}

async function aLaPartida(page, tabla = 3) {
  await alMenu(page);
  await page.evaluate((t) => startTable(t), tabla);
  await expect(page.locator("#screen-game")).toBeVisible();
}

const ultimos = (page, a, b, n = 2) => page.evaluate(([a, b, n]) => intentosDe(a, b).slice(-n), [a, b, n]);
const estado = (page, a, b) => page.evaluate(([a, b]) => estadoHecho(a, b), [a, b]);

/** Dónde termina cada cosa, contando desde lo alto de la página: si cabe en innerHeight, se ve sin desplazarse. */
const abajo = (page, ...selectores) => page.evaluate((ss) => Object.fromEntries([["alto", innerHeight], ...ss.map((s) =>
  [s, Math.max(...[...document.querySelectorAll(s)].map((e) => e.getBoundingClientRect().bottom + scrollY))])]), selectores);

test.describe("lo que se acierta con la ayuda abierta", () => {
  test("dos aciertos con la ayuda abierta no dan «casi» ni se escriben la vez siguiente, tampoco al volver a abrir el juego", async ({ page }) => {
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
    expect((await ultimos(page, a, b, 1))[0]).toMatchObject({ ok: 1, a: 1 });
    // La misma multiplicación otra vez, con la ayuda aún abierta: salió bien,
    // pero con la ayuda, así que se elige otra vez en vez de escribirse.
    await page.evaluate(([a, b]) => { programarRepaso(a, b, 1, 0); continuar(); }, [a, b]);
    expect(await preguntaActual(page)).toMatchObject({ a, b });
    expect(await page.evaluate(() => modoEscrito)).toBe(false);
    await responder(page, true);
    // De lo acertado con la ayuda se guarda solo lo último.
    expect((await ultimos(page, a, b, 6)).map((i) => [i.ok, i.a])).toEqual([[1, 1]]);
    expect(["casi", "florecida"]).not.toContain(await estado(page, a, b));
    // Lo guardado pasa por limpiarIntento al cargar: la marca no se pierde.
    await page.reload();
    await page.evaluate(() => cargarPerfilActual());
    expect((await ultimos(page, a, b, 6)).map((i) => i.a)).toEqual([1]);
    expect(["casi", "florecida"]).not.toContain(await estado(page, a, b));
  });

  test("al acertar con la ayuda abierta se dice, sin regañar, que así no cuenta; sin la ayuda, no se dice", async ({ page }) => {
    await aLaPartida(page);
    await responder(page, true);
    await expect(page.locator("#game-feedback")).not.toContainText("sin la ayuda");
    await page.evaluate(() => continuar());
    await page.click("#btn-help");
    await responder(page, true);
    const sera = await page.evaluate(() => mundo().dice.sera);
    // Si no, quien deja la ayuda abierta juega sin avanzar y sin saber por qué.
    await expect(page.locator("#game-feedback")).toContainText(`. Cuando te salga sin la ayuda, ${sera}.`);
  });

  test("el aviso de la ayuda también se oye, y da tiempo de leerlo antes de la pregunta siguiente", async ({ page }) => {
    await aLaPartida(page);
    await page.evaluate(() => { window.__dicho = []; const antes = speak; window.speak = (t, ...r) => { __dicho.push(t); return antes(t, ...r); }; });
    await page.click("#btn-help");
    await responder(page, true);
    const sera = await page.evaluate(() => mundo().dice.sera);
    expect((await page.evaluate(() => __dicho)).join(" ")).toContain(`Cuando te salga sin la ayuda, ${sera}.`);
    // A los 2 s sigue a la vista (sin aviso, a los 1,6 s ya pasaba sola a la siguiente).
    await page.clock.runFor(2000);
    await expect(page.locator("#game-feedback")).toContainText("sin la ayuda");
  });

  test("lo marchito no se riega con la ayuda abierta, y se dice qué falta", async ({ page }) => {
    await aLaPartida(page);
    const { a, b } = await preguntaActual(page);
    // Florecida hace 20 días: marchita.
    await page.evaluate(([a, b]) => {
      const d = (n) => new Date(Date.parse(hoy()) - n * 86400000).toISOString().slice(0, 10);
      hechos[claveHecho(a, b)] = [{ d: d(22), t: 1, m: "e", ok: 1, ms: 3000 }, { d: d(20), t: 2, m: "e", ok: 1, ms: 3000 }];
      guardarHechos();
    }, [a, b]);
    expect(await page.evaluate(([a, b]) => [estadoHecho(a, b), estaMarchita(a, b)], [a, b])).toEqual(["florecida", true]);
    await page.click("#btn-help");
    await responder(page, true);
    expect(await page.evaluate(([a, b]) => estaMarchita(a, b), [a, b])).toBe(true);
    const vuelve = await page.evaluate(() => mundo().dice.vuelve);
    await expect(page.locator("#game-feedback")).toContainText(`Cuando te salga sin la ayuda, ${vuelve}.`);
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

  test("lo acertado con la ayuda no saca de la lista lo que sí cuenta: lo sabido no baja al acertar, tampoco al volver a abrir el juego", async ({ page }) => {
    await alMenu(page);
    const r = await page.evaluate(() => {
      const dia = (k) => new Date(Date.parse(hoy()) - k * 86400000).toISOString().slice(0, 10);
      const rapida = (d) => ({ d, m: "e", ok: 1, ms: 2000 });
      const lenta = (d) => ({ d, m: "e", ok: 1, ms: 15000 });
      // La tabla del 4 entera florecida; la de 4 × 8, con la lista llena y lo
      // que la hace florecer al principio.
      hechos = {};
      for (let b = 1; b <= MULTIPLICADORES; b++) hechos[claveHecho(4, b)] = [rapida(dia(3)), rapida(dia(2))];
      hechos[claveHecho(4, 8)] = [rapida(dia(3)), rapida(dia(2)), lenta(dia(1)), lenta(dia(1)), lenta(dia(1)), lenta(dia(1))];
      guardarHechos();
      const antes = [estadoHecho(4, 8), estatusTabla(4)];
      // Hoy, con la ayuda abierta, las acierta una y otra vez (lo que guarda evaluar).
      for (let k = 0; k < 6; k++) for (const b of [7, 8]) registrarIntento(4, b, true, { modo: "e", ms: null, ayuda: true });
      const hoyMismo = [estadoHecho(4, 7), estadoHecho(4, 8), estatusTabla(4), tablaSabida(4), intentosDe(4, 8).length];
      cargarHechos();   // como al volver a abrir el juego
      const recargado = [estadoHecho(4, 8), estatusTabla(4), intentosDe(4, 8).length, intentosDe(4, 8).at(-1).a];
      // Lo siguiente ya cuenta: el acierto con la ayuda deja de guardarse.
      registrarIntento(4, 8, true, { modo: "e", ms: 2000 });
      return { antes, hoyMismo, recargado, despues: intentosDe(4, 8).map((i) => i.a ?? 0) };
    });
    expect(r).toEqual({
      antes: ["florecida", "arbol"],
      hoyMismo: ["florecida", "florecida", "arbol", true, 7],
      recargado: ["florecida", "arbol", 7, 1],
      despues: [0, 0, 0, 0, 0, 0],
    });
  });

  test("con la ayuda abierta la tabla no se da por terminada: «Seguir» se queda en ella y «Mi grupo» no la cuenta a medias", async ({ page }) => {
    await alMenu(page);
    const r = await page.evaluate(() => {
      almacen.guardar("diagnostico", "saltado");
      const caso = (ayuda) => {
        hechos = {};
        for (let b = 1; b <= MULTIPLICADORES; b++) { registrarIntento(2, b, true, { ayuda }); registrarIntento(2, b, true, { ayuda }); }
        return { faltan: faltanEnTabla(2), seguir: siguientePaso(true).tabla, seEscribe: seEscribe(2, 7), grupo: avanceDePerfil(perfilActual).tablas[1] };
      };
      return { conAyuda: caso(true), sinAyuda: caso(false) };
    });
    expect(r).toEqual({
      conAyuda: { faltan: 10, seguir: 2, seEscribe: false, grupo: 0 },
      sinAyuda: { faltan: 0, seguir: 5, seEscribe: true, grupo: 2 },
    });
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
      const r = await abajo(page, ".btn-option", "#game-feedback", "#btn-siguiente");
      for (const s of [".btn-option", "#game-feedback", "#btn-siguiente"]) expect(r[s], s).toBeLessThanOrEqual(r.alto);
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

    test(`en ${ancho} × ${alto}, con la respuesta escrita y la explicación más larga, en equipo, el teclado, lo que pasó y «Siguiente» se ven sin desplazarse`, async ({ page }) => {
      await page.setViewportSize({ width: ancho, height: alto });
      await page.goto("./");
      await entrar(page, "Leo");
      await page.click("#screen-selector >> text=¿Quién juega?");
      await entrar(page, "Ana");
      await page.evaluate(() => {
        const dia = (k) => new Date(Date.parse(hoy()) - k * 86400000).toISOString().slice(0, 10);
        // 6 × 8: ya la confundió con 6 × 7 (dio 42), pero la última vez le salió, así
        // que se escribe; 6 × 7 ya floreció, así que sale el puente para recordarla.
        hechos[claveHecho(6, 8)] = [{ d: dia(3), m: "o", ok: 0, ms: 3000, r: 42 }, { d: dia(1), m: "o", ok: 1, ms: 3000 }];
        hechos[claveHecho(6, 7)] = [{ d: dia(3), m: "e", ok: 1, ms: 2000 }, { d: dia(2), m: "e", ok: 1, ms: 2000 }];
        guardarHechos();
        equipo = { ids: [perfilActual, perfiles.find((p) => p.nombre === "Leo").id], turno: -1, original: perfilActual };
        startTable(6);
        // La siguiente vuelve a ser de Ana, y es 6 × 8.
        colaRepaso = [{ a: 6, b: 8, enTurnos: 0, repasosHechos: 0, de: perfilActual }];
        equipo.turno = -1;
        nextQuestion();
      });
      await expect(page.locator("#turno-equipo")).toBeVisible();
      await expect(page.locator("#escritura")).toBeVisible();
      expect(await preguntaActual(page)).toMatchObject({ a: 6, b: 8 });
      const antes = await abajo(page, "#teclado-juego button");
      expect(antes["#teclado-juego button"], "el teclado entero, con «0» y «Listo»").toBeLessThanOrEqual(antes.alto);
      await escribir(page, 42);
      await expect(page.locator("#btn-siguiente")).toBeVisible();
      // Es la explicación más larga que da una multiplicación.
      await expect(page.locator("#game-feedback")).toContainText("Se te cruzan seguido");
      await expect(page.locator("#game-feedback")).toContainText("Para recordarla");
      const r = await abajo(page, "#game-feedback", "#btn-siguiente");
      expect(r["#game-feedback"]).toBeLessThanOrEqual(r.alto);
      expect(r["#btn-siguiente"]).toBeLessThanOrEqual(r.alto);
    });
  }

  test("la división, un tamaño menos, cabe en el círculo", async ({ page }) => {
    await aLaPartida(page, "div");
    for (const [ancho, alto] of TAMANOS) {
      await page.setViewportSize({ width: ancho, height: alto });
      const g = await page.evaluate(() => {
        const q = document.getElementById("question-text");
        q.textContent = "90 ÷ 9";
        return { chica: q.classList.contains("text-2xl"), texto: q.getBoundingClientRect().width,
          circulo: document.getElementById("girasol").getBoundingClientRect().width * 0.52 };
      });
      expect(g.chica).toBe(true);
      expect(g.texto, `${ancho} × ${alto}`).toBeLessThanOrEqual(g.circulo - 6);
    }
  });

  for (const [ancho, alto] of [...TAMANOS, [390, 844], [712, 1138], [667, 320]]) {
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

  test("con el teléfono acostado, el aviso va a la izquierda, bajo la pregunta, y «¿Necesitas ayuda mágica?» se ve", async ({ page }) => {
    await aLaPartida(page);
    for (const [ancho, alto] of [[640, 304], [667, 320], [568, 320], [740, 330]]) {
      await page.setViewportSize({ width: ancho, height: alto });
      const r = await page.evaluate(() => {
        const caja = (id) => document.getElementById(id).getBoundingClientRect();
        return { alto: innerHeight, ayuda: caja("btn-help").bottom + scrollY, aviso: caja("aviso-repaso"), girasol: caja("girasol"), opciones: caja("opciones") };
      });
      const donde = `${ancho} × ${alto}`;
      expect(r.ayuda, donde).toBeLessThanOrEqual(r.alto);
      expect(r.aviso.right, donde).toBeLessThanOrEqual(r.opciones.left);
      expect(r.aviso.top, donde).toBeGreaterThanOrEqual(r.girasol.bottom - 8);
      expect(r.aviso.top + 20, `${donde}: se empieza a leer`).toBeLessThanOrEqual(r.alto);
    }
  });
});
