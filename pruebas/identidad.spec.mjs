// La identidad del juego: un nombre, un lema y un objetivo dichos al entrar, y el
// mismo nombre en todo lo que se instala, se comparte o se imprime (docs/ESTILO.md).
import { test, expect } from "@playwright/test";
import { readFile, readdir } from "node:fs/promises";

const NOMBRE = "Lumi y las tablas";
const raiz = (ruta) => new URL(`../${ruta}`, import.meta.url);

test("al entrar se lee el nombre, el lema y qué se va a lograr", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("#screen-welcome h1")).toHaveText(NOMBRE);
  await expect(page.locator("#lema")).toHaveText("Aprende las tablas, crece tu mundo");
  await expect(page.locator("#bienvenida-texto")).toHaveText("Sábete las tablas del 1 al 9. Diez minutos al día.");
  await expect(page.locator("#screen-welcome button.bubble-font").last()).toContainText("¡A jugar!");
  await expect(page).toHaveTitle(NOMBRE);
});

test("«Lumi» es lo más grande del nombre y el botón de entrar es el naranja de la marca", async ({ page }) => {
  await page.goto("./");
  const tam = (sel) => page.locator(sel).evaluate((n) => parseFloat(getComputedStyle(n).fontSize));
  expect(await tam("#screen-welcome h1 .marca-lumi")).toBeGreaterThan(1.5 * await tam("#screen-welcome h1 span:last-child"));
  const fondo = await page.locator("#screen-welcome button.bubble-font").last().evaluate((n) => getComputedStyle(n).backgroundColor);
  expect(fondo).toBe("rgb(194, 65, 12)");
});

test("el aparato lo instala con el nombre nuevo, el color de la marca y a Lumi de icono", async ({ page }) => {
  const m = JSON.parse(await readFile(raiz("manifest.webmanifest"), "utf8"));
  expect(m).toMatchObject({ name: NOMBRE, short_name: "Lumi", theme_color: "#0f766e" });
  await page.goto("./");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#0f766e");
  const icono = await readFile(raiz("iconos/icono.svg"), "utf8");
  expect(icono).toContain('fill="#0f766e"');
  expect(icono).toContain("clipPath");   // el cuerpo de Lumi, no el girasol de antes
  expect(icono).not.toContain("var(");   // un icono no tiene hoja de estilos que resuelva variables
});

test("el nombre de antes no queda en nada de lo que ve quien juega, enseña o recibe la carta", async () => {
  const archivos = ["index.html", "manifest.webmanifest", "presentacion.html", "privacidad.html", "README.md",
    ...(await readdir(raiz("js/"))).map((a) => `js/${a}`),
    ...(await readdir(raiz("docs/"))).filter((a) => a.endsWith(".html")).map((a) => `docs/${a}`)];
  const quedan = [];
  for (const a of archivos) if (/jard[ií]n m[aá]gico/i.test(await readFile(raiz(a), "utf8"))) quedan.push(a);
  expect(quedan).toEqual([]);
});

// El vocabulario (docs/ESTILO.md, «Las palabras»).
test("el lugar de las 54 se llama como el mundo de cada quien, y el perfil es «tu mundo»", async ({ page }) => {
  await page.goto("./");
  await page.fill("#player-name", "Ana");
  await page.click("#screen-welcome button:has-text('A jugar')");
  await expect(page.locator("#display-name")).toHaveText("El mundo de Ana");
  const boton = page.locator('#screen-selector button[onclick="mostrarJardin()"]');
  const lugares = { huerto: "huerto", bosque: "bosque", dinos: "selva", espacio: "cielo", mar: "mar", granja: "granja", desierto: "desierto", flores: "jardín" };
  expect(await page.evaluate(() => Object.fromEntries(Object.entries(MUNDOS).map(([k, m]) => [k, m.lugar])))).toEqual(lugares);
  for (const [clave, lugar] of Object.entries(lugares)) {
    await page.evaluate((c) => { perfilEnUso().mundo = c; aplicarMundo(); actualizarCuentaFlores(); }, clave);
    await expect(boton.locator(".mosaico-titulo")).toHaveText(`Mi ${lugar}`);
    await expect(boton.locator(".mosaico-sub")).toContainText("0 de 54");
  }
  // En el espacio lo que florece son planetas: «estrellas» es solo la moneda del juego.
  await page.evaluate(() => { perfilEnUso().mundo = "espacio"; aplicarMundo(); actualizarCuentaFlores(); });
  await expect(boton.locator(".mosaico-titulo")).toHaveText("Mi cielo");
  await expect(boton.locator(".mosaico-sub")).toHaveText("0 de 54 planetas");
  expect(await page.evaluate(() => Object.values(MUNDOS).filter((m) => /estrella/.test(m.nombreFlor + m.nombreFlores)).length)).toBe(0);
  await page.evaluate(() => { perfilEnUso().mundo = "flores"; aplicarMundo(); actualizarCuentaFlores(); });
  await boton.click();
  await expect(page.locator("#screen-jardin h2")).toHaveText("Mi jardín");   // el último mundo puesto fue el de flores
});

