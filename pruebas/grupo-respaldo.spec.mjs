// «Mi grupo» para el piloto: dos personas con el mismo nombre no se pisan,
// gracias a la marca de cada jardín, que va en su código de avance; la copia
// de seguridad lleva el grupo y, al recuperarla, lo junta con el que haya; y
// la tabla del grupo se descarga para abrirla en una hoja de cálculo.
import { test, expect } from "@playwright/test";
import { readFile, writeFile, mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Una carpeta sin acentos: setInputFiles no sube archivos cuya ruta los tiene.
const carpeta = () => mkdtemp(join(tmpdir(), "jardin-grupo-"));

const HOY = "2027-01-20";
const AV = { tablas: [0, 2, 2, 1, 2, 1, 0, 0, 0], flores: 23, dias: 4, cuesta: [[6, 8]], fecha: "2027-01-08" };

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date(`${HOY}T12:00:00`));
});

/** Un aparato nuevo (otro navegador), con el mismo día. */
async function otroAparato(browser) {
  const otro = await browser.newPage();
  await otro.clock.setFixedTime(new Date(`${HOY}T12:00:00`));
  await otro.goto("./");
  return otro;
}

const nombresEnLista = (p) => p.locator("#grupo-lista tbody th").allTextContents();

test.describe("la marca de cada jardín", () => {
  test("cada perfil recibe una marca al azar una vez, se guarda, viaja en la copia y va en su código de avance", async ({ page }) => {
    await page.goto("./");
    await page.fill("#player-name", "Sofía");
    await page.click("#screen-welcome button:has-text('A jugar')");
    const marca = await page.evaluate(() => perfilEnUso().marca);
    expect(marca).toMatch(/^[2-9A-HJ-NP-Z]{3}$/);
    expect(await page.evaluate(() => nuevoPerfil("Leo", true).marca)).toMatch(/^[2-9A-HJ-NP-Z]{3}$/);
    await page.reload();
    expect(await page.evaluate(() => perfiles[0].marca)).toBe(marca);
    // Viaja en la copia y vuelve igual.
    expect(await page.evaluate(() => { const c = armarCopia(); copiaPendiente = revisarCopia(JSON.stringify(c)); aplicarCopia(); return [c.perfiles[0].marca, perfiles[0].marca]; })).toEqual([marca, marca]);
    // Su código de avance la lleva al final, y se ve en cuatro grupos bajo el QR.
    const k = await page.evaluate(() => codigoDeAvance(avanceDePerfil(perfilActual)));
    expect(k).toMatch(new RegExp(`^A[2-9A-HJ-NP-Z]{12}${marca}$`));
    await page.evaluate(() => { mostrarProgreso(); abrirQRDeAvance(); });
    await expect(page.locator("#qr-codigo")).toHaveText(`${k.slice(0, 4)} ${k.slice(4, 8)} ${k.slice(8, 13)} ${marca}`);
  });

  test("un perfil guardado sin marca la recibe al cargar, y se guarda", async ({ page }) => {
    await page.addInitScript(() => {
      if (sessionStorage.getItem("sembrado")) return;
      localStorage.setItem("jardin:perfiles", JSON.stringify([{ id: "p1", nombre: "Ana", iniciado: true }, { id: "p2", nombre: "Leo", iniciado: true, marca: "o0" }]));
      sessionStorage.setItem("sembrado", "1");
    });
    await page.goto("./");
    const guardadas = await page.evaluate(() => JSON.parse(localStorage.getItem("jardin:perfiles")).map((p) => p.marca));
    expect(guardadas.every((m) => /^[2-9A-HJ-NP-Z]{3}$/.test(m))).toBe(true);
    await page.reload();
    expect(await page.evaluate(() => perfiles.map((p) => p.marca))).toEqual(guardadas);
  });

  test("el código lee con marca o sin ella (los de antes); una marca mal escrita no pasa", async ({ page }) => {
    await page.goto("./");
    const r = await page.evaluate((av) => {
      const viejo = codigoDeAvance(av), nuevo = codigoDeAvance({ ...av, marca: "K7M" });
      const lee = (t) => leerCodigoDeAvance(t);
      return { viejo, nuevo, deViejo: lee(viejo), deNuevo: lee(nuevo), escrito: lee(avanceALaVista(nuevo).toLowerCase()), vista: avanceALaVista(nuevo), vistaVieja: avanceALaVista(viejo),
        malas: [`${viejo}K`, `${viejo}K7`, `${viejo}K7MM`, `${viejo}K0M`, `${viejo}KIM`].map(lee), sinMarcaValida: codigoDeAvance({ ...av, marca: "abc" }) };
    }, AV);
    expect(r.nuevo).toBe(`${r.viejo}K7M`);
    expect(r.deViejo).toEqual(AV);
    expect(Object.keys(r.deViejo)).not.toContain("marca");
    expect(r.deNuevo).toEqual({ ...AV, marca: "K7M" });
    expect(r.escrito).toEqual({ ...AV, marca: "K7M" });
    expect(r.vista).toBe(`${r.viejo.slice(0, 4)} ${r.viejo.slice(4, 8)} ${r.viejo.slice(8)} K7M`);
    expect(r.vistaVieja).toBe(`${r.viejo.slice(0, 4)} ${r.viejo.slice(4, 8)} ${r.viejo.slice(8)}`);
    expect(r.malas).toEqual([null, null, null, null, null]);
    expect(r.sinMarcaValida).toBe(r.viejo);
  });

  test("el enlace de avance más largo que puede salir cabe en el código QR, con marca y medición", async ({ page }) => {
    await page.goto("./");
    const r = await page.evaluate((av) => {
      const base = "https://dleon55.github.io/jardin-magico-multiplicaciones/";
      const k = codigoDeAvance({ ...av, marca: "ZZZ" });
      // Un nombre real de 20 letras con acentos y espacios, y la medición más larga.
      const real = enlaceDeAvance(k, "María José Ñúñez Ríos", base, "16.125-16.300");
      // El peor nombre posible (20 eñes), sin medición: como lo comprobaba la prueba del Hito 8.7.
      const enes = enlaceDeAvance(k, "ñ".repeat(20), base);
      const bytes = (t) => new TextEncoder().encode(t).length;
      return { real: bytes(real), enes: bytes(enes), cabe: capacidadQR(10), dibujos: [svgQR(real), svgQR(enes)].map((s) => s.startsWith("<svg")),
        leido: leerEnlaceDeAvance(new URL(real).hash) };
    }, AV);
    expect(r.real).toBeLessThanOrEqual(r.cabe);
    expect(r.enes).toBeLessThanOrEqual(r.cabe);
    expect(r.dibujos).toEqual([true, true]);
    expect(r.leido).toMatchObject({ nombre: "María José Ñúñez Río", avance: { ...AV, marca: "ZZZ" }, med: "16.125-16.300" });
  });
});

