// Pulido tras la revisión de textos y la auditoría externa: el saludo de la guía
// no intenta hablar antes del primer toque, la una va en singular en el reloj y
// la página de presentación trae lo que piden las aplicaciones al compartir.
import { test, expect } from "@playwright/test";
import { readFile, stat } from "node:fs/promises";
import { instalarDobles } from "./ayudas.mjs";

test.describe("el saludo de la guía, en un aparato nuevo", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("al cargar no se habla (el navegador no deja antes de un toque); al primer toque, Lumi saluda", async ({ page }) => {
    await instalarDobles(page, [{ lang: "es-MX" }]);
    await page.goto("./");
    await expect(page.locator("#guia-titulo")).toHaveText("¡Hola! Soy Lumi");
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.__dicho.length)).toBe(0);
    await page.mouse.click(5, 5);   // un toque en cualquier parte
    await expect.poll(() => page.evaluate(() => window.__dicho.map((d) => d.texto))).toEqual([expect.stringMatching(/^¡Hola! Soy Lumi\. /)]);
    // Solo una vez: otro toque no lo repite.
    await page.mouse.click(5, 5);
    expect(await page.evaluate(() => window.__dicho.length)).toBe(1);
  });

  test("si el primer toque ya es «seguir», se oye el saludo y luego el paso siguiente; con teclado, igual", async ({ page }) => {
    await instalarDobles(page, [{ lang: "es-MX" }]);
    await page.goto("./");
    await page.locator("#guia-seguir").click();
    const dicho = await page.evaluate(() => window.__dicho.map((d) => d.texto));
    expect(dicho).toHaveLength(2);
    expect(dicho[0]).toMatch(/^¡Hola! Soy Lumi\. /);
    expect(dicho[1]).not.toMatch(/^¡Hola! Soy Lumi\. /);
    await page.reload();
    await page.evaluate(() => { localStorage.clear(); });
    await page.reload();
    await page.keyboard.press("Tab");
    await expect.poll(() => page.evaluate(() => window.__dicho.length)).toBe(1);
  });

  test("después del primer toque, cada paso se dice al momento, como siempre", async ({ page }) => {
    await instalarDobles(page, [{ lang: "es-MX" }]);
    await page.goto("./");
    await page.locator("#guia-titulo").click();   // el primer toque: ahí se dice el saludo guardado
    await page.fill("#guia-nombre", "Leo");
    const antes = await page.evaluate(() => window.__dicho.length);
    await page.locator("#guia-seguir").click();
    expect(await page.evaluate(() => window.__dicho.length)).toBe(antes + 1);
  });
});

test("en el reloj, la una va en singular: «Es la 1:10», «Sale a la 1:10», «El reloj marca la 1:10»", async ({ page }) => {
  await page.goto("./");
  const r = await page.evaluate(() => {
    const sumar = (h) => armarTiempo({ clase: "sumar", h, m: 40, d: 35 });
    const dura = (h) => armarTiempo({ clase: "duracion", h, m: 40, d: 35 });
    return { una: sumar(1).texto, unaVoz: sumar(1).voz, tres: sumar(3).texto, tresVoz: sumar(3).voz, saleUna: dura(1).texto, saleTres: dura(3).texto, las: [lasHora(1, 5), lasHora(2, 5), lasHora(12, 0)] };
  });
  expect(r.una).toBe("Es la 1:40. ¿Qué hora será en 35 minutos?");
  expect(r.unaVoz).toBe("Es la 1 y 40. ¿Qué hora será en 35 minutos?");
  expect(r.tres).toBe("Son las 3:40. ¿Qué hora será en 35 minutos?");
  expect(r.tresVoz).toBe("Son las 3 y 40. ¿Qué hora será en 35 minutos?");
  expect(r.saleUna).toBe("Sale a la 1:40 y llega a las 2:15. ¿Cuántos minutos tardó?");
  expect(r.saleTres).toBe("Sale a las 3:40 y llega a las 4:15. ¿Cuántos minutos tardó?");
  expect(r.las).toEqual(["la 1:05", "las 2:05", "las 12:00"]);
});

