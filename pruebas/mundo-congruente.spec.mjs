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
  const mundos = await page.evaluate(() => Object.entries(MUNDOS).map(([k, m]) => ({ k, cuida: m.cuida, camina: m.camina, meta: m.meta, crecio: m.crecio, personaje: m.personaje, valido: personajeValido(m.personaje), lugares: m.lugares })));
  expect(mundos).toHaveLength(8);
  for (const m of mundos) {
    for (const campo of ["cuida", "camina", "meta", "crecio", "personaje"]) expect(m[campo], `${m.k}.${campo}`).toBeTruthy();
    expect(m.valido, m.k).toBe(true);
    if (m.k === "huerto") expect(m.lugares).toBeNull();
    else {
      expect(m.lugares, m.k).toHaveLength(5);
      expect(m.lugares[0], m.k).not.toContain("Huerto");
      for (const [i, tema] of ["tablas", "dividir", "números", "partes", /medir|reloj/].entries()) expect(m.lugares[i].toLowerCase(), m.k).toMatch(tema);
    }
  }
  // Solo el huerto y la granja se quedan con quien cuida el huerto; nadie más repite el gusano ni la fresa.
  expect(mundos.filter((m) => m.personaje === "🧑‍🌾").map((m) => m.k)).toEqual(["huerto", "granja"]);
  expect(mundos.filter((m) => m.camina === "🐛" || m.meta === "🍓").map((m) => m.k)).toEqual(["huerto"]);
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
  await expect(page.locator("#progress-bug")).toHaveText("🚀");
  await expect(page.locator("#progress-meta")).toHaveText("🪐");
  await expect(page.locator("#watering-can")).toHaveText("✨🚀");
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
  await expect(page.locator("#progress-bug")).toHaveText("🐠");
  await expect(page.locator("#progress-meta")).toHaveText("🐚");
  await expect(page.locator("#partida-crecio")).toHaveText("Lo que llegó en esta partida:");
});