test.describe("dos personas con el mismo nombre", () => {
  test("dos Sofías de aparatos distintos quedan en dos renglones, se distinguen y se avisa; cada una se pone al día en el suyo", async ({ page, browser }) => {
    // Dos aparatos, cada uno con su Sofía (el id de las dos es p1).
    const enlaces = [];
    for (const marca of ["K7M", "Q3P"]) {
      const suyo = await otroAparato(browser);
      await suyo.fill("#player-name", "Sofía");
      await suyo.click("#screen-welcome button:has-text('A jugar')");
      enlaces.push(await suyo.evaluate((m) => { perfilEnUso().marca = m; guardarPerfiles(); return [perfilActual, enlaceDeAvance(codigoDeAvance(avanceDePerfil(perfilActual)), "Sofía")]; }, marca));
      await suyo.close();
    }
    expect(enlaces.map(([id]) => id)).toEqual(["p1", "p1"]);
    await page.goto("./");
    await page.evaluate(() => usarGrupo("3.º A"));
    await page.goto("about:blank");
    await page.goto(enlaces[0][1]);
    await expect(page.locator("#grupo-aviso")).toHaveText("Se sumó a Sofía al grupo.");
    await page.goto("about:blank");
    await page.goto(enlaces[1][1]);
    await expect(page.locator("#grupo-aviso")).toHaveText("Ya había alguien con el nombre Sofía en 3.º A: quedaron en dos renglones. Si es la misma persona, toca «Juntar los dos renglones de Sofía»: no se pierde su medición.");
    expect(await nombresEnLista(page)).toEqual(["Sofía (K7M)", "Sofía (Q3P)"]);
    await expect(page.locator('button[aria-label="Quitar a Sofía (Q3P) del grupo"]')).toHaveCount(1);
    // Un avance nuevo de la de Q3P pone al día solo su renglón.
    const k = await page.evaluate((av) => codigoDeAvance({ ...av, flores: 50, fecha: "2027-01-20", marca: "Q3P" }), AV);
    expect(await page.evaluate((k) => agregarAlGrupo("Sofía", k), k)).toBe("actualizado");
    expect(await page.evaluate(() => delGrupo().map((x) => [x.nombre, leerCodigoDeAvance(x.codigo).marca, leerCodigoDeAvance(x.codigo).flores]))).toEqual([["Sofía", "K7M", 0], ["Sofía", "Q3P", 50]]);
    // Quitar a una no quita a la otra.
    await page.evaluate(() => pintarGrupo());
    await page.click('button[aria-label="Quitar a Sofía (K7M) del grupo"]');
    expect(await nombresEnLista(page)).toEqual(["Sofía"]);
    expect(await page.evaluate(() => marcaDe(delGrupo()[0]))).toBe("Q3P");
  });

  test("un código de antes, sin marca, se junta como hoy; y un renglón sin marca la recibe del primer código que la trae", async ({ page }) => {
    await page.goto("./");
    const k = (flores, fecha, marca) => page.evaluate((a) => codigoDeAvance(a), { ...AV, flores, fecha, marca });
    const [viejo1, conMarca, viejo2] = [await k(10, "2027-01-08"), await k(20, "2027-01-12", "K7M"), await k(30, "2027-01-15")];
    const r = await page.evaluate(([a, b, c]) => {
      usarGrupo("3.º A");
      const pasos = [agregarAlGrupo("Sofía", a), agregarAlGrupo("sofía", b), agregarAlGrupo("Sofía", c)];
      return { pasos, grupo: delGrupo() };
    }, [viejo1, conMarca, viejo2]);
    expect(r.pasos).toEqual(["nuevo", "actualizado", "actualizado"]);
    expect(r.grupo).toHaveLength(1);
    // El de antes (sin marca) se queda con la marca que ya tenía el renglón.
    expect(r.grupo[0]).toMatchObject({ nombre: "Sofía", codigo: await k(30, "2027-01-15", "K7M"), antes: conMarca });
    // Con dos Sofías con marca, un código sin marca se junta con una, como antes, y no crea otra.
    const otra = await k(5, "2027-01-16", "Q3P");
    expect(await page.evaluate(([o, v]) => [agregarAlGrupo("Sofía", o), agregarAlGrupo("Sofía", v), delGrupo().length], [otra, await k(31, "2027-01-17")])).toEqual(["doble", "actualizado", 2]);
  });

  test("lo guardado con dos renglones del mismo nombre y distinta marca se conserva; repetidos con la misma marca, no", async ({ page }) => {
    await page.goto("./");
    const k = (marca) => page.evaluate((a) => codigoDeAvance(a), { ...AV, marca });
    const [a, b] = [await k("K7M"), await k("Q3P")];
    await page.evaluate(([a, b]) => localStorage.setItem("jardin:grupo", JSON.stringify([{ nombre: "Sofía", codigo: a }, { nombre: "sofía", codigo: b }, { nombre: "SOFÍA", codigo: a }])), [a, b]);
    expect(await page.evaluate(() => leerGrupo().map((x) => x.codigo))).toEqual([a, b]);
  });
});

