// Para el salón (Hito 8): la tabla de la clase, la sesión con tiempo y el aviso
// de privacidad. Las tres las pone o las lee la persona adulta.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const MUNDO = { cookies: [], origins: [{ origin: "http://localhost:4173", localStorage: [{ name: "jardin:guia", value: "1" }, { name: "jardin:ajustes", value: '{"secciones":{"temas":true,"juegos":true,"avance":true}}' }] }] };

async function alMenu(page, nombre = "Ana") {
  await page.goto("./");
  await page.fill("#player-name", nombre);
  await page.evaluate(() => almacen.guardar("diagnostico", "saltado"));
  await page.click("#screen-welcome button:has-text('A jugar')");
  await expect(page.locator("#screen-selector")).toBeVisible();
}
const paso = (page) => page.evaluate(() => { const p = siguientePaso(); return `${p.tipo}:${p.tabla ?? ""}:${p.detalle}`; });
const saber = (page, n) => page.evaluate((n) => {
  for (let b = 1; b <= 10; b++) hechos[claveHecho(n, b)] = [{ d: fechaMenos(hoy(), 2), m: "e", ok: 1, ms: 2000 }, { d: fechaMenos(hoy(), 1), m: "e", ok: 1, ms: 2000 }];
  guardarHechos();
}, n);

test.describe("la tabla de la clase", () => {
  test("de serie no hay ninguna; al elegirla, «Seguir» empieza por ella y se dice por qué", async ({ page }) => {
    await alMenu(page);
    expect(await paso(page)).toBe("tabla:2:Nueva: vamos a descubrirla.");
    await page.evaluate(() => mostrarAdultos());
    await expect(page.locator('.btn-tabla-clase[aria-pressed="true"]')).toHaveText("Ninguna");
    await expect(page.locator(".btn-tabla-clase")).toHaveText(["Ninguna", "2", "3", "4", "5", "6", "7", "8", "9"]);
    await page.click('.btn-tabla-clase[data-tabla="6"]');
    await expect(page.locator('.btn-tabla-clase[aria-pressed="true"]')).toHaveText("6");
    expect(await paso(page)).toBe("tabla:6:La tabla de la clase.");
    await page.evaluate(() => volverDeAdultos());
    await expect(page.locator("#seguir")).toContainText("Tabla del 6");
    await expect(page.locator("#seguir")).toContainText("La tabla de la clase.");
    await page.click("#seguir");
    expect(await page.evaluate(() => pantallaActual)).not.toBe("screen-selector");
  });

  test("vale para todos los jardines del aparato y sobrevive a recargar", async ({ page }) => {
    await alMenu(page);
    await page.evaluate(() => elegirTablaDeClase(7));
    await page.reload();
    expect(await page.evaluate(() => ajustes.tablaClase)).toBe(7);
    await page.fill("#player-name", "Beto");
    await page.evaluate(() => almacen.guardar("diagnostico", "saltado"));
    await page.click("#screen-welcome button:has-text('A jugar')");
    expect(await page.evaluate(() => playerName)).toBe("Beto");
    expect(await paso(page)).toBe("tabla:7:La tabla de la clase.");
  });

  test("quien ya se la sabe sigue con lo suyo; al quitarla, todo vuelve a lo de siempre", async ({ page }) => {
    await alMenu(page);
    await page.evaluate(() => elegirTablaDeClase(5));
    expect(await paso(page)).toBe("tabla:5:La tabla de la clase.");
    await saber(page, 5);
    expect(await page.evaluate(() => tablaDeClase())).toBeNull();
    expect(await paso(page)).not.toContain("La tabla de la clase.");
    await page.evaluate(() => elegirTablaDeClase(4));
    expect(await paso(page)).toBe("tabla:4:La tabla de la clase.");
    await page.evaluate(() => elegirTablaDeClase(0));
    expect(await paso(page)).not.toContain("La tabla de la clase.");
    expect(await page.evaluate(() => JSON.parse(almacen.leer("ajustes")).tablaClase)).toBe(0);
  });

  test("un valor guardado que no es una tabla se ignora", async ({ page }) => {
    await page.goto("./");
    for (const malo of [1, 10, 12, "6", -3, 2.5, null]) {
      await page.evaluate((m) => localStorage.setItem("jardin:ajustes", JSON.stringify({ tablaClase: m })), malo);
      await page.reload();
      expect(await page.evaluate(() => ajustes.tablaClase), String(malo)).toBe(0);
    }
    expect(await page.evaluate(() => { elegirTablaDeClase(11); return ajustes.tablaClase; })).toBe(0);
  });

  test.describe("con el mundo a la vista", () => {
    test.use({ storageState: MUNDO });
    test("la Expedición de hoy empieza por la tabla de la clase", async ({ page }) => {
      await alMenu(page);
      await page.evaluate(() => { elegirTablaDeClase(8); mostrarPantalla("screen-selector"); });
      await expect(page.locator("#expedicion-parada-1")).toHaveText("Tabla del 8");
    });
  });
});

