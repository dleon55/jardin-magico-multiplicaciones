// Arranque sin botones muertos y voz que no se calla sin avisar (bloque B, para el piloto
// de enero de 2027).
//
// Con la red lenta, tocar «¡A jugar!» antes de que el juego terminara de cargar daba
// «saveNameAndGo is not defined» y el nombre escrito se perdía. Y en Chrome para Windows
// sin paquete de español la única voz en español es de red: sin internet se queda muda
// sin avisar, y Brote (que se apoya en la voz) perdía su apoyo sin que nadie lo notara.
import { test, expect } from "@playwright/test";

const jugar = (page) => page.locator("#screen-welcome button:has-text('A jugar')");

/** Retiene el último script del juego hasta llamar a la función devuelta: el juego queda «cargando». */
async function retenerCarga(page) {
  let soltar;
  const espera = new Promise((r) => (soltar = r));
  await page.route("**/js/juego-recuerdos.js", async (ruta) => { await espera; await ruta.continue(); });
  return soltar;
}

test.describe("el arranque", () => {
  test("tocar «¡A jugar!» mientras carga no da error, y el nombre escrito se queda", async ({ page }) => {
    const errores = [];
    page.on("pageerror", (e) => errores.push(e.message));
    const soltar = await retenerCarga(page);
    await page.goto("./", { waitUntil: "commit" });
    await expect(page.locator("#preparando")).toBeVisible();
    await expect(page.locator("#preparando")).toHaveText("Preparando a Lumi…");
    await expect(page.locator("#screen-welcome")).toHaveAttribute("aria-busy", "true");
    await expect(jugar(page)).toBeDisabled();
    await expect(page.locator("#btn-adultos-bienvenida")).toBeDisabled();
    await page.fill("#player-name", "Ana");
    await jugar(page).click({ force: true });   // el dedo impaciente
    await page.locator("#player-name").press("Enter");
    soltar();
    await expect(page.locator("#preparando")).toHaveCount(0);
    await expect(page.locator("#screen-welcome")).not.toHaveAttribute("aria-busy");
    await expect(jugar(page)).toBeEnabled();
    await expect(page.locator("#btn-adultos-bienvenida")).toBeEnabled();
    await expect(page.locator("#player-name")).toHaveValue("Ana");
    expect(errores).toEqual([]);
    // Y ya se juega con ese nombre.
    await page.evaluate(() => almacen.guardar("diagnostico", "saltado"));
    await jugar(page).click();
    await expect(page.locator("#screen-selector")).toBeVisible();
    expect(await page.evaluate(() => perfilEnUso().nombre)).toBe("Ana");
  });

  test("el aviso tapa el botón sin ocupar lugar: al irse, «¡A jugar!» no se mueve", async ({ page }) => {
    const soltar = await retenerCarga(page);
    await page.goto("./", { waitUntil: "commit" });
    await expect(page.locator("#preparando")).toBeVisible();
    const antes = await jugar(page).boundingBox();
    const aviso = await page.locator("#preparando").boundingBox();
    expect(Math.abs(aviso.y - antes.y) + Math.abs(aviso.height - antes.height)).toBeLessThan(2);
    soltar();
    await expect(page.locator("#preparando")).toHaveCount(0);
    // Ya cargado, el juego llena «Elige tu mundo…» y la página crece: el botón sigue donde estaba.
    const despues = await jugar(page).boundingBox();
    expect(Math.abs(despues.y - antes.y)).toBeLessThan(2);
    expect(Math.abs(despues.height - antes.height)).toBeLessThan(2);
  });

  test.describe("la primera vez en el aparato", () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test("la guía espera apagada y, al cargar, sale con el nombre que se escribió", async ({ page }) => {
      const soltar = await retenerCarga(page);
      await page.goto("./", { waitUntil: "commit" });
      await expect(page.locator("#preparando")).toBeVisible();
      await expect(page.locator("#screen-guia")).toHaveAttribute("aria-busy", "true");
      for (const id of ["#guia-seguir", "#guia-saltar"]) await expect(page.locator(id)).toBeDisabled();
      await page.fill("#player-name", "Leo");
      soltar();
      await expect(page.locator("#screen-guia")).toBeVisible();
      await expect(page.locator("#screen-guia")).not.toHaveAttribute("aria-busy");
      await expect(page.locator("#guia-saltar")).toBeEnabled();
      await page.locator("#guia-seguir").click();   // ¡Sí, vamos!
      await expect(page.locator("#guia-nombre")).toHaveValue("Leo");
    });
  });
});

