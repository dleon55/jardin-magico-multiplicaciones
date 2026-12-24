// El inicio, simple: «Seguir», tres atajos (La Aventura, Tablas, Duelo) y lo demás
// plegado en tres secciones que recuerdan, en el aparato, si quedaron abiertas.
// Nada se quita: todo sigue a un toque más. Las demás pruebas arrancan con las
// tres secciones abiertas; aquí se prueba un aparato nuevo, con todo plegado.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const estado = (ajustes) => ({ cookies: [], origins: [{ origin: "http://localhost:4173", localStorage: [{ name: "jardin:guia", value: "1" }, ...(ajustes ? [{ name: "jardin:ajustes", value: ajustes }] : [])] }] });
const SECCIONES = ["mas-temas", "mas-juegos", "mas-avance"];
// Lo que antes estaba a la vista y ahora vive en una sección plegada.
const PLEGADOS = ["btn-equipo", "btn-reto", "btn-progreso", "btn-camino", "btn-huerto", "btn-mapa", "btn-tienda"];

async function alInicio(page) {
  await page.goto("./");
  await page.fill("#player-name", "Ana");
  await page.click("#screen-welcome button:has-text('A jugar')");
  await page.evaluate(() => { almacen.guardar("diagnostico", "saltado"); mostrarPantalla("screen-selector"); });
  await expect(page.locator("#screen-selector")).toBeVisible();
}
const guardadas = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("jardin:ajustes") || "{}").secciones);

