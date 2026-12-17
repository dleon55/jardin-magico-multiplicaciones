// Ayudas compartidas por las pruebas.

/** Lee la pregunta en pantalla y devuelve { a, b, producto }. */
export async function preguntaActual(pagina) {
  const texto = (await pagina.textContent("#question-text")).trim();
  const [a, b] = texto.split("×").map((n) => parseInt(n, 10));
  return { a, b, producto: a * b, texto };
}

/** Valores de las cuatro opciones, por orden de botón. */
export function opciones(pagina) {
  return pagina.$$eval(".btn-option", (bs) => bs.map((b) => Number(b.dataset.valor)));
}

/** Entra al juego desde la bienvenida y abre la tabla indicada. */
export async function entrarATabla(pagina, tabla, nombre = "Ana") {
  await pagina.goto("./");
  await pagina.fill("#player-name", nombre);
  await pagina.click("#screen-welcome button");
  await pagina.evaluate(() => abrirModulo("huerto"));   // las tablas viven en su módulo
  await pagina.locator("#grid-tablas-container button").nth(tabla - 1).click();
  await pasarDescubrir(pagina);
}

/**
 * La primera vez que se elige una tabla en el menú sale «Descubre la tabla».
 * Si salió, va a practicar; en cualquier caso, espera a la partida.
 */
export async function pasarDescubrir(pagina) {
  await pagina.waitForSelector("#screen-game:not(.hidden), #screen-descubrir:not(.hidden)");
  if (await pagina.locator("#screen-descubrir:not(.hidden)").count()) await pagina.click("#descubrir-practicar");
  await pagina.waitForSelector("#screen-game:not(.hidden)");
}

/** ¿La pregunta en curso se responde escribiendo? */
export async function seEscribe(pagina) {
  return (await pagina.locator("#escritura:not(.hidden)").count()) > 0;
}

/** Escribe un número con el teclado de la pantalla y lo manda. */
export async function escribir(pagina, numero) {
  for (const d of String(numero)) await pagina.click(`#escritura [data-digito="${d}"]`);
  await pagina.click("#tecla-listo");
}

/**
 * Responde bien o mal, como toque: eligiendo un botón o escribiendo en el
 * teclado de la pantalla (funciona en táctil y en escritorio). Devuelve el
 * índice del botón elegido, o "escrita".
 */
export async function responder(pagina, acertar) {
  const { producto } = await preguntaActual(pagina);
  if (await seEscribe(pagina)) {
    await escribir(pagina, acertar ? producto : producto + 1);
    return "escrita";
  }
  const ops = await opciones(pagina);
  const i = acertar ? ops.indexOf(producto) : ops.findIndex((o) => o !== producto);
  await pagina.click(`#opt-${i}`);
  return i;
}

/**
 * Deja guardados en la página unos intentos de una multiplicación, con día,
 * modo y tiempo a medida. `rapida(d)` y compañía arman cada intento.
 */
export function ponerIntentos(pagina, clave, intentos) {
  return pagina.evaluate(([k, lista]) => {
    const [a, b] = k.split("x").map(Number);
    hechos[claveHecho(a, b)] = lista;
    guardarHechos();
  }, [clave, intentos]);
}

/** "8x7" -> "7x8": la planta de una multiplicación, sin importar el orden. */
export function pareja(a, b) {
  return a <= 9 && b <= 9 && b < a ? `${b}x${a}` : `${a}x${b}`;
}
export const rapida = (d) => ({ d, m: "e", ok: 1, ms: 2000 });
export const lenta = (d) => ({ d, m: "e", ok: 1, ms: 15000 });
export const elegida = (d) => ({ d, m: "o", ok: 1, ms: 1500 });
export const conAyuda = (d) => ({ d, m: "e", ok: 1, ms: null, a: 1 });
export const fallo = (d) => ({ d, m: "e", ok: 0, ms: 3000 });

/** Avanza a la siguiente pregunta en cuanto el juego lo permite. */
export async function siguiente(pagina) {
  const antes = (await pagina.textContent("#question-text")).trim();
  await pagina.locator("#btn-siguiente:not([disabled])").click({ timeout: 5000 });
  await pagina.waitForFunction(
    (p) => document.getElementById("question-text").innerText.trim() !== p ||
           !document.getElementById("screen-victory").classList.contains("hidden"),
    antes
  );
}

/**
 * Sustituye speechSynthesis y AudioContext por dobles que registran lo que se
 * les pide (window.__dicho, __cancelaciones, __tonos): así se prueba qué dice
 * el juego, sin altavoces.
 */
export function instalarDobles(page, voces) {
  return page.addInitScript((listaVoces) => {
    window.__dicho = [];
    window.__cancelaciones = 0;
    window.__tonos = [];
    const voces = listaVoces.map((v) => ({ ...v, name: v.lang, localService: true, default: false }));
    // speechSynthesis es de solo lectura en window: una asignación normal
    // falla EN SILENCIO y deja la voz real. Hay que redefinir la propiedad.
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: {
        getVoices: () => voces,
        speak: (u) => window.__dicho.push({ texto: u.text, voz: u.voice?.lang ?? null, lang: u.lang, rate: u.rate }),
        cancel: () => { window.__cancelaciones++; },
        addEventListener: () => {},
      },
    });
    Object.defineProperty(window, "SpeechSynthesisUtterance", {
      configurable: true,
      value: function (texto) { this.text = texto; },
    });
    class Oscilador {
      constructor() { this.type = "sine"; this.frequency = { setValueAtTime: (f) => window.__tonos.push(f) }; }
      connect() {} start() {} stop() {}
    }
    window.webkitAudioContext = undefined;
    window.AudioContext = class {
      constructor() { this.state = "running"; this.currentTime = 0; this.destination = {}; }
      createOscillator() { return new Oscilador(); }
      createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; }
      resume() { this.state = "running"; }
    };
  }, voces);
}

/**
 * Toca una actividad como lo haría una persona: si no está a la vista, primero abre su
 * módulo desde el inicio (Tablas, Dividir, Números, Fracciones o Medir) y luego la toca.
 */
export async function tocarActividad(pagina, selector) {
  if (!(await pagina.locator(selector).isVisible())) {
    await pagina.evaluate((id) => { const m = moduloDeActividad(id); if (m) abrirModulo(m); }, selector.replace(/^#/, "").split(" ")[0]);
  }
  await pagina.click(selector);
}