test("en el huerto todo sigue igual: gusano, fresa, bancal y «Huerto de las tablas»", async ({ page }) => {
  await entrarCon(page, "huerto");
  expect(await page.evaluate(() => perfilEnUso().emoji)).toBe("🧑‍🌾");
  expect((await rotulos(page))[0]).toBe("Tablas: Huerto de las tablas");
  expect(await page.locator('.escena-lugar[data-lugar="huerto"]').innerHTML()).toContain("#9a5b2b");
  await expect(page.locator(".ambiente-mundo")).toHaveCount(0);
  await page.evaluate(() => startTable(3));
  await expect(page.locator("#progress-bug")).toHaveText("🐛");
  await expect(page.locator("#progress-meta")).toHaveText("🍓");
  await expect(page.locator("#watering-can")).toHaveText("💧🧑‍🌾");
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

for (const [mundo, emoji, primera] of [["espacio", "🚀", "🌍"], ["granja", "🐄", "🐔"], ["bosque", "🌲", "🌲"]]) {
  test(`en ${mundo}: las tarjetas de las tablas, la pestaña de «Mi avance» y los botones llevan lo del mundo`, async ({ page }) => {
    await entrarCon(page, mundo);
    await page.click("#btn-tablas");
    await expect(page.locator(".emoji-tabla").first()).toHaveText(primera);
    expect(await page.locator(".emoji-tabla").allTextContents()).toEqual(await page.evaluate(() => mundo().flora));
    await page.evaluate(() => { backToSelector(); mostrarJardin(); });
    await expect(page.locator('.pestana-avance[data-pantalla="screen-jardin"]')).toContainText(emoji);
    await expect(page.locator('.pestana-avance[data-pantalla="screen-jardin"]')).not.toContainText("🌱");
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

test("lo que ya se veía bien sigue con emojis: botones del inicio, pestañas, barra de avance y tarjetas de las tablas", async ({ page }) => {
  // En #201 y #202 se cambiaron por dibujos propios más pobres; el titular pidió resolverlo y se regresaron.
  await entrarCon(page, "espacio");
  await expect(page.locator("#btn-aventura .mosaico-icono")).toHaveText("🐾");
  await expect(page.locator("#btn-competencia .mosaico-icono")).toHaveText("🏆");
  await expect(page.locator("#screen-selector .mosaico-icono svg")).toHaveCount(0);
  await page.click("#btn-tablas");
  expect(await page.locator(".emoji-tabla").allTextContents()).toEqual(await page.evaluate(() => mundo().flora));
  await page.evaluate(() => startTable(7));
  await expect(page.locator("#progress-bug")).toHaveText("🚀");
  await expect(page.locator("#progress-meta")).toHaveText("🪐");
  await page.evaluate(() => { backToSelector(); mostrarProgreso(); });
  await expect(page.locator(".pestana-avance svg")).toHaveCount(0);
});

// --- Lo que apenas empieza («practicando») y el mapa de tablas, del mundo ---
test("cada mundo marca «practicando» con lo suyo: brote, chispa, huella, gota o huevo", async ({ page }) => {
  await page.goto("./");
  expect(await page.evaluate(() => Object.fromEntries(Object.entries(MUNDOS).map(([k, m]) => [k, m.brote])))).toEqual({
    huerto: "🌱", bosque: "🌱", dinos: "🐾", espacio: "✨", mar: "💧", granja: "🥚", desierto: "🌱", flores: "🌱" });
});

for (const [mundo, brote, sabida] of [["espacio", "✨", "rgb(199, 210, 254)"], ["mar", "💧", "rgb(186, 230, 253)"], ["huerto", "🌱", "rgb(187, 247, 208)"]]) {
  test(`en ${mundo}, el mapa de tablas y los avisos de la partida usan ${brote}, y lo sabido lleva el color del mundo`, async ({ page }) => {
    await entrarCon(page, mundo);
    await page.evaluate(() => {
      const dia = (k) => fechaMenos(hoy(), k);
      for (let k = 1; k <= 10; k++) hechos[claveHecho(2, k)] = [{ d: dia(1), m: "e", ok: 1, ms: 2000 }, { d: dia(0), m: "e", ok: 1, ms: 2000 }];
      hechos[claveHecho(3, 4)] = [{ d: dia(0), m: "o", ok: 1, ms: 2000 }];
      guardarHechos(); mostrarMapa();
    });
    await expect(page.locator('td.celda-mapa[data-hecho="3x4"]')).toContainText(brote);
    await expect(page.locator("#screen-mapa .celda-practica.sim-brote")).toHaveText(brote);
    if (brote !== "🌱") await expect(page.locator("#screen-mapa")).not.toContainText("🌱");
    expect(await page.locator('td.celda-mapa[data-hecho="2x5"]').evaluate((c) => getComputedStyle(c).backgroundColor)).toBe(sabida);
    // Los botones de cada tabla, a la izquierda: verdes solo donde el verde es del mundo.
    const fila = await page.locator(".mapa-fila").first().evaluate((b) => getComputedStyle(b).backgroundColor);
    if (mundo === "huerto") expect(fila).toBe("rgb(240, 253, 244)"); else expect(fila).not.toBe("rgb(240, 253, 244)");
    expect((await new AxeBuilder({ page }).include("#screen-mapa").analyze()).violations).toEqual([]);
    // En la partida: el aviso de que equivocarse no quita nada y el de «te la vuelvo a preguntar».
    await page.evaluate(() => { startTable(7); cancelarEspera(); evaluar(correctAnswer + 1, null); });
    await expect(page.locator("#game-feedback")).toContainText(`en un ratito ${brote}`);
    expect(await page.locator("#screen-game .sim-brote").allTextContents()).toEqual([brote]);
  });
}

test("en la Tienda, el precio de lo que aún no alcanza se lee en todos los mundos (botón apagado: gris, no del color del mundo)", async ({ page }) => {
  await entrarCon(page, "huerto");
  for (const mundo of ["huerto", "espacio", "mar", "desierto", "flores"]) {
    await page.evaluate((m) => { perfilEnUso().mundo = m; aplicarMundo(); mostrarVivero(); }, mundo);
    const apagado = page.locator("#screen-vivero button:disabled").first();
    await expect(apagado).toBeVisible();
    expect(await apagado.evaluate((b) => [getComputedStyle(b).backgroundColor, getComputedStyle(b).color]), mundo).toEqual(["rgb(229, 231, 235)", "rgb(55, 65, 81)"]);
    expect((await new AxeBuilder({ page }).include("#screen-vivero").analyze()).violations, mundo).toEqual([]);
  }
  // Con estrellas de sobra, «Comprar» sí lleva el color del mundo.
  await page.evaluate(() => { perfilEnUso().mundo = "espacio"; aplicarMundo(); ganarEstrellas(500); mostrarVivero(); });
  expect(await page.locator("#screen-vivero button:not(:disabled)", { hasText: "Comprar" }).first().evaluate((b) => getComputedStyle(b).backgroundColor)).toBe("rgb(55, 48, 163)");
});

// --- El resto de las pantallas, sin huerto (aprobado por el titular con la comparación antes y después) ---
test("«Aquí … lo que aciertes» y la felicitación dicen lo del mundo; «Mi mundo» ya no habla de plantas ni de sembrar", async ({ page }) => {
  await entrarCon(page, "huerto");
  for (const [mundo, verbo, brote] of [["huerto", "crece", "🌱"], ["espacio", "aparece", "✨"], ["mar", "llega", "💧"], ["dinos", "llega", "🐾"], ["granja", "llega", "🥚"], ["flores", "crece", "🌱"]]) {
    await page.evaluate((m) => { perfilEnUso().mundo = m; aplicarMundo(); startTable(6); cancelarEspera(); }, mundo);
    await expect(page.locator("#garden-vacio"), mundo).toHaveText(`Aquí ${verbo} lo que aciertes`);
    await page.evaluate(() => { const azar = Math.random; Math.random = () => 0.999; cancelarEspera(); evaluar(correctAnswer, null); Math.random = azar; });
    await expect(page.locator("#game-feedback"), mundo).toContainText(`¡Tu mundo va creciendo! ${brote}`);
    await page.evaluate(() => { cancelarEspera(); backToSelector(); mostrarJardin(); });
    await expect(page.locator("#screen-jardin"), mundo).toContainText("Cada tabla trae menos multiplicaciones nuevas: las demás ya salieron en las tablas de antes.");
    if (!["huerto", "flores"].includes(mundo)) await expect(page.locator("#screen-jardin"), mundo).not.toContainText(/plantas|sembraste/);
  }
});

for (const [mundo, acento, suave] of [["espacio", "rgb(55, 48, 163)", "rgb(224, 231, 255)"], ["mar", "rgb(7, 89, 133)", "rgb(224, 242, 254)"], ["desierto", "rgb(154, 52, 18)", "rgb(255, 237, 213)"]]) {
  test(`en ${mundo}, «Mi mundo», «Mi progreso», «Tu camino» y «Descubre la tabla» llevan el color del mundo, sin verde huerto`, async ({ page }) => {
    await entrarCon(page, mundo);
    await page.evaluate(() => { const dia = (k) => fechaMenos(hoy(), k); for (let k = 1; k <= 10; k++) hechos[claveHecho(2, k)] = [{ d: dia(1), m: "e", ok: 1, ms: 2000 }, { d: dia(0), m: "e", ok: 1, ms: 2000 }]; guardarHechos(); mostrarJardin(); });
    const color = (s, p) => page.locator(s).first().evaluate((e, p) => getComputedStyle(e)[p], p);
    expect(await color("#jardin-barra", "backgroundImage")).toContain(acento);
    expect(await color(".bancal-tabla", "backgroundImage")).toContain(suave);
    expect((await new AxeBuilder({ page }).include("#screen-jardin").analyze()).violations).toEqual([]);
    await page.evaluate(() => mostrarProgreso());
    expect(await color(".tarjeta-lumi", "backgroundColor")).toBe(suave);
    expect(await color("#progreso-lumi", "color")).toBe(acento);
    expect(await color(".ficha-sabida", "backgroundColor")).toBe(acento);
    expect((await new AxeBuilder({ page }).include("#screen-progreso").analyze()).violations).toEqual([]);
    await page.evaluate(() => mostrarCamino());
    expect(await color(".tramo-hecho > .tramo-caja", "backgroundColor")).toBe(suave);
    expect(await color(".tramo-cerrado > .tramo-caja", "backgroundColor")).toBe("rgb(243, 244, 246)");   // lo cerrado sigue gris
    expect((await new AxeBuilder({ page }).include("#screen-camino").analyze()).violations).toEqual([]);
    await page.evaluate(() => mostrarDescubrir(7));
    expect(await color("#descubrir-practicar", "backgroundImage")).not.toContain("rgb(134, 239, 172)");   // el verde de antes
    expect((await new AxeBuilder({ page }).include("#screen-descubrir").analyze()).violations).toEqual([]);
  });
}

test("en el huerto esas pantallas siguen verdes", async ({ page }) => {
  await entrarCon(page, "huerto");
  await page.evaluate(() => { for (let k = 1; k <= 10; k++) hechos[claveHecho(2, k)] = [{ d: fechaMenos(hoy(), 1), m: "e", ok: 1, ms: 2000 }, { d: hoy(), m: "e", ok: 1, ms: 2000 }]; guardarHechos(); mostrarProgreso(); });
  expect(await page.locator(".ficha-sabida").first().evaluate((e) => getComputedStyle(e).backgroundColor)).toBe("rgb(21, 128, 61)");
  expect(await page.locator(".tarjeta-lumi").evaluate((e) => getComputedStyle(e).backgroundColor)).toBe("rgb(247, 254, 231)");
});

test("dos frases sin «crecer»: «Cómo avanza cada tabla» y «Cada respuesta cuenta en el mundo de quien la contesta»", async ({ page }) => {
  await entrarCon(page, "mar");
  await page.evaluate(() => mostrarJardin());
  await expect(page.locator("#estatus-titulo")).toHaveText("Cómo avanza cada tabla");
  await page.evaluate(() => mostrarEquipo());
  await expect(page.locator("#screen-equipo")).toContainText("Cada respuesta cuenta en el mundo de quien la contesta");
  await expect(page.locator("#screen-equipo")).not.toContainText("crece");
});

// --- La Tienda, Lumi y La Aventura, del mundo (aprobado por el titular con la comparación antes y después) ---
test("la Tienda: en espacio, mar y dinosaurios los amigos son del mundo; mismos ids y precios, y nada se pierde al cambiar de mundo", async ({ page }) => {
  await entrarCon(page, "huerto");
  const r = await page.evaluate(() => Object.fromEntries(Object.entries(MUNDOS).map(([k, m]) => [k, m.amigos ? Object.keys(m.amigos).length : 0])));
  expect(r).toEqual({ huerto: 0, bosque: 0, dinos: 11, espacio: 18, mar: 18, granja: 0, desierto: 0, flores: 0 });
  // Cada amigo adaptado existe en la Tienda, trae emoji, nombre y artículo, y en un mundo no se repite ninguno.
  const fallas = await page.evaluate(() => Object.entries(MUNDOS).flatMap(([k, m]) => { if (!m.amigos) return [];
    const ids = new Set(VIVERO.map((v) => v.id)); const vistos = VIVERO.map((v) => amigoDeMundoEn(k, v)).map((v) => v.nombre);
    return [...Object.entries(m.amigos).filter(([id, a]) => !ids.has(id) || a.length !== 3 || !a[0] || !a[1] || !["el", "la"].includes(a[2])).map(([id]) => `${k}:${id}`),
      ...(new Set(vistos).size === vistos.length ? [] : [`${k}: nombres repetidos`])]; }));
  expect(fallas).toEqual([]);
  await page.evaluate(() => { ganarEstrellas(60); comprar("mariposa"); mostrarVivero(); });
  await expect(page.locator("#screen-vivero")).toContainText("Mariposa");
  for (const [mundo, nombre, emoji, siguiente] of [["espacio", "Satélite", "🛰️", "el cometa"], ["mar", "Pez payaso", "🐠", "el camarón"], ["huerto", "Mariposa", "🦋", "la catarina"]]) {
    await page.evaluate((m) => { perfilEnUso().mundo = m; aplicarMundo(); actualizarEstrellas(); mostrarVivero(); }, mundo);
    await expect(page.locator("#screen-vivero li").first(), mundo).toContainText(nombre);
    await expect(page.locator("#screen-vivero li").first(), mundo).toContainText("En tu mundo");   // lo comprado sigue comprado
    await expect(page.locator("#vivero-antojo"), mundo).toContainText(siguiente);
    await page.evaluate(() => mostrarJardin());
    await expect(page.locator('#jardin-amigos [data-amigo="mariposa"]'), mundo).toContainText(emoji);
    expect(await page.evaluate(() => JSON.parse(almacen.leer("compras"))), mundo).toEqual(["mariposa"]);
  }
  // Los precios son los de siempre en cualquier mundo.
  await page.evaluate(() => { perfilEnUso().mundo = "espacio"; aplicarMundo(); mostrarVivero(); });
  await expect(page.locator("#screen-vivero li", { hasText: "Dragón de estrellas" })).toContainText("180");
});

test("Lumi no se describe como planta donde el huerto no es lo suyo; en el huerto sigue siendo semilla y brote", async ({ page }) => {
  await entrarCon(page, "espacio");
  const texto = (m) => page.evaluate((m) => { perfilEnUso().mundo = m; aplicarMundo(); return textoEtapaLumi(); }, m);
  expect(await texto("espacio")).toBe("Lumi va en su etapa 1 de 5. Con 2 tablas más crecerá otra vez.");
  for (const m of ["mar", "dinos"]) expect(await texto(m), m).not.toMatch(/semilla|brote|plantita|arbolito|árbol/);
  for (const m of ["huerto", "bosque", "granja", "desierto", "flores"]) expect(await texto(m), m).toBe("Lumi es una semilla. Con 2 tablas más será un brote.");
  await page.evaluate(() => { perfilEnUso().mundo = "espacio"; aplicarMundo(); anunciarLumi(2); });
  await expect(page.locator("#lumi-crecio")).toHaveText(/^¡Lumi creció! Ya va en su etapa 3 de 5: sabes \d+ tablas\.$/);
  expect(await page.evaluate(() => { for (const a of [1, 2, 3, 4, 5, 6, 7, 8, 9]) for (let k = 1; k <= 10; k++) hechos[claveHecho(a, k)] = [{ d: fechaMenos(hoy(), 1), m: "e", ok: 1, ms: 2000 }, { d: hoy(), m: "e", ok: 1, ms: 2000 }]; guardarHechos(); mostrarPantalla("screen-selector"); return textoEtapaLumi(); }))
    .toBe("Lumi llegó a su etapa 5 de 5: ¡sabes todas las tablas!");
});

test("La Aventura se nombra por sus enemigos en espacio, mar y dinosaurios; en los demás, por su lugar", async ({ page }) => {
  await entrarCon(page, "espacio");
  expect(await page.evaluate(() => AVENTURA_MUNDOS.map((_, i) => nombreAventura(i)))).toEqual(["Los brócolis", "Los monstruos", "Los fantasmas", "Los zombis", "Los aliens", "Las criaturas"]);
  await page.evaluate(() => mostrarAventura());
  await expect(page.locator("#screen-aventura")).toContainText("1. Los brócolis");
  await expect(page.locator("#screen-aventura")).not.toContainText(/huerto|bosque de|castillo/);
  await page.evaluate(() => { aventura.manual = true; empezarNivel(0, 0); });
  await expect(page.locator("#nivel-titulo")).toContainText("Los brócolis · ");
  await page.evaluate(() => { detenerAventura(); mostrarCamino(); });
  await expect(page.locator("#screen-camino")).toContainText("Mundo 1: Los brócolis");
  await page.evaluate(() => { perfilEnUso().mundo = "huerto"; aplicarMundo(); mostrarAventura(); });
  await expect(page.locator("#screen-aventura")).toContainText("1. El huerto de los brócolis");
});