test.describe("en un aparato nuevo, con el mundo", () => {
  test.use({ storageState: estado() });

  test("todo plegado: «Seguir» o la expedición, tres atajos y tres secciones cerradas", async ({ page }) => {
    await alInicio(page);
    await expect(page.locator("#atajos .mosaico-titulo")).toHaveText(["La Aventura", "Tablas", "Duelo"]);
    for (const id of SECCIONES) await expect(page.locator(`#${id}`)).not.toHaveAttribute("open", "");
    await expect(page.locator("#screen-selector details.plegado > summary")).toHaveText([/Más temas/, /Más juegos/, /Mi avance/]);
    for (const id of ["mundo-vivo", ...PLEGADOS]) await expect(page.locator(`#${id}`)).toBeHidden();
    // Botones a la vista: los del encabezado, lo de hoy y los tres atajos. Eran 18.
    const aLaVista = await page.locator("#screen-selector button:visible").count();
    expect(aLaVista).toBeLessThanOrEqual(8);
  });

  test("en el teléfono, los tres atajos se ven sin deslizar y el inicio mide menos de pantalla y media", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await alInicio(page);
    await expect.poll(() => page.locator("#atajos").evaluate((a) => a.getBoundingClientRect().bottom)).toBeLessThanOrEqual(844);
    const [alto, ancho] = await page.evaluate(() => [document.documentElement.scrollHeight, document.documentElement.scrollWidth]);
    expect(alto).toBeLessThan(844 * 1.5);
    expect(ancho).toBeLessThanOrEqual(390);
    // «¿Quién juega?» y «Mi mundo» comparten renglón; el rótulo entero sigue para el lector de pantalla.
    const tops = await page.locator(".chip-cabecera").evaluateAll((cs) => cs.map((c) => Math.round(c.getBoundingClientRect().top)));
    expect(tops[0]).toBe(tops[1]);
    await expect(page.getByRole("button", { name: "Mi mundo y mi personaje" })).toBeVisible();
  });

  // Lo de hoy, compacto: también en teléfonos bajos caben el encabezado, la Expedición, la meta y los atajos.
  for (const [ancho, alto] of [[360, 640], [375, 667], [412, 915]]) {
    test(`a ${ancho} × ${alto}, con la Expedición a la vista, los tres atajos se ven sin deslizar`, async ({ page }) => {
      await page.setViewportSize({ width: ancho, height: alto });
      await alInicio(page);
      await expect(page.locator("#expedicion")).toBeVisible();
      await expect.poll(() => page.locator("#atajos").evaluate((a) => a.getBoundingClientRect().bottom)).toBeLessThanOrEqual(alto);
      // Nada se quitó para caber: el saludo, las estrellas (con su rótulo para quien no ve), la meta y su barra.
      for (const s of ["#cabecera-lema", "#global-stars", "#expedicion-estado", "#btn-expedicion", "#mision-texto", "#mision-progreso"]) await expect(page.locator(s)).toBeVisible();
      expect(await page.locator(".pastilla-estrellas").ariaSnapshot()).toContain("Tus estrellas:");   // lo dice el lector de pantalla
      // Las estrellas van en el renglón del nombre, sin taparlo.
      const [nombre, pastilla] = await page.evaluate(() => ["#display-name", ".pastilla-estrellas"].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom]; }));
      expect(pastilla[0]).toBeGreaterThanOrEqual(nombre[1]);
      expect(pastilla[2]).toBeLessThan(nombre[3]);
      for (const c of await page.locator("#atajos .mosaico, .chip-cabecera, #btn-expedicion").evaluateAll((es) => es.map((e) => [e.getBoundingClientRect().height, e.scrollWidth - e.clientWidth]))) {
        expect(c[0]).toBeGreaterThanOrEqual(44);
        expect(c[1]).toBeLessThanOrEqual(0);
      }
    });
  }

  test("un nombre largo no empuja las estrellas fuera ni desborda el encabezado", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto("./");
    await page.fill("#player-name", "Maximiliano José");
    await page.click("#screen-welcome button:has-text('A jugar')");
    await page.evaluate(() => { almacen.guardar("diagnostico", "saltado"); mostrarPantalla("screen-selector"); });
    const [caja, pastilla, sobra] = await page.evaluate(() => { const c = document.getElementById("cabecera-menu"), p = document.querySelector(".pastilla-estrellas"); return [c.getBoundingClientRect().right, p.getBoundingClientRect().right, c.scrollWidth - c.clientWidth]; });
    expect(pastilla).toBeLessThanOrEqual(caja);
    expect(sobra).toBeLessThanOrEqual(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  });

  for (const [ancho, alto] of [[360, 640], [1280, 720], [740, 360]]) {
    test(`a ${ancho} × ${alto}: nada se desborda, y los atajos y las secciones son de dedo`, async ({ page }) => {
      await page.setViewportSize({ width: ancho, height: alto });
      await alInicio(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(ancho);
      for (const c of await page.locator("#atajos .mosaico, details.plegado > summary").evaluateAll((es) => es.map((e) => { const r = e.getBoundingClientRect(); return [r.width, r.height, e.scrollWidth - e.clientWidth]; }))) {
        expect(c[0]).toBeGreaterThanOrEqual(44);
        expect(c[1]).toBeGreaterThanOrEqual(44);
        expect(c[2]).toBeLessThanOrEqual(0);   // el rótulo cabe entero
      }
      // Los atajos solo se achican en teléfonos bajos y en vertical; en lo demás, dibujo de 40 px y rótulo centrado.
      const [dibujo, alineado] = await page.locator("#btn-aventura").evaluate((b) => [b.querySelector(".mosaico-icono").getBoundingClientRect().width, getComputedStyle(b.querySelector(".mosaico-titulo")).textAlign]);
      expect(alineado).toBe("center");
      if (ancho === 360) expect(dibujo).toBeLessThan(30); else expect(dibujo).toBeGreaterThanOrEqual(40);
    });
  }

  test("cada atajo lleva a lo suyo", async ({ page }) => {
    await alInicio(page);
    await page.click("#btn-aventura");
    await expect(page.locator("#screen-aventura")).toBeVisible();
    await page.evaluate(() => backToSelector());
    await page.click("#btn-tablas");
    await expect(page.locator("#screen-modulo")).toBeVisible();
    await expect(page.locator("#lugar-titulo")).toContainText("Tablas");
    await expect(page.locator("#modulo-tablas")).toBeVisible();
    await page.evaluate(() => backToSelector());
    await page.click("#btn-competencia");
    await expect(page.locator("#screen-competencia")).toBeVisible();
  });

  test("abrir una sección muestra lo de siempre, y se recuerda al recargar; cerrarla, también", async ({ page }) => {
    await alInicio(page);
    expect(await guardadas(page)).toBeUndefined();   // llegar al inicio no guarda nada
    await page.click("#mas-temas > summary");
    await expect(page.locator("#mundo-vivo")).toBeVisible();
    await expect(page.locator("#mundo-vivo .lugar-mundo")).toHaveCount(5);
    await expect.poll(() => guardadas(page)).toEqual({ temas: true });
    await page.click("#mas-avance > summary");
    for (const id of ["btn-progreso", "btn-camino", "btn-huerto", "btn-mapa", "btn-tienda"]) await expect(page.locator(`#${id}`)).toBeVisible();
    await expect.poll(() => guardadas(page)).toEqual({ temas: true, avance: true });
    await page.reload();
    await page.click(".btn-perfil:has-text('Ana')");
    await page.evaluate(() => mostrarPantalla("screen-selector"));
    await expect(page.locator("#mundo-vivo")).toBeVisible();
    await expect(page.locator("#btn-progreso")).toBeVisible();
    await expect(page.locator("#btn-equipo")).toBeHidden();   // «Más juegos» nunca se abrió
    await page.click("#mas-temas > summary");
    await expect(page.locator("#mundo-vivo")).toBeHidden();
    await expect.poll(() => guardadas(page)).toEqual({ temas: false, avance: true });
  });

  test("nada se quitó: con las tres abiertas están todos los destinos de antes", async ({ page }) => {
    await alInicio(page);
    for (const id of SECCIONES) await page.click(`#${id} > summary`);
    for (const id of ["btn-aventura", "btn-tablas", "btn-competencia", ...PLEGADOS]) await expect(page.locator(`#${id}`)).toBeVisible();
    await expect(page.locator("#mundo-vivo .lugar-mundo")).toHaveCount(5);
    await page.click("#btn-reto");
    await expect(page.locator("#screen-reto")).toBeVisible();
    await page.evaluate(() => backToSelector());
    await page.click("#btn-tienda");
    await expect(page.locator("#screen-vivero")).toBeVisible();
  });

  test("con teclado: el inicio empieza por «Hoy», una sección se abre con Enter y de Tablas se vuelve a su atajo", async ({ page }) => {
    await alInicio(page);
    await expect(page.locator("#hoy-titulo")).toBeFocused();
    await page.focus("#mas-juegos > summary");
    await page.keyboard.press("Enter");
    await expect(page.locator("#btn-equipo")).toBeVisible();
    await page.click("#btn-tablas");
    await page.keyboard.press("Escape");
    await expect(page.locator("#screen-selector")).toBeVisible();
    await expect(page.locator("#btn-tablas")).toBeFocused();
    // Con «Más temas» abierta, el foco vuelve a la puerta del mundo, como siempre.
    await page.click("#mas-temas > summary");
    await page.click("#btn-tablas");
    await page.keyboard.press("Escape");
    await expect(page.locator('.lugar-mundo[data-lugar="huerto"]')).toBeFocused();
  });

  test("Escape desde otro módulo, con «Más temas» plegada, vuelve al inicio con el foco en «Hoy»", async ({ page }) => {
    await alInicio(page);
    await page.evaluate(() => abrirModulo("bosque"));
    await expect(page.locator("#screen-modulo")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#screen-selector")).toBeVisible();
    await expect(page.locator("#hoy-titulo")).toBeFocused();
  });

  test("al completar la Expedición, «Más temas» queda abierta: el banderín nuevo se ve en el mundo", async ({ page }) => {
    await alInicio(page);
    await expect(page.locator("#mundo-vivo")).toBeHidden();
    await page.evaluate(() => { expedicion = { paso: 2 }; completarExpedicion(); mostrarPantalla("screen-selector"); });
    await expect(page.locator("#mas-temas")).toHaveAttribute("open", "");
    await expect(page.locator("#mundo-vivo .banderin-mundo")).toHaveCount(1);
    await expect(page.locator("#mundo-vivo .banderin-mundo")).toBeVisible();
    expect(await guardadas(page)).toEqual({ temas: true });
    // Si después se pliega, repetir la expedición el mismo día no la vuelve a abrir.
    await page.click("#mas-temas > summary");
    await page.evaluate(() => { expedicion = { paso: 2 }; completarExpedicion(); mostrarPantalla("screen-selector"); });
    await expect(page.locator("#mas-temas")).not.toHaveAttribute("open", "");
  });

  test("con «Letra grande» a 320 px, los atajos y los rótulos del mundo caben enteros", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await alInicio(page);
    await page.evaluate(() => { ajustes.grande = true; aplicarAjustes(); });
    for (const d of await page.locator("#atajos .mosaico").evaluateAll((es) => es.map((e) => e.scrollWidth - e.clientWidth))) expect(d).toBeLessThanOrEqual(0);
    await page.click("#mas-temas > summary");
    const rotulos = await page.locator("#mundo-vivo .lugar-mundo").evaluateAll((es) => es.map((e) => [e.textContent.trim().slice(0, 12), e.scrollWidth - e.clientWidth]));
    for (const [nombre, sobra] of rotulos) expect(sobra, nombre).toBeLessThanOrEqual(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });

  test("lo guardado dañado no rompe nada: las secciones quedan plegadas", async ({ page }) => {
    await page.goto("./");
    for (const malo of ['{"secciones":"todas"}', '{"secciones":{"temas":"sí","juegos":1}}', '{"secciones":null}']) {
      await page.evaluate((m) => localStorage.setItem("jardin:ajustes", m), malo);
      await page.reload();
      await page.evaluate(() => mostrarPantalla("screen-selector"));
      for (const id of SECCIONES) await expect(page.locator(`#${id}`), malo).not.toHaveAttribute("open", "");
      // Y al tocar una sección se guarda limpio, sin arrastrar lo dañado.
      await page.click("#mas-avance > summary");
      await expect.poll(() => guardadas(page), malo).toEqual({ avance: true });
    }
  });

  test("accesible (axe), plegado y abierto", async ({ page }) => {
    await alInicio(page);
    expect((await new AxeBuilder({ page }).include("#screen-selector").analyze()).violations).toEqual([]);
    for (const id of SECCIONES) await page.click(`#${id} > summary`);
    expect((await new AxeBuilder({ page }).include("#screen-selector").analyze()).violations).toEqual([]);
  });
});

