// La Aventura: un animalito con su varita contra enemigos con operaciones.
// El bucle de animación se apaga (aventura.manual) y el tiempo se avanza a
// mano con aventuraPaso(ms): así las pruebas no dependen de la velocidad.
import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-11-14T12:00:00"));
});

async function alMapa(page, nombre = "Leo") {
  await page.goto("./");
  await page.fill("#player-name", nombre);
  await page.click("#screen-welcome button:has-text('Comenzar')");
  await page.click("#screen-selector >> text=La Aventura");
  await expect(page.locator("#screen-aventura")).toBeVisible();
  await page.evaluate(() => { aventura.manual = true; });
}

/** Vence a todos los enemigos del nivel respondiendo bien. */
async function ganarNivel(page) {
  await page.evaluate(() => {
    for (let i = 0; i < 200 && !aventura.terminado; i++) {
      const e = enemigoObjetivo();
      if (e) responderAventura(e.op.respuesta);
      else aventuraPaso(aventura.config.cruce * 1000);
    }
  });
}

test("el menú lleva a la aventura: 6 mundos, solo el primer nivel abierto, y el héroe se elige", async ({ page }) => {
  await alMapa(page);
  await expect(page.locator(".mundo-aventura")).toHaveCount(6);
  await expect(page.locator(".btn-nivel:not([disabled])")).toHaveCount(1);
  await expect(page.locator('.btn-nivel[data-nivel="0-0"]')).toBeEnabled();
  await expect(page.locator("#screen-aventura .elegir-heroe input")).toHaveCount(8);
  await expect(page.locator('#screen-aventura input[value="🐱"]')).toBeChecked();
  await page.click('#screen-aventura .elegir-heroe label:has(input[value="🐶"])');
  await page.reload();
  expect(await page.evaluate(() => aventuraGuardada.heroe)).toBe("🐶");
});

test("cada mundo trae sus retos, de menos a más difícil", async ({ page }) => {
  await page.goto("./");
  const r = await page.evaluate(() => {
    const muestra = (m) => Array.from({ length: 200 }, () => operacionAventura(m));
    const t0 = muestra(0).every((o) => [o.a, o.b].some((x) => [2, 5].includes(x)) && o.respuesta === o.a * o.b && o.texto.includes("×"));
    const t2 = muestra(2).every((o) => [o.a, o.b].some((x) => [7, 8, 9].includes(x)));
    const div = muestra(4).every((o) => o.texto.includes("÷") && Number(o.texto.split(" ÷ ")[0]) / Number(o.texto.split(" ÷ ")[1]) === o.respuesta);
    const frac = muestra(5).every((o) => /^\d\/\d de \d+$/.test(o.texto) && o.respuesta === o.m * o.b);
    const cruces = AVENTURA_MUNDOS.map((m, i) => [configNivel(i, 0).cruce, configNivel(i, 2).cruce]);
    return { t0, t2, div, frac, masRapido: cruces.every(([a, b]) => b < a), enemigos: [0, 1, 2].map((n) => configNivel(0, n).enemigos) };
  });
  expect(r).toEqual({ t0: true, t2: true, div: true, frac: true, masRapido: true, enemigos: [6, 8, 10] });
});

test("responder bien vence al enemigo y da puntos; mal, no lo vence y rompe la racha", async ({ page }) => {
  await alMapa(page);
  await page.click('.btn-nivel[data-nivel="0-0"]');
  await expect(page.locator("#screen-aventura-juego")).toBeVisible();
  await expect(page.locator("#arena .enemigo")).toHaveCount(1);
  const op = await page.evaluate(() => enemigoObjetivo().op);
  await expect(page.locator("#aventura-objetivo")).toHaveText(`Más cerca: ${op.texto}`);
  expect(await page.evaluate((v) => responderAventura(v), op.respuesta + 1)).toBe(false);
  await expect(page.locator("#aventura-mensaje")).toContainText(`${op.respuesta + 1} no vence a ningún enemigo`);
  expect(await page.evaluate((v) => [responderAventura(v), aventura.enemigos.length, aventura.puntos > 0, aventura.racha], op.respuesta))
    .toEqual([true, 0, true, 1]);
  expect(await page.evaluate(() => Object.keys(hechos).length)).toBe(0);   // no toca el jardín
});