test.describe("la sesión con tiempo", () => {
  test("se pone desde la pantalla de adultos y dice cuánto queda; «Sin límite» la quita", async ({ page }) => {
    await alMenu(page);
    await page.evaluate(() => mostrarAdultos());
    await expect(page.locator(".btn-sesion")).toHaveText(["Sin límite", "10 min", "15 min", "20 min"]);
    await expect(page.locator('.btn-sesion[aria-pressed="true"]')).toHaveText("Sin límite");
    await expect(page.locator("#sesion-estado")).toHaveText("");
    await page.click('.btn-sesion[data-minutos="15"]');
    await expect(page.locator("#sesion-estado")).toHaveText("Sesión en marcha: quedan 15 minutos.");
    await expect(page.locator('.btn-sesion[aria-pressed="true"]')).toHaveText("15 min");   // queda marcado el tiempo elegido
    const queda = await page.evaluate(() => ajustes.sesionFin - Date.now());
    expect(queda).toBeGreaterThan(14.9 * 60000);
    expect(queda).toBeLessThanOrEqual(15 * 60000);
    await page.evaluate(() => { ajustes.sesionFin = Date.now() + 61000; pintarClase(); });
    await expect(page.locator("#sesion-estado")).toHaveText(/Sesión en marcha: quedan 2 minutos\./);
    await page.evaluate(() => { ajustes.sesionFin = Date.now() + 30000; pintarClase(); });
    await expect(page.locator("#sesion-estado")).toHaveText("Sesión en marcha: queda 1 minuto.");
    await page.click('.btn-sesion[data-minutos="0"]');
    expect(await page.evaluate(() => [ajustes.sesionFin, relojSesion])).toEqual([0, null]);
    expect(await page.evaluate(() => { empezarSesion(45); return ajustes.sesionFin; })).toBe(0);   // solo 10, 15 o 20
  });

  test("mientras queda tiempo no pasa nada; cumplido, deja terminar la partida y se despide al volver al inicio", async ({ page }) => {
    await alMenu(page);
    await page.evaluate(() => { ganarEstrellas(7); empezarSesion(10); mostrarPantalla("screen-selector"); });
    await page.waitForTimeout(150);
    await expect(page.locator("#screen-selector")).toBeVisible();
    expect(await page.evaluate(() => [despedirSiToca(), pantallaActual])).toEqual([false, "screen-selector"]);   // aún queda tiempo
    // A media partida se cumple el tiempo: la partida sigue.
    await page.evaluate(() => { startTable(2); ajustes.sesionFin = Date.now() - 1000; vigilarSesion(); });
    await page.waitForTimeout(200);
    await expect(page.locator("#screen-game")).toBeVisible();
    expect(await page.evaluate(() => despedirSiToca())).toBe(false);
    // Al volver al inicio, la despedida.
    await page.evaluate(() => backToSelector());
    await expect(page.locator("#screen-fin-sesion")).toBeVisible();
    await expect(page.locator("#screen-fin-sesion h2")).toHaveText("¡Terminó el tiempo de hoy!");
    await expect(page.locator("#screen-fin-sesion h2")).toBeFocused();
    await expect(page.locator("#fin-sesion-resumen")).toHaveText("Ana, tienes 7 estrellas y 0 cosechas en tu mundo.");
    // «Listo» quita el límite y deja el aparato listo para quien siga.
    await page.click("#btn-fin-sesion");
    await expect(page.locator("#screen-welcome")).toBeVisible();
    expect(await page.evaluate(() => [ajustes.sesionFin, JSON.parse(almacen.leer("ajustes")).sesionFin])).toEqual([0, 0]);
    await page.click("#screen-welcome button:has-text('A jugar')");
    await page.waitForTimeout(150);
    await expect(page.locator("#screen-selector")).toBeVisible();
  });

  test("si el tiempo se cumple estando en el inicio, la despedida sale sola", async ({ page }) => {
    await alMenu(page);
    await page.evaluate(() => { ajustes.sesionFin = Date.now() + 400; vigilarSesion(); });
    await expect(page.locator("#screen-selector")).toBeVisible();
    await expect(page.locator("#screen-fin-sesion")).toBeVisible({ timeout: 3000 });
    await expect(page.locator("#fin-sesion-resumen")).toHaveText("Ana, tienes 0 estrellas y 0 cosechas en tu mundo.");
  });

  test("el resumen cuida el singular", async ({ page }) => {
    await alMenu(page);
    await page.evaluate(() => { ganarEstrellas(1); ajustes.sesionFin = Date.now() - 500; despedirSiToca(); });
    await expect(page.locator("#fin-sesion-resumen")).toHaveText("Ana, tienes 1 estrella y 0 cosechas en tu mundo.");
  });

  test("sobrevive a recargar; una sesión vieja o imposible se olvida sin despedida", async ({ page }) => {
    await alMenu(page);
    await page.evaluate(() => empezarSesion(20));
    const fin = await page.evaluate(() => ajustes.sesionFin);
    await page.reload();
    expect(await page.evaluate(() => [ajustes.sesionFin, relojSesion !== null])).toEqual([fin, true]);
    for (const malo of ["Date.now() - 11 * 60000", "Date.now() + 61 * 60000", '"mañana"', "-5"]) {
      await page.evaluate((m) => localStorage.setItem("jardin:ajustes", JSON.stringify({ sesionFin: eval(m) })), malo);
      await page.reload();
      expect(await page.evaluate(() => ajustes.sesionFin), malo).toBe(0);
    }
    // Vencida hace poco y sin recargar: al pasar la gracia, tampoco hay despedida.
    await page.click("#screen-welcome button:has-text('A jugar')");
    expect(await page.evaluate(() => { ajustes.sesionFin = Date.now() - 11 * 60000; return [despedirSiToca(), ajustes.sesionFin, pantallaActual]; })).toEqual([false, 0, "screen-selector"]);
  });
});