/** El grupo de la docente: 25 en «3.º A», con mediciones, algunos con un avance anterior y dos Sofías. */
async function grupoDe25(page) {
  await page.evaluate((av) => {
    usarGrupo("3.º A");
    const marcas = ["K7M", "Q3P"];
    for (let i = 1; i <= 25; i++) {
      const nombre = i <= 2 ? "Sofía" : `Estudiante ${i}`;
      const marca = i <= 2 ? marcas[i - 1] : undefined;
      if (i % 4 === 0) agregarAlGrupo(nombre, codigoDeAvance({ ...av, flores: i, fecha: "2027-01-07", marca }), `${i % 17}.52`);
      agregarAlGrupo(nombre, codigoDeAvance({ ...av, flores: i + 5, fecha: "2027-01-19", marca }), i % 3 ? `${i % 17}.64-${(i + 4) % 17}.39` : "");
    }
  }, AV);
}

async function descargarCopia(page) {
  await page.evaluate(() => mostrarAdultos());
  const [descarga] = await Promise.all([page.waitForEvent("download"), page.click("#btn-copia")]);
  expect(descarga.suggestedFilename()).toBe(`jardin-magico-copia-${HOY}.json`);
  const ruta = join(await carpeta(), "copia.json");
  await descarga.saveAs(ruta);
  return ruta;
}

const grupoGuardado = (p) => p.evaluate(() => localStorage.getItem("jardin:grupo"));