// --- La voz ---

/**
 * Voces de mentira con fila, como la de verdad: lo dicho espera su turno, y «speaking» y
 * «pending» dicen la verdad. Cada voz se porta como se le pida (y se puede cambiar a media
 * prueba en window.__voces): `muda`, nunca empieza ni avisa (la de red sin internet);
 * `error`, falla con ese error; `dura`, lo que tarda cada frase (ms).
 * Lo dicho queda en window.__dicho como { texto, voz }.
 */
async function vozDeMentira(page, voces) {
  await page.addInitScript((lista) => {
    window.__dicho = [];
    window.__voces = lista.map((v) => ({ default: false, ...v }));
    const fila = [];
    let vuelta = 0;   // cancelar deja sin efecto lo que estaba programado
    const deVoz = (u) => window.__voces.find((v) => v.name === u.voice?.name) || {};
    const siguiente = () => {
      const u = fila[0], v = u && deVoz(u), mia = vuelta;
      if (!u || v.muda) return;
      const luego = (ms, hacer) => setTimeout(() => { if (mia === vuelta) hacer(); }, ms);
      if (v.error) return luego(20, () => { fila.shift(); u.onerror?.({ error: v.error }); siguiente(); });
      luego(20, () => { u.empezo = true; u.onstart?.(); luego(v.dura ?? 50, () => { fila.shift(); u.onend?.(); siguiente(); }); });
    };
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: {
        getVoices: () => window.__voces,
        speak: (u) => { window.__dicho.push({ texto: u.text, voz: u.voice?.name ?? null }); fila.push(u); if (fila.length === 1) siguiente(); },
        // La que suena se interrumpe y las que esperaban se cancelan; la muda, que nunca
        // empezó, no avisa nada (así lo hace Chrome con la voz de red sin internet).
        cancel: () => { vuelta++; fila.splice(0).forEach((u, i) => { if (!deVoz(u).muda) u.onerror?.({ error: i === 0 && u.empezo ? "interrupted" : "canceled" }); }); },
        get speaking() { return fila.length > 0; },
        get pending() { return fila.length > 1; },
        addEventListener: () => {},
      },
    });
    window.SpeechSynthesisUtterance = function (texto) { this.text = texto; };
  }, voces);
}

const RED_MX = { name: "Red MX", lang: "es-MX", localService: false };
const RED_US = { name: "Red US", lang: "es-US", localService: false };
const APARATO_MX = { name: "Aparato MX", lang: "es-MX", localService: true };
const APARATO_ES = { name: "Aparato ES", lang: "es-ES", localService: true };
const vozElegida = (page) => page.evaluate(() => vozElegida?.name ?? null);
const hayVoz = (page) => page.evaluate(() => hayVozEspanol);
const dicho = (page, texto) => page.evaluate((t) => window.__dicho.filter((d) => d.texto === t).map((d) => d.voz), texto);

async function entrar(page, tono = null) {
  await page.goto("./");
  if (tono) await page.click(`#screen-welcome .elegir-tono label:has(input[value="${tono}"])`);
  await page.fill("#player-name", "Ana");
  await page.evaluate(() => almacen.guardar("diagnostico", "saltado"));
  await jugar(page).click();
  await expect(page.locator("#screen-selector")).toBeVisible();
}

test.describe("qué voz", () => {
  test("en cada variante de español, la del aparato va antes que la de red", async ({ page }) => {
    await vozDeMentira(page, [RED_MX, RED_US, APARATO_ES, APARATO_MX]);
    await page.goto("./");
    expect(await vozElegida(page)).toBe("Aparato MX");
  });

  test("la variante sigue mandando: sin es-MX del aparato, la es-MX de red antes que la es-ES", async ({ page }) => {
    await vozDeMentira(page, [APARATO_ES, RED_MX]);
    await page.goto("./");
    expect(await vozElegida(page)).toBe("Red MX");
  });
});