test("«En clase» cabe en el teléfono: sin desborde, botones de 44 px y accesible; la despedida también", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await alMenu(page);
  await page.evaluate(() => { mostrarAdultos(); empezarSesion(10); });
  const m = await page.evaluate(() => ({
    desborda: document.documentElement.scrollWidth > innerWidth,
    chicos: [...document.querySelectorAll("#clase-adultos button")].filter((b) => { const r = b.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).length,
    orden: [...document.querySelectorAll("#screen-adultos > section")].map((s) => s.id).slice(0, 2),
  }));
  expect(m).toEqual({ desborda: false, chicos: 0, orden: ["clase-adultos", "grupo-adultos"] });   // la clase primero (tras cada estudiante); el orden completo, en grupo.spec
  let axe = await new AxeBuilder({ page }).include("#clase-adultos").analyze();
  await testInfo.attach("axe-clase", { body: JSON.stringify(axe.violations, null, 2), contentType: "application/json" });
  expect(axe.violations).toEqual([]);
  await page.evaluate(() => { mostrarPantalla("screen-selector"); ajustes.sesionFin = Date.now() - 500; despedirSiToca(); });
  await expect(page.locator("#screen-fin-sesion")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  axe = await new AxeBuilder({ page }).include("#screen-fin-sesion").analyze();
  expect(axe.violations).toEqual([]);
});

test.describe("el aviso de privacidad", () => {
  test("se llega desde la pantalla de adultos, y se guarda para leerlo sin internet", async ({ page }) => {
    await alMenu(page);
    await page.evaluate(() => mostrarAdultos());
    const enlace = page.locator('#ayuda-adultos a[href="privacidad.html"]');
    await expect(enlace).toHaveText("Aviso de privacidad");
    await expect(enlace).toHaveAttribute("target", "_blank");
    await expect(enlace).toHaveAttribute("rel", "noopener");
    const sw = await (await page.request.get("sw.js")).text();
    expect(sw).toContain('"privacidad.html"');
  });

  test("la página: en español, sin pedir nada a otros sitios, dice lo esencial, cabe en el teléfono y es accesible", async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 360, height: 740 });
    const pedidos = [];
    page.on("request", (r) => pedidos.push(new URL(r.url()).host));
    await page.goto("privacidad.html");
    await expect(page.locator("h1")).toHaveText("Aviso de privacidad");
    expect(await page.evaluate(() => document.documentElement.lang)).toBe("es");
    expect([...new Set(pedidos)]).toEqual(["localhost:4173"]);
    const texto = await page.locator("main").innerText();
    for (const frase of ["no pide cuentas", "solo en el aparato", "No se usan cookies", "Borrar este avance", "GitHub Pages", "No llevan el nombre", "La voz que lee en voz alta"]) expect(texto, frase).toContain(frase);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
    const axe = await new AxeBuilder({ page }).analyze();
    await testInfo.attach("axe", { body: JSON.stringify(axe.violations, null, 2), contentType: "application/json" });
    expect(axe.violations).toEqual([]);
    await page.click('a[href="./"]');
    await expect(page.locator("#screen-welcome")).toBeVisible();
  });
});

