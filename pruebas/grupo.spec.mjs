// El grupo en un solo aparato (Hito 8.7): cada jardín muestra su avance en un
// código QR y el aparato de la docente lo suma a «Mi grupo». Sin servidor.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const AV = { tablas: [0, 2, 2, 1, 2, 1, 0, 0, 0], flores: 23, dias: 4, cuesta: [[6, 8]], fecha: "2026-11-29" };

async function alMenu(page, direccion = "./") {
  await page.goto(direccion);
  await page.fill("#player-name", "Ana");
  await page.evaluate(() => almacen.guardar("diagnostico", "saltado"));
  await page.click("#screen-welcome button:has-text('A jugar')");
  await expect(page.locator("#screen-selector")).toBeVisible();
}
const codigo = (page, av) => page.evaluate((a) => codigoDeAvance(a), av);
const filas = (page) => page.locator("#grupo-lista tbody tr").evaluateAll((trs) => trs.map((tr) => [...tr.children].slice(0, 7).map((c) => c.textContent)));

test.describe("el código de avance", () => {
  test.beforeEach(async ({ page }) => { await page.goto("./"); });

  test("13 signos que van y vuelven: mil avances al azar, y los extremos", async ({ page }) => {
    const r = await page.evaluate(() => {
      const azar = azarDeReto(7);
      const entre = (a, b) => a + Math.floor(azar() * (b - a + 1));
      let mal = 0; const largos = new Set();
      for (let i = 0; i < 1000; i++) {
        const n = entre(0, 2);
        const av = { tablas: Array.from({ length: 9 }, () => entre(0, 2)), flores: entre(0, 54), dias: entre(0, 14),
          cuesta: Array.from({ length: n }, () => [entre(1, 9), entre(1, 10)]), fecha: fechaMenos("2030-01-01", entre(0, 1400)) };
        const k = codigoDeAvance(av);
        largos.add(k.length);
        if (JSON.stringify(leerCodigoDeAvance(k)) !== JSON.stringify(av) || !/^A[2-9A-HJ-NP-Z]{12}$/.test(k)) mal++;
      }
      const max = { tablas: Array(9).fill(2), flores: 54, dias: 14, cuesta: [[9, 10], [9, 10]], fecha: "2036-12-01" };
      const min = { tablas: Array(9).fill(0), flores: 0, dias: 0, cuesta: [], fecha: "2026-01-01" };
      return { mal, largos: [...largos], max: JSON.stringify(leerCodigoDeAvance(codigoDeAvance(max))) === JSON.stringify(max), min: JSON.stringify(leerCodigoDeAvance(codigoDeAvance(min))) === JSON.stringify(min), cero: codigoDeAvance(min) };
    });
    expect(r).toEqual({ mal: 0, largos: [13], max: true, min: true, cero: r.cero });
    expect(r.cero).toMatch(/^A2{9}/);   // todo en cero: casi todo doses (el primer signo del alfabeto), más la suma
  });

  test("se lee aunque se escriba con espacios, guiones o minúsculas; se muestra en tres grupos", async ({ page }) => {
    const k = await codigo(page, AV);
    expect(await page.evaluate((k) => avanceALaVista(k), k)).toBe(`${k.slice(0, 4)} ${k.slice(4, 8)} ${k.slice(8)}`);
    for (const escrito of [k.toLowerCase(), `${k.slice(0, 4)} ${k.slice(4, 8)}-${k.slice(8)}`, `  ${k} `]) {
      expect(await page.evaluate((t) => leerCodigoDeAvance(t), escrito), escrito).toEqual(AV);
    }
  });

  test("lo que no es un avance se rechaza: otro largo, otra versión, signos ajenos y casi todo error de un signo", async ({ page }) => {
    const k = await codigo(page, AV);
    const r = await page.evaluate((k) => {
      const lee = (t) => leerCodigoDeAvance(t) !== null;
      let aceptados = 0, probados = 0;
      for (let i = 1; i < k.length; i++) for (const s of AVANCE_SIGNOS) { if (s !== k[i]) { probados++; if (lee(k.slice(0, i) + s + k.slice(i + 1))) aceptados++; } }
      return { vacio: lee(""), nulo: lee(null), corto: lee(k.slice(0, -1)), largo: lee(`${k}2`), relleno: lee(`A2${k.slice(1)}`), version: lee(`B${k.slice(1)}`), ajeno: lee(`${k.slice(0, 5)}O${k.slice(6)}`), reto: lee("K7M2QX"), tasa: aceptados / probados, probados };
    }, k);
    expect(r).toMatchObject({ vacio: false, nulo: false, corto: false, largo: false, relleno: false, version: false, ajeno: false, reto: false, probados: 372 });
    expect(r.tasa).toBeLessThan(0.05);
  });

  test("datos que no caben no dan código", async ({ page }) => {
    const malos = [{ ...AV, flores: 55 }, { ...AV, dias: 15 }, { ...AV, tablas: [0, 1, 2] }, { ...AV, tablas: [3, 0, 0, 0, 0, 0, 0, 0, 0] }, { ...AV, fecha: "2025-12-31" }, { ...AV, fecha: "mañana" }, { ...AV, cuesta: [[10, 3]] }, { ...AV, flores: 2.5 }, { tablas: Array(10).fill(0), flores: 5, dias: 2, cuesta: [], fecha: "2026-01-05" }, null];
    for (const m of malos) expect(await codigo(page, m), JSON.stringify(m)).toBe("");
    // Más de dos que cuestan: se quedan las dos primeras.
    expect(await page.evaluate((a) => leerCodigoDeAvance(codigoDeAvance({ ...a, cuesta: [[6, 8], [7, 8], [9, 9]] })).cuesta, AV)).toEqual([[6, 8], [7, 8]]);
  });

  test("el enlace lleva todo después de «#» (no viaja al servidor), con el nombre, y se lee de vuelta", async ({ page }) => {
    const k = await codigo(page, AV);
    const enlace = await page.evaluate((k) => enlaceDeAvance(k, "Ana María Ñ", "https://ejemplo.mx/juego/?reto=ABC#viejo"), k);
    const url = new URL(enlace);
    expect([url.origin + url.pathname, url.search]).toEqual(["https://ejemplo.mx/juego/", ""]);
    expect(url.hash).toBe(`#avance=${k}&de=Ana%20Mar%C3%ADa%20%C3%91`);
    expect(await page.evaluate((h) => leerEnlaceDeAvance(h), url.hash)).toEqual({ codigo: k, nombre: "Ana María Ñ", avance: AV });
    const lee = (h) => page.evaluate((h) => leerEnlaceDeAvance(h), h);
    expect(await lee(`#avance=${k}`)).toBeNull();                         // sin nombre
    expect(await lee(`#avance=${k}&de=%20%20`)).toBeNull();
    expect(await lee("#avance=NADA&de=Ana")).toBeNull();
    expect(await lee("#otra=cosa")).toBeNull();
    expect((await lee(`#avance=${k.toLowerCase()}&de=${"x".repeat(50)}`)).nombre).toHaveLength(20);
    expect((await lee(`#avance=${k.toLowerCase()}&de=Ana`)).codigo).toBe(k);
  });

  test("el enlace cabe en el código QR aun con el nombre más largo y lleno de acentos, en el sitio publicado", async ({ page }) => {
    const k = await codigo(page, AV);
    const r = await page.evaluate((k) => {
      const enlace = enlaceDeAvance(k, "ñ".repeat(30), "https://dleon55.github.io/jardin-magico-multiplicaciones/");
      return { bytes: new TextEncoder().encode(enlace).length, cabe: capacidadQR(10), svg: svgQR(enlace).startsWith("<svg"), nombre: leerEnlaceDeAvance(new URL(enlace).hash).nombre };
    }, k);
    expect(r.bytes).toBeLessThanOrEqual(r.cabe);
    expect(r.svg).toBe(true);
    expect(r.nombre).toBe("ñ".repeat(20));
  });
});

