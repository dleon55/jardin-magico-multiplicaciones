// Cada mundo, congruente: quien elige el espacio no ve un huerto, un granjero ni una fresa.
// El mapa (sus lugares y lo que brota en el camino), la partida (quién avanza, hacia dónde y
// qué se dice de lo ganado) y el personaje de serie siguen al mundo elegido.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.use({ storageState: { cookies: [], origins: [] } });

/** Entra por la guía eligiendo un mundo y deja el inicio con «Más temas» abierta. */
async function entrarCon(page, mundo) {
  await page.goto("./");
  await page.fill("#guia-nombre", "Ana");
  await page.click("#guia-seguir");
  await page.click(`#screen-guia label:has(input[value="${mundo}"])`);
  await page.click("#guia-seguir");
  await page.evaluate(() => { almacen.guardar("diagnostico", "saltado"); backToSelector(); abrirSeccion("temas"); });
  await expect(page.locator("#mundo-mapa svg.mundo-arte")).toBeVisible();
}
const rotulos = (page) => page.locator(".lugar-mundo").evaluateAll((bs) => bs.map((b) => b.getAttribute("aria-label").split(".")[0]));

test("los ocho mundos traen lo suyo: quién cuida, quién avanza, la meta, el verbo, el personaje y sus lugares", async ({ page }) => {
  await page.goto("./");
  const mundos = await page.evaluate(() => Object.entries(MUNDOS).map(([k, m]) => ({ k, crecio: m.crecio, personaje: m.personaje, valido: personajeValido(m.personaje), lugares: m.lugares })));
  expect(mundos).toHaveLength(8);
  for (const m of mundos) {
    for (const campo of ["crecio", "personaje"]) expect(m[campo], `${m.k}.${campo}`).toBeTruthy();
    expect(m.valido, m.k).toBe(true);
    if (m.k === "huerto") expect(m.lugares).toBeNull();
    else {
      expect(m.lugares, m.k).toHaveLength(5);
      expect(m.lugares[0], m.k).not.toContain("Huerto");
      for (const [i, tema] of ["tablas", "dividir", "números", "partes", /medir|reloj/].entries()) expect(m.lugares[i].toLowerCase(), m.k).toMatch(tema);
    }
  }
  // Solo el huerto y la granja se quedan con quien cuida el huerto.
  expect(mundos.filter((m) => m.personaje === "🧑‍🌾").map((m) => m.k)).toEqual(["huerto", "granja"]);
  // Quien avanza en la barra es un dibujo propio, distinto en cada mundo (antes, un emoji).
  const andantes = await page.evaluate(() => Object.keys(MUNDOS).map((k) => svgAndante(k)));
  expect(new Set(andantes).size).toBe(8);
  for (const a of andantes) expect(a).toMatch(/^<svg class="arte andante-arte"/);
});