test.describe("la voz de red que se calla", () => {
  test("si no empieza en 2.5 s, se pasa a una del aparato y lo vuelve a decir", async ({ page }) => {
    await vozDeMentira(page, [{ ...RED_MX, muda: true }, APARATO_ES]);
    await page.goto("./");
    await page.evaluate(() => speak("Hola, soy Lumi."));
    await page.waitForTimeout(1500);
    expect(await vozElegida(page)).toBe("Red MX");   // aún no: se esperan 2.5 s
    await expect.poll(() => vozElegida(page), { timeout: 4000 }).toBe("Aparato ES");
    expect(await dicho(page, "Hola, soy Lumi.")).toEqual(["Red MX", "Aparato ES"]);
    expect(await hayVoz(page)).toBe(true);
    // Aunque el navegador vuelva a dar sus voces, no regresa a la que se calló.
    await page.evaluate(() => elegirVoz());
    expect(await vozElegida(page)).toBe("Aparato ES");
  });

  test("si falla por la red, se pasa en seguida, sin esperar", async ({ page }) => {
    await vozDeMentira(page, [{ ...RED_MX, error: "network" }, APARATO_ES]);
    await page.goto("./");
    await page.evaluate(() => speak("Hola, soy Lumi."));
    await expect.poll(() => vozElegida(page), { timeout: 1000 }).toBe("Aparato ES");
    expect(await dicho(page, "Hola, soy Lumi.")).toEqual(["Red MX", "Aparato ES"]);
  });

  test.describe("con el mundo a la vista (sin «Menú en lista»)", () => {
    test.use({ storageState: { cookies: [], origins: [{ origin: "http://localhost:4173", localStorage: [{ name: "jardin:guia", value: "1" }] }] } });

    test("sin ninguna del aparato: «sin voz», con un aviso claro, y Brote recibe su flecha", async ({ page }) => {
      await vozDeMentira(page, [{ ...RED_MX, muda: true }, { name: "Inglés", lang: "en-US", localService: true }]);
      await entrar(page, "brote");
      await expect(page.locator("#expedicion")).toBeVisible();
      await expect(page.locator("#expedicion-senal")).toBeHidden();   // aún se cree que hay voz
      await expect(page.locator("#expedicion-senal")).toBeVisible({ timeout: 4000 });
      expect(await hayVoz(page)).toBe(false);
      await page.click("#ajustes summary");
      await expect(page.locator("#aviso-voz")).toContainText("no tiene voz en español sin internet");
      await expect(page.locator("#aviso-voz")).toContainText("El juego funciona igual");
    });
  });
});

test.describe("nunca «sin voz» por error", () => {
  test("una frase que espera turno detrás de otra larga no cuenta como muda", async ({ page }) => {
    await vozDeMentira(page, [{ ...RED_MX, dura: 4000 }]);
    await page.goto("./");
    await page.evaluate(() => { speak("Una frase larga, larga."); speak("La que espera turno."); });
    await page.waitForTimeout(5000);   // la segunda empieza a los 4 s
    expect(await hayVoz(page)).toBe(true);
    expect(await vozElegida(page)).toBe("Red MX");
    expect(await dicho(page, "La que espera turno.")).toEqual(["Red MX"]);
  });

  test("callar a propósito una frase que aún no empezaba no apaga la voz", async ({ page }) => {
    await vozDeMentira(page, [{ ...RED_MX, muda: true }]);
    await page.goto("./");
    await page.evaluate(() => speak("Hola."));
    await page.waitForTimeout(1000);
    await page.evaluate(() => callarVoz());   // al saltar o salir; la muda no avisa nada
    await page.waitForTimeout(2500);
    expect(await hayVoz(page)).toBe(true);
    expect(await vozElegida(page)).toBe("Red MX");
  });

  test("los errores que no son de la voz (interrumpida, cancelada, sin permiso, audio ocupado) no cuentan", async ({ page }) => {
    await vozDeMentira(page, [RED_MX]);
    await page.goto("./");
    await page.evaluate(async () => {
      for (const error of ["interrupted", "canceled", "not-allowed", "audio-busy"]) {
        window.__voces[0].error = error;
        speak(`Frase ${error}`);
        await new Promise((r) => setTimeout(r, 100));
      }
    });
    await page.waitForTimeout(2700);
    expect(await hayVoz(page)).toBe(true);
    expect(await vozElegida(page)).toBe("Red MX");
  });
});