test("con el teclado de la pantalla y con el físico", async ({ page }, testInfo) => {
  await alMapa(page);
  await page.click('.btn-nivel[data-nivel="0-0"]');
  let op = await page.evaluate(() => enemigoObjetivo().op);
  for (const d of String(op.respuesta)) await page.click(`#aventura-teclado [data-digito="${d}"]`);
  await expect(page.locator("#aventura-escrito")).toHaveText(String(op.respuesta));
  await page.click("#aventura-lanzar");
  expect(await page.evaluate(() => aventura.puntos)).toBeGreaterThan(0);
  if (testInfo.project.name === "escritorio") {
    await page.evaluate(() => aventuraPaso(aventura.config.cruce * 1000));
    op = await page.evaluate(() => enemigoObjetivo().op);
    for (const d of String(op.respuesta)) await page.keyboard.press(d);
    await page.keyboard.press("Enter");
    expect(await page.evaluate((id) => aventura.enemigos.some((e) => e.op === id), op)).toBe(false);
    await page.keyboard.press("Escape");
    await expect(page.locator("#screen-aventura")).toBeVisible();
    expect(await page.evaluate(() => aventura.activo)).toBe(false);   // el nivel no sigue de fondo
  }
});

test("si un enemigo llega, se pierde un corazón, se ve la respuesta y vuelve; sin corazones, «¡Casi!»", async ({ page }) => {
  await alMapa(page);
  await page.click('.btn-nivel[data-nivel="0-0"]');
  const op = await page.evaluate(() => enemigoObjetivo().op);
  await page.evaluate(() => { for (let i = 0; i < 400 && aventura.corazones === 3; i++) aventuraPaso(100); });
  expect(await page.evaluate(() => [aventura.corazones, aventura.pendientes.length])).toEqual([2, 1]);
  await expect(page.locator("#aventura-mensaje")).toHaveText(`¡Uy! ${op.texto} = ${op.respuesta}`);
  await expect(page.locator("#nivel-corazones")).toHaveAttribute("aria-label", "2 de 3 corazones");
  await page.evaluate(() => { for (let i = 0; i < 3000 && !aventura.terminado; i++) aventuraPaso(100); });
  await expect(page.locator("#arena-fin")).toBeVisible();
  await expect(page.locator("#fin-titulo")).toHaveText("¡Casi!");
  await expect(page.locator("#btn-fin-siguiente")).toBeHidden();
  expect(await page.evaluate(() => aventuraGuardada.alcanzado)).toBe(0);
});

test("ganar un nivel: estrellas, récord, se abre el siguiente y se recuerda", async ({ page }) => {
  await alMapa(page);
  await page.click('.btn-nivel[data-nivel="0-0"]');
  await ganarNivel(page);
  await expect(page.locator("#fin-titulo")).toHaveText("¡Nivel superado!");
  await expect(page.locator("#fin-estrellas")).toHaveAttribute("aria-label", "3 de 3 estrellas");
  await expect(page.locator("#fin-texto")).toContainText("¡Nuevo récord en este nivel!");
  const pts = await page.evaluate(() => aventura.puntos);
  await page.reload();
  await page.click(".btn-perfil");
  await page.click("#screen-selector >> text=La Aventura");
  await expect(page.locator('.btn-nivel[data-nivel="0-1"]')).toBeEnabled();
  await expect(page.locator("#aventura-resumen")).toContainText(`Puntaje: ${pts} · Estrellas de nivel: 3 de 72`);
  await expect(page.locator("#aventura-menu-resumen")).toHaveCount(1);
});

