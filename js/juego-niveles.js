// La Aventura por dentro: su estado, responder tecleando o eligiendo y el fin de cada nivel.
//
// Salió de index.html (Hito 7.7, segunda parte) tal cual, sin cambiar lo que hace. Es un
// script clásico que solo declara: lo que lee o guarda vive dentro de funciones, que
// se llaman cuando el principal ya cargó (ver pruebas/archivos.spec.mjs).

// --- LA AVENTURA ---
//
// Un animalito con su varita, y enemigos que entran por los bordes
// trayendo una operación. Al dar la respuesta (escrita o elegida), la
// varita los vence; si uno llega hasta el héroe, se pierde un corazón
// y se ve la respuesta, y esa operación vuelve más tarde. Seis mundos,
// de menos a más difícil, con tres niveles y un jefe cada uno.
//
// No cuenta para el mapa ni el jardín: se responde con prisa, y eso
// no mide la memoria como «escrita en 6 segundos». Sí se guarda el
// avance de cada jugador: estrellas, mejor puntaje por nivel y hasta
// dónde llegó. Y se puede compartir una imagen con el puntaje.
/** Un icono de la interfaz (ver «ICONOS DE LA INTERFAZ»): decorativo. */
const icono = (nombre) => `<svg class="icono" aria-hidden="true" focusable="false"><use href="#i-${nombre}"/></svg>`;

// --- ESTADO DE LA AVENTURA ---
// (El arte está en js/arte.js; los héroes y mundos, en js/datos.js.)
const NIVELES_POR_MUNDO = 4;   // tres niveles y el jefe
const CORAZONES = 3;
const JEFE_VIDA = 6;

let aventuraGuardada = { heroe: "🐱", alcanzado: 0, estrellas: {}, mejores: {} };
// Estado del nivel en curso. `manual`: sin bucle de animación (pruebas).
const aventura = { activo: false, manual: false, mundo: 0, nivel: 0, enemigos: [], pendientes: [], porSalir: 0,
    corazones: CORAZONES, puntos: 0, racha: 0, escrito: "", siguienteId: 1, hastaAparecer: 0, raf: null, ultimo: 0,
    terminado: false, modo: "teclear" };

const claveNivel = (m, n) => `${m}-${n}`;
const indiceNivel = (m, n) => m * NIVELES_POR_MUNDO + n;

function cargarAventura() {
    let g = null;
    try { g = JSON.parse(almacen.leer("aventura") || "null"); } catch (e) { g = null; }
    const total = AVENTURA_MUNDOS.length * NIVELES_POR_MUNDO;
    const limpio = { heroe: "🐱", alcanzado: 0, estrellas: {}, mejores: {}, modo: "teclear", sinPrisa: false };
    if (g && typeof g === "object") {
        if (HEROES.some((h) => h.emoji === g.heroe)) limpio.heroe = g.heroe;
        if (Number.isInteger(g.alcanzado)) limpio.alcanzado = Math.max(0, Math.min(total - 1, g.alcanzado));
        if (g.modo === "elegir" || g.modo === "dedo") limpio.modo = g.modo;
        limpio.sinPrisa = g.sinPrisa === true;
        for (const campo of ["estrellas", "mejores"]) {
            if (!g[campo] || typeof g[campo] !== "object") continue;
            for (const [k, v] of Object.entries(g[campo])) {
                const [m, n] = k.split("-").map(Number);
                const tope = campo === "estrellas" ? 3 : 1e6;
                if (Number.isInteger(m) && Number.isInteger(n) && m >= 0 && m < AVENTURA_MUNDOS.length && n >= 0 && n < NIVELES_POR_MUNDO &&
                    Number.isInteger(v) && v >= 0 && v <= tope) limpio[campo][k] = v;
            }
        }
    }
    aventuraGuardada = limpio;
    aventura.modo = limpio.modo;
}

/** La aventura de otro jardín, sin cargarlo (vista para adultos). */
function aventuraDePerfil(id) {
    if (id === perfilActual) return aventuraGuardada;
    const antes = aventuraGuardada;
    const leer = almacen.leer;
    try {
        almacen.leer = (clave) => almacen.leerDe(id, clave);
        cargarAventura();
        return aventuraGuardada;
    } finally {
        almacen.leer = leer;
        aventuraGuardada = antes;
        aventura.modo = antes.modo || "teclear";
    }
}

function guardarAventura() {
    aventuraGuardada.modo = aventura.modo;
    almacen.guardar("aventura", JSON.stringify(aventuraGuardada));
}

/** Puntaje total: la suma de los mejores de cada nivel. */
function puntajeAventura(g = aventuraGuardada) {
    return Object.values(g.mejores).reduce((a, b) => a + b, 0);
}