test.describe("la copia lleva «Mi grupo»", () => {
  test("en el aparato de la docente, sin jardines, la copia se guarda; en un aparato vacío queda idéntica", async ({ page, browser }) => {
    await page.goto("./");
    await grupoDe25(page);
    const original = await grupoGuardado(page);
    expect(JSON.parse(original)).toHaveLength(25);
    expect(original).toContain('"antes"');
    expect(original).toContain('"med"');
    const ruta = await descargarCopia(page);
    await expect(page.locator("#aviso-copia")).toContainText(`Se descargó la copia jardin-magico-copia-${HOY}.json.`);
    const copia = JSON.parse(await readFile(ruta, "utf8"));
    expect(copia).toMatchObject({ app: "jardin-magico-multiplicaciones", version: 2, creada: HOY });
    expect(JSON.stringify(copia.grupo)).toBe(original);

    // Safari borró todo: en un aparato vacío se recupera.
    const otro = await otroAparato(browser);
    expect(await grupoGuardado(otro)).toBeNull();
    await otro.evaluate(() => mostrarAdultos());
    await otro.setInputFiles("#archivo-copia", ruta);
    await expect(otro.locator("#confirmar-copia-texto")).toHaveText(
      "La copia del 20 de enero trae solo Mi grupo. Mi grupo (25 de 3.º A) se junta con el de aquí, sin borrar a nadie. No se puede deshacer.");
    await otro.click("#btn-copia-si");
    await expect(otro.locator("#aviso-copia")).toHaveText("Copia recuperada.");
    expect(await grupoGuardado(otro)).toBe(original);
    // Queda a la vista el grupo de la copia, con las mediciones.
    await expect(otro.locator("#grupo-en-uso")).toHaveValue("3.º A");
    expect(await nombresEnLista(otro)).toHaveLength(25);
    await expect(otro.locator("#grupo-lista")).toContainText("1 (6,4 s) → 5 (3,9 s) de 16");
    await otro.close();
  });

  test("en un aparato que ya tiene grupo, se juntan: el avance más nuevo gana y no se pierde a nadie", async ({ page, browser }) => {
    await page.goto("./");
    await grupoDe25(page);
    const ruta = await descargarCopia(page);
    const otro = await otroAparato(browser);
    const k = (flores, fecha, marca) => otro.evaluate((a) => codigoDeAvance(a), { ...AV, flores, fecha, marca });
    const [nueva, vieja, beto] = [await k(40, "2027-01-20"), await k(1, "2027-01-02"), await k(9, "2027-01-15")];
    const sofia = await k(30, "2027-01-20", "K7M");
    await otro.evaluate(([nueva, vieja, beto, sofia]) => {
      usarGrupo("3.º A");
      agregarAlGrupo("Estudiante 3", nueva);   // aquí, más nuevo que en la copia
      agregarAlGrupo("Estudiante 5", vieja);   // aquí, más viejo
      agregarAlGrupo("Beto", beto);            // solo aquí
      agregarAlGrupo("Sofía", sofia);          // la de la marca K7M, más nueva aquí
      usarGrupo("4.º B");
      agregarAlGrupo("Lía", beto);             // otro grupo, que no se toca
      usarGrupo("3.º A");
    }, [nueva, vieja, beto, sofia]);
    await otro.evaluate(() => mostrarAdultos());
    await otro.setInputFiles("#archivo-copia", ruta);
    await expect(otro.locator("#confirmar-copia-texto")).toContainText("Mi grupo (25 de 3.º A) se junta con el de aquí, sin borrar a nadie.");
    await otro.click("#btn-copia-si");
    const r = await otro.evaluate(() => ({ a: delGrupo("3.º A"), b: delGrupo("4.º B").map((x) => x.nombre) }));
    expect(r.b).toEqual(["Lía"]);
    expect(r.a).toHaveLength(26);   // los 25 de la copia y Beto
    const de = (nombre, marca) => r.a.find((x) => x.nombre === nombre && (!marca || x.codigo.endsWith(marca)));
    expect(de("Beto").codigo).toBe(beto);
    expect(de("Estudiante 3").codigo).toBe(nueva);   // el de aquí era más nuevo: se queda
    const cinco = await otro.evaluate((c) => leerCodigoDeAvance(c), de("Estudiante 5").codigo);
    expect([cinco.flores, cinco.fecha]).toEqual([10, "2027-01-19"]);   // el de la copia era más nuevo
    expect(de("Estudiante 5").antes).toBe(vieja);   // y el de aquí queda como «antes»
    expect(de("Estudiante 5").med).toBe("5.64-9.39");
    expect(de("Sofía", "K7M").codigo).toBe(sofia);
    expect(de("Sofía", "Q3P")).toBeTruthy();
    await otro.close();
  });

  test("una copia con solo el grupo no toca los jardines de aquí", async ({ page, browser }) => {
    await page.goto("./");
    await grupoDe25(page);
    const ruta = await descargarCopia(page);
    const otro = await otroAparato(browser);
    await otro.fill("#player-name", "Ana");
    await otro.click("#screen-welcome button:has-text('A jugar')");
    await otro.evaluate(() => { ganarEstrellas(40); registrarIntento(7, 8, true); });
    const antes = await otro.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter((k) => /^jardin:p\d+:/.test(k)).map((k) => [k, localStorage.getItem(k)])));
    const perfilesAntes = await otro.evaluate(() => localStorage.getItem("jardin:perfiles"));
    await otro.evaluate(() => mostrarAdultos());
    await otro.setInputFiles("#archivo-copia", ruta);
    await otro.click("#btn-copia-si");
    await expect(otro.locator("#aviso-copia")).toHaveText("Copia recuperada.");
    expect(await otro.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter((k) => /^jardin:p\d+:/.test(k)).map((k) => [k, localStorage.getItem(k)])))).toEqual(antes);
    expect(await otro.evaluate(() => localStorage.getItem("jardin:perfiles"))).toBe(perfilesAntes);
    expect(await otro.evaluate(() => [perfiles.map((p) => p.nombre), globalStars, leerGrupo().length])).toEqual([["Ana"], 40, 25]);
    await otro.close();
  });

  test("una copia de la versión 1 (sin grupo) sigue entrando y deja el grupo de aquí como estaba", async ({ page }) => {
    await page.goto("./");
    await page.evaluate((k) => { usarGrupo("3.º A"); agregarAlGrupo("Beto", k); }, await page.evaluate((a) => codigoDeAvance(a), AV));
    const grupoAntes = await grupoGuardado(page);
    const ruta = join(await carpeta(), "v1.json");
    await writeFile(ruta, JSON.stringify({ app: "jardin-magico-multiplicaciones", version: 1, creada: "2026-12-01",
      perfiles: [{ id: "p1", nombre: "Leo", emoji: "🦊", mundo: "bosque", iniciado: true }], datos: { p1: { estrellas: "12" } } }));
    await page.evaluate(() => mostrarAdultos());
    await page.setInputFiles("#archivo-copia", ruta);
    await expect(page.locator("#confirmar-copia-texto")).toHaveText(
      "La copia del 1 de diciembre tiene a 1 persona: Leo. Reemplaza el avance de quienes juegan en este aparato. No se puede deshacer.");
    await page.click("#btn-copia-si");
    await expect(page.locator("#aviso-copia")).toHaveText("Copia recuperada.");
    expect(await page.evaluate(() => [perfiles.map((p) => p.nombre), globalStars])).toEqual([["Leo"], 12]);
    expect(await grupoGuardado(page)).toBe(grupoAntes);
    // Al perfil de la copia vieja se le dio una marca, y se guardó.
    expect(JSON.parse(await page.evaluate(() => localStorage.getItem("jardin:perfiles")))[0].marca).toMatch(/^[2-9A-HJ-NP-Z]{3}$/);
  });

  test("revisar la copia: el grupo solo basta; vacía o dañada, no; los renglones se limpian y el tope se respeta", async ({ page }) => {
    await page.goto("./");
    const r = await page.evaluate((av) => {
      const k = codigoDeAvance(av);
      const base = { app: APP_COPIA, version: VERSION_COPIA, creada: "2027-01-20", perfiles: [{ id: "p1", nombre: "", iniciado: false }], datos: {} };
      const revisa = (c) => revisarCopia(JSON.stringify({ ...base, ...c }));
      const solo = revisa({ grupo: [{ nombre: "Ana", codigo: k, grupo: "3.º A" }, { nombre: "", codigo: k }, { nombre: "Malo", codigo: "A222" }, null, "x"] });
      const muchos = Array.from({ length: COPIA_MAXIMO + 1 }, (_, i) => ({ id: `p${i + 1}`, nombre: `N${i + 1}`, iniciado: true }));
      return { solo: solo.grupo, nadie: revisa({ grupo: [] }), raro: revisa({ grupo: "nada" }), sinClave: revisa({}), tope: revisa({ perfiles: muchos, grupo: [{ nombre: "Ana", codigo: k }] }) };
    }, AV);
    expect(r.solo).toEqual([{ nombre: "Ana", codigo: await page.evaluate((a) => codigoDeAvance(a), AV), grupo: "3.º A" }]);
    expect([r.nadie, r.raro, r.sinClave]).toEqual(["La copia no tiene a nadie.", "La copia no tiene a nadie.", "La copia no tiene a nadie."]);
    expect(r.tope).toBe("La copia tiene 501 personas y el juego recupera hasta 500. No se cambió nada.");
    // Sin jardines ni grupo, no se descarga una copia vacía.
    await page.evaluate(() => mostrarAdultos());
    await page.click("#btn-copia");
    await expect(page.locator("#aviso-copia")).toHaveText("Aún no hay ningún avance que guardar.");
  });

  test("si con la copia el grupo pasara de 60, no se recupera nada y se dice por qué", async ({ page }) => {
    await page.goto("./");
    const k = await page.evaluate((a) => codigoDeAvance(a), AV);
    await page.evaluate((k) => { usarGrupo("3.º A"); for (let i = 1; i <= 59; i++) agregarAlGrupo(`E${i}`, k); }, k);
    const grupoAntes = await grupoGuardado(page);
    const ruta = join(await carpeta(), "llena.json");
    await writeFile(ruta, JSON.stringify({ app: "jardin-magico-multiplicaciones", version: 2, creada: HOY, perfiles: [{ id: "p1", nombre: "", iniciado: false }], datos: {},
      grupo: [{ nombre: "Nueva 1", codigo: k, grupo: "3.º A" }, { nombre: "Nueva 2", codigo: k, grupo: "3.º A" }] }));
    await page.evaluate(() => mostrarAdultos());
    await page.setInputFiles("#archivo-copia", ruta);
    await page.click("#btn-copia-si");
    // No es falta de espacio: hay que quitar a alguien (antes el aviso culpaba al aparato).
    await expect(page.locator("#aviso-copia")).toHaveText("Con la copia, el grupo 3.º A pasaría de 60 personas (o, entre todos los grupos, de 300). Quita a alguien o vacía un grupo y vuelve a intentarlo. No se cambió nada.");
    expect(await grupoGuardado(page)).toBe(grupoAntes);
  });
});