// --- Para llevar a casa y para ver mejor (Hito 8) ---

const tarjetaDe = (page, nombre) => page.locator(".tarjeta-adulto", { hasText: nombre });
const sinImprimir = (page) => page.evaluate(() => { window.__impresiones = 0; window.print = () => { window.__impresiones++; }; });

test.describe("la hoja de práctica", () => {
  test("del jardín de ejemplo: veinte, primero lo que falló, luego lo que está a medias, sin repetir y sin lo ya aprendido", async ({ page }) => {
    await alMenu(page);
    await page.evaluate(() => abrirJardinDeEjemplo());
    const r = await page.evaluate(() => {
      const ps = preguntasDeHojaDePractica(hechos);
      return { textos: ps.map(({ a, b }) => `${a}x${b}`), estados: ps.map(({ a, b }) => estadoHecho(a, b)),
        claves: new Set(ps.map(({ a, b }) => `${Math.min(a, b)}x${Math.max(a, b)}`)).size, medias: plantas().filter(({ a, b }) => ["casi", "practica"].includes(estadoHecho(a, b))).length };
    });
    expect(r.textos).toHaveLength(20);
    expect(r.claves).toBe(20);
    expect(r.textos[0]).toBe("6x8");                       // lo que falló, primero
    expect(r.medias).toBeGreaterThan(0);
    expect(r.estados.slice(1, 1 + Math.min(r.medias, 19) - (["casi", "practica"].includes(r.estados[0]) ? 1 : 0)).every((e) => ["casi", "practica"].includes(e))).toBe(true);
    expect(r.estados).not.toContain("florecida");         // nada de lo ya aprendido mientras quede algo por aprender
  });

  test("en un jardín nuevo empieza por la tabla del 2 (sin el × 1) y sigue con la del 5", async ({ page }) => {
    await alMenu(page);
    const textos = await page.evaluate(() => preguntasDeHojaDePractica({}).map(({ a, b }) => `${a}x${b}`));
    expect(textos.slice(0, 11)).toEqual(["2x2", "2x3", "2x4", "2x5", "2x6", "2x7", "2x8", "2x9", "2x10", "5x3", "5x4"]);
    expect(textos).toHaveLength(20);
    // Una que se contestó bien pero despacio está «en práctica»: va por delante de lo nuevo.
    await page.evaluate(() => registrarIntento(3, 4, true, { modo: "e", ms: 9000 }));
    expect(await page.evaluate(() => [estadoHecho(3, 4), preguntasDeHojaDePractica(hechos).slice(0, 2).map(({ a, b }) => `${a}x${b}`).join()])).toEqual(["practica", "3x4,2x2"]);
  });

  test("con todo aprendido, las veinte que más se olvidan", async ({ page }) => {
    await alMenu(page);
    for (let n = 1; n <= 9; n++) await saber(page, n);
    const textos = await page.evaluate(() => preguntasDeHojaDePractica(hechos).map(({ a, b }) => `${a}x${b}`));
    expect(textos).toEqual(await page.evaluate(() => HOJA_DIFICILES.map(([a, b]) => `${a}x${b}`)));
    expect(textos.slice(0, 3)).toEqual(["6x7", "6x8", "6x9"]);
  });

  test("se imprime desde la tarjeta: nombre, veinte renglones y las respuestas al pie; no toca el jardín en uso", async ({ page }) => {
    await alMenu(page);
    await page.evaluate(() => { abrirJardinDeEjemplo(); usarPerfil(perfiles.find((p) => p.nombre === "Ana").id); mostrarAdultos(); });
    await sinImprimir(page);
    await expect(tarjetaDe(page, "Ejemplo").locator("button")).toContainText(["Imprimir o guardar el informe", "Hoja de práctica", "Nota para la familia"]);
    await tarjetaDe(page, "Ejemplo").locator(".btn-hoja-practica").click();
    expect(await page.evaluate(() => [window.__impresiones, document.body.classList.contains("imprimiendo"), playerName])).toEqual([1, true, "Ana"]);
    const hoja = page.locator("#informe");
    expect(await hoja.locator("h1").textContent()).toBe("Hoja de práctica de Lumi y las tablas");
    expect(await hoja.locator(".informe-quien").textContent()).toMatch(/Ejemplo · \d+ de \w+ de 20\d\d$/);
    const renglones = await hoja.locator(".hoja-preguntas li").allTextContents();
    expect(renglones).toHaveLength(20);
    expect(renglones[0]).toBe("6 × 8 = ______");
    const respuestas = await hoja.locator(".hoja-respuestas p").textContent();
    expect(respuestas.startsWith("1) 48   2) ")).toBe(true);
    const esperadas = renglones.map((t, i) => { const [a, b] = t.match(/\d+/g).map(Number); return `${i + 1}) ${a * b}`; }).join("   ");
    expect(respuestas).toBe(esperadas);
    // Un jardín que ya no existe no imprime nada.
    await page.evaluate(() => imprimirHoja("p99", armarHojaDePractica));
    expect(await page.evaluate(() => window.__impresiones)).toBe(1);
  });

  test("cabe en una hoja carta", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "page.pdf solo existe en Chromium");
    await alMenu(page);
    await page.evaluate(() => { abrirJardinDeEjemplo(); mostrarAdultos(); });
    await sinImprimir(page);
    await tarjetaDe(page, "Ejemplo").locator(".btn-hoja-practica").click();
    await page.emulateMedia({ media: "print" });
    const pdf = await page.pdf({ format: "Letter" });
    expect((pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length).toBe(1);
    await tarjetaDe(page, "Ejemplo").locator(".btn-nota-familia").click({ force: true }).catch(() => {});
  });
});