test("el avance de un jardín: tablas sabidas y empezadas, flores, días y lo que más le cuesta", async ({ page }) => {
  await alMenu(page);
  await page.evaluate(() => abrirJardinDeEjemplo());
  const { av, flores, hoy } = await page.evaluate(() => ({ av: avanceDePerfil(perfilActual), flores: cuentaPorEstado().florecida, hoy: hoy() }));
  expect([av.tablas[1], av.tablas[2], av.tablas[4]]).toEqual([2, 2, 2]);   // la del 2, 3 y 5
  // La del 4, a medias (le salen cinco de diez); a la del 6 y la del 9 solo les salen las que comparten con las sabidas.
  expect(av.tablas).toEqual([0, 2, 2, 1, 2, 0, 0, 0, 0]);
  expect(av).toMatchObject({ flores, dias: 4, cuesta: [[6, 8]], fecha: hoy });
  expect(await page.evaluate((a) => leerCodigoDeAvance(codigoDeAvance(a)), av)).toEqual(av);
  // De otro jardín, sin cargarlo: Ana no ha jugado.
  const ana = await page.evaluate(() => avanceDePerfil(perfiles.find((p) => p.nombre === "Ana").id));
  expect(ana).toMatchObject({ tablas: Array(9).fill(0), flores: 0, dias: 0, cuesta: [] });
});

