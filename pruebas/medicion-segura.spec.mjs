// La medición de entrada y salida, segura para el piloto: quien responde no ve
// cifras ni termina en la sección de adultos (ahí está «Borrar este avance»),
// repetir no borra la primera y una salida pegada a la entrada se confirma.
import { test, expect } from "@playwright/test";

async function entrar(page) {
  await page.goto("./");
  await page.fill("#player-name", "Sofía");
  await page.click("#screen-welcome button:has-text('A jugar')");
  await page.evaluate(() => { almacen.guardar("diagnostico", "saltado"); cargarPerfilActual(); mostrarAdultos(); });
}

/** Responde las 16: las primeras `mal` con «No la sé», las demás bien. */
async function responder(page, mal = 0) {
  for (let i = 0; i < 16; i++) {
    await expect(page.locator("#med-progreso")).toHaveText(`Pregunta ${i + 1} de 16`);
    if (i < mal) { await page.click("#med-nose"); continue; }
    const [a, b] = (await page.locator("#med-op").textContent()).split("×").map((x) => Number(x.trim()));
    await page.click(`#med-opciones button[data-valor="${a * b}"]`);
  }
}

/** Guarda una medición de hace `dias` días para quien juega ahora; devuelve su fecha larga. */
const sembrar = (page, cual, bien, dias) => page.evaluate(([cual, bien, dias]) => {
  const fecha = new Date(Date.parse(`${hoy()}T00:00:00Z`) - dias * 86400000).toISOString().slice(0, 10);
  almacen.guardar(`medicion-${cual}`, JSON.stringify({ bien, total: 16, seg: 4.5, sabidas: [2], fecha }));
  return fechaLarga(fecha);
}, [cual, bien, dias]);

const aviso = (page) => page.locator(".btn-medir + .aviso-adultos");

test("al terminar no hay cifras para quien respondió y llega a su inicio, aun con el candado puesto", async ({ page }) => {
  await entrar(page);
  await page.evaluate(() => { ajustes.candado = true; });
  await page.click(".btn-medir");
  await responder(page, 13);
  await expect(page.locator("#med-resumen")).toHaveText("¡Listo! Gracias por responder.");
  // Nada con números a la vista: ni «3 de 16 bien», ni «16 preguntas».
  expect(await page.locator("#screen-medicion").innerText()).not.toMatch(/\d/);
  await expect(page.locator("#med-seguir")).toHaveText("Ir a mi inicio");
  await page.click("#med-seguir");
  await expect(page.locator("#screen-selector")).toBeVisible();
  await expect(page.locator("#screen-adultos")).toBeHidden();
  expect(await page.evaluate(() => pantallaActual)).toBe("screen-selector");
  // Lo medido quedó guardado; se ve en la sección de adultos, con el candado de siempre.
  expect(JSON.parse(await page.evaluate(() => almacen.leer("medicion-entrada"))).bien).toBe(3);
});

test("«Salir» a media medición lleva a su inicio, no a la sección de adultos, y no guarda nada", async ({ page }) => {
  await entrar(page);
  await page.click(".btn-medir");
  await page.click("#med-nose");
  await expect(page.locator("#med-progreso")).toHaveText("Pregunta 2 de 16");
  await page.click("#screen-medicion button:has-text('Salir')");
  await expect(page.locator("#screen-selector")).toBeVisible();
  await expect(page.locator("#screen-adultos")).toBeHidden();
  expect(await page.evaluate(() => almacen.leer("medicion-entrada"))).toBeNull();
});