test("la nota para la familia y el informe cuentan los mismos días: los últimos 14", async ({ page }) => {
  await page.goto("./");
  await page.fill("#player-name", "Ana");
  await page.click("#screen-welcome button:has-text('A jugar')");
  await page.evaluate(() => { abrirJardinDeEjemplo(); mostrarAdultos(); });
  const nota = await page.evaluate(() => frasesDeNotaParaFamilia(perfilEnUso()).at(-1));
  expect(nota).toBe("Practicó 4 días de los últimos 14.");
  await expect(page.locator(".tarjeta-adulto", { hasText: "Ejemplo" })).toContainText("Practicó 4 de los últimos 14 días");
});

test("los textos del juego dicen «aparato», no «dispositivo»; y la victoria habla en pretérito", async () => {
  for (const archivo of ["index.html", "js/juego-adultos.js", "js/juego-grupo.js", "js/juego-hojas.js", "privacidad.html", "presentacion.html", "docs/guia-docente.html"]) {
    const texto = await readFile(new URL(`../${archivo}`, import.meta.url), "utf8");
    expect(texto, archivo).not.toMatch(/dispositivo/);
    expect(texto, archivo).not.toMatch(/Has completado|Has repasado|Lo dificil|Explora es la de serie|De serie, el inicio/);
  }
});

test("la presentación trae lo que piden las aplicaciones al compartir: direcciones completas y una imagen de 1200 × 630", async ({ page }) => {
  await page.goto("presentacion.html");
  const m = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('meta[property^="og:"], meta[name^="twitter:"]')].map((e) => [e.getAttribute("property") || e.getAttribute("name"), e.content])));
  const BASE = "https://dleon55.github.io/jardin-magico-multiplicaciones/";
  expect(m).toMatchObject({ "og:type": "website", "og:url": `${BASE}presentacion.html`, "og:image": `${BASE}medios/promo-compartir.jpg`, "og:image:width": "1200", "og:image:height": "630", "twitter:card": "summary_large_image" });
  expect(m["og:title"].length).toBeGreaterThan(10);
  expect(m["og:description"].length).toBeGreaterThan(20);
  expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toBe(`${BASE}presentacion.html`);
  // El enlace del juego también trae su vista previa.
  await page.goto("./");
  const j = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('meta[property^="og:"]')].map((e) => [e.getAttribute("property"), e.content])));
  expect(j).toMatchObject({ "og:url": BASE, "og:image": `${BASE}medios/promo-compartir.jpg`, "og:title": "Lumi y las tablas" });
  await page.goto("presentacion.html");
  // La imagen existe, mide lo que se dice y no pesa de más.
  const tam = await page.evaluate(() => new Promise((ok) => { const i = new Image(); i.onload = () => ok([i.naturalWidth, i.naturalHeight]); i.onerror = () => ok(null); i.src = "medios/promo-compartir.jpg"; }));
  expect(tam).toEqual([1200, 630]);
  expect((await stat(new URL("../medios/promo-compartir.jpg", import.meta.url))).size).toBeLessThan(300_000);
});

test("la carta para colegios trae las tres capturas, y existen", async ({ page }) => {
  await page.goto("docs/para-escuelas.html");
  const imagenes = await page.locator(".capturas img").evaluateAll((is) => is.map((i) => ({ src: i.getAttribute("src"), alt: i.alt.length > 20, ok: i.complete && i.naturalWidth > 300 })));
  expect(imagenes).toEqual(["mundo", "partida", "docente"].map((n) => ({ src: `../medios/captura-${n}.jpg`, alt: true, ok: true })));
  expect(await page.locator("section.hoja").count()).toBe(3);   // la carta, la hoja para docentes y las imágenes
});

