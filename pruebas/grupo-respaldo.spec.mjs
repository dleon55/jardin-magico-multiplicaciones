// «Mi grupo» para el piloto: dos personas con el mismo nombre no se pisan,
// gracias a la marca de cada jardín, que va en su código de avance.
import { test, expect } from "@playwright/test";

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