test("repetir la salida pide confirmación con su fecha y resultado, y la que había queda anotada y viaja en la copia", async ({ page }) => {
  await entrar(page);
  const fEntrada = await sembrar(page, "entrada", 6, 12);
  const fSalida = await sembrar(page, "salida", 11, 1);
  await page.evaluate(() => mostrarAdultos());
  await expect(page.locator(".btn-medir")).toHaveText("Repetir la medición de salida");
  await page.click(".btn-medir");
  // El primer toque solo avisa: no empieza ni borra nada.
  await expect(aviso(page)).toHaveText(`Ya hay una de salida (${fSalida}): 11 de 16 bien · 4,5 s por respuesta. Si la repites, esta queda anotada como la primera y es la que cuenta.`);
  await expect(page.locator(".btn-medir")).toHaveText("Sí, empezar");
  await expect(page.locator("#screen-adultos")).toBeVisible();
  await page.click(".btn-medir");
  await expect(page.locator("#med-titulo")).toHaveText("Medición de salida");
  await responder(page, 2);
  await page.click("#med-seguir");
  const r = await page.evaluate(() => ({
    salida: JSON.parse(almacen.leer("medicion-salida")),
    anterior: JSON.parse(almacen.leer("medicion-salida-anterior")),
    copia: armarCopia().datos[perfilActual],
  }));
  expect(r.salida.bien).toBe(14);
  expect(r.anterior).toMatchObject({ bien: 11, total: 16, seg: 4.5, sabidas: [2] });
  expect(Object.keys(r.salida).sort()).toEqual(["bien", "fecha", "sabidas", "seg", "total"]);
  expect(JSON.parse(r.copia["medicion-salida-anterior"]).bien).toBe(11);
  // Cuenta la primera, que se respondió sin conocer las preguntas: el cambio es
  // entrada → primera salida, y la repetida se dice aparte.
  await page.evaluate(() => mostrarAdultos());
  const tarjeta = page.locator(".adulto-medicion");
  const fHoy = await page.evaluate(() => fechaLarga(hoy()));
  await expect(tarjeta).toContainText(`Medición de entrada (${fEntrada}): 6 de 16 bien`);
  await expect(tarjeta).toContainText(`Medición de salida (${fSalida}): 11 de 16 bien`);
  await expect(tarjeta).toContainText("Cambio: 5 más bien");
  await expect(tarjeta).toContainText(`La de salida se repitió (${fHoy}): 14 de 16 bien`);
  await expect(tarjeta).toContainText("; cuenta la primera.");
  // La copia la devuelve al recuperarla, y borrar el avance la borra.
  const vuelta = await page.evaluate(() => {
    copiaPendiente = revisarCopia(JSON.stringify(armarCopia()));
    aplicarCopia();
    const tras = almacen.leer("medicion-salida-anterior");
    borrarPerfil(perfilActual);
    return [tras, Object.keys(localStorage).filter((k) => k.includes("anterior"))];
  });
  expect(JSON.parse(vuelta[0]).bien).toBe(11);
  expect(vuelta[1]).toEqual([]);
});

test("una salida el mismo día que la entrada pide confirmación con la fecha de la entrada, sin bloquear", async ({ page }) => {
  await entrar(page);
  const fEntrada = await sembrar(page, "entrada", 7, 0);
  await page.evaluate(() => mostrarAdultos());
  await expect(page.locator(".btn-medir")).toHaveText("Hacer la medición de salida");
  // Un doble toque no se salta el aviso.
  await page.locator(".btn-medir").dblclick();
  await expect(aviso(page)).toHaveText(`La salida va al final del piloto, unos 10 días después de la entrada (${fEntrada}). Si la haces ahora, es la que cuenta aunque la repitas después.`);
  await expect(page.locator("#screen-adultos")).toBeVisible();
  await page.click(".btn-medir");
  await expect(page.locator("#med-titulo")).toHaveText("Medición de salida");
  // El borde: a los 6 días todavía avisa; a los 7, empieza directo.
  await sembrar(page, "entrada", 7, 6);
  await page.evaluate(() => mostrarAdultos());
  await page.click(".btn-medir");
  await expect(aviso(page)).toContainText("unos 10 días después de la entrada");
  await sembrar(page, "entrada", 7, 7);
  await page.evaluate(() => mostrarAdultos());
  await page.click(".btn-medir");
  await expect(page.locator("#med-titulo")).toHaveText("Medición de salida");
  await expect(page.locator("#screen-medicion")).toBeVisible();
});