test("en el espacio: cohete, planeta, base y estrellas; nada de huerto", async ({ page }) => {
  await entrarCon(page, "espacio");
  expect(await page.evaluate(() => perfilEnUso().emoji)).toBe("🚀");
  expect(await rotulos(page)).toEqual(["Tablas: Base de las tablas", "Dividir: Luna de dividir", "Números: Cinturón de los números", "Fracciones: Planeta de las partes", "Medir: Estación de medir"]);
  // El dibujo de Tablas ya no es el bancal con brotes (tierra #9a5b2b, brotes #4ade80).
  const tablas = await page.locator('.escena-lugar[data-lugar="huerto"]').innerHTML();
  expect(tablas).not.toContain("#9a5b2b");
  expect(tablas).not.toContain("#4ade80");
  await expect(page.locator(".ambiente-mundo circle")).toHaveCount(46);
  // Lo aprendido brota como estrellas, sin tallo.
  await page.evaluate(() => { for (let k = 1; k <= 10; k++) hechos[claveHecho(2, k)] = [{ d: fechaMenos(hoy(), 1), m: "e", ok: 1, ms: 2000 }, { d: hoy(), m: "e", ok: 1, ms: 2000 }]; guardarHechos(); mostrarPantalla("screen-selector"); });
  expect(await page.locator(".flor-mundo").count()).toBeGreaterThan(0);
  expect(await page.locator(".flor-mundo").first().innerHTML()).not.toContain("#15803d");
  // El módulo dice el nombre del lugar en este mundo.
  await page.click("#btn-tablas");
  await expect(page.locator("#modulo-lugar")).toHaveText("En tu mundo: Base de las tablas");
  // La partida.
  await page.evaluate(() => startTable(7));
  await expect(page.locator('#progress-bug svg.andante-arte[data-mundo="espacio"]')).toBeVisible();
  await expect(page.locator('#progress-meta svg.planta-arte[data-mundo="espacio"][data-estado="florecida"]')).toBeVisible();
  for (const id of ["progress-bug", "progress-meta"]) await expect(page.locator(`#${id}`)).toHaveText("");   // sin emojis
  await expect(page.locator('#watering-can svg.personaje-arte[data-personaje="🚀"]')).toBeVisible();
  await expect(page.locator("#watering-can")).toHaveText("");
  await expect(page.locator("#partida-crecio")).toHaveText("Lo que apareció en esta partida:");
  // La pregunta no va en un girasol amarillo y café.
  const centro = await page.locator("#girasol > svg circle").last().evaluate((c) => getComputedStyle(c).color);
  expect(centro).toBe("rgb(30, 27, 75)");
  await page.evaluate(() => { for (let i = 0; i < 5; i++) { cancelarEspera(); evaluar(correctAnswer, null); cancelarEspera(); if (score < targetScore) nextQuestion(); } endGameSuccess(); });
  await expect(page.locator("#victoria-crecio")).toHaveText("Esto apareció en esta ronda:");
});

test("en el fondo del mar: pez, concha, arrecife y estrellas de mar", async ({ page }) => {
  await entrarCon(page, "mar");
  expect(await page.evaluate(() => perfilEnUso().emoji)).toBe("🐙");
  expect((await rotulos(page))[0]).toBe("Tablas: Arrecife de las tablas");
  expect(await page.locator('.escena-lugar[data-lugar="huerto"]').innerHTML()).not.toContain("#9a5b2b");
  await page.evaluate(() => startTable(3));
  await expect(page.locator('#progress-bug svg.andante-arte[data-mundo="mar"]')).toBeVisible();
  await expect(page.locator('#progress-meta svg.planta-arte[data-mundo="mar"]')).toBeVisible();
  await expect(page.locator("#partida-crecio")).toHaveText("Lo que llegó en esta partida:");
});

test("en el huerto todo sigue igual: gusano, fresa, bancal y «Huerto de las tablas»", async ({ page }) => {
  await entrarCon(page, "huerto");
  expect(await page.evaluate(() => perfilEnUso().emoji)).toBe("🧑‍🌾");
  expect((await rotulos(page))[0]).toBe("Tablas: Huerto de las tablas");
  expect(await page.locator('.escena-lugar[data-lugar="huerto"]').innerHTML()).toContain("#9a5b2b");
  await expect(page.locator(".ambiente-mundo")).toHaveCount(0);
  await page.evaluate(() => startTable(3));
  await expect(page.locator('#progress-bug svg.andante-arte[data-mundo="huerto"]')).toBeVisible();
  await expect(page.locator('#progress-meta svg.planta-arte[data-mundo="huerto"]')).toBeVisible();
  await expect(page.locator('#watering-can svg.personaje-arte[data-personaje="🧑‍🌾"]')).toBeVisible();
  await expect(page.locator("#partida-crecio")).toHaveText("Lo que creció en esta partida:");
});