const estrellasAventura = (g = aventuraGuardada) => Object.values(g.estrellas).reduce((a, b) => a + b, 0);
const nombreNivel = (n) => (n === NIVELES_POR_MUNDO - 1 ? "Jefe" : `Nivel ${n + 1}`);

// --- Responder: teclear o elegir ---
function construirTecladoAventura() {
    const t = document.getElementById("aventura-teclado");
    if (t.childElementCount) return;
    const clase = "bg-white hover:bg-indigo-50 border-4 border-indigo-200 active:scale-95 py-2 text-2xl font-bold rounded-2xl shadow-md text-gray-800 transition duration-150";
    // Como el de un teléfono: 1 2 3 / 4 5 6 / 7 8 9 / ⌫ 0 ✨. Antes iba en
    // cuatro columnas (1 2 3 4 / 5 6 7 8 / 9 ⌫ 0 ✨) y había que buscar cada cifra.
    const teclas = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "✨"];
    teclas.forEach((k) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = k === "✨" ? "bg-indigo-600 hover:bg-indigo-700 active:scale-95 py-2 text-lg font-bold rounded-2xl shadow-md text-white transition" : clase;
        if (/\d/.test(k)) { b.dataset.digito = k; b.textContent = k; b.onclick = () => teclearAventura(Number(k)); }
        if (k === "⌫") { b.id = "aventura-borrar"; b.setAttribute("aria-label", "Borrar"); b.innerHTML = '<svg class="icono" aria-hidden="true" focusable="false"><use href="#i-borrar"/></svg>'; b.onclick = borrarAventura; }
        if (k === "✨") { b.id = "aventura-lanzar"; b.innerHTML = '<svg class="icono" aria-hidden="true" focusable="false"><use href="#i-lanzar"/></svg> ¡Lanzar!'; b.onclick = lanzarAventura; }
        t.appendChild(b);
    });
}

function teclearAventura(d) {
    if (!aventura.activo || aventura.terminado || aventura.escrito.length >= 3) return;
    aventura.escrito = aventura.escrito === "0" ? String(d) : aventura.escrito + d;
    pintarEscritoAventura();
}

function borrarAventura() {
    aventura.escrito = aventura.escrito.slice(0, -1);
    pintarEscritoAventura();
}

function lanzarAventura() {
    if (aventura.escrito === "") return;
    responderAventura(Number(aventura.escrito));
}

function pintarEscritoAventura() {
    document.getElementById("aventura-escrito").textContent = aventura.escrito;
}

function cambiarModoAventura(modo) {
    if (!["teclear", "elegir", "dedo"].includes(modo)) return;
    aventura.modo = modo;
    aventura.escrito = "";
    pintarEscritoAventura();
    guardarAventura();
    pintarModoAventura();
}

function pintarModoAventura() {
    const modo = aventura.modo;
    document.getElementById("aventura-teclado").classList.toggle("hidden", modo !== "teclear");
    document.getElementById("aventura-escrito").classList.toggle("hidden", modo === "elegir");
    document.getElementById("aventura-opciones").classList.toggle("hidden", modo !== "elegir");
    document.getElementById("aventura-pizarra").classList.toggle("hidden", modo !== "dedo");
    document.querySelectorAll("#modos-aventura .modo-aventura").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.modo === modo)));
    if (modo === "dedo") { prepararPizarra(); borrarPizarra(); }
    pintarOpcionesAventura();
}

/** En «elegir», cuatro respuestas para el enemigo más cercano. */
function pintarOpcionesAventura() {
    const caja = document.getElementById("aventura-opciones");
    if (aventura.modo !== "elegir") return;
    const obj = enemigoObjetivo();
    if (!obj) { caja.replaceChildren(); return; }
    const { a, b, respuesta } = obj.op;
    const valores = AVENTURA_MUNDOS[aventura.mundo].tipo
        ? cuatroOpciones(respuesta, [respuesta + 1, respuesta - 1, respuesta + 2, a]).map((o) => o.valor)
        : generarOpciones(a, b, respuesta);
    caja.replaceChildren(...valores.map((v) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "opcion-aventura bg-white hover:bg-indigo-50 border-4 border-indigo-200 active:scale-95 py-3 text-2xl font-bold rounded-2xl shadow-md text-gray-800";
        btn.dataset.valor = String(v);
        btn.textContent = String(v);
        btn.onclick = () => responderAventura(v, obj);
        return btn;
    }));
}