test("repetir la salida otra vez conserva la primera, y el aviso dice que la de ahora es la que se borra", async ({ page }) => {
  await entrar(page);
  await sembrar(page, "entrada", 6, 12);
  const fPrimera = await sembrar(page, "salida-anterior", 11, 3);
  const fAhora = await sembrar(page, "salida", 6, 1);
  await page.evaluate(() => mostrarAdultos());
  await page.click(".btn-medir");
  await expect(aviso(page)).toHaveText(`Ya hay una de salida (${fAhora}): 6 de 16 bien · 4,5 s por respuesta. Si la repites, esta se borra; la primera (${fPrimera}) sigue anotada y es la que cuenta.`);
  await page.click(".btn-medir");
  await responder(page, 1);
  await page.click("#med-seguir");
  const r = await page.evaluate(() => [almacen.leer("medicion-salida"), almacen.leer("medicion-salida-anterior")].map((x) => JSON.parse(x)));
  expect(r[0].bien).toBe(15);
  expect(r[1]).toMatchObject({ bien: 11, total: 16, seg: 4.5, sabidas: [2] });
  await page.evaluate(() => mostrarAdultos());
  await expect(page.locator(".adulto-medicion")).toContainText(`Medición de salida (${fPrimera}): 11 de 16 bien`);
  await expect(page.locator(".adulto-medicion")).toContainText("; cuenta la primera.");
});

test("Mi grupo, la tabla del grupo y el código de avance llevan la primera salida, no la repetida", async ({ page }) => {
  await entrar(page);
  await sembrar(page, "entrada", 6, 12);
  await sembrar(page, "salida", 13, 1);
  expect(await page.evaluate(() => medicionParaEnlace(perfilActual))).toBe("6.45-13.45");
  // Se repite y sale mejor (ya conocía las preguntas): lo que viaja no cambia.
  await sembrar(page, "salida-anterior", 13, 1);
  await sembrar(page, "salida", 16, 0);
  const r = await page.evaluate(() => ({ enlace: medicionParaEnlace(perfilActual), grupo: medicionEnGrupo(medicionParaEnlace(perfilActual)) }));
  expect(r.enlace).toBe("6.45-13.45");
  expect(r.grupo).toBe("6 (4,5 s) → 13 (4,5 s) de 16");
});

test("con el teclado, el aviso no le quita el foco al botón y el segundo Enter empieza", async ({ page }) => {
  await entrar(page);
  await sembrar(page, "entrada", 7, 0);
  await page.evaluate(() => mostrarAdultos());
  await page.focus(".btn-medir");
  await page.keyboard.press("Enter");
  await expect(aviso(page)).toContainText("unos 10 días después de la entrada");
  await expect(page.locator(".btn-medir")).toHaveText("Sí, empezar");
  // Pasado el momento contra el doble toque, el foco vuelve al botón (no se queda en body).
  // Justo al desactivarlo todavía lo tiene: por eso primero se espera a que vuelva.
  await expect(page.locator(".btn-medir")).toBeEnabled();
  await expect(page.locator(".btn-medir")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#med-titulo")).toHaveText("Medición de salida");
  // Lo mismo en la medición: tras «No la sé» con Enter, el foco sigue ahí.
  await expect(page.locator("#med-nose")).toBeEnabled();
  await page.focus("#med-nose");
  await page.keyboard.press("Enter");
  await expect(page.locator("#med-progreso")).toHaveText("Pregunta 2 de 16");
  await expect(page.locator("#med-nose")).toBeEnabled();
  await expect(page.locator("#med-nose")).toBeFocused();
});

test("con el mismo tiempo, el cambio no dice «0 s más rápido»", async ({ page }) => {
  await entrar(page);
  await sembrar(page, "entrada", 4, 12);
  await sembrar(page, "salida", 16, 0);
  const linea = await page.evaluate(() => lineaDeMedicion(perfilActual));
  expect(linea).toContain("Cambio: 12 más bien.");
  expect(linea).not.toContain("0 s más rápido");
});
