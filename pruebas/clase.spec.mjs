// El código de la clase (Hito 9.1): la docente proyecta un QR y cada aparato
// que lo abre queda con la tabla de la clase y el tiempo de la sesión.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function alMenu(page) {
  await page.goto("./");
  await page.fill("#player-name", "Ana");
  await page.evaluate(() => almacen.guardar("diagnostico", "saltado"));
  await page.click("#screen-welcome button:has-text('Comenzar')");
  await expect(page.locator("#screen-selector")).toBeVisible();
}
const llegar = async (page, hash) => { await page.goto("about:blank"); await page.goto(`./${hash}`); };

test.describe("el enlace", () => {
  test.beforeEach(async ({ page }) => { await page.goto("./"); });

  test("lleva la tabla y los minutos después de «#», y se lee de vuelta", async ({ page }) => {
    const r = await page.evaluate(() => {
      const mal = [];
      for (const t of CLASE_TABLAS) for (const m of CLASE_MINUTOS) {
        const u = new URL(enlaceDeClase(t, m, "https://ejemplo.mx/juego/?reto=ABC#viejo"));
        const leido = leerEnlaceDeClase(u.hash);
        if (u.search !== "" || u.hash !== `#clase=${t}.${m}` || leido?.tabla !== t || leido?.minutos !== m) mal.push([t, m]);
      }
      return { mal, tablas: CLASE_TABLAS, minutos: CLASE_MINUTOS, raro: new URL(enlaceDeClase(11, 45, "https://ejemplo.mx/")).hash };
    });
    expect(r).toEqual({ mal: [], tablas: [0, 2, 3, 4, 5, 6, 7, 8, 9], minutos: [0, 10, 15, 20], raro: "#clase=0.0" });
  });

  test("lo que no es un código de clase se rechaza", async ({ page }) => {
    for (const malo of ["", "#clase=", "#clase=6", "#clase=1.15", "#clase=10.15", "#clase=6.5", "#clase=6.45", "#clase=6.15.2", "#clase=6,15", "#clase=a.b", "#clase=6.15&x=1", "#avance=6.15", "#clase=-6.15", null]) {
      expect(await page.evaluate((h) => leerEnlaceDeClase(h), malo), String(malo)).toBeNull();
    }
    expect(await page.evaluate(() => leerEnlaceDeClase("clase=6.15"))).toEqual({ tabla: 6, minutos: 15 });   // con o sin «#»
  });

  test("se dice en palabras, en los cuatro casos", async ({ page }) => {
    expect(await page.evaluate(() => [textoDeClase(6, 15), textoDeClase(6, 0), textoDeClase(0, 15), textoDeClase(0, 0)]))
      .toEqual(["la tabla del 6 y 15 minutos", "la tabla del 6, sin límite de tiempo", "sin tabla fija y 15 minutos", "sin tabla fija ni límite de tiempo"]);
  });
});