test("en «Mi progreso», «Mostrar mi avance» abre el QR con el nombre y el código; Escape lo cierra y el foco vuelve", async ({ page }) => {
  await alMenu(page);
  await page.evaluate(() => mostrarProgreso());
  await page.click("#btn-avance");
  await expect(page.locator("#qr-fondo")).toBeVisible();
  await expect(page.locator("#qr-titulo")).toHaveText("El avance de Ana");
  await expect(page.locator("#qr-titulo")).toBeFocused();
  const k = await page.evaluate(() => codigoDeAvance(avanceDePerfil(perfilActual)));
  await expect(page.locator("#qr-codigo")).toHaveText(await page.evaluate((k) => avanceALaVista(k), k));
  await expect(page.locator("#qr-dibujo")).toHaveAttribute("aria-label", "Código QR con el avance de Ana");
  // El dibujo es el del enlace con el nombre.
  expect(await page.evaluate((k) => { const d = document.createElement("div"); d.innerHTML = svgQR(enlaceDeAvance(k, "Ana")); return document.querySelector("#qr-dibujo").innerHTML === d.innerHTML && d.innerHTML.length > 500; }, k)).toBe(true);
  expect(await page.evaluate((k) => { const d = document.createElement("div"); d.innerHTML = svgQR(enlaceDeAvance(k, "Otra")); return document.querySelector("#qr-dibujo").innerHTML === d.innerHTML; }, k)).toBe(false);
  await expect(page.locator("#qr-detalle")).toContainText("Lleva tu nombre");
  await page.keyboard.press("Escape");
  await expect(page.locator("#qr-fondo")).toBeHidden();
  await expect(page.locator("#btn-avance")).toBeFocused();
  await expect(page.locator("#screen-progreso")).toBeVisible();
  // Un reto, después, vuelve a poner su título.
  await page.evaluate(() => { mostrarRetos(); empezarRetoNuevo(); retoEnJuego.n = 10; terminarReto(); abrirQRDeReto(); });
  await expect(page.locator("#qr-titulo")).toHaveText("Reto con código QR");
  await page.keyboard.press("Escape");
  await expect(page.locator("#btn-reto-qr")).toBeFocused();
});