test("el jefe necesita varias respuestas, y vencerlo deja llegar al siguiente mundo", async ({ page }) => {
  await alMapa(page);
  await page.evaluate(() => { aventuraGuardada.alcanzado = 3; guardarAventura(); pintarAventura(); });
  await page.click('.btn-nivel[data-nivel="0-3"]');
  // Primero los enemigos normales…
  await page.evaluate(() => {
    for (let i = 0; i < 100 && !aventura.jefeSalio; i++) {
      const e = enemigoObjetivo();
      if (e && !e.jefe) responderAventura(e.op.respuesta); else aventuraPaso(aventura.config.cruce * 1000);
    }
  });
  await expect(page.locator(".enemigo.jefe")).toHaveCount(1);
  await expect(page.locator("#aventura-objetivo")).toContainText("El jefe:");
  const golpes = await page.evaluate(() => {
    let n = 0;
    for (let i = 0; i < 20 && !aventura.terminado; i++) {
      const e = enemigoObjetivo();
      if (e) { if (e.jefe) n++; responderAventura(e.op.respuesta); } else aventuraPaso(500);
    }
    return n;
  });
  expect(golpes).toBe(6);
  await expect(page.locator("#fin-titulo")).toHaveText("¡Venciste al jefe!");   // el mundo 2 aún pide sus tablas: no se anuncia que se abre
  expect(await page.evaluate(() => aventuraGuardada.alcanzado)).toBe(4);
});

test("en «elegir», cuatro respuestas para el enemigo más cercano", async ({ page }) => {
  await alMapa(page);
  await page.click('.btn-nivel[data-nivel="0-0"]');
  await page.click('#modos-aventura [data-modo="elegir"]');
  await expect(page.locator("#aventura-opciones .opcion-aventura")).toHaveCount(4);
  await expect(page.locator("#aventura-teclado")).toBeHidden();
  const r = await page.evaluate(() => enemigoObjetivo().op.respuesta);
  await page.click(`.opcion-aventura[data-valor="${r}"]`);
  expect(await page.evaluate(() => aventura.enemigos.length)).toBe(0);
  expect(await page.evaluate(() => aventuraGuardada.modo)).toBe("elegir");   // se recuerda
});

test("compartir: una imagen PNG con el puntaje del jugador", async ({ page }) => {
  await alMapa(page, "Ana");
  await page.click('.btn-nivel[data-nivel="0-0"]');
  await ganarNivel(page);
  await page.click("#arena-fin >> text=Mapa");
  const [descarga] = await Promise.all([page.waitForEvent("download"), page.click("#btn-compartir")]);
  expect(descarga.suggestedFilename()).toBe("aventura-ana-2026-11-14.png");
  const ruta = join(tmpdir(), `tarjeta-${Date.now()}.png`);
  await descarga.saveAs(ruta);
  const png = await readFile(ruta);
  expect(png.subarray(1, 4).toString()).toBe("PNG");
  expect(png.length).toBeGreaterThan(20000);
  await expect(page.locator("#aviso-compartir")).toContainText("Se descargó la imagen");
});

test("la vista para adultos dice cómo va en la aventura; la copia la incluye; lo dañado no rompe", async ({ page }) => {
  await alMapa(page);
  await page.click('.btn-nivel[data-nivel="0-0"]');
  await ganarNivel(page);
  await page.click("#arena-fin >> text=Mapa");
  await page.click("#screen-aventura button:has-text('Menú')");
  await page.click("#screen-selector >> text=Para las personas adultas");
  await expect(page.locator(".adulto-aventura")).toContainText("La Aventura:");
  await expect(page.locator(".adulto-aventura")).toContainText("3 estrellas; va en el mundo 1 (tablas del 2 y del 5).");
  expect(await page.evaluate(() => Object.keys(armarCopia().datos[perfilActual]))).toContain("aventura");
  const r = await page.evaluate(() => {
    almacen.guardar("aventura", JSON.stringify({ heroe: "<b>", alcanzado: 999, estrellas: { "0-0": 9, "x": 1, "1-1": 2 }, mejores: { "0-0": -5, "2-3": 40 } }));
    cargarAventura();
    return aventuraGuardada;
  });
  expect(r).toEqual({ heroe: "🐱", alcanzado: 23, estrellas: { "1-1": 2 }, mejores: { "2-3": 40 }, modo: "teclear", sinPrisa: false });
});

test("la operación que llegó al héroe vuelve tras dos enemigos más", async ({ page }) => {
  await alMapa(page);
  await page.click('.btn-nivel[data-nivel="0-0"]');
  const r = await page.evaluate(() => {
    const llego = enemigoObjetivo();
    enemigoLlega(llego);
    const salen = [];
    for (let i = 0; i < 3; i++) {
      aparecerEnemigo();
      const nuevo = aventura.enemigos.at(-1);
      salen.push(nuevo.op === llego.op);
      responderAventura(nuevo.op.respuesta);
    }
    return salen;
  });
  expect(r).toEqual([false, false, true]);
});