test("ya no se dice «Vivero» ni «Cambiar de jardín», y «jardín» solo queda en nombres propios", async ({ page }) => {
  await page.goto("./");
  const frases = await page.evaluate(async () => {
    const fuentes = [document.body.innerHTML];
    for (const s of document.querySelectorAll("script[src]")) fuentes.push(await (await fetch(s.src)).text());
    // Solo lo que va entre comillas o entre etiquetas: lo que alguien puede llegar a leer.
    const visibles = fuentes.join("\n").split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*|<!--)/.test(l))
      .flatMap((l) => l.match(/[>"`][^<>"`]*(?:[Jj]ardín|[Jj]ardines|[Vv]ivero)[^<>"`]*[<"`]/g) || []);
    // Y el texto suelto de la página (una frase sola en su renglón no va entre comillas ni junto a una etiqueta).
    const pagina = new DOMParser().parseFromString(fuentes[0], "text/html");
    pagina.querySelectorAll("script, style").forEach((n) => n.remove());
    const sueltas = (pagina.body.textContent.match(/[^.!?\n]*(?:[Jj]ardín|[Jj]ardines|[Vv]ivero)[^.!?\n]*/g) || []).map((t) => `>${t.trim()}<`);
    return [...new Set([...visibles, ...sueltas])];
  });
  const permitidas = [/Jardín de flores/, /Jardín de las partes/, /Jardín de las tablas/, /un jardín/, /En el jardín hay \$\{a\} macetas/, /lugar: "jardín"/,
    /^"[\w#-]*(jardin|vivero)[\w-]*(\(\))?"$/i, /^"jardín"$/, /vivero-texto/];   // identificadores y el nombre del lugar del mundo de flores
  const sobran = frases.filter((f) => !permitidas.some((p) => p.test(f)));
  expect(sobran).toEqual([]);
});

// Los verbos de cada mundo (docs/ESTILO.md).
test("cada mundo dice con sus palabras qué pasa al saber, olvidar y repasar", async ({ page }) => {
  await page.goto("./");
  await page.fill("#player-name", "Ana");
  await page.click("#screen-welcome button:has-text('A jugar')");
  const en = (clave) => page.evaluate((c) => {
    perfilEnUso().mundo = c; aplicarMundo(); actualizarCuentaFlores();
    return { nuevo: document.querySelector(".dice-nuevo").textContent, olvidado: document.querySelector(".dice-olvidado").textContent,
      una: consejoDelJardin({ casi: 0, practica: 0, nuevo: 0 }, 1), dos: consejoDelJardin({ casi: 0, practica: 0, nuevo: 0 }, 2), casi: consejoDelJardin({ casi: 1 }, 0) };
  }, clave);
  expect(await en("dinos")).toEqual({ nuevo: "Por encontrar", olvidado: "Dormido: despiértalo repasándolo",
    una: "Un dinosaurio se duerme: repasa su multiplicación en «Practicar lo que me falta» y despertará.",
    dos: "2 dinosaurios se duermen: repasa sus multiplicaciones en «Practicar lo que me falta» y despertarán.",
    casi: "Lo que está casi será un dinosaurio cuando lo escribas rápido otro día." });
  expect(await en("espacio")).toMatchObject({ nuevo: "Por descubrir", olvidado: "Apagado: enciéndelo repasándolo", una: expect.stringContaining("Un planeta se apaga") });
  expect(await en("flores")).toMatchObject({ nuevo: "Por sembrar", olvidado: "Marchita: riégala repasándola", una: expect.stringContaining("Una flor se marchita"), casi: expect.stringContaining("florecerá") });
  expect(await en("huerto")).toMatchObject({ olvidado: "Seca: riégala repasándola", una: expect.stringContaining("Una cosecha se seca") });
});

test("todos los mundos traen todas sus palabras, y solo los de plantas riegan, siembran o se marchitan", async ({ page }) => {
  await page.goto("./");
  const mundos = await page.evaluate(() => Object.fromEntries(Object.entries(MUNDOS).map(([k, m]) => [k, m.dice])));
  const campos = ["un", "ya", "yaPl", "sera", "seran", "olvida", "olvidan", "vuelve", "vuelven", "olvidado", "cuidalo", "cuidar", "cuidaste", "nuevo", "marca"];
  for (const [clave, dice] of Object.entries(mundos)) {
    expect(Object.keys(dice).sort(), clave).toEqual([...campos].sort());
    for (const c of campos) expect(dice[c], `${clave}.${c}`).toMatch(/\S/);
    if (!["huerto", "bosque", "desierto", "flores"].includes(clave)) expect(Object.values(dice).join(" "), clave).not.toMatch(/rieg|riég|regar|regaste|sembr|marchit|florec/i);
  }
});

// Cómo crece una tabla entera en cada mundo (docs/ESTILO.md).
test("la tabla crece como su mundo: arbolito en el huerto, estrella en el cielo, pollito en la granja", async ({ page }) => {
  await page.goto("./");
  await page.fill("#player-name", "Ana");
  await page.click("#screen-welcome button:has-text('A jugar')");
  const en = (clave) => page.evaluate((c) => {
    perfilEnUso().mundo = c; aplicarMundo(); actualizarCuentaFlores(); pintarLeyendaEstatus();
    const forma = (e, m) => svgEstatus(e, m).replace(/fill="[^"]*"|stroke="[^"]*"/g, "");
    return { nombres: ESTATUS.map((e) => unEstatus(e)), leyenda: [...document.querySelectorAll("#estatus-leyenda li")].map((li) => li.textContent.trim()),
      sube: textoSubidas([{ tabla: 7, estatus: "arbol" }]), aventura: document.querySelector(".dice-estatus2").textContent,
      distintos: new Set(ESTATUS.map((e) => forma(e))).size, comoPlantas: ESTATUS.filter((e) => forma(e) === forma(e, "huerto")).length };
  }, clave);
  expect(await en("huerto")).toEqual({ nombres: ["una semilla", "un arbolito", "un árbol", "un árbol con frutos"],
    leyenda: ["Semilla: la empezaste", "Arbolito: te la sabes", "Árbol: te la sabes toda", "Árbol con frutos: y no la olvidas"],
    sube: "¡Tu tabla del 7 ya es un árbol!", aventura: "arbolito", distintos: 4, comoPlantas: 4 });
  expect(await en("espacio")).toEqual({ nombres: ["una chispa", "una estrella", "un sol", "un sol con planetas"],
    leyenda: ["Chispa: la empezaste", "Estrella: te la sabes", "Sol: te la sabes toda", "Sol con planetas: y no la olvidas"],
    sube: "¡Tu tabla del 7 ya es un sol!", aventura: "estrella", distintos: 4, comoPlantas: 0 });
  for (const [m, tercero] of [["dinos", "un dinosaurio grande"], ["mar", "un delfín"], ["granja", "una gallina"]]) {
    const r = await en(m);
    expect(r.nombres[2], m).toBe(tercero);
    expect([r.distintos, r.comoPlantas], m).toEqual([4, 0]);
  }
  expect(await page.evaluate(() => ["bosque", "desierto", "flores"].map((m) => MUNDOS[m].crece === MUNDOS.huerto.crece))).toEqual([true, true, true]);
});

// La entrada corta: el botón no puede quedar debajo de tres listas de opciones.
test("en un teléfono, «¡A jugar!» se ve sin desplazarse y va antes de elegir mundo, personaje y modo", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  const boton = page.locator("#screen-welcome button.bubble-font").last();
  await expect(boton).toBeInViewport({ ratio: 1 });
  const orden = await page.evaluate(() => {
    const b = [...document.querySelectorAll("#screen-welcome button.bubble-font")].at(-1);
    return [...document.querySelectorAll("#screen-welcome fieldset")].map((f) => !!(b.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING));
  });
  expect(orden).toEqual([true, true, true]);
  await expect(page.locator("#elige-si-quieres")).toContainText("También se puede cambiar después");
  // Y elegir sigue funcionando desde ahí mismo.
  await page.locator('#screen-welcome .elegir-mundo label:has(input[value="espacio"])').click();
  await boton.click();
  expect(await page.evaluate(() => perfilEnUso().mundo)).toBe("espacio");
});