// --- Fin del nivel ---
function terminarNivel(gano) {
    aventura.terminado = true;
    if (gano) setTimeout(() => sonar("nivel"), 450);   // tras el del último enemigo
    detenerAventura();
    // El nivel acabó: fuera el teclado y lo que se iba diciendo, que ya
    // no sirven y distraían de «Siguiente nivel».
    document.getElementById("aventura-entrada").classList.add("hidden");
    mensajeAventura("");
    document.getElementById("aventura-objetivo").textContent = "";
    const { mundo: mi, nivel: n } = aventura;
    const clave = claveNivel(mi, n);
    const est = gano ? Math.max(1, aventura.corazones) : 0;
    const g = aventuraGuardada;
    let record = false;
    if (gano) {
        g.estrellas[clave] = Math.max(g.estrellas[clave] || 0, est);
        if (aventura.puntos > (g.mejores[clave] || 0)) { g.mejores[clave] = aventura.puntos; record = true; }
        const total = AVENTURA_MUNDOS.length * NIVELES_POR_MUNDO;
        g.alcanzado = Math.max(g.alcanzado, Math.min(total - 1, indiceNivel(mi, n) + 1));
        guardarAventura();
        ganarEstrellas(est);
    }
    const ultimo = indiceNivel(mi, n) === AVENTURA_MUNDOS.length * NIVELES_POR_MUNDO - 1;
    // Vencer al jefe no basta para abrir el mundo siguiente: también pide sus tablas en el
    // jardín. Antes se anunciaba «Se abre el mundo 2» y «Siguiente nivel» no hacía nada.
    const faltan = gano && !ultimo ? tablasParaSeguir() : [];
    document.getElementById("fin-titulo").textContent = !gano ? "¡Casi!"
        : n === NIVELES_POR_MUNDO - 1 ? (ultimo ? "¡Terminaste la aventura!" : faltan.length ? "¡Venciste al jefe!" : `¡Venciste al jefe! Se abre el mundo ${mi + 2}`) : "¡Nivel superado!";
    document.getElementById("fin-estrellas").textContent = gano ? "★".repeat(est) + "☆".repeat(3 - est) : "";
    document.getElementById("fin-estrellas").setAttribute("aria-label", gano ? `${est} de 3 estrellas` : "");
    document.getElementById("fin-texto").textContent = gano
        ? `${aventura.puntos} puntos.${record ? " ¡Nuevo récord en este nivel!" : ""} Ganaste ${est} ${est === 1 ? "estrella" : "estrellas"} para el vivero.` +
            (faltan.length ? ` El mundo ${mi + 2} se abre cuando sepas ${listaTablas(faltan)} en el jardín.` : "")
        : `Los ${AVENTURA_MUNDOS[mi].plural} llegaron hasta tu héroe. Hiciste ${aventura.puntos} puntos. ¡Inténtalo otra vez!`;
    document.getElementById("btn-fin-siguiente").classList.toggle("hidden", !gano || ultimo);
    // El botón lleva a lo que de verdad sigue: el nivel, o la tabla que falta para abrirlo.
    document.getElementById("fin-siguiente-texto").textContent = faltan.length ? `Aprender la tabla del ${primeraTablaQueFalta(faltan)}` : "Siguiente nivel";
    document.getElementById("arena-fin").classList.remove("hidden");
    (gano && !ultimo ? document.getElementById("btn-fin-siguiente") : document.getElementById("btn-fin-otra")).focus();
    speak(gano ? `¡Muy bien! ${aventura.puntos} puntos.${faltan.length ? ` El mundo ${mi + 2} se abre cuando sepas ${listaTablas(faltan)} en el jardín.` : ""}` : "¡Casi! Inténtalo otra vez.");
    actualizarResumenMenuAventura();
}

/** Las tablas que faltan para abrir el nivel que sigue al que se acaba de jugar (vacío si ya se puede). */
function tablasParaSeguir() {
    const i = indiceNivel(aventura.mundo, aventura.nivel) + 1;
    return faltanParaMundo(Math.floor(i / NIVELES_POR_MUNDO));
}

/** De las que faltan, la que toca aprender primero, en el orden del jardín. */
const primeraTablaQueFalta = (faltan) => ORDEN_TABLAS.find((t) => faltan.includes(t)) ?? faltan[0];

function siguienteNivel() {
    const i = indiceNivel(aventura.mundo, aventura.nivel) + 1;
    const faltan = tablasParaSeguir();
    // Con el mundo siguiente cerrado por sus tablas, «seguir» es ir a aprender la primera.
    if (faltan.length) { detenerAventura(); elegirTabla(primeraTablaQueFalta(faltan)); return; }
    empezarNivel(Math.floor(i / NIVELES_POR_MUNDO), i % NIVELES_POR_MUNDO);
}

function reintentarNivel() {
    empezarNivel(aventura.mundo, aventura.nivel);
}

function salirDeNivel() {
    mostrarAventura();
}
