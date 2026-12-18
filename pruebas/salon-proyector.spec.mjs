// La competencia por equipos, lista para el proyector del salón (piloto de enero de
// 2027): se lee desde el fondo y cabe sin desplazar, el fallo suena, ir al inicio no
// borra la partida (tampoco al estrenar una versión nueva), la tabla de la clase se
// propone a todos, la correcta se marca también sin color (y el tachado se ve en
// Safari) y el cierre dice primero lo que logró el grupo.
import { test, expect } from "@playwright/test";
import { readFile, readdir } from "node:fs/promises";

const leer = (archivo) => readFile(new URL(`../${archivo}`, import.meta.url), "utf8");

async function alMenu(page) {
  await page.goto("./");
  await page.fill("#player-name", "Sofía");
  await page.click("#screen-welcome button:has-text('A jugar')");
  await page.evaluate(() => { almacen.guardar("diagnostico", "saltado"); cargarPerfilActual(); backToSelector(); });
}

/** Abre la competencia y la empieza con `equipos` equipos y 3 preguntas por equipo (y, si se dan, esos nombres). */
async function empezar(page, equipos = 4, nombres = []) {
  await page.click("#btn-competencia");
  await page.click(`#comp-cuantos button:has-text("${equipos}")`);
  await page.click('#comp-rondas button:has-text("3 por equipo")');
  for (const [i, n] of nombres.entries()) await page.locator(".comp-nombre").nth(i).fill(n);
  await page.click("#comp-empezar");
  await expect(page.locator("#comp-jugar")).toBeVisible();
}

/** Responde el turno, bien o con una opción equivocada; devuelve el resultado correcto. */
async function responder(page, bien) {
  const [a, b] = (await page.locator("#comp-op").textContent()).split("×").map((x) => Number(x.trim()));
  const boton = bien ? page.locator(`#comp-opciones button[data-valor="${a * b}"]`) : page.locator(`#comp-opciones button:not([data-valor="${a * b}"])`).first();
  await boton.click();
  return a * b;
}

/** Lo que importa para jugar en el proyector: tamaños y si cabe en la ventana. */
const medir = (page) => page.evaluate(() => {
  const caja = (sel) => document.querySelector(sel).getBoundingClientRect();
  const letra = (sel) => parseFloat(getComputedStyle(document.querySelector(sel)).fontSize);
  const fuera = ["#comp-marcador", "#comp-turno", "#comp-op", "#comp-opciones", "#comp-siguiente", "#screen-competencia .btn-volver"]
    .filter((sel) => { const r = caja(sel); return r.top < 0 || r.bottom > innerHeight || r.right > innerWidth; });
  return {
    marcador: Math.min(...[...document.querySelectorAll("#comp-marcador li")].map((li) => parseFloat(getComputedStyle(li).fontSize))),
    turno: letra("#comp-turno"), op: letra("#comp-op"), opcion: letra("#comp-opciones button"),
    fuera, alto: document.documentElement.scrollHeight, ventana: innerHeight,
    anchoDoc: document.documentElement.scrollWidth, anchoVentana: document.documentElement.clientWidth,
    tarjeta: document.querySelector("main").getBoundingClientRect().width / innerWidth,
    siguienteAbajo: caja("#comp-siguiente").bottom,
  };
});

