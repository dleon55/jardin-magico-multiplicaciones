// Bienvenida guiada (issue #58): la primera vez, Lumi pide el nombre y el mundo, y de
// ahí se va a jugar. Eran siete pasos y después diez preguntas seguidas de la tabla del
// 2; una niña de 8 años lo dejó a los pocos minutos («es aburrido»). Ahora son dos y lo
// primero que se juega es la Aventura. Estas pruebas parten de un aparato vacío (las
// demás, de uno que ya la vio: ver playwright.config.mjs).
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { instalarDobles } from "./ayudas.mjs";

test.use({ storageState: { cookies: [], origins: [] } });

const paso = (page) => page.locator("#guia-paso");
const seguir = (page) => page.locator("#guia-seguir");
const caraLumi = (page) => page.locator("#lumi-guia > svg.lumi").getAttribute("data-expresion");
const COMO_JUGAR = "Toca la respuesta antes de que llegue.";

/** Recorre la guía entera: el nombre y el mundo. */
async function recorrer(page, { nombre = "Leo", mundo = "espacio" } = {}) {
  if (nombre) await page.fill("#guia-nombre", nombre);
  await seguir(page).click();
  await page.click(`#screen-guia .elegir-mundo label:has(input[value="${mundo}"])`);
  await seguir(page).click();                                         // ¡A la aventura!
}

test("la primera vez sale la guía con Lumi, no el formulario, y pide el nombre de entrada", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("#screen-guia")).toBeVisible();
  await expect(page.locator("#screen-welcome")).toBeHidden();
  await expect(paso(page)).toHaveText("Paso 1 de 2");
  await expect(page.locator("#guia-titulo")).toHaveText("¡Hola! Soy Lumi");
  await expect(page.locator("#guia-texto")).toHaveText("Soy una semilla mágica. ¿Cómo te llamas? Si no quieres, sigue sin escribirlo.");
  await expect(page.locator("#lumi-guia > svg.lumi")).toBeVisible();
  await expect(page.locator("#guia-nombre")).toBeVisible();
  await expect(page.locator("#guia-nombre")).toBeFocused();
  await expect(seguir(page)).toHaveText("Seguir");
});

test("son dos pasos: el nombre y el mundo, y Lumi usa el nombre", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator('#screen-guia [data-paso="mundo"]')).toBeHidden();
  await page.fill("#guia-nombre", "Leo");
  await page.keyboard.press("Enter");                                 // Enter también sigue
  await expect(paso(page)).toHaveText("Paso 2 de 2");
  await expect(page.locator("#guia-titulo")).toHaveText("Leo, elige tu mundo");
  await expect(page.locator('#screen-guia [data-paso="nombre"]')).toBeHidden();
  await expect(page.locator('#screen-guia .elegir-mundo input[type=radio]')).toHaveCount(8);
  await expect(seguir(page)).toHaveText("¡A la aventura!");
  expect(await caraLumi(page)).toBe("sorprendida");
  // Ya no hay pasos de personaje, tono, práctica ni lugares.
  await expect(page.locator("#screen-guia [data-paso]")).toHaveCount(2);
});