// --- Lo que corrigió la revisión del piloto ---

const COPIA = { app: "jardin-magico-multiplicaciones", version: 2, creada: "2027-01-10", perfiles: [{ id: "p1", nombre: "", iniciado: false }], datos: {} };

/** Recupera en `p` una copia (como objeto), como si se eligiera el archivo, y dice que sí. */
async function recuperar(p, copia) {
  await p.evaluate((t) => { mostrarAdultos(); mostrarCopia(t); }, JSON.stringify(copia));
  await p.click("#btn-copia-si");
  await expect(p.locator("#aviso-copia")).toHaveText("Copia recuperada.");
}

test.describe("al juntar, la medición no se pierde", () => {
  test("recuperar la copia antes o después de escanear da lo mismo: se quedan la entrada y el «antes» de la copia", async ({ page, browser }) => {
    await page.goto("./");
    const k = (flores, fecha) => page.evaluate((a) => codigoDeAvance(a), { ...AV, flores, fecha, marca: "K7M" });
    const [del7, del19] = [await k(10, "2027-01-07"), await k(30, "2027-01-19")];
    // La copia tiene la medición de entrada de Ana, del 7 de enero.
    const copia = { ...COPIA, grupo: [{ nombre: "Ana", codigo: del7, grupo: "3.º A", med: "12.52" }] };
    // Aquí, Ana ya mostró un avance más nuevo, sin la medición; luego se recupera la copia...
    await page.evaluate((k) => { usarGrupo("3.º A"); agregarAlGrupo("Ana", k); }, del19);
    await recuperar(page, copia);
    // ...o al revés, en otro aparato: primero la copia, luego el avance.
    const otro = await otroAparato(browser);
    await recuperar(otro, copia);
    expect(await otro.evaluate((k) => agregarAlGrupo("Ana", k), del19)).toBe("actualizado");
    const esperado = [{ nombre: "Ana", codigo: del19, grupo: "3.º A", antes: del7, med: "12.52" }];
    expect(await page.evaluate(() => leerGrupo())).toEqual(esperado);
    expect(await otro.evaluate(() => leerGrupo())).toEqual(esperado);
    await otro.close();
    await expect(page.locator("#grupo-lista tbody tr")).toContainText(["+20 desde el 7 de enero"]);
    await expect(page.locator("#grupo-lista tbody tr")).toContainText(["12 (5,2 s) de 16; falta la salida"]);
  });

  test("del mismo día, una medición con salida no se cambia por una sin salida", async ({ page }) => {
    await page.goto("./");
    const k = (flores) => page.evaluate((a) => codigoDeAvance(a), { ...AV, flores, fecha: "2027-01-20", marca: "K7M" });
    const [doce, diez] = [await k(12), await k(10)];
    await page.evaluate((k) => { usarGrupo("3.º A"); agregarAlGrupo("Ana", k, "12.52-15.40"); }, doce);
    // La copia es de esa mañana, antes de la salida: lo de aquí se queda.
    await recuperar(page, { ...COPIA, grupo: [{ nombre: "Ana", codigo: diez, grupo: "3.º A", med: "12.52" }] });
    expect(await page.evaluate(() => leerGrupo())).toEqual([{ nombre: "Ana", codigo: doce, grupo: "3.º A", med: "12.52-15.40" }]);
    // Igual si llega por enlace un código QR de esa mañana.
    expect(await page.evaluate((k) => [agregarAlGrupo("Ana", k, "12.52"), leerGrupo()[0].med], diez)).toEqual(["actualizado", "12.52-15.40"]);
  });
});