test.describe("🔊 «Oír otra vez»", () => {
  test("junto al girasol, sin renglón propio, repite la pregunta; sin voz no sale", async ({ page }) => {
    await vozDeMentira(page, [APARATO_MX]);
    await entrar(page);
    await page.evaluate(() => startTable(3));
    const oir = page.getByRole("button", { name: "Oír otra vez" });
    await expect(oir).toBeVisible();
    const b = await oir.boundingBox(), g = await page.locator("#girasol").boundingBox();
    expect(b.y).toBeGreaterThanOrEqual(g.y);                        // en el renglón del girasol
    expect(b.y + b.height).toBeLessThanOrEqual(g.y + g.height);
    expect(b.x).toBeGreaterThanOrEqual(g.x + g.width - 1);          // a su lado, sin taparlo
    expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44);
    const voz = await page.evaluate(() => { window.__dicho.length = 0; return pregunta.voz; });
    await oir.click();
    expect(await page.evaluate(() => window.__dicho.map((d) => d.texto))).toEqual([voz]);
    // Apagar la voz la esconde al momento; encenderla la trae.
    await page.evaluate(() => cambiarAjuste("voz"));
    await expect(oir).toBeHidden();
    await page.evaluate(() => cambiarAjuste("voz"));
    await expect(oir).toBeVisible();
    // Si a media partida se sabe que no hay voz, también se va.
    await page.evaluate(() => marcarSinVoz("Sin voz."));
    await expect(oir).toBeHidden();
  });

  test("en un aparato sin voz en español no sale", async ({ page }) => {
    await vozDeMentira(page, [{ name: "Inglés", lang: "en-US", localService: true }]);
    await entrar(page);
    await page.evaluate(() => startTable(3));
    await expect(page.locator("#question-text")).toBeVisible();
    await expect(page.getByRole("button", { name: "Oír otra vez" })).toBeHidden();
  });
});

test.describe("«Probar la voz»", () => {
  const probar = (page) => page.getByRole("button", { name: "Probar la voz" });
  const aviso = (page) => page.locator("#aviso-voz");

  test("dice una frase corta; si no empieza, avisa que el juego funciona igual", async ({ page }) => {
    await vozDeMentira(page, [APARATO_MX]);
    await page.goto("./");
    await page.click("#ajustes summary");
    await probar(page).click();
    expect(await dicho(page, "¡Hola! Soy Lumi.")).toEqual(["Aparato MX"]);
    await page.waitForTimeout(2700);
    await expect(aviso(page)).toBeHidden();
    // La voz del aparato deja de sonar: al probarla, se nota y se avisa.
    await page.evaluate(() => { window.__voces[0].muda = true; });
    await probar(page).click();
    await expect(aviso(page)).toBeVisible({ timeout: 4000 });
    await expect(aviso(page)).toContainText("El juego funciona igual");
    await expect(aviso(page)).toHaveAttribute("role", "status");   // y se anuncia
  });

  test("sin internet avisa; con internet de vuelta, vuelve a intentar la voz de red", async ({ page }) => {
    await vozDeMentira(page, [{ ...RED_MX, muda: true }]);
    await page.goto("./");
    await page.click("#ajustes summary");
    await probar(page).click();
    await expect(aviso(page)).toContainText("no tiene voz en español sin internet", { timeout: 4000 });
    expect(await hayVoz(page)).toBe(false);
    await page.evaluate(() => { window.__voces[0].muda = false; });   // volvió el internet
    await probar(page).click();
    await expect(aviso(page)).toBeHidden();
    await page.waitForTimeout(2700);
    await expect(aviso(page)).toBeHidden();
    expect(await hayVoz(page)).toBe(true);
    expect(await dicho(page, "¡Hola! Soy Lumi.")).toEqual(["Red MX", "Red MX"]);
  });

  test("con la voz apagada, la enciende y la prueba", async ({ page }) => {
    await vozDeMentira(page, [APARATO_MX]);
    await page.goto("./");
    await page.evaluate(() => cambiarAjuste("voz"));
    await page.click("#ajustes summary");
    await probar(page).click();
    expect(await page.evaluate(() => ajustes.voz)).toBe(true);
    expect(await dicho(page, "¡Hola! Soy Lumi.")).toEqual(["Aparato MX"]);
  });
});
