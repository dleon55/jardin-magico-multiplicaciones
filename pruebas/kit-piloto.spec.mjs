// El kit del piloto en papel (docs/kit-piloto.html, lo arma herramientas/kit-piloto.cjs):
// cada hoja cabe en una página carta, el índice no se imprime, no pide nada a otros sitios
// y lo que se llena va en huecos, sin correos ni teléfonos de verdad.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile, readdir } from "node:fs/promises";

// En orden. La asistencia ocupa dos páginas a propósito (renglones para todo el grupo).
const HOJAS = ["oficio", "aviso-familias", "asentimiento", "dia-0", "asistencia", "bitacora", "observacion-competencia", "papelitos", "recoleccion-grupo", "cuestionario", "entrega"];
const PAGINAS = { asistencia: 2 };
const paginas = (pdf) => (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? []).length;
const imprimir = (page) => page.pdf({ format: "Letter", printBackground: true, preferCSSPageSize: true });

test("abre sin pedir nada a otros sitios, con sus hojas en orden y un solo título", async ({ page }) => {
  const pedidos = [];
  const errores = [];
  page.on("request", (r) => pedidos.push(new URL(r.url()).host));
  page.on("pageerror", (e) => errores.push(e.message));
  await page.goto("docs/kit-piloto.html");
  expect(await page.evaluate(() => document.documentElement.lang)).toBe("es");
  expect([...new Set(pedidos)]).toEqual(["localhost:4173"]);
  expect(errores).toEqual([]);
  await expect(page.locator("h1")).toHaveCount(1);
  expect(await page.locator("main > .hoja").evaluateAll((hs) => hs.map((h) => h.id))).toEqual(HOJAS);
  // Cada hoja: su título (h2), el renglón al pie y, en pantalla, la etiqueta de borrador.
  for (const id of HOJAS) {
    await expect(page.locator(`#${id} h2`), id).toHaveCount(1);
    await expect(page.locator(`#${id}`), id).toHaveAttribute("aria-labelledby", `t-${id}`);
    await expect(page.locator(`#${id} .pie`).first(), id).toHaveText("Lumi y las tablas · Kit del piloto · Lion Systems · sin costo y sin fines de lucro");
    await expect(page.locator(`#${id} .borrador`), id).toHaveCount(1);
  }
  // El índice lleva a cada hoja.
  expect(await page.locator(".indice nav a").evaluateAll((as) => as.map((a) => a.getAttribute("href")))).toEqual(HOJAS.map((id) => `#${id}`));
  await expect(page.locator(".indice .imprimir")).toHaveCount(HOJAS.length);
  // Las tablas: encabezados con scope, y los de arriba se repiten si una tabla se parte.
  expect(await page.locator(".hoja th:not([scope])").count()).toBe(0);
});

test("cada hoja cabe en una página carta; el índice y el borrador no se imprimen", async ({ page }, info) => {
  test.skip(info.project.name !== "escritorio");
  test.setTimeout(120000);
  await page.goto("docs/kit-piloto.html");
  let suma = 0;
  for (const id of HOJAS) {
    await page.evaluate((id) => soloHoja(id), id);
    const n = paginas(await imprimir(page));
    expect(n, id).toBe(PAGINAS[id] ?? 1);
    suma += n;
  }
  // Todo junto: cada hoja empieza en su página (si se quita el salto, se juntan y salen menos).
  await page.evaluate(() => soloHoja(""));
  expect(paginas(await imprimir(page))).toBe(suma);
  await page.emulateMedia({ media: "print" });
  expect(await page.evaluate(() => [...document.querySelectorAll("main > .hoja")].map((h) => getComputedStyle(h).breakAfter))).toEqual([...Array(HOJAS.length - 1).fill("page"), "auto"]);
  expect(await page.evaluate(() => [".indice", ".borrador"].map((s) => getComputedStyle(document.querySelector(s)).display))).toEqual(["none", "none"]);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector(".tabla-registro thead")).display)).toBe("table-header-group");
});