test("el diploma dibuja lo que crece en el mundo de quien lo recibe, no siempre flores", async ({ page }) => {
  await page.goto("./");
  await page.fill("#player-name", "Ana");
  await page.click("#screen-welcome button:has-text('A jugar')");
  const mundos = await page.evaluate(() => { sembrarJardinDeEjemplo(); cargarPerfilActual();
    return ["dinos", "flores"].map((m) => { const p = { ...perfilEnUso(), mundo: m }; return [...armarDiploma(p)[0].querySelectorAll(".diploma-flores svg")].map((s) => s.dataset.mundo); }); });
  expect(mundos[0].length).toBeGreaterThan(0);
  expect(new Set(mundos[0])).toEqual(new Set(["dinos"]));
  expect(new Set(mundos[1])).toEqual(new Set(["flores"]));
});

// El método, a la vista: descubrir, practicar, recordar.
test("cada tabla enseña en cuál de sus tres pasos va, y el informe lo explica en las palabras del mundo", async ({ page }) => {
  await page.goto("./");
  await page.fill("#player-name", "Ana");
  await page.click("#screen-welcome button:has-text('A jugar')");
  const r = await page.evaluate(() => {
    descubiertas = [];
    const paso = (estatus, vista) => { descubiertas = vista ? [9] : []; return pasosHechos(9, estatus); };
    const sueltos = [paso("", false), paso("", true), paso("semilla", true), paso("arbolito", true), paso("arbol", true), paso("frutos", true)];
    sembrarJardinDeEjemplo(); cargarPerfilActual(); perfilEnUso().mundo = "espacio"; aplicarMundo(); mostrarJardin();
    const bancales = [...document.querySelectorAll("#jardin-bancales section")].map((s) => {
      const ol = s.querySelector(".pasos-tabla");
      return { estatus: s.dataset.estatus, hechos: Number(ol.dataset.hechos), marcas: [...ol.children].map((li) => li.className || "-").join(" "), nombre: ol.getAttribute("aria-label"), texto: ol.textContent };
    });
    return { sueltos, bancales, explica: document.getElementById("metodo-explica").textContent };
  });
  expect(r.sueltos).toEqual([0, 1, 1, 2, 3, 3]);
  expect(r.explica).toContain("Descubrir (ves cómo se arma), Practicar (la juegas hasta sabértela) y Recordar");
  expect(r.bancales).toHaveLength(9);
  for (const b of r.bancales) {
    expect(b.hechos, b.nombre).toBe({ arbol: 3, frutos: 3, arbolito: 2 }[b.estatus] ?? b.hechos);
    expect(b.marcas).toBe(["ahora - -", "hecho ahora -", "hecho hecho ahora", "hecho hecho hecho"][b.hechos]);
    expect(b.texto.replace(/✓ /g, "")).toBe("DescubrirPracticarRecordar");
  }
  // El jardín de ejemplo trae tablas en pasos distintos: si todas dijeran lo mismo, la marca no enseñaría nada.
  expect(new Set(r.bancales.map((b) => b.hechos)).size).toBeGreaterThan(1);
  expect(r.bancales.find((b) => b.hechos === 2)?.nombre ?? "ahora toca recordar").toContain("ahora toca recordar");

  // El informe, para quien acompaña.
  const nota = (mundo) => page.evaluate((m) => { const p = { ...perfilEnUso(), mundo: m };
    return armarInforme(p).map((x) => x.textContent).join(" ").match(/Cada tabla, en tres pasos: descubrirla[^.]*\.( En su mundo[^.]*\.)?/)?.[0] ?? ""; }, mundo);
  expect(await nota("espacio")).toBe("Cada tabla, en tres pasos: descubrirla (semilla), practicarla (arbolito) y recordarla en días distintos (árbol). En su mundo (Espacio) las ve como chispa, estrella, sol y sol con planetas.");
  expect(await nota("huerto")).toBe("Cada tabla, en tres pasos: descubrirla (semilla), practicarla (arbolito) y recordarla en días distintos (árbol).");
});

