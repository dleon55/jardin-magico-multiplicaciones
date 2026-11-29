// Lo que encontró una niña jugando (1 de diciembre de 2026), además del botón tras el jefe
// (pruebas/aventura.spec.mjs): la voz que se repetía al tocar muchas veces un lugar, y que
// todo lo que florecía era igual.
import { test, expect } from "@playwright/test";
import { instalarDobles } from "./ayudas.mjs";

const MUNDO = { cookies: [], origins: [{ origin: "http://localhost:4173", localStorage: [{ name: "jardin:guia", value: "1" }] }] };

/** La voz de mentira de siempre, pero que tarda en hablar: lo dicho queda «sonando» hasta que se cancela. */
async function vozLenta(page) {
  await instalarDobles(page, [{ lang: "es-MX" }]);
  await page.addInitScript(() => {
    const voz = window.speechSynthesis;
    voz.speaking = false; voz.pending = false;
    const [decir, callar] = [voz.speak, voz.cancel];
    voz.speak = (u) => { decir(u); if (voz.speaking) voz.pending = true; voz.speaking = true; };
    voz.cancel = () => { callar(); voz.speaking = false; voz.pending = false; };
  });
}
const dichos = (page) => page.evaluate(() => window.__dicho.map((d) => d.texto));

async function alMundo(page, mundo = null) {
  await page.goto("./");
  if (mundo) await page.click(`#screen-welcome .elegir-mundo label:has(input[value="${mundo}"])`);
  await page.fill("#player-name", "Ana");
  await page.evaluate(() => almacen.guardar("diagnostico", "saltado"));
  await page.click("#screen-welcome button:has-text('Comenzar')");
  await expect(page.locator("#screen-selector")).toBeVisible();
}

test.describe("la voz no se repite en fila", () => {
  test.use({ storageState: MUNDO });

  test("tocar diez veces un lugar dormido lo dice una vez a la vez, no diez en fila", async ({ page }) => {
    await vozLenta(page);
    await alMundo(page);
    await page.evaluate(() => { window.__dicho.length = 0; window.speechSynthesis.cancel(); });
    const dormido = page.locator("#mundo-vivo button.lugar-dormido, #mundo-vivo [data-lugar].dormido").first();
    const boton = (await dormido.count()) ? dormido : page.locator('#mundo-vivo [data-lugar="bosque"]');
    for (let i = 0; i < 10; i++) await boton.click({ force: true });
    const r = await page.evaluate(() => ({ dicho: window.__dicho.map((d) => d.texto), enFila: window.speechSynthesis.pending, aviso: document.getElementById("mundo-aviso").textContent }));
    expect(r.aviso).toMatch(/sigue dormido: despierta cuando sepas/);
    expect(new Set(r.dicho).size).toBe(1);
    expect(r.dicho[0]).toBe(r.aviso);
    expect(r.enFila).toBe(false);          // nunca quedan frases esperando turno
  });

  test("abrir y cerrar seguido un lugar despierto tampoco encima su presentación", async ({ page }) => {
    await vozLenta(page);
    await alMundo(page);
    await page.evaluate(() => { window.__dicho.length = 0; window.speechSynthesis.cancel(); for (let i = 0; i < 6; i++) { abrirLugar("huerto"); cerrarLugar(false); } });
    expect(await page.evaluate(() => [window.speechSynthesis.pending, new Set(window.__dicho.map((d) => d.texto)).size])).toEqual([false, 1]);
  });

  test("en general: pedir la misma frase mientras aún suena no la repite; una distinta sí se dice", async ({ page }) => {
    await vozLenta(page);
    await alMundo(page);
    const r = await page.evaluate(() => {
      window.speechSynthesis.cancel(); window.__dicho.length = 0;
      speak("Hola"); speak("Hola"); speak("Hola");
      const tras3 = window.__dicho.length;
      speak("Otra cosa"); speak("Hola");
      const tras5 = window.__dicho.map((d) => d.texto);
      window.speechSynthesis.cancel(); speak("Hola");   // ya no suena: se puede volver a decir
      return { tras3, tras5, alFinal: window.__dicho.length };
    });
    expect(r).toEqual({ tras3: 1, tras5: ["Hola", "Otra cosa", "Hola"], alFinal: 4 });
  });
});