// En el proyector, el marcador va como siempre (en dos filas si hace falta) y solo si la
// pantalla no alcanza pasa, como último recurso, a una fila con el mismo ancho por equipo
// («comp-apretado»): antes, a 1280 × 610 con «Letra grande», a 960 × 540 sin ella o con
// nombres largos, se partía y sacaba «Inicio» de la pantalla. Donde cabía, nada cambia:
// «Letra grande» sigue agrandando y con 2 o 3 equipos no se toca.
const LARGOS = ["Las Mariposas Azules", "Los Dinosaurios Rojo", "Los Cometas Veloces", "Las Estrellas de 3ºA"];
const CASOS = [
  // [ancho, alto, «Letra grande», equipos, nombres, ¿último recurso?]
  [1280, 720, false, 4, [], false], [1280, 720, true, 4, [], false], [1280, 700, true, 4, [], false],
  [1280, 610, false, 4, [], false], [1280, 600, false, 4, [], false], [1920, 1080, true, 4, LARGOS, false],
  [1280, 610, true, 2, [], false], [1280, 610, true, 3, [], false], [1280, 610, false, 4, ["Las Mariposas Azules"], false],
  [1024, 768, false, 4, [], false], [1024, 768, true, 4, [], false], [1024, 650, false, 4, [], false], [1138, 700, false, 4, [], false],
  [1280, 610, true, 4, [], true], [1280, 610, true, 4, LARGOS, true], [1024, 768, true, 4, LARGOS, true],
  [1280, 610, true, 4, ["Las Mariposas Azules"], true],   // un nombre largo no recorta a los cortos
  [1024, 600, false, 4, [], true], [1024, 600, true, 4, [], true], [960, 540, false, 4, [], true], [960, 540, false, 4, LARGOS, true],
];
for (const [ancho, alto, grande, equipos, nombres, apretado] of CASOS) {
  test(`en el proyector (${ancho} × ${alto}${grande ? ", «Letra grande»" : ""}, ${equipos} equipos${nombres.length ? `, ${nombres.length === 1 ? "un nombre largo" : "nombres largos"}` : ""}) todo se lee de lejos y cabe sin desplazar, antes y después de responder`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: alto });
    await alMenu(page);
    if (grande) await page.evaluate(() => { ajustes.grande = true; aplicarAjustes(); });
    await empezar(page, equipos, nombres);
    // El título grande se oculta mientras se juega; «Inicio» sigue a la vista para salir.
    await expect(page.locator("#comp-titulo")).toBeHidden();
    await expect(page.locator("#screen-competencia .btn-volver")).toBeVisible();
    const antes = await medir(page);
    expect(await page.evaluate(() => document.getElementById("comp-jugar").classList.contains("comp-apretado"))).toBe(apretado);
    if (!apretado) {
      // Donde cabe, como siempre: 32 px, y con «Letra grande», 2rem × 115 %.
      expect(antes.marcador).toBeGreaterThanOrEqual(grande ? 36 : 32);
      expect(antes.turno).toBeGreaterThanOrEqual(grande ? 36 : 32);
    } else {
      // Último recurso: en proporción a la pantalla, como se ve proyectado (28 px a 1280).
      expect(antes.marcador).toBeGreaterThanOrEqual(ancho >= 1280 ? 28 : 20);
    }
    const marcas = await page.evaluate(() => [...document.querySelectorAll("#comp-marcador li")].map((li) => {
      const caja = li.getBoundingClientRect(), rango = document.createRange();
      rango.selectNodeContents(li.lastChild);   // los puntos
      const puntos = rango.getBoundingClientRect(), nombre = li.querySelector(".comp-marca-nombre");
      return { arriba: li.offsetTop,   // offsetTop: el del turno va con scale()
        texto: li.innerText, nombre: nombre.textContent, cortado: nombre.scrollWidth > nombre.clientWidth + 1,
        puntosAdentro: puntos.left >= caja.left - 1 && puntos.right <= caja.right + 1 && puntos.width > 0 };
    }));
    if (apretado) expect(new Set(marcas.map((m) => m.arriba)).size).toBe(1);
    // El texto no cambia («Nombre: 0», en una línea) y los puntos se ven dentro de su recuadro.
    for (const m of marcas) {
      expect(m.texto).toBe(`${m.nombre}: 0`);
      expect(m.puntosAdentro, m.nombre).toBe(true);
      // Los nombres que vienen puestos no se acortan; uno largo, solo si no queda de otra.
      if (m.nombre.length <= 13) expect(m.cortado, m.nombre).toBe(false);
    }
    if (nombres.length) expect(marcas.map((m) => m.nombre).slice(0, nombres.length)).toEqual(nombres);
    expect(antes.op).toBeGreaterThan(60);   // la multiplicación, más grande que en el teléfono
    expect(antes.tarjeta).toBeGreaterThan(0.9);   // casi todo el ancho
    expect(antes.fuera).toEqual([]);
    expect(antes.alto).toBeLessThanOrEqual(antes.ventana + 1);
    await responder(page, false);
    await expect(page.locator("#comp-siguiente")).toBeVisible();
    const despues = await medir(page);
    expect(despues.fuera).toEqual([]);
    expect(despues.siguienteAbajo).toBeLessThanOrEqual(despues.ventana);
    expect(despues.alto).toBeLessThanOrEqual(despues.ventana + 1);
    expect(despues.anchoDoc).toBeLessThanOrEqual(despues.anchoVentana);
    // Al responder nada brinca: «Siguiente equipo» ya tenía su lugar.
    expect(Math.abs(despues.siguienteAbajo - antes.siguienteAbajo)).toBeLessThan(0.5);
  });
}