test("lo que se llena va en huecos editables que dicen qué se llena; sin correos ni teléfonos reales ni palabras de castigo", async ({ page }) => {
  await page.goto("docs/kit-piloto.html");
  const huecos = await page.locator(".hueco").evaluateAll((hs) => hs.map((h) => ({ editable: h.isContentEditable, rol: h.getAttribute("role"), nombre: h.getAttribute("aria-label") })));
  expect(huecos.length).toBeGreaterThan(20);
  for (const h of huecos) expect(h, JSON.stringify(h)).toMatchObject({ editable: true, rol: "textbox", nombre: expect.stringMatching(/^Por llenar: .{4,}/) });
  const texto = await page.locator("body").innerText();
  expect(texto).not.toMatch(/incumpl|multa|sanci[oó]n/i);
  expect(texto).not.toMatch(/[\w.+-]+@[\w-]+\.[a-z]{2,}/i);               // ningún correo
  expect(texto).not.toMatch(/(\+?52[\s-]?)?\(?\d{2,3}\)?[\s-]?\d{3,4}[\s-]?\d{4}/); // ningún teléfono
  expect(await page.locator('a[href^="mailto:"], a[href^="tel:"]').count()).toBe(0);
  // Lo que es igual en varias hojas se llena junto, y lo lleno sale sin amarillo en el papel.
  const grupo = page.locator('.hueco[data-campo="grupo"]');
  expect(await grupo.count()).toBeGreaterThan(4);
  await grupo.first().click();
  await page.keyboard.press("Control+A");
  await page.keyboard.type("3.º B");
  expect(await grupo.evaluateAll((hs) => hs.map((h) => h.textContent))).toEqual(Array(await grupo.count()).fill("3.º B"));
  await page.emulateMedia({ media: "print" });
  expect(await grupo.last().evaluate((h) => getComputedStyle(h).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
  expect(await page.locator('.hueco[data-campo="correo"]').first().evaluate((h) => getComputedStyle(h).backgroundColor)).not.toBe("rgba(0, 0, 0, 0)");
});

test("dice lo que decidió el kit: la tabla va sin nombres y solo con permiso y asentimiento; la competencia pide pizarras", async ({ page }) => {
  await page.goto("docs/kit-piloto.html");
  await expect(page.locator("#aviso-familias .talon")).toContainText("Sí autorizo");
  await expect(page.locator("#aviso-familias .talon")).toContainText("No autorizo");
  await expect(page.locator("#asentimiento")).toContainText("No tienes que hacerlo si no quieres");
  await expect(page.locator("#entrega")).toContainText("Borre las columnas «Nombre» y «Distintivo»");
  await expect(page.locator("#entrega")).toContainText("con S en «Permiso de la familia» y en «Asentimiento»");
  await expect(page.locator("#observacion-competencia")).toContainText("todas y todos escriben la respuesta en su cuaderno o pizarrita y la levantan");
});

// Lo que va entre «» en el kit y no es un rótulo del juego: nombres de las hojas y sus columnas,
// frases que se dicen en voz alta, ejemplos y rótulos del sistema del aparato.
const PROPIOS = new Set([
  "Qué recibe Lion Systems", "Asistencia y mediciones", "Asentimiento", "Permiso de la familia", "sin entrada",
  "Cómo entregar…", "Cómo entregar los resultados sin nombres", "resultados sin nombres", "N.º de lista", "Fecha de entrada", "Fecha de salida",
  "Observación de la competencia por equipos", "Juntar “Mi grupo”", "Por equipo", "¿Fue justo?", "¿Otra vez?", "¿Ganó?", "No aplica",
  "¿Quieres hacerla ahora?", "¿Me lees en voz alta lo que dice la pantalla?", "una persona del grupo", "2 sin aparato", "Sofía M.", "Sofía R.",
  "Descargas", "En mi iPad", "En mi iPhone", "iCloud Drive", "Guardar como",
  "Entrada", "Salida", "Febrero", "una persona", "sí",
  "En este piloto, Lion Systems solo recibe…", "Si tu familia dio permiso…", "Cómo entregar los resultados",
]);
// Frases que el juego arma con datos: se busca el pedazo fijo, tal como está en el código.
const ARMADAS = {
  "Entre todos: ____ de ____ bien.": "`Entre todos: ${total} de ",
  "Juntar los dos renglones de…": "`Juntar los dos renglones de ${",
  "La de salida se repitió…": "` La de ${cual} se repitió ${",
  "La de salida se repitió (fecha): … de 16 bien": "` La de ${cual} se repitió ${",
  "Medición de salida (fecha)…": "` Medición de salida ${textoDeMedicion(",
  "Grupo en uso": ">Grupo en uso (",
  "Mejor con teclas": "} Mejor con teclas`",
  "jardin-magico-grupo-": "`jardin-magico-grupo-${",
  "En iPad o iPhone, instala el juego": "<strong>En iPad o iPhone, instala el juego:</strong>",
  "Versión del juego": "`Versión del juego: ${",
  "Ya se descargó una más nueva": "Ya se descargó una más nueva:",
};

test("cada botón o pantalla que nombra el kit se llama igual en el juego", async ({ page }) => {
  await page.goto("docs/kit-piloto.html");
  const texto = await page.locator("main").innerText();
  const raiz = (ruta) => new URL(`../${ruta}`, import.meta.url);
  const js = (await readdir(raiz("js"))).filter((a) => a.endsWith(".js"));
  const juego = (await Promise.all(["index.html", ...js.map((a) => `js/${a}`)].map((a) => readFile(raiz(a), "utf8")))).join("\n")
    // Sin comentarios: un rótulo que solo queda en un comentario ya no está en el juego.
    .replace(/<!--[\s\S]*?-->/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/[^\n]*/g, "$1");
  const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // Texto completo: entre etiquetas, comillas o «», no como pedazo de otra palabra (porSalir).
  const esta = (n) => (ARMADAS[n] ? juego.includes(ARMADAS[n]) : new RegExp(`[>"'\`«]\\s*${escapar(n)}\\s*[<"'\`»]`).test(juego));
  const nombrados = [...new Set([...texto.matchAll(/«([^«»]+)»/g)].map((m) => m[1]))];
  expect(nombrados.length).toBeGreaterThan(80);
  const noEstan = nombrados.filter((n) => !PROPIOS.has(n) && !esta(n));
  expect(noEstan).toEqual([]);
  // Los que más importan, por si alguien los quita del kit.
  for (const n of ["Hacer la medición de entrada", "Repetir la medición de salida", "No la sé", "Salir", "Descargar la tabla del grupo", "Guardar una copia", "Sumar a alguien sin cámara", "Mostrar mi avance a mi docente", "Pedir mantener presionado", "Mostrar el código de la clase"]) {
    expect(nombrados, n).toContain(n);
  }
});

test("lo que se entrega dice en el papel que va sin nombres; el talón sale sin marcar; lenguaje para todas y todos", async ({ page }) => {
  await page.goto("docs/kit-piloto.html");
  await page.emulateMedia({ media: "print" });
  for (const id of ["bitacora", "observacion-competencia", "recoleccion-grupo"]) {
    // Lo que se imprime: sin la etiqueta de borrador, que en el papel no sale.
    expect(await page.locator(`#${id}`).innerText(), id).toMatch(/se entrega[^.]*: sin nombres ni números de lista/i);
  }
  expect(await page.locator("#bitacora th, #observacion-competencia th, #recoleccion-grupo th").evaluateAll((ths) => ths.filter((th) => /nombre|n\.º de lista|^integrantes$/i.test(th.textContent.trim())).map((th) => th.textContent))).toEqual([]);
  await expect(page.locator("#aviso-familias .talon .casillas li")).toHaveCount(2);
  expect(await page.locator("#aviso-familias").innerText()).not.toMatch(/[☑☒✔✓]/);
  // Retirar el permiso se dice en la parte que se queda en casa, no solo en el talón.
  expect(await page.locator("#aviso-familias").evaluate((h) => { const c = h.cloneNode(true); c.querySelector(".talon").remove(); return c.textContent; })).toContain("Si después cambia de opinión");
  // Todo el texto, también lo que solo se ve en la pantalla.
  expect(await page.locator("main").textContent()).not.toMatch(/\b(los niños|los alumnos|alumn[oa]s?|maestr[oa]s?|padres de familia|los papás|los compañeros)\b/i);
  // Para alguien del grupo: «una persona», no «una niña» o «un niño» (docs/ESTILO.md).
  expect(await page.locator("main").textContent()).not.toMatch(/escriba «un[ao]? ni[ñn][oa]»/i);
  await expect(page.locator("#cuestionario")).toContainText("escriba «una persona del grupo»");
});

test("la guía docente enlaza el kit y la carta a las escuelas dice lo mismo que la ficha", async ({ page }) => {
  await page.goto("docs/guia-docente.html");
  const enlace = page.locator('#dos-semanas a[href="kit-piloto.html"]');
  await expect(enlace).toHaveText("Kit del piloto para imprimir: permisos, oficio, asistencia, bitácora, observación y cuestionario");
  expect((await page.request.get("docs/kit-piloto.html")).status()).toBe(200);
  await expect(page.locator("#dos-semanas")).toContainText("todas y todos escriben la respuesta en su cuaderno o pizarrita y la levantan");
  await page.goto("docs/para-escuelas.html");
  const carta = await page.locator("body").innerText();
  expect(carta).not.toContain("Dos o tres sesiones");
  expect(carta).not.toContain("No se recogen datos personales");
  expect(carta).toContain("Diez sesiones de 10 a 15 minutos, una por día de clase, en dos semanas");
  expect(carta).toContain("Lion Systems no recibe nombres");
});

test("en el teléfono: sin desborde y accesible", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("docs/kit-piloto.html");
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  const chicos = await page.locator(".imprimir").evaluateAll((bs) => bs.filter((b) => b.getBoundingClientRect().height < 44).length);
  expect(chicos).toBe(0);
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  await testInfo.attach("axe", { body: JSON.stringify(axe.violations, null, 2), contentType: "application/json" });
  expect(axe.violations.map((v) => `${v.id}: ${v.nodes[0]?.html.slice(0, 90)}`)).toEqual([]);
});