test.describe("la misma persona en dos renglones", () => {
  test("con otro jardín (otra marca), un toque los junta sin perder la medición; su siguiente avance ya no se separa", async ({ page }) => {
    await page.goto("./");
    const k = (flores, fecha, marca) => page.evaluate((a) => codigoDeAvance(a), { ...AV, flores, fecha, marca });
    const [vieja, nueva, despues] = [await k(10, "2027-01-07", "K7M"), await k(30, "2027-01-19", "Z9Z"), await k(35, "2027-01-20", "Z9Z")];
    await page.evaluate((k) => { usarGrupo("3.º A"); agregarAlGrupo("Sofía", k, "11.60"); mostrarAdultos(); }, vieja);
    const juntar = page.locator("#grupo-juntar button");
    await expect(page.locator("#grupo-juntar")).toBeHidden();
    // Se borró su navegador: su jardín nuevo trae otra marca y no trae la medición.
    await page.evaluate((k) => { avancePendiente = { nombre: "Sofía", codigo: k }; sumarAvancePendiente(); }, nueva);
    await expect(page.locator("#grupo-aviso")).toHaveText("Ya había alguien con el nombre Sofía en 3.º A: quedaron en dos renglones. Si es la misma persona, toca «Juntar los dos renglones de Sofía»: no se pierde su medición.");
    expect(await nombresEnLista(page)).toEqual(["Sofía (K7M)", "Sofía (Z9Z)"]);
    await expect(juntar).toHaveText(["Juntar los dos renglones de Sofía"]);
    expect((await juntar.boundingBox()).height).toBeGreaterThanOrEqual(44);
    await juntar.click();
    await expect(page.locator("#grupo-aviso")).toHaveText("Se juntaron los dos renglones de Sofía.");
    await expect(page.locator("#grupo-juntar")).toBeHidden();
    // Queda el avance nuevo, con su marca; la medición y el avance del 7, de «antes».
    expect(await page.evaluate(() => leerGrupo())).toEqual([{ nombre: "Sofía", codigo: nueva, grupo: "3.º A", antes: vieja, med: "11.60" }]);
    expect(await nombresEnLista(page)).toEqual(["Sofía"]);
    expect(await page.evaluate((k) => [agregarAlGrupo("Sofía", k), delGrupo().length, delGrupo()[0].med], despues)).toEqual(["actualizado", 1, "11.60"]);
    // El orden en la lista no importa: gana el avance más nuevo.
    expect(await page.evaluate(([n, v]) => { guardarGrupo([{ nombre: "Sofía", codigo: n, grupo: "3.º A" }, { nombre: "sofía", codigo: v, grupo: "3.º A", med: "11.60" }]); juntarTocayos("Sofía"); return leerGrupo(); }, [nueva, vieja]))
      .toEqual([{ nombre: "Sofía", codigo: nueva, grupo: "3.º A", antes: vieja, med: "11.60" }]);
    // Si en el jardín nuevo se hizo otra entrada, cuenta la primera: la del renglón más viejo.
    expect(await page.evaluate(([n, v]) => { guardarGrupo([{ nombre: "Sofía", codigo: n, grupo: "3.º A", med: "14.30" }, { nombre: "sofía", codigo: v, grupo: "3.º A", med: "11.60" }]); juntarTocayos("Sofía"); return leerGrupo()[0].med; }, [nueva, vieja]))
      .toBe("11.60");
  });
});