test("el marcador se vuelve a medir al cambiar «Letra grande» a media partida, al cambiar el tamaño de la ventana y en otra competencia", async ({ page }) => {
  const estado = () => page.evaluate(() => ({
    apretado: document.getElementById("comp-jugar").classList.contains("comp-apretado"),
    letra: parseFloat(getComputedStyle(document.querySelector("#comp-marcador li")).fontSize),
    cabe: document.documentElement.scrollHeight <= innerHeight + 1 }));
  await page.setViewportSize({ width: 1280, height: 610 });
  await alMenu(page);
  await empezar(page, 4);
  expect(await estado()).toEqual({ apretado: false, letra: 32, cabe: true });
  // «Letra grande» desde Ajustes, sin esperar al siguiente turno.
  await page.evaluate(() => cambiarAjuste("grande"));
  expect(await estado()).toMatchObject({ apretado: true, cabe: true });
  await page.evaluate(() => cambiarAjuste("grande"));
  expect(await estado()).toEqual({ apretado: false, letra: 32, cabe: true });
  // Con más pantalla, se quita; al volver, se pone.
  await page.evaluate(() => cambiarAjuste("grande"));
  await page.setViewportSize({ width: 1920, height: 1080 });
  await expect.poll(estado).toEqual({ apretado: false, letra: 36.8, cabe: true });
  await page.setViewportSize({ width: 1280, height: 610 });
  await expect.poll(estado).toMatchObject({ apretado: true, cabe: true });
  // Fuera de la competencia no se toca; otra competencia, de 2 equipos, empieza sin apretar.
  await page.click("#screen-competencia .btn-volver");
  await page.setViewportSize({ width: 1280, height: 600 });
  // (el evento de cambio de tamaño puede llegar un instante después)
  await expect.poll(() => page.evaluate(() => document.getElementById("comp-jugar").classList.contains("comp-apretado"))).toBe(false);
  await page.setViewportSize({ width: 1280, height: 610 });
  await page.click("#btn-competencia");
  await page.click('#comp-cuantos button:has-text("2")');
  await page.click('#comp-rondas button:has-text("3 por equipo")');
  await page.click("#comp-empezar");
  await expect(page.locator("#comp-jugar")).toBeVisible();
  expect(await estado()).toEqual({ apretado: false, letra: 36.8, cabe: true });
});

for (const [nombre, ancho, alto] of [["teléfono chico", 360, 640], ["teléfono", 390, 844], ["tableta", 712, 1138]]) {
  test(`en ${nombre} (${ancho} × ${alto}) la competencia no se sale de lado ni se agranda`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: alto });
    await alMenu(page);
    await empezar(page, 4);
    await responder(page, true);
    const r = await medir(page);
    expect(r.anchoDoc).toBeLessThanOrEqual(r.anchoVentana);
    expect(r.marcador).toBeLessThan(32);   // el modo proyector es solo para pantallas anchas
  });
}

