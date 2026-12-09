// La página de presentación (Hito 9): lo que ve quien llega desde la carta o
// el video, antes de que el juego le pida un nombre.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("dice qué es, trae el video con su texto y lleva al juego; no pide nada a otros sitios", async ({ page }) => {
  const pedidos = [];
  page.on("request", (r) => pedidos.push(new URL(r.url()).host));
  await page.goto("presentacion.html");
  expect(await page.evaluate(() => document.documentElement.lang)).toBe("es");
  await expect(page.locator("h1")).toHaveText("Lumi y las tablas");
  await expect(page.locator(".sellos li")).toHaveText(["Gratis", "Sin publicidad", "Sin cuentas", "En español", "Funciona sin internet"]);
  const video = page.locator("#video");
  await expect(video).toHaveAttribute("controls", "");
  await expect(video).toHaveAttribute("preload", "none");            // no baja 2,5 MB a quien no lo mira
  await expect(video).toHaveAttribute("aria-describedby", "video-texto");
  await expect(page.locator("#video-texto")).toContainText("no tiene sonido");
  expect([...new Set(pedidos)]).toEqual(["localhost:4173"]);
  // Dice de quién es, con un enlace discreto: sin lista de productos ni nada que vender.
  await expect(page.locator("footer")).toContainText("Un proyecto de Lion Systems, sin costo y sin fines de lucro");
  await expect(page.locator("#credito")).toHaveAttribute("href", /^https:\/\/(www\.)?lionsystems\.com\.mx\/$/);
  expect(await page.locator("main").innerText()).not.toMatch(/Lion Systems|precio|\$\s?\d/);
  await page.click("#abrir");
  await expect(page.locator("#screen-welcome")).toBeVisible();
});