test.describe("en un aparato nuevo, con el menú en lista", () => {
  test.use({ storageState: estado('{"lista":true}') });

  test("también plegado; «Más temas» abre la lista de módulos", async ({ page }) => {
    await alInicio(page);
    await expect(page.locator("#menu-lista")).toBeHidden();
    await page.click("#mas-temas > summary");
    await expect(page.locator("#menu-lista")).toBeVisible();
    await expect(page.locator("#modulos-lista button")).toHaveCount(5);
    await expect(page.locator("#mundo-vivo")).toBeHidden();
  });
});

test.describe("en Brote (4 a 6 años)", () => {
  test.use({ storageState: estado() });

  test("los tres atajos caben con su rótulo entero", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await alInicio(page);
    await page.evaluate(() => { perfilEnUso().tono = "brote"; aplicarAjustes(); mostrarPantalla("screen-selector"); });
    expect(await page.evaluate(() => esBrote())).toBe(true);
    await expect(page.locator("#atajos .mosaico-titulo")).toHaveText(["La Aventura", "Tablas", "Duelo"]);
    for (const d of await page.locator("#atajos .mosaico").evaluateAll((es) => es.map((e) => e.scrollWidth - e.clientWidth))) expect(d).toBeLessThanOrEqual(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    // «Más juegos» no promete los retos con código (Brote no los tiene) y «En equipo» ocupa la fila.
    await expect(page.locator("#mas-juegos > summary")).not.toContainText("con código", { useInnerText: true });
    await page.click("#mas-juegos > summary");
    await expect(page.locator("#btn-reto")).toBeHidden();
    const [boton, fila] = await page.locator("#btn-equipo").evaluate((b) => [b.getBoundingClientRect().width, b.parentElement.getBoundingClientRect().width]);
    expect(boton).toBeGreaterThan(fila * 0.9);
  });
});