test.describe("en el aparato de la docente", () => {
  test("abrir el enlace de un avance lo suma a «Mi grupo», limpia la dirección y lo dice; otra vez, lo pone al día", async ({ page }) => {
    await page.goto("./");
    const k = await codigo(page, AV);
    await page.goto("about:blank");   // un cambio de «#» solo no recarga: así llega como desde la cámara
    await page.goto(`./#avance=${k}&de=Beto`);
    await expect(page.locator("#screen-adultos")).toBeVisible();
    await expect(page.locator("#grupo-aviso")).toHaveText("Se sumó a Beto al grupo.");
    expect(new URL(page.url()).hash).toBe("");
    expect(await filas(page)).toEqual([["Beto", "2, 3, 5", "4, 6", "6 × 8", "23 de 54", "4 de 14", await page.evaluate(() => fechaLarga("2026-11-29"))]]);
    // Recargar no lo repite.
    await page.reload();
    await expect(page.locator("#screen-adultos")).toBeHidden();
    expect(await page.evaluate(() => leerGrupo().length)).toBe(1);
    // Días después, el mismo estudiante muestra un avance nuevo.
    const k2 = await codigo(page, { ...AV, flores: 30, fecha: "2026-12-03" });
    await page.goto("about:blank");
    await page.goto(`./#avance=${k2}&de=beto`);
    await expect(page.locator("#grupo-aviso")).toHaveText("Se puso al día a beto.");
    const f = await filas(page);
    expect(f).toHaveLength(1);
    expect(f[0][4]).toBe("30 de 54");
  });

  test("un enlace dañado no suma a nadie ni abre la pantalla de adultos", async ({ page }) => {
    await page.goto("./#avance=NOSIRVE&de=Beto");
    await expect(page.locator("#screen-welcome")).toBeVisible();
    await page.waitForTimeout(150);
    await expect(page.locator("#screen-adultos")).toBeHidden();
    expect(await page.evaluate(() => [leerGrupo().length, location.hash])).toEqual([0, ""]);
  });

  test("la lista: por nombre, se quita a uno, se vacía con dos toques y se suma a mano", async ({ page }) => {
    await alMenu(page);
    const k = await codigo(page, AV);
    const k0 = await codigo(page, { tablas: Array(9).fill(0), flores: 0, dias: 0, cuesta: [], fecha: "2026-11-28" });
    expect(await page.evaluate(([k, k0]) => [agregarAlGrupo("Zoe", k), agregarAlGrupo("  Ana   Lía ", k0), agregarAlGrupo("Émile", k), agregarAlGrupo("zoe", k0), agregarAlGrupo("", k), agregarAlGrupo("Otro", "A222")], [k, k0]))
      .toEqual(["nuevo", "nuevo", "nuevo", "viejo", "", ""]);   // «zoe» llega con un avance más viejo: no pisa el de Zoe
    await page.evaluate(() => mostrarAdultos());
    await expect(page.locator("#grupo-vacio")).toBeHidden();
    const f = await filas(page);
    expect(f.map((x) => x[0])).toEqual(["Ana Lía", "Émile", "Zoe"]);
    expect(f[0].slice(1, 6)).toEqual(["—", "—", "—", "0 de 54", "0 de 14"]);
    await page.click('button[aria-label="Quitar a Émile del grupo"]');
    expect((await filas(page)).map((x) => x[0])).toEqual(["Ana Lía", "Zoe"]);
    // A mano, con el código como se ve bajo el QR.
    await page.click("#grupo-adultos details summary");
    await page.fill("#grupo-nombre", "Íker");
    await page.fill("#grupo-codigo", "mal");
    await page.click("#btn-agregar-grupo");
    await expect(page.locator("#grupo-aviso")).toContainText("Revisa el nombre y el código");
    await expect(page.locator("#grupo-nombre")).toHaveValue("Íker");
    await page.fill("#grupo-codigo", await page.evaluate((k) => avanceALaVista(k).toLowerCase(), k));
    await page.click("#btn-agregar-grupo");
    await expect(page.locator("#grupo-aviso")).toHaveText("Se sumó a Íker al grupo.");
    await expect(page.locator("#grupo-nombre")).toHaveValue("");
    expect((await filas(page)).map((x) => x[0])).toEqual(["Ana Lía", "Íker", "Zoe"]);
    // Vaciar pide un segundo toque.
    await page.click("#btn-vaciar-grupo");
    await expect(page.locator("#btn-vaciar-grupo")).toHaveText("¿Seguro? Tócalo otra vez para vaciarlo");
    expect(await page.evaluate(() => leerGrupo().length)).toBe(3);
    await page.click("#btn-vaciar-grupo");
    await expect(page.locator("#grupo-vacio")).toBeVisible();
    await expect(page.locator("#grupo-acciones")).toBeHidden();
    await expect(page.locator("#grupo-aviso")).toHaveText("El grupo quedó vacío.");
    expect(await page.evaluate(() => almacen.leer("grupo"))).toBe("[]");
  });

  test("es del aparato, no de un jardín: sobrevive a recargar y a borrar jardines; lo guardado dañado se limpia; caben 60", async ({ page }) => {
    await alMenu(page);
    const k = await codigo(page, AV);
    await page.evaluate((k) => agregarAlGrupo("Beto", k), k);
    expect(await page.evaluate(() => localStorage.getItem("jardin:grupo") !== null)).toBe(true);
    await page.evaluate(() => borrarPerfil(perfilActual));
    await page.reload();
    expect(await page.evaluate(() => leerGrupo().map((x) => x.nombre))).toEqual(["Beto"]);
    for (const malo of ["no es json", "{}", '"hola"']) {
      await page.evaluate((m) => localStorage.setItem("jardin:grupo", m), malo);
      expect(await page.evaluate(() => leerGrupo())).toEqual([]);
    }
    await page.evaluate((k) => localStorage.setItem("jardin:grupo", JSON.stringify([{ nombre: "Ana", codigo: k }, { nombre: "ana", codigo: k }, { nombre: "Sin código" }, { nombre: "", codigo: k }, null, { nombre: "Malo", codigo: "A222" }])), k);
    expect(await page.evaluate(() => leerGrupo().map((x) => x.nombre))).toEqual(["Ana"]);
    const r = await page.evaluate((k) => { guardarGrupo([]); const rs = []; for (let i = 1; i <= 61; i++) rs.push(agregarAlGrupo(`E${i}`, k)); return [rs.filter((x) => x === "nuevo").length, rs.at(-1), agregarAlGrupo("E5", k), leerGrupo().length]; }, k);
    expect(r).toEqual([60, "lleno", "actualizado", 60]);
  });

  test("«Imprimir el grupo»: una hoja con la tabla, sin botones, y cuántos son", async ({ page }) => {
    await alMenu(page);
    const k = await codigo(page, AV);
    await page.evaluate((k) => { agregarAlGrupo("Beto", k); agregarAlGrupo("Ana", k); mostrarAdultos(); window.__impresiones = 0; window.print = () => { window.__impresiones++; }; }, k);
    await page.click("#btn-imprimir-grupo");
    const hoja = page.locator("#informe");
    expect(await hoja.locator("h1").textContent()).toBe("Mi grupo en Lumi y las tablas");
    expect(await hoja.locator(".informe-quien").textContent()).toMatch(/^2 estudiantes · /);
    expect(await hoja.locator("thead th").allTextContents()).toEqual(["Nombre", "Tablas que sabe", "A medias", "Le cuestan", "Aprendidas", "Días de práctica", "Al día", "Cambio en aprendidas", "Medición: entrada → salida"]);
    expect(await hoja.locator("tbody tr").count()).toBe(2);
    expect(await hoja.locator("button").count()).toBe(0);
    expect(await page.evaluate(() => [window.__impresiones, document.body.classList.contains("imprimiendo")])).toEqual([1, true]);
    await page.evaluate(() => quitarDelGrupo("Ana"));
    await page.click("#btn-imprimir-grupo");
    expect(await hoja.locator(".informe-quien").textContent()).toMatch(/^1 estudiante · /);
  });

  test("cabe en el teléfono: la tabla se desliza en su recuadro, botones de 44 px y accesible; el QR del avance también", async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await alMenu(page);
    const k = await codigo(page, AV);
    await page.evaluate((k) => { agregarAlGrupo("Maximiliano Alejandro", k); agregarAlGrupo("Ana", k); mostrarAdultos(); document.querySelector("#grupo-adultos details").open = true; }, k);
    const m = await page.evaluate(() => ({
      desborda: document.documentElement.scrollWidth > innerWidth,
      chicos: [...document.querySelectorAll("#grupo-adultos button, #grupo-adultos input, #grupo-adultos summary")].filter((b) => { const r = b.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).length,
      orden: [...document.querySelectorAll("#screen-adultos > section")].map((s) => s.id),
    }));
    expect(m).toEqual({ desborda: false, chicos: 0, orden: ["clase-adultos", "grupo-adultos", "ayuda-adultos", "inicio-adultos", "cuidar"] });
    let axe = await new AxeBuilder({ page }).include("#grupo-adultos").analyze();
    await testInfo.attach("axe-grupo", { body: JSON.stringify(axe.violations, null, 2), contentType: "application/json" });
    expect(axe.violations).toEqual([]);
    await page.evaluate(() => { mostrarProgreso(); abrirQRDeAvance(); });
    const panel = await page.locator("#qr-panel").boundingBox();
    expect(panel.x >= 0 && panel.x + panel.width <= 360 && panel.y >= 0 && panel.y + panel.height <= 740).toBe(true);
    axe = await new AxeBuilder({ page }).include("#qr-fondo").analyze();
    expect(axe.violations).toEqual([]);
  });
});