test("al cambiar de mundo, el personaje de serie cambia con él; el que se eligió, se conserva", async ({ page }) => {
  await entrarCon(page, "huerto");
  const cambiar = async (mundo, personaje) => {
    await page.evaluate(() => mostrarMiMundo());
    await page.click(`#screen-mundo label:has(input[name="mundo-cambio"][value="${mundo}"])`);
    if (personaje) await page.click(`#screen-mundo label:has(input[name="personaje-cambio"][value="${personaje}"])`);
    await page.evaluate(() => guardarMiMundo());
    return page.evaluate(() => [perfilEnUso().mundo, perfilEnUso().emoji]);
  };
  expect(await cambiar("espacio")).toEqual(["espacio", "🚀"]);
  expect(await cambiar("mar")).toEqual(["mar", "🐙"]);
  expect(await cambiar("dinos", "🦉")).toEqual(["dinos", "🦉"]);   // lo eligió
  expect(await cambiar("espacio")).toEqual(["espacio", "🦉"]);     // y lo conserva
  // El mapa y la partida se repintan con el mundo nuevo.
  await page.evaluate(() => abrirSeccion("temas"));
  expect((await rotulos(page))[0]).toBe("Tablas: Base de las tablas");
});

for (const mundo of ["espacio", "mar"]) {
  test(`el mapa de ${mundo} cabe en el teléfono y pasa la revisión de accesibilidad`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await entrarCon(page, mundo);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    expect((await new AxeBuilder({ page }).include("#screen-selector").analyze()).violations).toEqual([]);
    await page.evaluate(() => startTable(4));
    expect((await new AxeBuilder({ page }).include("#screen-game").analyze()).violations).toEqual([]);
  });
}

// --- Cada mundo con su mapa, sus dibujos y su color (los ocho) ---
const SELLOS = {   // algo que solo tiene el lugar de las tablas de ese mundo: [color propio, lo que no debe llevar]
  huerto: "#9a5b2b", bosque: "#ef4444", dinos: "#713f12", granja: "#dc2626", desierto: "#38bdf8", flores: "#65a30d", espacio: "#8286c4", mar: "#f5d79b",
};

test("los ocho mapas son distintos: cada mundo dibuja a su modo el lugar de las tablas, los árboles y el camino", async ({ page }) => {
  await entrarCon(page, "huerto");
  const vistos = {};
  for (const mundo of Object.keys(SELLOS)) {
    const [tablas, dividir, flores, pasto] = await page.evaluate((m) => {
      perfilEnUso().mundo = m; aplicarMundo();
      for (const a of [2, 5]) for (let k = 1; k <= 10; k++) hechos[claveHecho(a, k)] = [{ d: fechaMenos(hoy(), 1), m: "e", ok: 1, ms: 2000 }, { d: hoy(), m: "e", ok: 1, ms: 2000 }];
      mostrarPantalla("screen-selector");
      const q = (s) => document.querySelector(s)?.innerHTML ?? "";
      return [q('.escena-lugar[data-lugar="huerto"]'), q('.escena-lugar[data-lugar="bosque"]'), q(".flor-mundo"), getComputedStyle(document.body).getPropertyValue("--mundo-pasto").trim()];
    }, mundo);
    expect(tablas, mundo).toContain(SELLOS[mundo]);
    if (mundo !== "huerto") expect(tablas, mundo).not.toContain("#9a5b2b");
    expect(flores.length, mundo).toBeGreaterThan(0);
    vistos[mundo] = { tablas, dividir, flores, pasto };
  }
  // Ningún par de mundos comparte el dibujo de las tablas ni el color del suelo.
  for (const campo of ["tablas", "pasto"]) expect(new Set(Object.values(vistos).map((v) => v[campo])).size, campo).toBe(8);
  // Los árboles de dividir: al menos seis formas o colores distintos (huerto y granja se parecen: redondos).
  expect(new Set(Object.values(vistos).map((v) => v.dividir.replace(/[\d. -]+/g, ""))).size).toBeGreaterThanOrEqual(6);
  // Lo que brota en el camino: flores (huerto, granja, flores), hongos, huellas, cactus, estrellas y estrellas de mar.
  expect(new Set(Object.values(vistos).map((v) => v.flores.replace(/[\d. -]+/g, "").slice(0, 60))).size).toBeGreaterThanOrEqual(5);
});