test("cada nombre que se pasa a sonar() existe en SONIDOS", async () => {
  const sonido = await leer("js/sonido.js");
  const bloque = sonido.match(/const SONIDOS = \{([\s\S]*?)\n\};/)[1];
  const existen = new Set([...bloque.matchAll(/^\s+(\w+):/gm)].map((m) => m[1]));
  expect(existen.has("fallo")).toBe(true);
  const archivos = ["index.html", ...(await readdir(new URL("../js/", import.meta.url))).filter((a) => a.endsWith(".js")).map((a) => `js/${a}`)];
  const usados = [];
  for (const archivo of archivos) {
    const texto = await leer(archivo);
    for (const [, argumento] of texto.matchAll(/\bsonar\(([^)]*)\)/g)) {
      for (const [, nombre] of argumento.matchAll(/["'`](\w+)["'`]/g)) usados.push(`${archivo}: ${nombre}`);
    }
  }
  expect(usados.length).toBeGreaterThan(15);   // la búsqueda encuentra las llamadas
  expect(usados).toContain("js/juego-competencia.js: fallo");
  expect(usados.filter((u) => !existen.has(u.split(": ")[1]))).toEqual([]);
});

test("al fallar suena el fallo, y al acertar, el acierto", async ({ page }) => {
  await alMenu(page);
  await empezar(page, 2);
  await page.evaluate(() => { window.__sonidos = []; const real = window.sonar; window.sonar = (n) => { window.__sonidos.push(n); real(n); }; });
  await responder(page, false);
  await page.click("#comp-siguiente");
  await responder(page, true);
  // Sin el «toque» que suena con cada botón.
  expect(await page.evaluate(() => window.__sonidos.filter((n) => n !== "toque"))).toEqual(["fallo", "acierto"]);
});

test("ir al inicio a media partida no la borra: se sigue en la misma ronda, el mismo turno y la misma pregunta", async ({ page }) => {
  await alMenu(page);
  await empezar(page, 4);
  await responder(page, true);
  await page.click("#comp-siguiente");
  await responder(page, false);
  await page.click("#comp-siguiente");
  await responder(page, true);
  await page.click("#comp-siguiente");
  await responder(page, true);
  await page.click("#comp-siguiente");
  // Ronda 2, turno de Los Girasoles, sin responder todavía.
  const antes = { ronda: await page.locator("#comp-ronda").textContent(), turno: await page.locator("#comp-turno").textContent(), op: await page.locator("#comp-op").textContent(), marcador: await page.locator("#comp-marcador").textContent() };
  expect(antes.ronda).toBe("Ronda 2 de 3");
  expect(antes.turno).toBe("Turno de Los Girasoles · la del 2");
  await page.click("#screen-competencia .btn-volver");
  await expect(page.locator("#screen-selector")).toBeVisible();
  await page.click("#btn-competencia");
  await expect(page.locator("#comp-armar")).toBeVisible();
  await expect(page.locator("#comp-seguir")).toHaveText("Seguir la competencia (ronda 2 de 3)");
  await page.click("#comp-seguir");
  await expect(page.locator("#comp-jugar")).toBeVisible();
  expect({ ronda: await page.locator("#comp-ronda").textContent(), turno: await page.locator("#comp-turno").textContent(), op: await page.locator("#comp-op").textContent(), marcador: await page.locator("#comp-marcador").textContent() }).toEqual(antes);
  // Salir ya respondido no deja responder dos veces: se sigue con el equipo que toca.
  await responder(page, true);
  await page.click("#screen-competencia .btn-volver");
  await page.click("#btn-competencia");
  await page.click("#comp-seguir");
  await expect(page.locator("#comp-turno")).toHaveText("Turno de Los Cometas · la del 3");
  await expect(page.locator("#comp-marcador li").first()).toHaveText("Los Girasoles: 2");
  // Armar una nueva la reemplaza.
  await page.click("#screen-competencia .btn-volver");
  await page.click("#btn-competencia");
  await page.click("#comp-empezar");
  await expect(page.locator("#comp-ronda")).toHaveText("Ronda 1 de 3");
  await expect(page.locator("#comp-marcador li").first()).toHaveText("Los Girasoles: 0");
});

test("seguir una partida con la última respuesta ya dada lleva al ganador", async ({ page }) => {
  const errores = [];
  page.on("pageerror", (e) => errores.push(e.message));
  await alMenu(page);
  await empezar(page, 2);
  // Los Girasoles aciertan todo y Los Cometas fallan todo; la última respuesta se da y se sale sin ver el final.
  for (let i = 0; i < 5; i++) { await responder(page, i % 2 === 0); await page.click("#comp-siguiente"); }
  await responder(page, false);
  await expect(page.locator("#comp-siguiente")).toHaveText("Ver quién ganó");
  await page.click("#screen-competencia .btn-volver");
  await page.click("#btn-competencia");
  await expect(page.locator("#comp-seguir")).toHaveText("Seguir la competencia (ronda 3 de 3)");
  await page.click("#comp-seguir");
  await expect(page.locator("#comp-final")).toBeVisible();
  await expect(page.locator("#comp-ganador")).toHaveText("¡Ganó Los Girasoles!");
  expect(errores).toEqual([]);
});

test("una versión nueva no se estrena con una competencia a medias: «Inicio» no recarga y la partida sigue", async ({ page }) => {
  await page.goto("./");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.fill("#player-name", "Sofía");
  await page.click("#screen-welcome button:has-text('A jugar')");
  await page.evaluate(() => { almacen.guardar("diagnostico", "saltado"); cargarPerfilActual(); backToSelector(); });
  await empezar(page, 2);
  await responder(page, true);
  // Una versión nueva esperando (la recarga que la estrena borraría la partida, que vive en memoria).
  await page.evaluate(() => { window.__avisos = []; registroSW = { waiting: { postMessage: (m) => window.__avisos.push(m) }, update: () => Promise.resolve() }; });
  await page.click("#screen-competencia .btn-volver");
  await expect(page.locator("#screen-selector")).toBeVisible();
  expect(await page.evaluate(() => [window.__avisos, pidioEstrenar])).toEqual([[], false]);
  await page.click("#btn-competencia");
  await page.click("#comp-seguir");
  await expect(page.locator("#comp-marcador li").first()).toHaveText("Los Girasoles: 1");
  // Ya terminada, al volver al inicio sí se estrena.
  for (let i = 0; i < 5; i++) { await responder(page, true); await page.click("#comp-siguiente"); }
  await expect(page.locator("#comp-final")).toBeVisible();
  await page.click("#screen-competencia .btn-volver");
  expect(await page.evaluate(() => [window.__avisos, pidioEstrenar])).toEqual([["activar"], true]);
});

test("una partida terminada no se ofrece para seguir", async ({ page }) => {
  await alMenu(page);
  await empezar(page, 2);
  for (let i = 0; i < 6; i++) { await responder(page, true); await page.click("#comp-siguiente"); }
  await expect(page.locator("#comp-final")).toBeVisible();
  await page.click("#screen-competencia .btn-volver");
  await page.click("#btn-competencia");
  await expect(page.locator("#comp-armar")).toBeVisible();
  await expect(page.locator("#comp-seguir")).toBeHidden();
});

test("«Inicio» no anuncia un atajo de teclado, y Escape no saca de la competencia", async ({ page }) => {
  await alMenu(page);
  await empezar(page, 2);
  await expect(page.locator("#screen-competencia .btn-volver")).not.toContainText("Esc");
  await page.locator("#comp-op").click();
  await page.keyboard.press("Escape");
  await expect(page.locator("#comp-jugar")).toBeVisible();
});

test("con la tabla de la clase en 7, el armado la propone a todos los equipos, y cada uno se puede cambiar", async ({ page }) => {
  await alMenu(page);
  await page.evaluate(() => elegirTablaDeClase(7));
  await page.click("#btn-competencia");
  await page.click('#comp-cuantos button:has-text("4")');
  const tablas = page.locator("#comp-equipos .comp-tabla");
  await expect(tablas).toHaveCount(4);
  for (let i = 0; i < 4; i++) await expect(tablas.nth(i)).toHaveValue("7");
  await tablas.nth(1).selectOption("3");
  await page.click('#comp-cuantos button:has-text("3")');   // se vuelve a pintar el armado
  await expect(tablas.nth(1)).toHaveValue("3");
  await page.click("#comp-empezar");
  await expect(page.locator("#comp-turno")).toHaveText("Turno de Los Girasoles · la del 7");
});

test("lo que se cambió en un equipo se respeta en la otra competencia, hasta que cambia la tabla de la clase", async ({ page }) => {
  await alMenu(page);
  await page.evaluate(() => elegirTablaDeClase(7));
  await page.click("#btn-competencia");
  const tablas = page.locator("#comp-equipos .comp-tabla");
  await tablas.nth(1).selectOption("3");
  await page.click('#comp-rondas button:has-text("3 por equipo")');
  await page.click("#comp-empezar");
  await expect(page.locator("#comp-turno")).toHaveText("Turno de Los Girasoles · la del 7");
  for (let i = 0; i < 6; i++) { await responder(page, true); await page.click("#comp-siguiente"); }
  await expect(page.locator("#comp-final")).toBeVisible();
  await page.click("#comp-otra");
  await expect(tablas).toHaveCount(2);
  await expect(tablas.nth(0)).toHaveValue("7");
  await expect(tablas.nth(1)).toHaveValue("3");
  // Otra tabla de la clase: se vuelve a proponer a todos.
  await page.click("#screen-competencia .btn-volver");
  await page.evaluate(() => elegirTablaDeClase(8));
  await page.click("#btn-competencia");
  await expect(tablas.nth(0)).toHaveValue("8");
  await expect(tablas.nth(1)).toHaveValue("8");
});

test("la correcta lleva ✓ y su nombre para el lector; la elegida y equivocada va tachada, sin ✗", async ({ page }) => {
  await alMenu(page);
  await empezar(page, 2);
  const p = await responder(page, false);
  const correcta = page.locator("#comp-opciones .comp-correcta");
  await expect(correcta).toHaveText(`${p} ✓`);
  await expect(correcta).toHaveAttribute("aria-label", new RegExp(`^${p}, correcta$`, "i"));
  const fallo = page.locator("#comp-opciones .comp-fallo");
  await expect(fallo).toHaveCSS("text-decoration-line", "line-through");
  await expect(page.locator("#comp-opciones")).not.toContainText("✗");
});

test("el tachado también se ve en Safari: el atajo text-decoration lleva solo la línea", async () => {
  // Safari antes de la 26.2 (iPad, iPhone, Mac) descarta entera una declaración
  // text-decoration con grosor, estilo o color, y la opción equivocada quedaría sin tachar.
  const css = await leer("juego.css");
  const atajos = [...css.matchAll(/(?<![-\w])text-decoration\s*:\s*([^;}]+)/g)].map((m) => m[1].trim());
  expect(atajos).toContain("line-through");
  expect(atajos.filter((v) => v.split(/\s+/).length > 1)).toEqual([]);
  expect(css).toMatch(/\.comp-fallo \{[^}]*text-decoration-thickness:/);
});

test("al final, primero «Entre todos» (arriba y en la voz) y después el ganador, con la ráfaga de confeti", async ({ page }) => {
  await alMenu(page);
  await empezar(page, 2);
  await page.evaluate(() => { window.__dichos = []; const real = window.speak; window.speak = (t) => { window.__dichos.push(t); real(t); }; });
  for (let i = 0; i < 5; i++) { await responder(page, i % 2 === 0); await page.click("#comp-siguiente"); }
  await responder(page, true);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.click("#comp-siguiente");
  await expect(page.locator("#comp-todos")).toHaveText("Entre todos: 4 de 6 bien.");
  await expect(page.locator("#comp-ganador")).toHaveText("¡Ganó Los Girasoles!");
  const [todos, ganador] = await Promise.all(["#comp-todos", "#comp-ganador"].map((s) => page.locator(s).evaluate((e) => e.getBoundingClientRect().top)));
  expect(todos).toBeLessThan(ganador);
  const dicho = (await page.evaluate(() => window.__dichos)).at(-1);
  expect(dicho.indexOf("Entre todos")).toBe(0);
  expect(dicho).toContain("¡Ganó Los Girasoles!");
  // La ráfaga de la victoria, no una sola pieza.
  await page.waitForTimeout(700);
  expect(await page.locator(".confeti").count()).toBeGreaterThan(3);
});