test("al terminar, crea su mundo y lo lleva a jugar: el primer nivel de la Aventura, con qué hacer escrito y dicho", async ({ page }) => {
  await instalarDobles(page, [{ lang: "es-MX" }]);
  await page.goto("./");
  // Para ver el orden: cada vez que se calla la voz queda anotado entre lo dicho.
  await page.evaluate(() => { const callar = speechSynthesis.cancel.bind(speechSynthesis); speechSynthesis.cancel = () => { window.__dicho.push({ texto: "(calla)" }); callar(); }; });
  await recorrer(page);
  await expect(page.locator("#screen-aventura-juego")).toBeVisible();
  await expect(page.locator("#nivel-titulo")).toContainText("Nivel 1");
  expect(await page.evaluate(() => [aventura.activo, aventura.mundo, aventura.nivel])).toEqual([true, 0, 0]);
  // Nadie ha explicado la Aventura: se dice aquí, y es lo último que se oye (lo anterior se calla).
  await expect(page.locator("#aventura-mensaje")).toHaveText(COMO_JUGAR);
  expect(await page.evaluate(() => window.__dicho.at(-1).texto)).toBe(COMO_JUGAR);
  expect(await page.evaluate(() => window.__dicho.slice(-2).map((d) => d.texto)), "calla el paso anterior y el saludo del mundo, y entonces lo dice").toEqual(["(calla)", COMO_JUGAR]);
  // La primera vez se elige entre cuatro respuestas, no se escribe.
  expect(await page.evaluate(() => aventura.modo)).toBe("elegir");
  await expect(page.locator("#aventura-opciones button")).toHaveCount(4);
  // El personaje es el de su mundo (en el espacio, un cohete) y el tono, el de siempre: se cambian en «Mi mundo y mi personaje».
  expect(await page.evaluate(() => ({ nombre: perfilEnUso().nombre, mundo: perfilEnUso().mundo, emoji: perfilEnUso().emoji, tono: perfilEnUso().tono, iniciado: perfilEnUso().iniciado, inicial: [PERSONAJE_INICIAL, TONO_INICIAL] })))
    .toEqual({ nombre: "Leo", mundo: "espacio", emoji: "🚀", tono: "explora", iniciado: true, inicial: ["🧑‍🌾", "explora"] });
  expect(await page.evaluate(() => localStorage.getItem("jardin:guia"))).toBe("1");
  // No se descubrió ni se jugó ninguna tabla todavía.
  expect(await page.evaluate(() => [descubiertas.length, ORDEN_TABLAS.some((n) => tablaYaJugada(n))])).toEqual([0, false]);
});

test("al volver al inicio, «Seguir» propone «¿Qué tablas ya sabes?»: no se empieza por lo que ya se sabe", async ({ page }) => {
  await page.goto("./");
  await recorrer(page);
  // Con un enemigo vencido en la Aventura, la propuesta sigue siendo la misma.
  await page.evaluate(() => { aventura.manual = true; });
  await page.evaluate(() => backToSelector());
  await expect(page.locator("#screen-selector")).toBeVisible();
  expect(await page.evaluate(() => siguientePaso().tipo)).toBe("diagnostico");
  await expect(page.locator("#screen-selector")).toContainText("¿Qué tablas ya sabes?");
});

test("sin nombre también se puede: el mundo queda sin nombre", async ({ page }) => {
  await page.goto("./");
  await recorrer(page, { nombre: "" });
  await expect(page.locator("#screen-aventura-juego")).toBeVisible();
  expect(await page.evaluate(() => perfilEnUso().nombre)).toBe("");
});

test("quien ya la terminó no la vuelve a ver: entra a la bienvenida con su mundo", async ({ page }) => {
  await page.goto("./");
  await recorrer(page);
  await page.reload();
  await expect(page.locator("#screen-guia")).toBeHidden();
  await expect(page.locator("#screen-welcome")).toBeVisible();
  await expect(page.locator("#perfiles-lista")).toContainText("Leo");
});

test("se puede saltar: lleva a la bienvenida de siempre y no vuelve a salir", async ({ page }) => {
  await page.goto("./");
  await page.click("#guia-saltar");
  await expect(page.locator("#screen-welcome")).toBeVisible();
  await expect(page.locator("#screen-guia")).toBeHidden();
  await page.reload();
  await expect(page.locator("#screen-welcome")).toBeVisible();
  await expect(page.locator("#screen-guia")).toBeHidden();
});

test("un aparato con jardines de antes no ve la guía", async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("jardin:perfiles")) {
      localStorage.setItem("jardin:perfiles", JSON.stringify([{ id: "p1", nombre: "Ana", emoji: "🦊", mundo: "bosque", iniciado: true }]));
      localStorage.setItem("jardin:perfil", "p1");
    }
  });
  await page.goto("./");
  await expect(page.locator("#screen-welcome")).toBeVisible();
  await expect(page.locator("#screen-guia")).toBeHidden();
  await expect(page.locator("#perfiles-lista")).toContainText("Ana");
});

test("Lumi dice cada paso en voz alta", async ({ page }) => {
  await instalarDobles(page, [{ lang: "es-MX" }]);
  await page.goto("./");
  await page.waitForTimeout(300);
  await seguir(page).click();
  const dicho = await page.evaluate(() => window.__dicho.map((d) => d.texto).join(" | "));
  expect(dicho).toContain("Soy Lumi");
  expect(dicho).toContain("¿Cómo te llamas?");
  expect(dicho).toContain("Elige tu mundo");
});