test.describe("la nota para la familia", () => {
  test("del jardín de ejemplo: lo que sabe, lo que aprende, lo que le cuesta y cuánto practicó, en frases llanas", async ({ page }) => {
    await alMenu(page);
    await page.evaluate(() => abrirJardinDeEjemplo());
    const { frases, faltan, flores } = await page.evaluate(() => ({ frases: frasesDeNotaParaFamilia(perfilEnUso()), faltan: faltanEnTabla(4), flores: cuentaPorEstado().florecida }));
    expect(faltan).toBeGreaterThan(1);
    expect(flores).toBeGreaterThan(1);
    expect(frases).toEqual([
      "Ya se sabe de memoria las tablas del 2, 3 y 5.",
      `Está aprendiendo la tabla del 4: le faltan ${faltan} multiplicaciones.`,
      "Las que más le cuestan ahora: 6 × 8.",
      `En total lleva ${flores} multiplicaciones aprendidas de 54.`,
      "Practicó 4 días de los últimos 14.",
    ]);
  });

  test("los otros casos: sin jugar, sin tabla completa, una sola tabla y todas", async ({ page }) => {
    await alMenu(page);
    const frases = () => page.evaluate(() => frasesDeNotaParaFamilia(perfilEnUso()));
    expect(await frases()).toEqual(["Todavía no ha jugado a multiplicar.", "En total lleva 0 multiplicaciones aprendidas de 54.", "Practicó 0 días de los últimos 14."]);
    await page.evaluate(() => registrarIntento(2, 3, true, { modo: "e", ms: 2000 }));
    expect((await frases()).slice(0, 2)).toEqual(["Todavía no se sabe de memoria una tabla completa. Es normal al empezar.", "Está aprendiendo la tabla del 2: le faltan 9 multiplicaciones."]);
    expect((await frases()).at(-1)).toBe("Practicó 1 día de los últimos 14.");
    // Lo de hace más de dos semanas no cuenta en «los últimos 14», y con una sola por aprender se dice en singular.
    await page.evaluate(() => {
      hechos = {};
      for (let b = 1; b <= 9; b++) hechos[claveHecho(2, b)] = [{ d: fechaMenos(hoy(), 20), m: "e", ok: 1, ms: 2000 }, { d: fechaMenos(hoy(), 19), m: "e", ok: 1, ms: 2000 }];
      hechos[claveHecho(2, 10)] = [{ d: fechaMenos(hoy(), 19), m: "e", ok: 0, ms: 2000 }];
      guardarHechos();
    });
    expect(await page.evaluate(() => faltanEnTabla(2))).toBe(1);
    expect((await frases())[1]).toBe("Está aprendiendo la tabla del 2: le falta 1 multiplicación.");
    expect((await frases()).at(-1)).toBe("Practicó 0 días de los últimos 14.");
    await saber(page, 2);
    expect((await frases())[0]).toBe("Ya se sabe de memoria la tabla del 2.");
    for (let n = 1; n <= 9; n++) await saber(page, n);
    expect(await frases()).toEqual(["Ya se sabe de memoria todas las tablas, del 1 al 9.", "En total lleva 54 multiplicaciones aprendidas de 54.", "Practicó 2 días de los últimos 14."]);
  });

  test("se imprime desde la tarjeta, con el nombre en el título y cuatro consejos para casa", async ({ page }) => {
    await alMenu(page);
    await page.evaluate(() => { abrirJardinDeEjemplo(); mostrarAdultos(); });
    await sinImprimir(page);
    await tarjetaDe(page, "Ejemplo").locator(".btn-nota-familia").click();
    const hoja = page.locator("#informe");
    expect(await hoja.locator("h1").textContent()).toBe("Así va Ejemplo con las multiplicaciones");
    expect(await hoja.locator(".nota-familia").first().locator("p").allTextContents()).toEqual(await page.evaluate(() => frasesDeNotaParaFamilia(perfilEnUso())));
    expect(await hoja.locator(".nota-familia li").count()).toBe(4);
    expect(await hoja.locator("footer").textContent()).toContain("no se envía a ningún lado");
    expect(await page.evaluate(() => window.__impresiones)).toBe(1);
  });
});