test("los tres videos existen y no pesan de más", async () => {
  for (const [archivo, tope] of [["jardin-magico-promo.mp4", 6e6], ["jardin-magico-promo-horizontal.mp4", 6e6], ["jardin-magico-familias.mp4", 3e6]]) {
    const { size } = await stat(new URL(`../medios/${archivo}`, import.meta.url));
    expect(size, archivo).toBeGreaterThan(300_000);
    expect(size, archivo).toBeLessThan(tope);
  }
});

// --- Coherencia y programa (Hito 9) ---

test("el primer mundo de la Aventura es de las tablas del 2 y del 5: ya no pregunta por 10 ni lo anuncia", async ({ page }) => {
  await page.goto("./");
  const r = await page.evaluate(() => {
    const ops = Array.from({ length: 300 }, () => operacionAventura(0));
    return { tablas: AVENTURA_MUNDOS[0].tablas, rotulo: AVENTURA_MUNDOS[0].retos, deLaTabla: ops.every((o) => [2, 5].includes(o.a) || [2, 5].includes(o.b)), diezPorDiez: ops.some((o) => o.a === 10 && o.b === 10),
      delDiez: AVENTURA_MUNDOS.some((m) => (m.tablas || []).some((t) => t > 9) || /del 10/.test(m.retos)) };
  });
  expect(r).toEqual({ tablas: [2, 5], rotulo: "Tablas del 2 y del 5", deLaTabla: true, diezPorDiez: false, delDiez: false });
});

test("el botón para pasar de un jardín a otro se llama «¿Quién juega?», y la ayuda lo cita igual", async ({ page }) => {
  await page.goto("./");
  await page.fill("#player-name", "Ana");
  await page.click("#screen-welcome button:has-text('A jugar')");
  await expect(page.locator("#screen-selector button", { hasText: "¿Quién juega?" })).toBeVisible();
  expect(await page.evaluate(() => document.body.innerHTML.includes("Cambiar de jugador"))).toBe(false);
  await page.evaluate(() => mostrarAdultos());
  await expect(page.locator("#ayuda-adultos")).toContainText("«¿Quién juega?»");
  await page.evaluate(() => volverDeAdultos());
  await page.click("#screen-selector button:has-text('¿Quién juega?')");
  await expect(page.locator("#screen-welcome")).toBeVisible();
});

test("la hoja del programa de la SEP: resume sin citar, dice lo que no cubre, enlaza los documentos oficiales y nombra juegos que existen", async ({ page }) => {
  await page.goto("docs/programa-sep.html");
  await expect(page.locator("h1")).toHaveText("El juego y el programa de la SEP");
  const texto = await page.locator("section").innerText();
  for (const frase of ["resumido con nuestras palabras", "no es un material oficial", "Lo que el juego no cubre", "Fase 3", "Fase 4", "Consultados el"]) expect(texto, frase).toContain(frase);
  const oficiales = await page.locator('a[href^="https://educacionbasica.sep.gob.mx/"]').evaluateAll((as) => as.map((a) => a.getAttribute("href").split("/").pop()));
  expect(oficiales).toEqual(["Programa_Sintetico_Fase_3.pdf", "Programa_Sintetico_Fase_4.pdf", "Cuadernillo-Matematicas-Fase-4.pdf"]);
  // Cada juego que nombra entre comillas existe en el juego con ese nombre.
  const nombrados = [...new Set(await page.locator("td strong").allTextContents())].filter((t) => t.startsWith("«")).map((t) => t.replace(/[«»]/g, ""));
  expect(nombrados).toEqual(expect.arrayContaining(["Antes de multiplicar", "Dividir", "Dividir con lo que sobra", "Problemas cortos"]));
  await page.goto("./");
  const juego = await page.evaluate(() => document.body.innerHTML + JSON.stringify(LUGARES));
  for (const n of nombrados) expect(juego, n).toContain(n);
  // Se llega desde la presentación y desde la guía.
  for (const [pagina, href] of [["presentacion.html", "docs/programa-sep.html"], ["docs/guia-docente.html", "programa-sep.html"]]) {
    await page.goto(pagina);
    await expect(page.locator(`a[href="${href}"]`)).toHaveCount(1);
  }
});