test("el video, su portada y cada enlace existen", async ({ page }) => {
  await page.goto("presentacion.html");
  const rutas = await page.evaluate(() => [document.querySelector("#video source").getAttribute("src"), document.getElementById("video").getAttribute("poster"),
    ...[...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")).filter((h) => !/^https?:/.test(h))]);
  expect(rutas).toEqual(expect.arrayContaining(["medios/jardin-magico-promo.mp4", "medios/promo-portada.jpg", "./", "privacidad.html", "docs/guia-docente.html", "docs/para-escuelas.html"]));
  for (const ruta of new Set(rutas)) {
    const r = await page.request.get(ruta);
    expect(r.status(), ruta).toBe(200);
  }
  const mp4 = await page.request.get("medios/jardin-magico-promo.mp4");
  expect(mp4.headers()["content-type"]).toBe("video/mp4");
  const bytes = (await mp4.body()).length;
  expect(bytes).toBeGreaterThan(500_000);
  expect(bytes).toBeLessThan(6_000_000);   // que no crezca sin querer
});

test("la portada del video llena el cuadro: su esquina inferior derecha no es un fondo liso", async ({ page }) => {
  // La primera grabación dejó el juego en un cuarto del cuadro y lo demás en gris.
  await page.goto("presentacion.html");
  const r = await page.evaluate(() => new Promise((ok) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
      const x = c.getContext("2d"); x.drawImage(img, 0, 0);
      const d = x.getImageData(Math.floor(c.width / 2), Math.floor(c.height / 2), Math.floor(c.width / 2), Math.floor(c.height / 2)).data;
      const colores = new Set();
      for (let i = 0; i < d.length; i += 4 * 97) colores.add(`${d[i] >> 4},${d[i + 1] >> 4},${d[i + 2] >> 4}`);
      ok({ ancho: img.naturalWidth, alto: img.naturalHeight, colores: colores.size });
    };
    img.src = "medios/promo-portada.jpg";
  }));
  expect([r.ancho, r.alto]).toEqual([720, 1280]);
  expect(r.colores).toBeGreaterThan(12);
});

test("el video se puede reproducir: el navegador lee su duración y su tamaño", async ({ page }) => {
  await page.goto("presentacion.html");
  const datos = await page.evaluate(() => new Promise((ok) => {
    const v = document.getElementById("video");
    v.addEventListener("loadedmetadata", () => ok({ dur: Math.round(v.duration), ancho: v.videoWidth, alto: v.videoHeight }));
    v.addEventListener("error", () => ok({ error: true }));
    v.preload = "metadata"; v.load();
  }));
  // Chromium sin códecs de pago no lee H.264: entonces, al menos, que el archivo sea un MP4.
  if (datos.error) {
    const cabeza = (await (await page.request.get("medios/jardin-magico-promo.mp4")).body()).subarray(4, 8).toString("latin1");
    expect(cabeza).toBe("ftyp");
  } else {
    // Cerca de un minuto: cada grabación dura un par de segundos más o menos.
    expect(datos).toMatchObject({ ancho: 720, alto: 1280 });
    expect(datos.dur).toBeGreaterThanOrEqual(55);
    expect(datos.dur).toBeLessThanOrEqual(70);
  }
});

for (const [nombre, ancho] of [["teléfono", 360], ["escritorio", 1200]]) {
  test(`en ${nombre}: sin desborde, el botón de 44 px y accesible`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: ancho, height: 800 });
    await page.goto("presentacion.html");
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
    const b = await page.locator("#abrir").boundingBox();
    expect(b.height).toBeGreaterThanOrEqual(44);
    const chicos = await page.locator(".enlaces a").evaluateAll((as) => as.filter((a) => a.getBoundingClientRect().height < 44).length);
    expect(chicos).toBe(0);
    const axe = await new AxeBuilder({ page }).analyze();
    await testInfo.attach("axe", { body: JSON.stringify(axe.violations, null, 2), contentType: "application/json" });
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes[0]?.html.slice(0, 90)}`)).toEqual([]);
  });
}

test("desde el juego se llega a la presentación, en la pantalla de adultos", async ({ page }) => {
  await page.goto("./");
  await page.fill("#player-name", "Ana");
  await page.click("#screen-welcome button:has-text('A jugar')");
  await page.evaluate(() => mostrarAdultos());
  const enlace = page.locator('#ayuda-adultos a[href="presentacion.html"]');
  await expect(enlace).toHaveText("Presentación del juego");
  await expect(enlace).toHaveAttribute("rel", "noopener");
});

test("se lee como propuesta: índice que lleva a cada sección, el método con capturas y el piloto para escuelas", async ({ page }) => {
  await page.goto("presentacion.html");
  const destinos = await page.locator("nav.indice a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  expect(destinos).toEqual(["#como", "#dentro", "#escuelas", "#familias", "#datos", "#empezar"]);
  for (const d of destinos) await expect(page.locator(`${d} h2`)).toHaveCount(1);
  await expect(page.locator(".paso h3")).toHaveText(["Descubrir", "Practicar", "Recordar"]);
  await expect(page.locator(".modulos b")).toHaveText(["Tablas", "Dividir", "Números", "Fracciones", "Medir"]);
  await expect(page.locator(".linea li")).toHaveCount(5);
  await expect(page.locator("#escuelas")).toContainText("Medición de entrada");
  const imgs = await page.locator("main img").evaluateAll((is) => is.map((i) => ({ src: i.getAttribute("src"), alt: i.alt, ancho: i.getAttribute("width") })));
  expect(imgs.length).toBe(4);
  for (const i of imgs) {
    expect(i.alt.length, i.src).toBeGreaterThan(20);
    expect(i.ancho, i.src).toBeTruthy();
    const r = await page.request.get(i.src);
    expect(r.status(), i.src).toBe(200);
    expect((await r.body()).length, i.src).toBeLessThan(90_000);
  }
});

test("la ficha del piloto: una sola hoja carta, con el código QR del juego y el plan de diez días", async ({ page }) => {
  await page.goto("docs/ficha-piloto.html");
  await expect(page.locator("h1")).toHaveText("Lumi y las tablas");
  await expect(page.locator(".qr svg")).toHaveCount(1);
  await expect(page.locator("table tr")).toHaveCount(6);
  expect(await page.locator("img").evaluateAll((is) => is.every((i) => i.complete && i.naturalWidth > 0))).toBe(true);
  const pdf = await page.pdf({ format: "Letter", printBackground: true, preferCSSPageSize: true });
  expect((pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? []).length).toBe(1);
  await page.goto("presentacion.html");
  await expect(page.locator('a[href="docs/ficha-piloto.html"]')).toHaveCount(1);
});
