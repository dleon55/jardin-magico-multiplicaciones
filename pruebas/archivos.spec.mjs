// El juego en varios archivos (index.html crecía sin fin): estilos propios en
// juego.css y arte, sonido y datos en js/. Que todo se guarde para jugar sin
// internet, que carguen en orden y que nada se defina dos veces.
import { test, expect } from "@playwright/test";
import { readFile, stat } from "node:fs/promises";

const leer = (ruta) => readFile(new URL(`../${ruta}`, import.meta.url), "utf8");
const ARCHIVOS_JS = ["js/datos.js", "js/arte.js", "js/sonido.js", "js/multiplos.js", "js/area.js", "js/dinero.js", "js/porcentajes.js", "js/decimales.js", "js/tiempo.js", "js/calendario.js", "js/mundo.js", "js/ensenar.js", "js/retos.js", "js/qr.js", "js/semillero.js", "js/grupo.js"];
// Partes del juego que salieron de index.html (Hito 7.7): también solo declaran,
// pero sus funciones sí leen y guardan cuando se las llama.
const ARCHIVOS_JUEGO = ["js/juego-medicion.js", "js/juego-competencia.js", "js/juego-pestanas.js", "js/juego-mision.js", "js/juego-fracciones.js", "js/juego-ayuda.js", "js/juego-adultos.js", "js/juego-retos.js", "js/juego-lumi.js", "js/juego-aventura.js", "js/juego-trazos.js", "js/juego-hojas.js", "js/juego-grupo.js", "js/juego-jardin.js", "js/juego-preguntas.js", "js/juego-temas.js", "js/juego-camino.js", "js/juego-modos.js", "js/juego-victoria.js", "js/juego-niveles.js", "js/juego-perfiles.js", "js/juego-recuerdos.js"];
const TODOS_JS = [...ARCHIVOS_JS, ...ARCHIVOS_JUEGO];