test.describe("la copia, sin sorpresas", () => {
  test("una copia con solo el grupo no cambia quién juega ni toca lo demás del aparato", async ({ page }) => {
    await page.goto("./");
    await page.fill("#player-name", "Ana");
    await page.click("#screen-welcome button:has-text('A jugar')");
    // Juega Leo, el segundo jardín; y hay una clave de un jardín que ya no está.
    await page.evaluate(() => { const leo = nuevoPerfil("Leo", true); perfilActual = leo.id; guardarPerfiles(); cargarPerfilActual(); localStorage.setItem("jardin:p9:estrellas", "3"); });
    const antes = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter((k) => k !== "jardin:grupo" && k !== "jardin:ajustes").map((k) => [k, localStorage.getItem(k)])));
    expect(antes["jardin:perfil"]).toBe("p2");
    const k = await page.evaluate((a) => codigoDeAvance(a), AV);
    await recuperar(page, { ...COPIA, grupo: [{ nombre: "Beto", codigo: k, grupo: "3.º A" }] });
    expect(await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter((k) => k !== "jardin:grupo" && k !== "jardin:ajustes").map((k) => [k, localStorage.getItem(k)])))).toEqual(antes);
    expect(await page.evaluate(() => [perfilActual, playerName, leerGrupo().map((x) => x.nombre)])).toEqual(["p2", "Leo", ["Beto"]]);
  });

  test("la confirmación dice cuántas personas trae de cada grupo", async ({ page }) => {
    await page.goto("./");
    const k = await page.evaluate((a) => codigoDeAvance(a), AV);
    const fila = (nombre, grupo) => ({ nombre, codigo: k, grupo });
    await page.evaluate((t) => { mostrarAdultos(); mostrarCopia(t); }, JSON.stringify({ ...COPIA, grupo: [fila("A1", "3.º A"), fila("A2", "3.º A"), fila("A3", "3.º A"), fila("B1", "3.º B"), fila("B2", "3.º B"), fila("Suelta", "")] }));
    await expect(page.locator("#confirmar-copia-texto")).toHaveText(
      "La copia del 10 de enero trae solo Mi grupo. Mi grupo (1 del grupo sin nombre, 3 de 3.º A, 2 de 3.º B) se junta con el de aquí, sin borrar a nadie. No se puede deshacer.");
  });

  test("si con la copia ya no cabe alguien, los jardines de aquí tampoco cambian", async ({ page }) => {
    await page.goto("./");
    await page.fill("#player-name", "Ana");
    await page.click("#screen-welcome button:has-text('A jugar')");
    await page.evaluate(() => ganarEstrellas(40));
    const k = await page.evaluate((a) => codigoDeAvance(a), AV);
    await page.evaluate((k) => { usarGrupo("3.º A"); for (let i = 1; i <= 60; i++) agregarAlGrupo(`E${i}`, k); }, k);
    const antes = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith("jardin:")).map((k) => [k, localStorage.getItem(k)])));
    await page.evaluate((t) => { mostrarAdultos(); mostrarCopia(t); }, JSON.stringify({ ...COPIA, perfiles: [{ id: "p1", nombre: "Leo", iniciado: true }], datos: { p1: { estrellas: "12" } }, grupo: [{ nombre: "Nueva", codigo: k, grupo: "3.º A" }] }));
    await page.click("#btn-copia-si");
    await expect(page.locator("#aviso-copia")).toContainText("Con la copia, el grupo 3.º A pasaría de 60 personas");
    expect(await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith("jardin:")).map((k) => [k, localStorage.getItem(k)])))).toEqual(antes);
    expect(await page.evaluate(() => [perfiles.map((p) => p.nombre), globalStars])).toEqual([["Ana"], 40]);
  });
});

test("a mano: al poner al día a alguien, el aviso la nombra a ella y no a quien se sumó al último", async ({ page }) => {
  await page.goto("./");
  const k = (flores, fecha) => page.evaluate((a) => codigoDeAvance(a), { ...AV, flores, fecha });
  const [ana, beto, anaNueva] = [await k(10, "2027-01-07"), await k(12, "2027-01-07"), await k(20, "2027-01-19")];
  await page.evaluate(([a, b]) => { agregarAlGrupo("Ana", a); agregarAlGrupo("Beto", b); mostrarAdultos(); document.querySelector("#grupo-adultos details").open = true; }, [ana, beto]);
  for (const [codigo, aviso] of [[anaNueva, "Se puso al día a Ana."], [ana, "Ese avance de Ana es más viejo que el que ya está en el grupo: no se cambió."]]) {
    await page.fill("#grupo-nombre", " ana ");
    await page.fill("#grupo-codigo", codigo);
    await page.click("#btn-agregar-grupo");
    await expect(page.locator("#grupo-aviso")).toHaveText(aviso.replace("Ana", "ana"));
    await expect(page.locator("#grupo-nombre")).toHaveValue("");
  }
});