// --- Varios grupos y el cambio entre dos fechas (Hito 9.4) ---

const cambios = (page) => page.locator("#grupo-lista tbody tr").evaluateAll((trs) => trs.map((tr) => `${tr.children[0].textContent}: ${tr.children[7].textContent}`));

test.describe("el cambio entre dos fechas", () => {
  test("la primera vez no hay con qué comparar; al volver otro día dice cuántas aprendió desde entonces", async ({ page }) => {
    await alMenu(page);
    const k = (flores, fecha) => codigo(page, { ...AV, flores, fecha });
    const [a, b, c, d] = [await k(23, "2026-11-20"), await k(30, "2026-11-27"), await k(31, "2026-11-27"), await k(31, "2026-12-04")];
    await page.evaluate((a) => { agregarAlGrupo("Beto", a); mostrarAdultos(); }, a);
    expect(await cambios(page)).toEqual(["Beto: —"]);
    const larga = (f) => page.evaluate((f) => fechaLarga(f), f);
    await page.evaluate((b) => { agregarAlGrupo("Beto", b); pintarGrupo(); }, b);
    expect(await cambios(page)).toEqual([`Beto: +7 desde el ${await larga("2026-11-20")}`]);
    // Otro avance el mismo día: se pone al día, pero la referencia sigue siendo la del día 20.
    await page.evaluate((c) => { agregarAlGrupo("Beto", c); pintarGrupo(); }, c);
    expect(await cambios(page)).toEqual([`Beto: +8 desde el ${await larga("2026-11-20")}`]);
    // Una semana después, la referencia pasa a ser la del 27; sin cambio, se dice «igual».
    await page.evaluate((d) => { agregarAlGrupo("Beto", d); pintarGrupo(); }, d);
    expect(await cambios(page)).toEqual([`Beto: igual desde el ${await larga("2026-11-27")}`]);
    expect(await page.evaluate(() => leerGrupo())).toEqual([{ nombre: "Beto", codigo: d, grupo: "", antes: c }]);
  });

  test("si bajó, se dice con el signo menos; un avance más viejo que el guardado no se vuelve referencia", async ({ page }) => {
    await alMenu(page);
    const k = (flores, fecha) => codigo(page, { ...AV, flores, fecha });
    const [a, b, viejo] = [await k(30, "2026-11-20"), await k(28, "2026-11-27"), await k(10, "2026-11-01")];
    await page.evaluate(([a, b]) => { agregarAlGrupo("Ana", a); agregarAlGrupo("Ana", b); mostrarAdultos(); }, [a, b]);
    expect(await cambios(page)).toEqual([`Ana: −2 desde el ${await page.evaluate(() => fechaLarga("2026-11-20"))}`]);
    await page.evaluate((v) => agregarAlGrupo("Ana", v), viejo);
    expect(await page.evaluate(() => leerGrupo()[0].antes)).toBe(a);   // la referencia no se mueve hacia atrás
    expect(await page.evaluate(() => [cambioDeAvance({ flores: 5 }, null), cambioDeAvance({ flores: 5 }, { flores: 5, fecha: "2026-11-20" }).startsWith("igual desde el ")])).toEqual(["—", true]);
  });

  test("un «antes» guardado que no es un avance se descarta", async ({ page }) => {
    await alMenu(page);
    const k = await codigo(page, AV);
    await page.evaluate((k) => localStorage.setItem("jardin:grupo", JSON.stringify([{ nombre: "Ana", codigo: k, antes: "A222", grupo: 7 }, { nombre: "Beto", codigo: k, antes: k, grupo: "  3.º   A  " }])), k);
    expect(await page.evaluate(() => leerGrupo())).toEqual([{ nombre: "Ana", codigo: k, grupo: "7" }, { nombre: "Beto", codigo: k, grupo: "3.º A", antes: k }]);
  });
});