test("todo lo que index.html carga del sitio está en la lista del service worker, y existe", async () => {
  const html = await leer("index.html");
  const sw = await leer("sw.js");
  const lista = [...sw.match(/const ARCHIVOS = \[([\s\S]*?)\];/)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  const usados = [...html.matchAll(/<(?:script|link)[^>]+(?:src|href)="([^"]+)"/g)].map((m) => m[1])
    .filter((u) => !/^(https?:|data:)/.test(u));
  for (const u of usados) expect(lista, `${u} se guarda para usar sin internet`).toContain(u);
  for (const a of lista.filter((x) => x !== "./")) await expect(stat(new URL(`../${a}`, import.meta.url))).resolves.toBeTruthy();
  for (const a of [...TODOS_JS, "juego.css"]) expect(lista).toContain(a);
});

test("los scripts cargan antes del principal y en orden: datos, arte, sonido, temas", async ({ page }) => {
  await page.goto("./");
  const orden = await page.evaluate(() => [...document.scripts].map((s) => s.getAttribute("src") || "principal"));
  expect(orden.slice(-TODOS_JS.length - 1)).toEqual([...TODOS_JS, "principal"]);
  // Y su contenido está disponible para el principal.
  expect(await page.evaluate(() => [typeof MUNDOS, typeof svgHeroe, typeof svgPaisajeJardin, typeof svgPlanta, typeof sonar, typeof trucoPara])).toEqual(["object", "function", "function", "function", "function", "function"]);
});

test("al cargar no hay errores (un orden mal hecho daría «no está definido»)", async ({ page }) => {
  const errores = [];
  page.on("pageerror", (e) => errores.push(e.message));
  await page.goto("./");
  await page.click("#screen-welcome button");
  await page.evaluate(() => { mostrarJardin(); mostrarAventura(); });
  expect(errores).toEqual([]);
});

test("nada se define dos veces: lo que se fue de index.html ya no está ahí", async () => {
  const html = await leer("index.html");
  const definiciones = [];
  for (const archivo of TODOS_JS) {
    const js = await leer(archivo);
    for (const m of js.matchAll(/^(?:function|const|let) ([A-Za-z_]\w*)/gm)) definiciones.push([archivo, m[1]]);
  }
  expect(definiciones.length).toBeGreaterThan(20);
  // En index.html, lo de nivel superior del script va con 8 espacios de sangría; más adentro son
  // variables locales de una función, que pueden llamarse igual sin chocar.
  const repetidas = definiciones.filter(([, n]) => new RegExp(`^ {0,8}(?:function|const|let) ${n}\\b`, "m").test(html));
  expect(repetidas).toEqual([]);
  // Y entre los archivos tampoco: dos `const` con el mismo nombre en dos scripts no cargan.
  const vistos = new Map();
  const chocan = definiciones.filter(([archivo, n]) => { const antes = vistos.get(n); vistos.set(n, archivo); return antes !== undefined; });
  expect(chocan).toEqual([]);
  expect(html).not.toContain("<style>");
});

test("los archivos aparte no leen ni guardan nada, ni hacen nada al cargar: solo declaran", async () => {
  // Así fue el primer intento: la carga de los perfiles se fue con los
  // mundos a js/datos.js, corría antes de que existiera el almacenamiento y
  // el error se tragaba en un try. Los perfiles guardados no se cargaban.
  for (const archivo of TODOS_JS) {
    const js = await leer(archivo);
    if (ARCHIVOS_JUEGO.includes(archivo)) {
      // Leer y guardar, solo dentro de funciones: nunca en una línea que corre al cargar.
      const alCargar = js.split("\n").filter((l) => /^(const|let) /.test(l) && !l.includes("=>") && /localStorage|almacen\.|document\.|perfil/.test(l));
      expect(alCargar, `${archivo}: lee o toca la página al cargar`).toEqual([]);
    } else expect(js, archivo).not.toMatch(/localStorage|almacen\.|PREFIJO/);
    const sueltas = js.split("\n").filter((l) => /^[A-Za-z_(\[]/.test(l) && !/^(const|let|function|async function) /.test(l)
      && !/^document\.addEventListener\(/.test(l));
    expect(sueltas, `${archivo}: código que corre al cargar`).toEqual([]);
  }
});

test("las clases de Tailwind que solo usan los scripts también se compilan", async () => {
  // Los colores de los botones de las tablas viven ya solo en js/datos.js.
  const datos = await leer("js/datos.js");
  expect(datos).toContain("from-red-300");
  expect(await leer("index.html")).not.toContain("from-red-300");
  expect(await leer("estilos.css")).toContain(".from-red-300");
});

test("cada archivo se queda en un tamaño razonable", async () => {
  const kb = async (a) => (await stat(new URL(`../${a}`, import.meta.url))).size / 1000;
  expect(await kb("index.html")).toBeLessThan(300);
  for (const a of [...TODOS_JS, "juego.css"]) expect(await kb(a), a).toBeLessThan(150);
});

// PRESUPUESTO DE PESO (Hito 5.7). Lo que importa en un teléfono con red lenta
// es lo que viaja: el sitio publicado comprime el texto (gzip), y la primera
// visita baja todo lo de la lista del service worker. Medido el 22 de
// noviembre de 2026 (herramientas/medir-carga.mjs, sitio publicado, con el
// procesador 4× más lento y 4G lenta): listo en 1,9 s, con 224 KB de texto
// comprimido, 44 KB de fuentes y 29 KB de iconos. Los topes dejan un margen
// de un 20 %: si una prueba de aquí falla, hay que decidir si lo nuevo vale
// lo que pesa, no subir el tope sin más.
// Al partir index.html (Hito 7.7) su parte bajó de 140 a 99 KB comprimidos, y con la segunda parte, a 57; su tope baja con ella.
// Diciembre de 2026: el total sube de 270 a 275. Los dibujos de los estados de cuatro mundos
// (selva, cielo, mar y granja) pesan 1,3 KB comprimidos y se decidió que lo valen; la otra salida
// era quitar comentarios que explican el código.
// 4 de diciembre de 2026: el total sube a 285. Tras los cambios de identidad el juego quedó justo
// en 275, sin margen para lo que pidan las primeras pruebas con niños. Lighthouse en el sitio
// publicado: rendimiento 92 con 275 KB.
// 8 de diciembre de 2026: el total sube a 295. La medición de entrada y salida y la competencia
// por equipos (pedida por una niña tras probar el juego) suman unos 4 KB comprimidos.
// 17 de diciembre de 2026: el total sube a 305, por decisión del titular. Los arreglos del bloque B
// para el piloto de enero (competencia en el proyector, medición segura, Mi grupo con distintivo,
// copia y CSV, partida honesta, arranque y voz) suman unos 6 KB comprimidos y dejaron el total en
// 298,9. El margen es para lo que pida el piloto antes de congelar la versión el 3 de enero. Lo de
// fondo es un paso de compilación (fase 4 del plan), que quitaría unos 70 KB.
// 24 de diciembre de 2026: el total sube a 310, por decisión del titular: los dibujos propios del
// espacio y del fondo del mar (antes salían el huerto y el mercado en todos los mundos) pesan 3 KB.
// 25 de diciembre de 2026: el total sube a 315, por decisión del titular: los ocho mapas propios y
// los dibujos que reemplazan a los emojis (quién avanza en la barra, uno por mundo) dejan el total en 310,2.
const TOPES_KB = { "index.html": 75, total: 315, fuentes: 50, iconos: 35 };

test("lo que se descarga la primera vez cabe en su presupuesto, comprimido como lo sirve el sitio", async () => {
  const { gzipSync } = await import("node:zlib");
  const { readFile } = await import("node:fs/promises");
  const sw = await leer("sw.js");
  const lista = [...sw.match(/const ARCHIVOS = \[([\s\S]*?)\];/)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]).filter((a) => a !== "./");
  const bytes = async (a) => readFile(new URL(`../${a}`, import.meta.url));
  const esTexto = (a) => /\.(html|css|js|webmanifest|svg)$/.test(a);
  let texto = 0, fuentes = 0, iconos = 0;
  const comprimidos = {};
  for (const a of lista) {
    const contenido = await bytes(a);
    if (esTexto(a)) { comprimidos[a] = gzipSync(contenido, { level: 9 }).length / 1000; texto += comprimidos[a]; }
    else if (a.startsWith("fuentes/")) fuentes += contenido.length / 1000;
    else iconos += contenido.length / 1000;
  }
  // Todo lo de la lista cae en una de las tres cuentas: nada se queda sin presupuesto.
  expect(lista.filter((a) => !esTexto(a) && !a.startsWith("fuentes/") && !a.startsWith("iconos/"))).toEqual([]);
  expect(comprimidos["index.html"], "index.html comprimido").toBeLessThan(TOPES_KB["index.html"]);
  expect(texto, `texto comprimido: ${Object.entries(comprimidos).sort((x, y) => y[1] - x[1]).slice(0, 4).map(([a, k]) => `${a} ${k.toFixed(0)}`).join(", ")}`).toBeLessThan(TOPES_KB.total);
  expect(fuentes, "fuentes").toBeLessThan(TOPES_KB.fuentes);
  expect(iconos, "iconos").toBeLessThan(TOPES_KB.iconos);
  // Y los topes no están tan holgados que no avisen: lo de hoy pasa del 70 % de cada uno.
  expect(comprimidos["index.html"]).toBeGreaterThan(TOPES_KB["index.html"] * 0.7);
  expect(texto).toBeGreaterThan(TOPES_KB.total * 0.7);
});

test("en la raíz del repositorio no hay imágenes sueltas: se publicarían con el sitio", async () => {
  const { readdir } = await import("node:fs/promises");
  const raiz = await readdir(new URL("../", import.meta.url));
  expect(raiz.filter((a) => /\.(png|jpe?g|gif|webp)$/i.test(a))).toEqual([]);
});

test("el repositorio no lleva enlaces simbólicos: con uno, GitHub Pages no publica", async () => {
  // Pasó en #195: un enlace «node_modules» de una copia de trabajo entró al commit, la
  // publicación falló y el sitio se quedó en la versión anterior.
  const { execFileSync } = await import("node:child_process");
  const raiz = new URL("../", import.meta.url).pathname;
  const enlaces = execFileSync("git", ["ls-files", "-s"], { cwd: raiz, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 })
    .split("\n").filter((l) => l.startsWith("120000")).map((l) => l.split("\t")[1]);
  expect(enlaces).toEqual([]);
});