// --- Sin prisa ---

test("«Sin prisa» se enciende en el mapa, se recuerda y lo dice el nivel", async ({ page }) => {
  await alMapa(page);
  const boton = page.locator("#btn-sin-prisa");
  await expect(boton).toHaveAttribute("aria-pressed", "false");
  await expect(boton).toContainText("Sin prisa: No");
  await boton.click();
  await expect(boton).toHaveAttribute("aria-pressed", "true");
  await expect(boton).toContainText("Sin prisa: Sí");
  expect(await page.evaluate(() => { cargarAventura(); return aventuraGuardada.sinPrisa; })).toBe(true);
  await page.click('.btn-nivel[data-nivel="0-0"]');
  await expect(page.locator("#nivel-titulo")).toHaveText("El huerto de los brócolis · Nivel 1 · 🐢 Sin prisa");
});

test("sin prisa: la mitad de velocidad y como mucho dos a la vez", async ({ page }) => {
  await alMapa(page);
  const r = await page.evaluate(() => {
    const normal = configNivel(0, 2);
    aventuraGuardada.sinPrisa = true;
    const lento = configNivel(0, 2);
    return { normal, lento };
  });
  expect(r.lento.cruce).toBeCloseTo(r.normal.cruce * 2);
  expect(r.normal.simultaneos).toBe(3);
  expect(r.lento.simultaneos).toBe(2);
  expect(r.lento.sinPrisa).toBe(true);
});

test("sin prisa: los enemigos se paran antes de llegar y esperan; no se pierden corazones", async ({ page }) => {
  await alMapa(page);
  await page.click("#btn-sin-prisa");
  await page.click('.btn-nivel[data-nivel="0-0"]');
  const r = await page.evaluate(() => {
    for (let i = 0; i < 120; i++) aventuraPaso(500);   // un minuto sin responder
    return {
      corazones: aventura.corazones,
      terminado: aventura.terminado,
      vivos: aventura.enemigos.length,
      // Por lado, de cerca a lejos: 0,22 el primero y 0,36 el de detrás (hacen fila).
      distancias: ["izq", "der"].map((l) => aventura.enemigos.filter((e) => e.lado === l)
        .map((e) => Math.round(Math.abs(e.x - 0.5) * 100) / 100).sort()).every((d) => d.every((x, i) => x === [0.22, 0.36][i])),
      esperan: aventura.enemigos.every((e) => e.el.classList.contains("esperando")),
    };
  });
  expect(r).toEqual({ corazones: 3, terminado: false, vivos: 2, distancias: true, esperan: true });
  // Responder sigue venciendo, sin premio por rapidez: 10 puntos el primero.
  const pts = await page.evaluate(() => { responderAventura(enemigoObjetivo().op.respuesta); return aventura.puntos; });
  expect(pts).toBe(10);
});

test("sin prisa: el nivel y el jefe se ganan igual, y cuentan para avanzar", async ({ page }) => {
  await alMapa(page);
  await page.click("#btn-sin-prisa");
  await page.evaluate(() => { aventuraGuardada.alcanzado = 3; pintarAventura(); });
  await page.click('.btn-nivel[data-nivel="0-3"]');
  const r = await page.evaluate(() => {
    let jefeEspero = false;
    for (let i = 0; i < 400 && !aventura.terminado; i++) {
      const e = enemigoObjetivo();
      if (e && e.jefe && !jefeEspero) {
        for (let k = 0; k < 60; k++) aventuraPaso(500);   // el jefe también espera
        jefeEspero = e.esperando === true && aventura.corazones === 3;
      }
      if (e) responderAventura(e.op.respuesta); else aventuraPaso(aventura.config.cruce * 500);
    }
    return { jefeEspero, terminado: aventura.terminado, alcanzado: aventuraGuardada.alcanzado, estrellas: aventuraGuardada.estrellas["0-3"] };
  });
  expect(r).toEqual({ jefeEspero: true, terminado: true, alcanzado: 4, estrellas: 3 });
  await expect(page.locator("#fin-titulo")).toHaveText("¡Venciste al jefe!");   // el mundo 2 aún pide sus tablas: no se anuncia que se abre
});