test("cada paso es accesible (WCAG 2.1 AA) y el foco va a su título o al nombre", async ({ page }) => {
  await page.goto("./");
  const auditar = async (donde) => {
    await page.waitForTimeout(400);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(" ")).join(" | ")}`), donde).toEqual([]);
  };
  await auditar("nombre");
  await expect(page.locator("#guia-nombre")).toBeFocused();
  await seguir(page).click();
  await auditar("mundo");
  await expect(page.locator("#guia-titulo")).toBeFocused();
  await seguir(page).click();
  await auditar("la Aventura, con la instrucción");
});

for (const [nombre, tam] of [["teléfono en vertical", { width: 360, height: 640 }], ["teléfono acostado", { width: 740, height: 360 }]]) {
  test(`cada paso cabe sin desplazarse en un ${nombre}, con botones de 44 px`, async ({ page }) => {
    await page.setViewportSize(tam);
    await page.goto("./");
    for (let i = 0; i < 2; i++) {
      await expect(paso(page)).toHaveText(`Paso ${i + 1} de 2`);
      const caja = await seguir(page).boundingBox();
      expect(caja.y + caja.height, `paso ${i + 1}: «${await seguir(page).textContent()}» fuera de la pantalla`).toBeLessThanOrEqual(tam.height);
      expect(caja.height).toBeGreaterThanOrEqual(44);
      const saltar = await page.locator("#guia-saltar").boundingBox();
      expect(saltar.height).toBeGreaterThanOrEqual(44);
      if (i < 1) await seguir(page).click();
    }
  });
}

test("en su primera Aventura el enemigo espera hasta el primer acierto, y la instrucción no se pierde", async ({ page }) => {
  await page.goto("./");
  await recorrer(page);
  const x = () => page.evaluate(() => aventura.enemigos[0]?.x);
  const antes = await x();
  await page.waitForTimeout(1500);
  expect(await x(), "quieto mientras aprende").toBe(antes);
  expect(await page.evaluate(() => aventura.corazones)).toBe(3);
  // Un intento fallado no lo echa a andar, y «¡Otra vez!» repone la instrucción.
  const { respuesta } = await page.evaluate(() => aventura.enemigos[0].op);
  await page.locator(`#aventura-opciones button:not([data-valor="${respuesta}"])`).first().click();
  expect(await x()).toBe(antes);
  await page.evaluate(() => empezarNivel(0, 0));
  await expect(page.locator("#aventura-mensaje")).toHaveText(COMO_JUGAR);
  // Con el primer acierto, ya sabe: desde ahí los enemigos avanzan.
  const op = await page.evaluate(() => aventura.enemigos[0].op);
  await page.locator(`#aventura-opciones button[data-valor="${op.respuesta}"]`).click();
  await expect(page.locator("#aventura-mensaje")).toHaveText("¡Bien!");
  expect(await page.evaluate(() => aprendiendoAventura())).toBe(false);
  await expect.poll(async () => { const e = await page.evaluate(() => aventura.enemigos[0] ? [aventura.enemigos[0].x] : null); if (!e) return true; await page.waitForTimeout(300); return (await page.evaluate(() => aventura.enemigos[0]?.x)) !== e[0]; }).toBe(true);
});

test("otra persona en el mismo aparato no hereda la espera de quien aprendía", async ({ page }) => {
  await page.goto("./");
  await recorrer(page);
  expect(await page.evaluate(() => aprendiendoAventura())).toBe(true);
  expect(await page.evaluate(() => { const yo = perfilActual; perfilActual = "otra-persona"; const r = aprendiendoAventura(); perfilActual = yo; return r; })).toBe(false);
});

for (const [ancho, alto] of [[360, 640], [390, 844], [1138, 712], [1280, 720], [1280, 610], [1024, 768]]) {
  test(`al llegar a la primera Aventura, las cuatro respuestas se ven sin desplazarse (${ancho} × ${alto})`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: alto });
    await page.goto("./");
    await recorrer(page);
    await expect(page.locator("#aventura-opciones button")).toHaveCount(4);
    const fuera = await page.evaluate(() => [...document.querySelectorAll("#aventura-opciones button, #aventura-mensaje, #arena")]
      .filter((e) => { const c = e.getBoundingClientRect(); return c.top < 0 || c.bottom > innerHeight + 1 || c.right > innerWidth + 1; }).map((e) => e.id || e.textContent));
    expect(fuera).toEqual([]);
  });
}