test.describe("para ver mejor", () => {
  test("«Letra grande» agranda todo un 15 %, se recuerda y se quita", async ({ page }) => {
    await alMenu(page);
    const raiz = () => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
    const base = await raiz();
    await page.click("#ajustes summary");
    const boton = page.locator('.ajuste[data-ajuste="grande"]');
    await expect(boton).toHaveAttribute("aria-pressed", "false");
    await boton.click();
    await expect(boton).toHaveAttribute("aria-pressed", "true");
    await expect(boton.locator(".estado")).toHaveText("Sí");
    expect(await raiz()).toBeCloseTo(base * 1.15, 1);
    await page.reload();
    expect(await page.evaluate(() => [ajustes.grande, document.documentElement.classList.contains("letra-grande")])).toEqual([true, true]);
    await page.evaluate(() => cambiarAjuste("grande"));
    expect(await raiz()).toBeCloseTo(base, 1);
  });

  test("con letra grande en un teléfono angosto nada se desborda: inicio, partida, adultos y bienvenida", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await alMenu(page);
    await page.evaluate(() => cambiarAjuste("grande"));
    const desborda = () => page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    expect(await desborda(), "inicio").toBe(false);
    await page.evaluate(() => startTable(7));
    expect(await desborda(), "partida").toBe(false);
    await page.evaluate(() => mostrarAdultos());
    expect(await desborda(), "adultos").toBe(false);
    await page.evaluate(() => cambiarDeJugador());
    expect(await desborda(), "bienvenida").toBe(false);
  });

  test("«Alto contraste»: texto negro, fondo liso, se recuerda y pasa la revisión de accesibilidad", async ({ page }, testInfo) => {
    await alMenu(page);
    await page.evaluate(() => mostrarAdultos());
    const gris = page.locator("#screen-adultos p.text-gray-700").first();
    expect(await gris.evaluate((e) => getComputedStyle(e).color)).not.toBe("rgb(0, 0, 0)");
    await page.evaluate(() => cambiarAjuste("contraste"));
    expect(await gris.evaluate((e) => getComputedStyle(e).color)).toBe("rgb(0, 0, 0)");
    expect(await page.evaluate(() => getComputedStyle(document.getElementById("fondo")).display)).toBe("none");
    await page.reload();
    expect(await page.evaluate(() => [ajustes.contraste, document.documentElement.classList.contains("contraste")])).toEqual([true, true]);
    await page.click("#screen-welcome button:has-text('A jugar')");
    for (const [nombre, abrir] of [["inicio", () => {}], ["partida", () => startTable(4)], ["adultos", () => mostrarAdultos()]]) {
      await page.evaluate(abrir);
      const axe = await new AxeBuilder({ page }).include("main").analyze();
      await testInfo.attach(`axe-${nombre}`, { body: JSON.stringify(axe.violations, null, 2), contentType: "application/json" });
      expect(axe.violations.map((v) => `${nombre}: ${v.id} ${v.nodes[0]?.html.slice(0, 80)}`)).toEqual([]);
    }
    await page.evaluate(() => cambiarAjuste("contraste"));
    expect(await page.evaluate(() => getComputedStyle(document.getElementById("fondo")).display)).not.toBe("none");
  });
});