test.describe("lo que florece no es todo igual", () => {
  test("ocho flores y seis cosechas, cada una con su nombre y su dibujo", async ({ page }) => {
    await page.goto("./");
    const r = await page.evaluate(() => Object.fromEntries(["flores", "huerto"].map((m) => {
      const dibujos = VARIEDADES[m].map((_, i) => svgPlanta("florecida", m, 3, i));
      return [m, { nombres: VARIEDADES[m].map(([n]) => n), distintos: new Set(dibujos).size, marcados: dibujos.map((d) => d.match(/data-variedad="([^"]+)"/)?.[1]),
        validos: dibujos.every((d) => { const caja = document.createElement("div"); caja.innerHTML = d; const svg = caja.querySelector("svg.planta-arte"); return svg && svg.childElementCount >= 4 && !/NaN|undefined|null/.test(d); }) }];
    })));
    expect(r.flores.nombres).toEqual(["margarita", "tulipán", "girasol", "rosa", "diente de león", "amapola", "lavanda", "campanilla"]);
    expect(r.huerto.nombres).toEqual(["tomate", "zanahoria", "fresa", "calabaza", "berenjena", "maíz"]);
    for (const m of ["flores", "huerto"]) {
      expect(r[m].distintos, m).toBe(r[m].nombres.length);
      expect(r[m].marcados, m).toEqual(r[m].nombres);
      expect(r[m].validos, m).toBe(true);
    }
  });

  test("la misma multiplicación da siempre la misma planta (7 × 8 y 8 × 7), y las vecinas de un bancal salen distintas", async ({ page }) => {
    await page.goto("./");
    const r = await page.evaluate(() => {
      const de = (a, b) => svgPlanta("florecida", "flores", Math.min(a, b), variedadDePlanta(a, b)).match(/data-variedad="([^"]+)"/)[1];
      const fila = (a) => Array.from({ length: 11 - a }, (_, i) => de(a, a + i));
      return { misma: de(7, 8) === de(8, 7), fila3: fila(3), vecinasIguales: [1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap(fila).length - 0,
        seguidasIguales: [1, 2, 3, 4, 5, 6, 7, 8, 9].some((a) => fila(a).some((v, i, f) => i > 0 && v === f[i - 1])), enTodoElJardin: new Set([1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap(fila)).size,
        fueraDeRango: [svgPlanta("florecida", "flores", 1, -5), svgPlanta("florecida", "flores", 1, 803), svgPlanta("florecida", "flores", 1, 2.9)].map((d) => d.match(/data-variedad="([^"]+)"/)?.[1]) };
    });
    expect(r.misma).toBe(true);
    expect(new Set(r.fila3).size).toBe(8);          // en un bancal de ocho plantas, las ocho flores
    expect(r.seguidasIguales).toBe(false);
    expect(r.enTodoElJardin).toBe(8);
    expect(r.fueraDeRango).toEqual(["rosa", "rosa", "girasol"]);   // cualquier número cae en una variedad
  });

  test("solo cambia lo florecido: el capullo, el brote y lo marchito siguen igual; los demás mundos, también", async ({ page }) => {
    await page.goto("./");
    const r = await page.evaluate(() => ({
      estados: ["nuevo", "practica", "casi", "marchita"].map((e) => svgPlanta(e, "flores", 3, 1) === svgPlanta(e, "flores", 3, 5) && !svgPlanta(e, "flores", 3, 5).includes("data-variedad")),
      otros: ["bosque", "dinos", "espacio", "mar", "granja", "desierto"].map((m) => svgPlanta("florecida", m, 3, 1) === svgPlanta("florecida", m, 3, 5) && !svgPlanta("florecida", m, 3, 5).includes("data-variedad")),
      porDefecto: svgPlanta("florecida", "flores", 4).match(/data-variedad="([^"]+)"/)[1],   // sin variedad, la de la tabla
      colorDeTabla: svgPlanta("florecida", "flores", 2, 1) !== svgPlanta("florecida", "flores", 7, 1),   // el tulipán cambia de color con la tabla
    }));
    expect(r).toEqual({ estados: [true, true, true, true], otros: [true, true, true, true, true, true], porDefecto: "diente de león", colorDeTabla: true });
  });

  for (const [mundo, minimo] of [["flores", 8], ["huerto", 6]]) {
    test(`en «Mi jardín» del mundo ${mundo}, una tabla florecida muestra plantas distintas`, async ({ page }) => {
      await alMundo(page, mundo);
      await page.evaluate(() => {
        for (const a of [2, 3]) for (let b = 1; b <= 10; b++) hechos[claveHecho(a, b)] = [{ d: fechaMenos(hoy(), 2), m: "e", ok: 1, ms: 2000 }, { d: fechaMenos(hoy(), 1), m: "e", ok: 1, ms: 2000 }];
        guardarHechos(); mostrarJardin();
      });
      const variedades = await page.locator('#screen-jardin [data-estado="florecida"] svg.planta-arte').evaluateAll((ss) => ss.map((s) => s.dataset.variedad));
      expect(variedades.length).toBeGreaterThan(15);
      expect(new Set(variedades).size).toBe(minimo);
      // Y al florecer una en la partida, es la misma que luego se ve en el jardín.
      const enJardin = await page.locator('#screen-jardin [data-planta="3x7"] svg.planta-arte').getAttribute("data-variedad");
      expect(await page.evaluate(() => svgPlanta("florecida", perfilEnUso().mundo, 7, variedadDePlanta(7, 3)).match(/data-variedad="([^"]+)"/)[1])).toBe(enJardin);
    });
  }
});