test("en el menú, cada tabla trae sus pasos en tres puntos: en el lugar de las tablas, en la Expedición y en el menú en lista", async ({ page }) => {
  await page.goto("./");
  await page.fill("#player-name", "Ana");
  await page.click("#screen-welcome button:has-text('A jugar')");
  const puntos = (raiz) => page.evaluate((r) => [...document.querySelectorAll(`${r} .pasos-menu`)].map((c) => ({ hechos: Number(c.dataset.hechos),
    puntos: [...c.querySelectorAll(".punto-paso")].map((p) => p.className.replace("punto-paso", "").trim() || "-").join(" ") })), raiz);
  const MARCAS = ["ahora - -", "hecho ahora -", "hecho hecho ahora", "hecho hecho hecho"];

  // En el menú de serie (el mundo), las tablas se eligen en su lugar: antes de jugar, todas piden descubrir.
  await page.evaluate(() => abrirModulo("huerto"));
  const nuevas = page.locator("#grid-tablas-container button");
  await expect(nuevas).toHaveCount(9);
  await expect(nuevas.first()).toHaveAccessibleName(/^Tabla del 1 , ahora toca descubrir( 1)?$/);
  expect((await puntos("#grid-tablas-container"))[0]).toEqual({ hechos: 0, puntos: "ahora - -" });

  // Con lo jugado, cada una dice su paso; sale de la misma cuenta que los bancales.
  await page.evaluate(() => { irAlInicio(); sembrarJardinDeEjemplo(); cargarPerfilActual(); mostrarPantalla("screen-selector"); abrirModulo("huerto"); });
  const esperado = await page.evaluate(() => [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => pasosHechos(n)));
  expect(new Set(esperado).size).toBeGreaterThan(1);
  const enLugar = await puntos("#grid-tablas-container");
  expect(enLugar.map((d) => d.hechos)).toEqual(esperado);
  for (const d of enLugar) expect(d.puntos).toBe(MARCAS[d.hechos]);

  // La Expedición: si su primera parada es una tabla, lleva sus puntos; si no, nada.
  await page.evaluate(() => { irAlInicio(); ajustes.lista = false; aplicarAjustes(); pintarExpedicion(); });   // las pruebas arrancan con el menú en lista
  const parada = await page.evaluate(() => paradaUno());
  const exp = await puntos("#expedicion-pasos");
  if (parada.tipo === "tabla") expect(exp).toEqual([{ hechos: esperado[parada.tabla - 1], puntos: MARCAS[esperado[parada.tabla - 1]] }]);
  else expect(exp).toEqual([]);
  expect(await page.evaluate(() => { const real = siguientePaso; siguientePaso = () => ({ tipo: "logica", que: "Un reto de lógica", cara: "contenta" }); pintarExpedicion(); const vacio = document.getElementById("expedicion-pasos").innerHTML; siguientePaso = real; pintarExpedicion(); return vacio; })).toBe("");

  // El menú en lista (un ajuste) tiene la cuadrícula de tablas: también con sus puntos, repintados al volver.
  await page.evaluate(() => { ajustes.lista = true; aplicarAjustes(); mostrarPantalla("screen-selector"); });
  await page.click('#modulos-lista [data-modulo="huerto"]');   // en la lista, las tablas también están en su módulo
  const enLista = await puntos("#grid-tablas-container");
  expect(enLista.map((d) => d.hechos)).toEqual(esperado);
  await expect(page.locator("#pasos-menu-leyenda")).toBeVisible();
  await expect(page.locator("#grid-tablas-container button").first()).toHaveAccessibleName(/^Tabla del 1 , (ahora toca \w+|los tres pasos, hechos)( 1)?$/);
});