test("sin «sin prisa», el enemigo sí llega y quita un corazón", async ({ page }) => {
  await alMapa(page);
  await page.click('.btn-nivel[data-nivel="0-0"]');
  const corazones = await page.evaluate(() => { for (let i = 0; i < 120; i++) aventuraPaso(500); return aventura.corazones; });
  expect(corazones).toBeLessThan(3);
});

test("la vista para adultos dice si juega sin prisa", async ({ page }) => {
  await alMapa(page);
  await page.click("#btn-sin-prisa");
  await page.click('.btn-nivel[data-nivel="0-0"]');
  await ganarNivel(page);
  await page.click("#arena-fin >> text=Mapa");
  await page.click("#screen-aventura button:has-text('Menú')");
  await page.click("#screen-selector >> text=Para las personas adultas");
  await expect(page.locator(".adulto-aventura")).toContainText("Juega con «Sin prisa»: los enemigos esperan su respuesta.");
});

test("sin prisa: dos del mismo lado hacen fila, y el de detrás avanza al vencer al primero", async ({ page }) => {
  await alMapa(page);
  await page.click("#btn-sin-prisa");
  await page.evaluate(() => { Math.random = () => 0.1; });   // todos entran por la izquierda
  await page.click('.btn-nivel[data-nivel="0-0"]');
  const r = await page.evaluate(() => {
    for (let i = 0; i < 120; i++) aventuraPaso(500);
    const antes = aventura.enemigos.map((e) => Math.round(Math.abs(e.x - 0.5) * 100) / 100).sort();
    const primero = aventura.enemigos.reduce((m, e) => (Math.abs(e.x - 0.5) < Math.abs(m.x - 0.5) ? m = e : m));
    responderAventura(primero.op.respuesta, primero);
    const queda = aventura.enemigos.find((e) => e !== primero);
    for (let i = 0; i < 4; i++) aventuraPaso(500);   // poco tiempo: aún no sale otro
    return { antes, despues: Math.round(Math.abs(queda.x - 0.5) * 100) / 100 };
  });
  expect(r.antes).toEqual([0.22, 0.36]);
  expect(r.despues).toBeLessThan(0.36);
});

// --- Un fallo que encontró una niña jugando (1 de diciembre de 2026) ---
// Venció al jefe del mundo 1; el juego dijo «Se abre el mundo 2» y ofreció «Siguiente nivel»,
// pero el mundo 2 pide saberse las tablas del 3, del 4 y del 6: el botón no hacía nada.

/** Gana el nivel en curso sin jugarlo. */
const vencerNivel = (page, mundo, nivel) => page.evaluate(([m, n]) => {
  aventuraGuardada.alcanzado = Math.max(aventuraGuardada.alcanzado, m * NIVELES_POR_MUNDO + n);
  if (n > 0 || m > 0) aventuraGuardada.estrellas[claveNivel(m, Math.max(0, n - 1))] = 3;
  aventuraGuardada.estrellas[claveNivel(m, 0)] = 3;
  empezarNivel(m, n); aventura.corazones = 3; aventura.puntos = 185; terminarNivel(true);
}, [mundo, nivel]);
const saberLaTabla = (page, n) => page.evaluate((n) => {
  for (let b = 1; b <= 10; b++) hechos[claveHecho(n, b)] = [{ d: fechaMenos(hoy(), 2), m: "e", ok: 1, ms: 2000 }, { d: fechaMenos(hoy(), 1), m: "e", ok: 1, ms: 2000 }];
  guardarHechos();
}, n);
async function aLaAventura(page) {
  await page.goto("./");
  await page.fill("#player-name", "Ana");
  await page.evaluate(() => almacen.guardar("diagnostico", "saltado"));
  await page.click("#screen-welcome button:has-text('Comenzar')");
  await page.evaluate(() => mostrarAventura());
}