for (const [mundo, emoji] of [["espacio", "🚀"], ["granja", "🐄"], ["bosque", "🌲"]]) {
  test(`en ${mundo}: las tarjetas de las tablas, la pestaña de «Mi avance» y los botones llevan lo del mundo`, async ({ page }) => {
    await entrarCon(page, mundo);
    await page.click("#btn-tablas");
    // Nueve dibujos de lo que da cada tabla en este mundo, cada uno con el color de su tabla; ningún emoji.
    await expect(page.locator(`.emoji-tabla > svg.planta-arte[data-mundo="${mundo}"][data-estado="florecida"]`)).toHaveCount(9);
    expect((await page.locator(".emoji-tabla").allTextContents()).join("").trim()).toBe("");
    expect(await page.locator(".emoji-tabla > svg").evaluateAll((ss) => new Set(ss.map((s) => s.innerHTML)).size)).toBe(9);
    const lado = await page.locator(".emoji-tabla > svg").first().evaluate((s) => s.getBoundingClientRect().width);
    expect(lado).toBeGreaterThanOrEqual(40);
    await page.evaluate(() => { backToSelector(); mostrarJardin(); });
    // La pestaña del mundo lleva dibujado lo que crece ahí; ningún emoji.
    await expect(page.locator(`.pestana-avance[data-pantalla="screen-jardin"] > svg.planta-arte[data-mundo="${mundo}"]`)).toBeVisible();
    expect((await page.locator(".pestana-avance").allTextContents()).join("")).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(emoji).toBeTruthy();
  });
}

for (const [mundo, acento] of [["espacio", "rgb(55, 48, 163)"], ["mar", "rgb(7, 89, 133)"], ["desierto", "rgb(154, 52, 18)"], ["flores", "rgb(157, 23, 77)"]]) {
  test(`en ${mundo}, los títulos y el botón principal toman el color del mundo, con buen contraste`, async ({ page }) => {
    await entrarCon(page, mundo);
    await page.evaluate(() => mostrarJardin());
    expect(await page.locator("#screen-jardin h2[data-foco]").evaluate((h) => getComputedStyle(h).color)).toBe(acento);
    expect((await new AxeBuilder({ page }).include("#screen-jardin").analyze()).violations).toEqual([]);
    await page.evaluate(() => { startTable(2); for (let i = 0; i < 5; i++) { cancelarEspera(); evaluar(correctAnswer, null); cancelarEspera(); if (score < targetScore) nextQuestion(); } endGameSuccess(); });
    await expect(page.locator("#screen-victory")).toBeVisible();
    expect((await new AxeBuilder({ page }).include("#screen-victory").analyze()).violations).toEqual([]);
    await page.evaluate(() => { backToSelector(); abrirModulo("huerto"); });
    expect((await new AxeBuilder({ page }).include("#screen-modulo").analyze()).violations).toEqual([]);
  });
}

test("en el huerto los títulos siguen verdes", async ({ page }) => {
  await entrarCon(page, "huerto");
  await page.evaluate(() => mostrarJardin());
  expect(await page.locator("#screen-jardin h2[data-foco]").evaluate((h) => getComputedStyle(h).color)).toBe("rgb(21, 128, 61)");
});

test("el mapa de tablas va dibujado: cada casilla con el dibujo de su estado en ese mundo, y la leyenda igual", async ({ page }) => {
  await entrarCon(page, "espacio");
  await page.evaluate(() => {
    const dia = (k) => fechaMenos(hoy(), k);
    for (let k = 1; k <= 10; k++) hechos[claveHecho(2, k)] = [{ d: dia(1), m: "e", ok: 1, ms: 2000 }, { d: dia(0), m: "e", ok: 1, ms: 2000 }];
    hechos[claveHecho(3, 4)] = [{ d: dia(0), m: "e", ok: 1, ms: 2000 }];
    guardarHechos(); mostrarMapa();
  });
  await expect(page.locator('td.celda-mapa[data-hecho="2x5"] svg.planta-arte[data-estado="florecida"][data-mundo="espacio"]')).toBeVisible();
  await expect(page.locator('td.celda-mapa[data-hecho="3x4"] svg.planta-arte')).toHaveCount(1);
  await expect(page.locator('td.celda-mapa[data-hecho="9x9"] svg')).toHaveCount(0);   // lo nuevo, vacío
  // Ninguna casilla lleva emoji: solo el texto para el lector de pantalla.
  const visibles = await page.locator("td.celda-mapa > span[aria-hidden]").evaluateAll((ss) => ss.map((s) => s.textContent.trim()).join(""));
  expect(visibles).toBe("");
  for (const estado of ["florecida", "marchita", "casi", "practica"]) await expect(page.locator(`#screen-mapa [data-sim="${estado}"] svg[data-estado="${estado}"]`)).toBeVisible();
  // El dibujo cabe en su casilla.
  const [celda, dibujo] = await page.locator('td.celda-mapa[data-hecho="2x5"]').evaluate((td) => [td.getBoundingClientRect().width, td.querySelector("svg").getBoundingClientRect().width]);
  expect(dibujo).toBeLessThanOrEqual(celda);
  expect((await new AxeBuilder({ page }).include("#screen-mapa").analyze()).violations).toEqual([]);
});