test("la docente: elige tabla y tiempo, y «Mostrar el código de la clase» lo dibuja en grande con lo elegido", async ({ page }) => {
  await alMenu(page);
  await page.evaluate(() => mostrarAdultos());
  await page.click('.btn-tabla-clase[data-tabla="6"]');
  await page.click('.btn-sesion[data-minutos="15"]');
  await expect(page.locator('.btn-sesion[aria-pressed="true"]')).toHaveText("15 min");   // se ve cuál se eligió
  await page.click("#btn-codigo-clase");
  await expect(page.locator("#qr-fondo")).toBeVisible();
  await expect(page.locator("#qr-titulo")).toHaveText("El código de la clase");
  await expect(page.locator("#qr-titulo")).toBeFocused();
  await expect(page.locator("#qr-detalle")).toContainText("queda con la tabla del 6 y 15 minutos");
  await expect(page.locator("#qr-dibujo")).toHaveAttribute("aria-label", "Código QR de la clase: la tabla del 6 y 15 minutos");
  await expect(page.locator("#qr-escribe")).toBeHidden();   // aquí no hay código que escribir
  const igual = (t, m) => page.evaluate(([t, m]) => { const d = document.createElement("div"); d.innerHTML = svgQR(enlaceDeClase(t, m)); return document.querySelector("#qr-dibujo").innerHTML === d.innerHTML; }, [t, m]);
  expect([await igual(6, 15), await igual(6, 10), await igual(7, 15)]).toEqual([true, false, false]);
  await page.keyboard.press("Escape");
  await expect(page.locator("#qr-fondo")).toBeHidden();
  await expect(page.locator("#btn-codigo-clase")).toBeFocused();
  // Sin nada elegido también hay código: sirve para quitar la tabla y el límite en todos los aparatos.
  await page.click('.btn-tabla-clase[data-tabla="0"]');
  await page.click('.btn-sesion[data-minutos="0"]');
  await expect(page.locator('.btn-sesion[aria-pressed="true"]')).toHaveText("Sin límite");
  await page.click("#btn-codigo-clase");
  await expect(page.locator("#qr-detalle")).toContainText("queda con sin tabla fija ni límite de tiempo");
  expect(await igual(0, 0)).toBe(true);
  await page.keyboard.press("Escape");
  // El renglón del código vuelve para un avance y para un reto.
  await page.evaluate(() => { mostrarProgreso(); abrirQRDeAvance(); });
  await expect(page.locator("#qr-escribe")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.evaluate(() => { mostrarAdultos(); abrirQRDeClase(); });
  await expect(page.locator("#qr-escribe")).toBeHidden();
  await page.keyboard.press("Escape");
  await page.evaluate(() => { mostrarRetos(); empezarRetoNuevo(); retoEnJuego.n = 10; terminarReto(); abrirQRDeReto(); });
  await expect(page.locator("#qr-escribe")).toBeVisible();
});

test.describe("en el aparato de quien juega", () => {
  test("abrir el código deja la tabla y el tiempo puestos, lo dice y limpia la dirección", async ({ page }) => {
    await llegar(page, "#clase=6.15");
    await expect(page.locator("#aviso-clase")).toHaveText("Clase lista en este aparato: la tabla del 6 y 15 minutos.");
    await expect(page.locator("#screen-welcome")).toBeVisible();
    expect(new URL(page.url()).hash).toBe("");
    const a = await page.evaluate(() => ({ tabla: ajustes.tablaClase, min: ajustes.sesionMin, queda: ajustes.sesionFin - Date.now(), reloj: relojSesion !== null, guardado: JSON.parse(almacen.leer("ajustes")).tablaClase }));
    expect(a).toMatchObject({ tabla: 6, min: 15, reloj: true, guardado: 6 });
    expect(a.queda).toBeGreaterThan(14.5 * 60000);
    expect(a.queda).toBeLessThanOrEqual(15 * 60000);
    // Al entrar, «Seguir» ya va por la tabla de la clase; el aviso sigue hasta que se empieza a jugar.
    await page.fill("#player-name", "Ana");
    await page.evaluate(() => almacen.guardar("diagnostico", "saltado"));
    await page.click("#screen-welcome button:has-text('Comenzar')");
    await expect(page.locator("#seguir")).toContainText("Tabla del 6");
    await expect(page.locator("#aviso-clase")).toBeVisible();
    await page.evaluate(() => startTable(6));
    await expect(page.locator("#aviso-clase")).toBeHidden();
    await page.evaluate(() => backToSelector());
    await expect(page.locator("#aviso-clase")).toBeHidden();
    // Recargar no reinicia el tiempo.
    const fin = await page.evaluate(() => ajustes.sesionFin);
    await page.reload();
    expect(await page.evaluate(() => ajustes.sesionFin)).toBe(fin);
    await expect(page.locator("#aviso-clase")).toBeHidden();
  });

  test("otro código lo cambia; el de «nada» quita la tabla y el límite", async ({ page }) => {
    await llegar(page, "#clase=6.15");
    await expect(page.locator("#aviso-clase")).toBeVisible();
    await llegar(page, "#clase=8.0");
    await expect(page.locator("#aviso-clase")).toHaveText("Clase lista en este aparato: la tabla del 8, sin límite de tiempo.");
    expect(await page.evaluate(() => [ajustes.tablaClase, ajustes.sesionFin, ajustes.sesionMin, relojSesion])).toEqual([8, 0, 0, null]);
    await llegar(page, "#clase=0.0");
    await expect(page.locator("#aviso-clase")).toHaveText("Clase lista en este aparato: sin tabla fija ni límite de tiempo.");
    expect(await page.evaluate(() => [ajustes.tablaClase, ajustes.sesionFin])).toEqual([0, 0]);
  });

  test("un código dañado no cambia nada ni avisa, y la dirección queda limpia", async ({ page }) => {
    await llegar(page, "#clase=6.15");
    await expect(page.locator("#aviso-clase")).toBeVisible();   // el código se aplica justo después de cargar
    await llegar(page, "#clase=12.99");
    await page.waitForTimeout(150);
    await expect(page.locator("#aviso-clase")).toBeHidden();
    expect(await page.evaluate(() => [ajustes.tablaClase, ajustes.sesionMin, location.hash])).toEqual([6, 15, ""]);
  });

  test("cumplido el tiempo que trajo el código, se despide igual que si lo hubiera puesto a mano", async ({ page }) => {
    await llegar(page, "#clase=5.10");
    await page.fill("#player-name", "Ana");
    await page.evaluate(() => almacen.guardar("diagnostico", "saltado"));
    await page.click("#screen-welcome button:has-text('Comenzar')");
    await page.evaluate(() => { ajustes.sesionFin = Date.now() + 300; vigilarSesion(); });
    await expect(page.locator("#screen-fin-sesion")).toBeVisible({ timeout: 3000 });
    await expect(page.locator("#aviso-clase")).toBeHidden();
    await page.click("#btn-fin-sesion");
    expect(await page.evaluate(() => [ajustes.sesionFin, ajustes.sesionMin, ajustes.tablaClase])).toEqual([0, 0, 5]);   // la tabla sigue puesta
  });
});

test("unos minutos guardados que no cuadran con la sesión se ignoran", async ({ page }) => {
  await page.goto("./");
  for (const [guardado, esperado] of [[{ sesionMin: 15 }, 0], [{ sesionMin: 45, sesionFin: "Date.now() + 60000" }, 0], [{ sesionMin: 10, sesionFin: "Date.now() + 60000" }, 10]]) {
    await page.evaluate((g) => localStorage.setItem("jardin:ajustes", JSON.stringify({ ...g, sesionFin: g.sesionFin ? eval(g.sesionFin) : 0 })), guardado);
    await page.reload();
    expect(await page.evaluate(() => ajustes.sesionMin), JSON.stringify(guardado)).toBe(esperado);
  }
});

test("cabe en el teléfono: el botón de 44 px, el aviso sin desborde y todo accesible", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await llegar(page, "#clase=9.20");
  await expect(page.locator("#aviso-clase")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  let axe = await new AxeBuilder({ page }).include("#aviso-clase").analyze();
  expect(axe.violations).toEqual([]);
  await page.fill("#player-name", "Ana");
  await page.click("#screen-welcome button:has-text('Comenzar')");
  await page.evaluate(() => { mostrarAdultos(); });
  const b = await page.locator("#btn-codigo-clase").boundingBox();
  expect(b.height).toBeGreaterThanOrEqual(44);
  await page.click("#btn-codigo-clase");
  const panel = await page.locator("#qr-panel").boundingBox();
  expect(panel.x >= 0 && panel.x + panel.width <= 360 && panel.y >= 0 && panel.y + panel.height <= 740).toBe(true);
  axe = await new AxeBuilder({ page }).include("#qr-fondo").analyze();
  await testInfo.attach("axe", { body: JSON.stringify(axe.violations, null, 2), contentType: "application/json" });
  expect(axe.violations).toEqual([]);
});

test("con la tabla de la clase puesta, un reto nuevo es de esa tabla; sin ella, de las empezadas", async ({ page }) => {
  await alMenu(page);
  await page.evaluate(() => registrarIntento(3, 4, true, { modo: "e", ms: 2000 }));
  const sinClase = await page.evaluate(() => tablasParaCrearReto());
  expect(sinClase).toContain(3);
  expect(sinClase).not.toEqual([7]);
  await page.evaluate(() => { elegirTablaDeClase(7); mostrarRetos(); });
  await expect(page.locator("#reto-crear-detalle")).toHaveText("Diez multiplicaciones de la tabla del 7.");
  await page.evaluate(() => empezarRetoNuevo());
  expect(await page.evaluate(() => [retoEnJuego.tablas, retoEnJuego.preguntas.every((p) => /(^|\D)7(\D|$)/.test(p.texto))])).toEqual([[7], true]);
  await page.evaluate(() => { elegirTablaDeClase(0); });
  expect(await page.evaluate(() => tablasParaCrearReto())).toEqual(sinClase);
});