// --- El diploma (Hito 9.2) ---

test.describe("el diploma", () => {
  test("solo se ofrece cuando hay al menos una tabla sabida", async ({ page }) => {
    await alMenu(page);
    await page.evaluate(() => { abrirJardinDeEjemplo(); mostrarAdultos(); });
    await expect(tarjetaDe(page, "Ejemplo").locator(".btn-diploma")).toHaveText("Diploma");
    await expect(tarjetaDe(page, "Ana").locator(".btn-diploma")).toHaveCount(0);
    expect(await page.evaluate(() => perfiles.map((p) => tablasSabidasDe(p.id).join()))).toEqual(["", "2,3,5"]);
  });

  test("lleva el nombre, las tablas en palabras, una flor por tabla y la fecha; cabe en una hoja", async ({ page, browserName }) => {
    await alMenu(page);
    await page.evaluate(() => { abrirJardinDeEjemplo(); usarPerfil(perfiles.find((p) => p.nombre === "Ana").id); mostrarAdultos(); });
    await sinImprimir(page);
    await tarjetaDe(page, "Ejemplo").locator(".btn-diploma").click();
    const hoja = page.locator("#informe .diploma");
    expect(await hoja.locator("h1").textContent()).toBe("Diploma");
    expect(await hoja.locator(".diploma-nombre").textContent()).toBe("Ejemplo");
    expect(await hoja.locator(".diploma-por").textContent()).toBe("por saberse de memoria las tablas del 2, 3 y 5.");
    expect(await hoja.locator(".diploma-flores svg").count()).toBe(3);
    await expect(hoja.locator(".diploma-flores")).toHaveAttribute("aria-hidden", "true");
    expect(await hoja.locator(".diploma-fecha").textContent()).toMatch(/^\d+ de \w+ de 20\d\d$/);
    expect(await page.evaluate(() => [window.__impresiones, playerName])).toEqual([1, "Ana"]);
    if (browserName === "chromium") {
      await page.emulateMedia({ media: "print" });
      const pdf = await page.pdf({ format: "Letter" });
      expect((pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length).toBe(1);
    }
  });

  test("las tablas en palabras: una, varias y todas", async ({ page }) => {
    await page.goto("./");
    expect(await page.evaluate(() => [tablasEnPalabras([7]), tablasEnPalabras([2, 5]), tablasEnPalabras([2, 3, 5, 9]), tablasEnPalabras([1, 2, 3, 4, 5, 6, 7, 8, 9])]))
      .toEqual(["la tabla del 7", "las tablas del 2 y 5", "las tablas del 2, 3, 5 y 9", "todas las tablas, del 1 al 9"]);
  });

  test("un nombre larguísimo no se sale del marco", async ({ page }) => {
    await page.goto("./");
    await page.fill("#player-name", "Maximiliano-Alejandr");
    await page.click("#screen-welcome button:has-text('A jugar')");
    await saber(page, 2);
    await page.evaluate(() => { document.getElementById("informe").replaceChildren(...armarDiploma(perfilEnUso())); document.body.classList.add("imprimiendo"); });
    await page.emulateMedia({ media: "print" });
    await page.setViewportSize({ width: 600, height: 900 });
    const r = await page.evaluate(() => { const m = document.querySelector(".diploma").getBoundingClientRect(); const n = document.querySelector(".diploma-nombre").getBoundingClientRect(); return n.left >= m.left && n.right <= m.right; });
    expect(r).toBe(true);
  });
});