test("los trece personajes van dibujados: en el encabezado, al elegir y en «¿Quién juega?»; los de flor antiguos siguen", async ({ page }) => {
  await entrarCon(page, "huerto");
  const r = await page.evaluate(() => {
    const todos = [PERSONAJE_INICIAL, ...PERSONAJES];
    const dibujos = todos.map((e) => svgPersonaje(e));
    return { n: todos.length, distintos: new Set(dibujos).size, svg: dibujos.every((d) => d.startsWith("<svg") && !/NaN|undefined/.test(d)), antiguos: EMOJIS_PERFIL.map((e) => svgPersonaje(e) === e) };
  });
  expect(r).toEqual({ n: 13, distintos: 13, svg: true, antiguos: Array(8).fill(true) });
  await expect(page.locator("#display-personaje svg.personaje-arte")).toBeVisible();
  await page.evaluate(() => mostrarMiMundo());
  await expect(page.locator("#screen-mundo .elegir-personaje svg.personaje-arte")).toHaveCount(13);
  expect((await page.locator("#screen-mundo .elegir-personaje label").allTextContents()).join("")).not.toMatch(/\p{Extended_Pictographic}/u);
  // Cada personaje sigue teniendo su nombre para el lector de pantalla.
  expect(await page.locator("#screen-mundo .elegir-personaje input").evaluateAll((is) => is.every((i) => (i.getAttribute("aria-label") || i.closest("label").textContent).trim().length > 0))).toBe(true);
  expect((await new AxeBuilder({ page }).include("#screen-mundo").analyze()).violations).toEqual([]);
  await page.evaluate(() => cambiarDeJugador());
  await expect(page.locator(".btn-perfil svg.personaje-arte").first()).toBeVisible();
});

test("los botones del inicio llevan iconos dibujados, no emojis", async ({ page }) => {
  await entrarCon(page, "huerto");
  await page.evaluate(() => { abrirSeccion("juegos"); abrirSeccion("avance"); });
  const usos = await page.locator("#screen-selector .mosaico-icono use, #screen-selector details.plegado > summary use, #cabecera-menu .chip-cabecera use").evaluateAll((us) => us.map((u) => u.getAttribute("href")));
  expect(usos.length).toBeGreaterThanOrEqual(14);
  // Cada icono existe en la lámina.
  for (const h of new Set(usos)) expect(await page.locator(`symbol${h}`).count(), h).toBe(1);
  const textos = await page.locator("#atajos .mosaico-titulo, #mas-juegos .mosaico-titulo, #mas-avance .mosaico-titulo, #screen-selector .mosaico-icono, details.plegado > summary, .chip-cabecera").allTextContents();   // los subtítulos pueden llevar ⭐ (lo que falta para un premio)
  expect(textos.join(" ")).not.toMatch(/\p{Extended_Pictographic}/u);
  // Los dibujos se ven (no miden cero) y caben en su círculo.
  for (const lado of await page.locator("#atajos .mosaico-icono > svg").evaluateAll((ss) => ss.map((s) => s.getBoundingClientRect().width))) expect(lado).toBeGreaterThanOrEqual(18);
});