test("al vencer al jefe sin saber las tablas del mundo siguiente, no se promete lo que no se da: dice qué falta y el botón lleva a aprenderlo", async ({ page }) => {
  await aLaAventura(page);
  await vencerNivel(page, 0, 3);
  await expect(page.locator("#fin-titulo")).toHaveText("¡Venciste al jefe!");
  await expect(page.locator("#fin-texto")).toHaveText("185 puntos. ¡Nuevo récord en este nivel! Ganaste 3 estrellas para el vivero. El mundo 2 se abre cuando sepas la del 3, la del 4 y la del 6 en el jardín.");
  const boton = page.locator("#btn-fin-siguiente");
  await expect(boton).toBeVisible();
  await expect(boton).toHaveText(/^Aprender la tabla del 3/);
  await expect(boton).toBeFocused();
  // El botón hace algo: lleva a la tabla del 3 (a descubrirla, porque es nueva).
  await boton.click();
  expect(await page.evaluate(() => pantallaActual)).toBe("screen-descubrir");
  await expect(page.locator("#screen-descubrir h2")).toContainText("tabla del 3");
});

test("con las tablas sabidas, vencer al jefe sí abre el mundo siguiente y «Siguiente nivel» entra en él", async ({ page }) => {
  await aLaAventura(page);
  for (const n of [3, 4, 6]) await saberLaTabla(page, n);
  await vencerNivel(page, 0, 3);
  await expect(page.locator("#fin-titulo")).toHaveText("¡Venciste al jefe! Se abre el mundo 2");
  await expect(page.locator("#fin-texto")).not.toContainText("se abre cuando sepas");
  await expect(page.locator("#btn-fin-siguiente")).toHaveText(/^Siguiente nivel/);
  await page.click("#btn-fin-siguiente");
  expect(await page.evaluate(() => [pantallaActual, aventura.mundo, aventura.nivel, aventura.activo])).toEqual(["screen-aventura-juego", 1, 0, true]);
});

test("si falta una sola tabla, se dice esa, y de varias se empieza por la primera del orden del jardín", async ({ page }) => {
  await aLaAventura(page);
  for (const n of [3, 6]) await saberLaTabla(page, n);
  await vencerNivel(page, 0, 3);
  await expect(page.locator("#fin-texto")).toContainText("El mundo 2 se abre cuando sepas la del 4 en el jardín.");
  await expect(page.locator("#btn-fin-siguiente")).toHaveText(/^Aprender la tabla del 4/);
  expect(await page.evaluate(() => [primeraTablaQueFalta([6, 4, 3]), primeraTablaQueFalta([9, 6]), primeraTablaQueFalta([8, 7])])).toEqual([3, 9, 7]);
});

test("un nivel que no es el del jefe sigue igual: «¡Nivel superado!» y «Siguiente nivel» pasa al siguiente", async ({ page }) => {
  await aLaAventura(page);
  await vencerNivel(page, 0, 1);
  await expect(page.locator("#fin-titulo")).toHaveText("¡Nivel superado!");
  await expect(page.locator("#btn-fin-siguiente")).toHaveText(/^Siguiente nivel/);
  await page.click("#btn-fin-siguiente");
  expect(await page.evaluate(() => [aventura.mundo, aventura.nivel, aventura.activo])).toEqual([0, 2, true]);
});

test("en el mapa, el mundo que espera sus tablas lo dice arriba y trae un botón para ir a aprenderlas", async ({ page }) => {
  await aLaAventura(page);
  await vencerNivel(page, 0, 3);
  await page.evaluate(() => salirDeNivel());
  await expect(page.locator("#aventura-resumen")).toContainText("El mundo 2 se abre cuando sepas la del 3, la del 4 y la del 6 en el jardín.");
  await expect(page.locator("#aventura-resumen")).not.toContainText("Vas en el mundo 2");
  const ir = page.locator(".btn-aprender-mundo");
  await expect(ir).toHaveCount(1);                        // solo en el mundo al que ya se llegó, no en los de más adelante
  await expect(ir).toHaveText("Aprender la tabla del 3");
  expect((await ir.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await ir.click();
  expect(await page.evaluate(() => pantallaActual)).toBe("screen-descubrir");
  // Con las tablas sabidas, el botón se va y el resumen vuelve a decir por dónde va.
  for (const n of [3, 4, 6]) await saberLaTabla(page, n);
  await page.evaluate(() => mostrarAventura());
  await expect(page.locator(".btn-aprender-mundo")).toHaveCount(0);
  await expect(page.locator("#aventura-resumen")).toContainText("Vas en el mundo 2.");
});