test("los puntos de los pasos se distinguen (3:1) sobre todos los botones de colores y sobre blanco", async ({ page }) => {
  await page.goto("./");
  const r = await page.evaluate(() => {
    const rgb = (t) => t.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
    const lum = ([r, g, b]) => [r, g, b].map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }).reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0);
    const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
    // Los fondos reales: los dos colores del degradado de cada botón de tabla, y el blanco del lugar de las tablas.
    const fondos = [...document.querySelectorAll("#grid-tablas-container button")]
      .flatMap((b) => (getComputedStyle(b).backgroundImage.match(/rgba?\([^)]*\)/g) || []).map(rgb))
      .concat([[255, 255, 255]]);
    if (fondos.length < 19) return { error: `solo ${fondos.length} colores de fondo leídos` };
    return Object.fromEntries(["", "hecho", "ahora"].map((clase) => {
      const p = document.createElement("span"); p.className = `punto-paso ${clase}`; document.body.append(p);
      const borde = rgb(getComputedStyle(p).borderTopColor); p.remove();
      return [clase || "pendiente", Math.min(...fondos.map((f) => contraste(borde, f)))];
    }));
  });
  expect(r.error).toBeUndefined();
  for (const [estado, peor] of Object.entries(r)) expect(peor, estado).toBeGreaterThanOrEqual(3);
});
