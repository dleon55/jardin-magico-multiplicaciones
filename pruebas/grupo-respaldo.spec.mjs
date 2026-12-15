// «Mi grupo» para el piloto: dos personas con el mismo nombre no se pisan,
// gracias a la marca de cada jardín, que va en su código de avance; y la copia
// de seguridad lleva el grupo y, al recuperarla, lo junta con el que haya.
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
    await expect(page.locator("#grupo-aviso")).toHaveText("Ya había alguien con el nombre Sofía: quedaron en dos renglones. Si es la misma persona, quita el que sobra.");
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
      "La copia del 20 de enero trae solo Mi grupo. Mi grupo (25) se junta con el de aquí, sin borrar a nadie. No se puede deshacer.");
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
    await expect(otro.locator("#confirmar-copia-texto")).toContainText("Mi grupo (25) se junta con el de aquí, sin borrar a nadie.");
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

  test("si con la copia el grupo pasara de 60, no se recupera nada", async ({ page }) => {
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
    await expect(page.locator("#aviso-copia")).toHaveText("No se pudo recuperar la copia: este aparato no dejó guardarla (¿sin espacio?). No se cambió nada.");
    expect(await grupoGuardado(page)).toBe(grupoAntes);
  });
});