test.describe("varios grupos", () => {
  test("los avances se suman al grupo en uso; cada grupo tiene su lista, y se pasa de uno a otro con un toque", async ({ page }) => {
    await alMenu(page);
    const k = await codigo(page, AV);
    await page.evaluate(() => mostrarAdultos());
    await expect(page.locator("#grupo-en-uso")).toHaveValue("");
    await expect(page.locator("#grupo-otros-caja")).toBeHidden();
    await page.fill("#grupo-en-uso", "  3.º   A ");
    await page.locator("#grupo-en-uso").blur();
    expect(await page.evaluate(() => [ajustes.grupo, JSON.parse(almacen.leer("ajustes")).grupo])).toEqual(["3.º A", "3.º A"]);
    await expect(page.locator("#grupo-vacio")).toHaveText("Todavía no hay nadie en el grupo «3.º A».");
    expect(await page.evaluate((k) => [agregarAlGrupo("Ana", k), agregarAlGrupo("Beto", k)], k)).toEqual(["nuevo", "nuevo"]);
    await page.evaluate(() => usarGrupo("3.º B"));
    await expect(page.locator("#grupo-en-uso")).toHaveValue("3.º B");
    // La misma Ana puede estar en dos grupos: son personas distintas.
    expect(await page.evaluate((k) => [agregarAlGrupo("Ana", k), agregarAlGrupo("ana", k)], k)).toEqual(["nuevo", "actualizado"]);
    await page.evaluate(() => pintarGrupo());
    expect((await filas(page)).map((f) => f[0])).toEqual(["Ana"]);   // el nombre queda como se escribió la primera vez
    await expect(page.locator(".btn-otro-grupo")).toHaveText(["3.º A (2)"]);
    await page.click(".btn-otro-grupo");
    expect(await page.evaluate(() => ajustes.grupo)).toBe("3.º A");
    expect((await filas(page)).map((f) => f[0])).toEqual(["Ana", "Beto"]);
    await expect(page.locator(".btn-otro-grupo")).toHaveText(["3.º B (1)"]);
    // Sobrevive a recargar.
    await page.reload();
    await page.click("#screen-welcome button:has-text('A jugar')");
    await page.evaluate(() => mostrarAdultos());
    await expect(page.locator("#grupo-en-uso")).toHaveValue("3.º A");
    expect((await filas(page)).map((f) => f[0])).toEqual(["Ana", "Beto"]);
  });

  test("quitar, vaciar e imprimir tocan solo el grupo en uso; el grupo sin nombre se llama «Sin nombre»", async ({ page }) => {
    await alMenu(page);
    const k = await codigo(page, AV);
    await page.evaluate((k) => { agregarAlGrupo("Suelta", k); usarGrupo("3.º A"); agregarAlGrupo("Ana", k); agregarAlGrupo("Beto", k); usarGrupo("3.º B"); agregarAlGrupo("Ana", k); agregarAlGrupo("Carla", k); mostrarAdultos();
      window.__impresiones = 0; window.print = () => { window.__impresiones++; }; }, k);
    await expect(page.locator(".btn-otro-grupo")).toHaveText(["Sin nombre (1)", "3.º A (2)"]);
    await page.click('button[aria-label="Quitar a Ana del grupo"]');
    expect(await page.evaluate(() => leerGrupo().map((x) => `${x.grupo}/${x.nombre}`))).toEqual(["/Suelta", "3.º A/Ana", "3.º A/Beto", "3.º B/Carla"]);
    await page.click("#btn-imprimir-grupo");
    expect(await page.locator("#informe h1").textContent()).toBe("Grupo 3.º B en Lumi y las tablas");
    expect(await page.locator("#informe .informe-quien").textContent()).toMatch(/^1 estudiante · /);
    expect(await page.locator("#informe footer").textContent()).toContain("«Cambio» compara");
    await page.click("#btn-vaciar-grupo");
    await page.click("#btn-vaciar-grupo");
    expect(await page.evaluate(() => leerGrupo().map((x) => `${x.grupo}/${x.nombre}`))).toEqual(["/Suelta", "3.º A/Ana", "3.º A/Beto"]);
    await page.click('.btn-otro-grupo:has-text("Sin nombre")');
    await expect(page.locator("#grupo-en-uso")).toHaveValue("");
    await page.click("#btn-imprimir-grupo");
    expect(await page.locator("#informe h1").textContent()).toBe("Mi grupo en Lumi y las tablas");
  });

  test("un avance que llega por enlace cae en el grupo en uso; caben 60 por grupo", async ({ page }) => {
    await alMenu(page);
    const k = await codigo(page, AV);
    await page.evaluate(() => usarGrupo("4.º C"));
    await page.goto("about:blank");
    await page.goto(`./#avance=${k}&de=Beto`);
    await expect(page.locator("#grupo-aviso")).toHaveText("Se sumó a Beto al grupo.");
    expect(await page.evaluate(() => leerGrupo())).toEqual([{ nombre: "Beto", codigo: k, grupo: "4.º C" }]);
    const r = await page.evaluate((k) => { let n = 0; for (let i = 0; i < 61; i++) if (agregarAlGrupo(`E${i}`, k) === "nuevo") n++; usarGrupo("Otro"); return [n, delGrupo("4.º C").length, agregarAlGrupo("Nueva", k)]; }, k);
    expect(r).toEqual([59, 60, "nuevo"]);
  });

  test("el campo del grupo cabe en el teléfono, mide 44 px y es accesible", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await alMenu(page);
    const k = await codigo(page, AV);
    await page.evaluate((k) => { agregarAlGrupo("Ana", k); usarGrupo("Un grupo de nombre l"); agregarAlGrupo("Beto", k); usarGrupo("3.º B"); mostrarAdultos(); }, k);
    const m = await page.evaluate(() => ({ desborda: document.documentElement.scrollWidth > innerWidth,
      chicos: [...document.querySelectorAll("#grupo-en-uso, .btn-otro-grupo")].filter((e) => e.getBoundingClientRect().height < 44).length, otros: document.querySelectorAll(".btn-otro-grupo").length }));
    expect(m).toEqual({ desborda: false, chicos: 0, otros: 2 });
    const axe = await new AxeBuilder({ page }).include("#grupo-adultos").analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes[0]?.html.slice(0, 80)}`)).toEqual([]);
  });
});

test("los otros grupos salen por orden alfabético, no por orden de llegada", async ({ page }) => {
  await alMenu(page);
  const k = await codigo(page, AV);
  expect(await page.evaluate((k) => { for (const g of ["4.º B", "2.º A", "3.º C"]) { usarGrupo(g); agregarAlGrupo("Ana", k); } usarGrupo("Otro"); return otrosGrupos().map(([n]) => n); }, k)).toEqual(["2.º A", "3.º C", "4.º B"]);
});

test.describe("con el candado de adultos puesto", () => {
  test.use({ storageState: { cookies: [], origins: [{ origin: "http://localhost:4173", localStorage: [{ name: "jardin:guia", value: "1" }, { name: "jardin:ajustes", value: '{"lista":true,"candado":true,"secciones":{"temas":true,"juegos":true,"avance":true}}' }] }] } });
  test("un enlace de avance no abre la pantalla de adultos: avisa, y se suma cuando entra una persona adulta", async ({ page }) => {
    await page.goto("./");
    const k = await page.evaluate((av) => codigoDeAvance(av), AV);
    const enlace = await page.evaluate((k) => enlaceDeAvance(k, "Ana"), k);
    await page.goto(enlace); await page.reload();
    await page.fill("#player-name", "Leo");
    await page.click("#screen-welcome button:has-text('A jugar')");
    await expect(page.locator("#screen-adultos")).toBeHidden();
    await expect(page.locator("#aviso-clase")).toHaveText("Llegó el avance de Ana. Para sumarlo a tu grupo, entra a «Para las personas adultas».");
    expect(await page.evaluate(() => leerGrupo().length)).toBe(0);
    await page.evaluate(() => mostrarAdultos());   // lo que hace el candado al mantener presionado
    await expect(page.locator("#grupo-aviso")).toHaveText("Se sumó a Ana al grupo.");
    expect(await page.evaluate(() => leerGrupo().map((x) => x.nombre))).toEqual(["Ana"]);
  });
});