/** Las celdas de un CSV (comillas dobles, comas y saltos de línea CRLF). */
function leerCSV(texto) {
  const filas = [[]];
  let celda = "", comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (comillas) {
      if (c === '"' && texto[i + 1] === '"') { celda += '"'; i++; } else if (c === '"') comillas = false; else celda += c;
    } else if (c === '"') comillas = true;
    else if (c === ",") { filas.at(-1).push(celda); celda = ""; }
    else if (c === "\r" && texto[i + 1] === "\n") { filas.at(-1).push(celda); celda = ""; filas.push([]); i++; }
    else celda += c;
  }
  filas.at(-1).push(celda);
  return filas;
}

test.describe("«Descargar la tabla del grupo»", () => {
  test("un CSV con una columna por dato (la entrada y la salida aparte), con BOM, comillas donde hace falta y sin fórmulas", async ({ page }) => {
    await page.goto("./");
    const k = (flores, fecha, marca) => page.evaluate((a) => codigoDeAvance(a), { ...AV, flores, fecha, marca });
    const [viejo, nuevo, s1, s2] = [await k(16, "2027-01-08"), await k(23, "2027-01-19"), await k(3, "2027-01-19", "K7M"), await k(4, "2027-01-19", "Q3P")];
    await page.evaluate(([viejo, nuevo, s1, s2]) => {
      usarGrupo("3.º A");
      agregarAlGrupo("Beto", viejo, "9.64");
      agregarAlGrupo("Beto", nuevo, "9.64-14.39");
      for (const n of ["=1+1", "+Carla", "-Dani", "@Eva", 'Ana "la grande"']) agregarAlGrupo(n, viejo);
      agregarAlGrupo("Sofía", s1, "12.0");
      agregarAlGrupo("Sofía", s2);
      mostrarAdultos();
    }, [viejo, nuevo, s1, s2]);
    const [descarga] = await Promise.all([page.waitForEvent("download"), page.click("#btn-tabla-grupo")]);
    expect(descarga.suggestedFilename()).toBe(`jardin-magico-grupo-${HOY}.csv`);
    await expect(page.locator("#grupo-aviso")).toHaveText(`Se descargó jardin-magico-grupo-${HOY}.csv.`);
    const bytes = await readFile(await descarga.path());
    expect([...bytes.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    const texto = bytes.subarray(3).toString("utf8");
    expect(texto).toContain('"2, 3, 5"');   // con comas dentro, entre comillas
    expect(texto).toContain('"Ana ""la grande"""');
    const filas = leerCSV(texto);
    expect(filas[0]).toEqual(["Grupo", "Nombre", "Distintivo", "Tablas que sabe", "A medias", "Le cuestan", "Aprendidas (de 54)", "Días de práctica (de 14)", "Fecha del avance",
      "Entrada: bien (de 16)", "Entrada: segundos por respuesta", "Salida: bien (de 16)", "Salida: segundos por respuesta", "Aprendidas antes", "Fecha de antes"]);
    expect(filas).toHaveLength(9);
    expect(filas.every((f) => f.length === 15)).toBe(true);
    const fila = (nombre, marca = "") => filas.find((f) => f[1] === nombre && f[2] === marca);
    // Cada dato en su columna: se puede restar la salida menos la entrada en la hoja.
    expect(fila("Beto")).toEqual(["3.º A", "Beto", "", "2, 3, 5", "4, 6", "6 × 8", "23", "4", "2027-01-19", "9", "6.4", "14", "3.9", "16", "2027-01-08"]);
    // Las dos Sofías, cada una con su marca; sin medición ni avance anterior, las celdas quedan vacías.
    expect(fila("Sofía", "K7M").slice(6)).toEqual(["3", "4", "2027-01-19", "12", "", "", "", "", ""]);
    expect(fila("Sofía", "Q3P").slice(9)).toEqual(["", "", "", "", "", ""]);
    // Lo que una hoja de cálculo tomaría por fórmula lleva un apóstrofo delante.
    for (const n of ["=1+1", "+Carla", "-Dani", "@Eva"]) expect(fila(`'${n}`), n).toBeTruthy();
    expect(fila('Ana "la grande"')).toBeTruthy();
    expect(filas.flat().filter((c) => /^[=+\-@]/.test(c))).toEqual([]);
  });

  test("el botón está con los del grupo, mide 44 px y solo aparece si hay alguien", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("./");
    await page.evaluate(() => mostrarAdultos());
    await expect(page.locator("#btn-tabla-grupo")).toBeHidden();
    await page.evaluate((k) => { agregarAlGrupo("Ana", k); pintarGrupo(); }, await page.evaluate((a) => codigoDeAvance(a), AV));
    await expect(page.locator("#grupo-acciones #btn-tabla-grupo")).toHaveText("Descargar la tabla del grupo");
    const caja = await page.locator("#btn-tabla-grupo").boundingBox();
    expect(caja.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  });
});
