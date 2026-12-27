// El jardín: qué se sabe de cada multiplicación, el riego, el estatus de cada tabla y la pantalla «Mi jardín».
//
// Salió de index.html (Hito 7.7, segunda parte) tal cual, sin cambiar lo que hace. Es un
// script clásico que solo declara: lo que lee o guarda vive dentro de funciones, que
// se llaman cuando el principal ya cargó (ver pruebas/archivos.spec.mjs).

// --- MAPA DE HECHOS: SABÉRSELA ES RECORDARLA RÁPIDO ---
//
// Hasta 2026-11, una multiplicación pasaba a «sabida» con dos aciertos
// seguidos, eligiendo entre cuatro opciones y tardara lo que tardara.
// Eso mide reconocer la respuesta, no recordarla: quien cuenta con los
// dedos durante 20 segundos y luego la ve entre las opciones, acierta.
// Saberse las tablas es decir «7 × 8, 56» sin pensarlo.
//
// Ahora cada intento guarda el día, cómo se respondió (eligiendo, «o»,
// o escribiendo, «e»), si acertó y cuánto tardó (null si se usó la
// ayuda: con la ayuda abierta no se mide la memoria). Y hay cuatro
// estados:
//
//   florecida  desde el último fallo, escrita rápido (RAPIDO_MS) en dos
//              días distintos o más. Dos días porque lo que se recuerda
//              al día siguiente ya no es memoria de corto plazo.
//   casi       desde el último fallo, escrita rápido una vez, o
//              acertada dos veces.
//   practica   jugada, sin llegar a casi.
//   nuevo      sin jugar.
//
// Un acierto lento no quita lo ganado: solo un fallo reinicia la cuenta.
// Un acierto con la ayuda abierta («a: 1») no cuenta para casi ni florecida,
// ni como «salió bien la última vez», ni saca de la lista lo que sí cuenta.
//
// UNA PLANTA POR PAREJA (Fase 2). 7 × 8 y 8 × 7 son la misma
// multiplicación: quien se sabe una se sabe la otra, y el rectángulo de
// la ayuda lo enseña al girarlo. Se guardan juntas, con la clave del
// factor menor primero ("7x8"). Así, de 1 × 1 a 9 × 10 no son 90 cosas que
// memorizar sino 54, y la tabla del 9 solo trae dos nuevas: 9 × 9 y 9 × 10.
const RAPIDO_MS = 6000;
const MAX_INTENTOS = 6;
let hechos = {};   // "7x8" -> [{ d: "2026-11-03", t: 1793..., m: "e", ok: 1, ms: 2400 }, ...]

function hoy() {
    // Fecha local en AAAA-MM-DD: el «otro día» es el del reloj de quien juega.
    return new Intl.DateTimeFormat("en-CA").format(new Date());
}

/** Clave de la planta: 8 × 7 se guarda como "7x8". El ×10 no tiene pareja. */
function claveHecho(a, b) {
    return a <= TABLAS && b <= TABLAS && b < a ? `${b}x${a}` : `${a}x${b}`;
}

/**
 * Junta intentos de las dos mitades de una pareja en orden de tiempo.
 * Los intentos sin instante (`t`, anteriores a la Fase 2) se ordenan por
 * día; dentro del mismo día, conservan el orden que traían.
 */
/**
 * Un intento guardado, con la forma que el juego espera, o null.
 * Lo guardado puede venir dañado, de una versión vieja o de una
 * copia editada a mano: una fecha que no existe rompía las fechas
 * largas, y un «ok» de texto se contaba como acierto.
 */
function limpiarIntento(i) {
    if (!i || typeof i !== "object") return null;
    const d = typeof i.d === "string" && fechaValida(i.d) ? i.d : "";
    const limpio = { d, m: i.m === "e" ? "e" : "o", ok: i.ok === 1 || i.ok === true ? 1 : 0,
        ms: typeof i.ms === "number" && Number.isFinite(i.ms) && i.ms >= 0 ? i.ms : null };
    if (typeof i.t === "number" && Number.isFinite(i.t)) limpio.t = i.t;
    // La respuesta equivocada, para reconocer confusiones típicas.
    if (!limpio.ok && Number.isInteger(i.r) && i.r >= 0 && i.r <= 1000) limpio.r = i.r;
    if (i.a === 1) limpio.a = 1;
    return limpio;
}

function fechaValida(d) {
    return /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(`${d}T00:00:00Z`)) &&
        new Date(`${d}T00:00:00Z`).toISOString().slice(0, 10) === d;
}

function juntarIntentos(...listas) {
    return recortarIntentos(listas.flat()
        .map(limpiarIntento)
        .filter(Boolean)
        .map((i, n) => ({ i, n }))
        .sort((x, y) => (x.i.d || "").localeCompare(y.i.d || "") || (x.i.t || 0) - (y.i.t || 0) || x.n - y.n)
        .map(({ i }) => i));
}

/** Los últimos MAX_INTENTOS que cuentan y, si es lo último, el acierto con la ayuda. */
function recortarIntentos(lista) {
    const ultimo = lista.at(-1);
    const cuentan = lista.filter((i) => !(i.a && i.ok)).slice(-MAX_INTENTOS);
    return ultimo?.a && ultimo.ok ? [...cuentan, ultimo] : cuentan;
}

/**
 * Las 54 plantas del jardín, una por pareja: del 1 al 9, el factor menor
 * primero (3 × 7, no 7 × 3), más el ×10 de cada tabla.
 */
function plantas() {
    const lista = [];
    for (let a = 1; a <= TABLAS; a++) {
        for (let b = a; b <= MULTIPLICADORES; b++) lista.push({ a, b });
    }
    return lista;
}

function cuentaPorEstado() {
    const cuenta = { florecida: 0, casi: 0, practica: 0, nuevo: 0 };
    plantas().forEach(({ a, b }) => { cuenta[estadoHecho(a, b)]++; });
    return cuenta;
}

function claveValida(clave) {
    const m = /^(\d+)x(\d+)$/.exec(clave);
    return Boolean(m) && Number(m[1]) >= 1 && Number(m[1]) <= TABLAS &&
        Number(m[2]) >= 1 && Number(m[2]) <= MULTIPLICADORES;
}

function cargarHechos() {
    hechos = {};
    try {
        const guardados = JSON.parse(almacen.leer("intentos") || "{}") || {};
        for (const [clave, lista] of Object.entries(guardados)) {
            if (claveValida(clave) && Array.isArray(lista)) {
                const [a, b] = clave.split("x").map(Number);
                const pareja = claveHecho(a, b);
                hechos[pareja] = juntarIntentos(hechos[pareja] || [], lista);
            }
        }
    } catch (e) { hechos = {}; }
    migrarHechosAntiguos();
}

// La versión anterior guardaba en "hechos" los tres últimos resultados
// como texto ("101"). Se convierten una vez, como respuestas elegidas,
// sin día ni tiempo: lo que ya se sabía queda en «casi», y para que
// florezca hay que demostrarlo escribiendo. Las tablas del 10, 11 y 12
// ya no existen y se descartan.
function migrarHechosAntiguos() {
    const viejo = almacen.leer("hechos");
    if (viejo === null) return;
    try {
        const antiguos = JSON.parse(viejo) || {};
        for (const [clave, texto] of Object.entries(antiguos)) {
            if (claveValida(clave) && typeof texto === "string") {
                const [a, b] = clave.split("x").map(Number);
                const pareja = claveHecho(a, b);
                const convertidos = [...texto].map((r) => ({ d: "", m: "o", ok: r === "1" ? 1 : 0, ms: null }));
                hechos[pareja] = juntarIntentos(hechos[pareja] || [], convertidos);
            }
        }
    } catch (e) { /* dañado: se ignora */ }
    guardarHechos();
    almacen.borrar("hechos");
}

function guardarHechos() {
    almacen.guardar("intentos", JSON.stringify(hechos));
}

function intentosDe(a, b) {
    return hechos[claveHecho(a, b)] || [];
}

function registrarIntento(a, b, acierto, { modo = "o", ms = null, dada = null, ayuda = false } = {}) {
    const clave = claveHecho(a, b);
    hechosDeLaPartida.add(clave);
    const intento = { d: hoy(), t: Date.now(), m: modo, ok: acierto ? 1 : 0, ms: ms === null ? null : Math.round(ms) };
    if (!acierto && Number.isInteger(dada) && dada >= 0 && dada <= 1000) intento.r = dada;
    if (ayuda) intento.a = 1;
    hechos[clave] = recortarIntentos([...intentosDe(a, b), intento]);
    guardarHechos();
    anotarDiaJugado(intento.d);
}

// Los días jugados, aparte: de cada multiplicación se guardan solo los últimos
// MAX_INTENTOS intentos, y seis rondas hoy borraban el día de ayer de la racha.
const DIAS_JUGADOS_MAX = 400;
function anotarDiaJugado(dia) {
    let dias = [];
    try { dias = JSON.parse(almacen.leer("dias-jugados") || "[]"); } catch (e) { dias = []; }
    if (!Array.isArray(dias)) dias = [];
    if (dias.includes(dia)) return;
    almacen.guardar("dias-jugados", JSON.stringify([...dias.filter((d) => typeof d === "string" && fechaValida(d)), dia].sort().slice(-DIAS_JUGADOS_MAX)));
}

/** Los días con algún intento: los anotados y los que aún quedan en los intentos. */
function diasJugados() {
    let dias = [];
    try { dias = JSON.parse(almacen.leer("dias-jugados") || "[]"); } catch (e) { dias = []; }
    const validos = Array.isArray(dias) ? dias.filter((d) => typeof d === "string" && fechaValida(d)) : [];
    return new Set([...validos, ...Object.values(hechos).flat().map((i) => i.d).filter(Boolean)]);
}

function esRapida(i) {
    return Boolean(i.ok) && i.m === "e" && typeof i.ms === "number" && i.ms <= RAPIDO_MS;
}

function aciertosQueCuentan(a, b) {
    const lista = intentosDe(a, b);
    return lista.slice(lista.map((i) => i.ok).lastIndexOf(0) + 1).filter((i) => !i.a);
}

function estadoHecho(a, b) {
    if (intentosDe(a, b).length === 0) return "nuevo";
    const desdeFallo = aciertosQueCuentan(a, b);
    const rapidas = desdeFallo.filter(esRapida);
    if (new Set(rapidas.map((i) => i.d).filter(Boolean)).size >= 2) return "florecida";
    if (rapidas.length >= 1 || desdeFallo.length >= 2) return "casi";
    return "practica";
}

// --- RIEGO ---
//
// Lo que se sabe y no se repasa se olvida. Una flor que lleva RIEGO_DIAS
// sin preguntarse se ve marchita y vuelve a «Practicar lo que me
// falta»: repasar es regar. No pierde su estado, porque nada indica que
// se haya olvidado; al responderla otra vez, revive.
const RIEGO_DIAS = 14;

function diasDesde(fecha) {
    if (!fecha) return 0;
    return Math.round((Date.parse(hoy()) - Date.parse(fecha)) / 86400000);
}

/** El último intento que cuenta: lo acertado con la ayuda no riega ni refresca (ver recortarIntentos). */
const ultimoQueCuenta = (a, b) => intentosDe(a, b).filter((i) => !(i.a && i.ok)).at(-1);

function estaMarchita(a, b) {
    return estadoHecho(a, b) === "florecida" && diasDesde(ultimoQueCuenta(a, b)?.d) >= RIEGO_DIAS;
}

// --- ESTATUS DE CADA TABLA (issue #64) ---
//
// Además de cada planta, la tabla entera crece por soltura, siempre
// contra uno mismo y nunca contra otros. Cuenta cada una de sus diez
// multiplicaciones:
//   semilla           ya se jugó alguna;
//   arbolito          todas, al menos «casi» (se saben);
//   árbol             todas escritas con soltura en 2 días distintos
//                     desde su último fallo: la tabla entera florecida;
//   árbol con frutos  todas en 3 días distintos, y ninguna lleva
//                     RIEGO_DIAS sin repasarse.
// Soltura es escribir bien en RAPIDO_MS o menos. Con «Sin prisa» no
// cuenta el tiempo: basta con escribir bien. (Se llama «arbolito», no
// «brote», porque en el jardín «brote» es la planta que se practica.)
const ESTATUS = ["semilla", "arbolito", "arbol", "frutos"];
const DIAS_ESTATUS = { arbol: 2, frutos: 3 };

function sinPrisaActiva() {
    return aventuraGuardada.sinPrisa === true;
}

/** Días distintos con la respuesta escrita bien (y rápido, salvo «Sin prisa») desde el último fallo. */
function diasConSoltura(a, b, sinPrisa = sinPrisaActiva()) {
    const sueltas = aciertosQueCuentan(a, b).filter((i) => sinPrisa ? Boolean(i.ok) && i.m === "e" : esRapida(i));
    return new Set(sueltas.map((i) => i.d).filter(Boolean)).size;
}

/** El estatus de la tabla n, o null si aún no se jugó ninguna de sus multiplicaciones. */
function estatusTabla(n, sinPrisa = sinPrisaActiva()) {
    const bs = Array.from({ length: MULTIPLICADORES }, (_, i) => i + 1);
    if (bs.every((b) => intentosDe(n, b).length === 0)) return null;
    const dias = bs.map((b) => diasConSoltura(n, b, sinPrisa));
    const fresca = bs.every((b) => diasDesde(ultimoQueCuenta(n, b)?.d) < RIEGO_DIAS);
    if (fresca && dias.every((d) => d >= DIAS_ESTATUS.frutos)) return "frutos";
    if (dias.every((d) => d >= DIAS_ESTATUS.arbol)) return "arbol";
    const sabe = (b) => ["casi", "florecida"].includes(estadoHecho(n, b)) || dias[b - 1] >= 1;
    return bs.every(sabe) ? "arbolito" : "semilla";
}

/** El nombre del estatus en el mundo de quien juega: «un arbolito», «una estrella», «un pollito». */
const unEstatus = (estatus, clave = perfilEnUso().mundo) => (MUNDOS[clave] || MUNDOS[MUNDO_INICIAL]).crece[ESTATUS.indexOf(estatus)];
const nombreEstatus = (estatus, clave) => unEstatus(estatus, clave).replace(/^una? /, "");

// Los dibujos del estatus en los mundos que no son de plantas: huella, cría y dinosaurio;
// chispa, estrella y sol; burbuja, pececito, delfín y ballena; huevo, pollito y gallina.
const SUELO_E = (c) => `<path d="M3 29 Q16 23 29 29 Z" fill="${c}"/>`;
const DINO_E = `<ellipse cx="13" cy="21" rx="8" ry="5.5" fill="#16a34a"/><path d="M6 21 L1 25 L7 24 Z" fill="#16a34a"/><path d="M18 19 Q21 13 24 10" stroke="#16a34a" stroke-width="4.4" stroke-linecap="round" fill="none"/><circle cx="25" cy="9" r="3.4" fill="#16a34a"/><circle cx="26" cy="8.4" r=".9" fill="#1f2937"/><path d="M9 25 V28 M17 25 V28" stroke="#15803d" stroke-width="2.6" stroke-linecap="round"/>`;
const SOL_E = (r) => `<circle cx="16" cy="16" r="${r}" fill="#facc15"/><circle cx="${16 - r / 3}" cy="${16 - r / 3}" r="${r / 3.5}" fill="#fef08a"/>`;
const GALLINA_E = `<ellipse cx="14" cy="21" rx="8" ry="6.5" fill="#fff7ed" stroke="#9a3412" stroke-width="1"/><circle cx="20" cy="13" r="4.4" fill="#fff7ed" stroke="#9a3412" stroke-width="1"/><path d="M24 13 L27.5 14.2 L24 15.4 Z" fill="#f97316"/><path d="M18 9 Q19.5 6 21 9 Q22.5 6.5 23 10 Z" fill="#dc2626"/><circle cx="21" cy="12.4" r=".9" fill="#1f2937"/>`;
const POLLITO_E = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fde047"/><circle cx="${x + r * 0.7}" cy="${y - r * 0.9}" r="${r * 0.62}" fill="#fde047"/><path d="M${x + r * 1.25} ${y - r} l${r * 0.5} ${r * 0.18} l-${r * 0.5} ${r * 0.2} Z" fill="#f97316"/><circle cx="${x + r * 0.85}" cy="${y - r}" r="${Math.max(0.6, r * 0.12)}" fill="#1f2937"/>`;
const ESTATUS_MUNDO = {
    dinos: [
        `${SUELO_E("#92400e")}<path d="M16 26 V20 M16 20 L10.5 14 M16 20 V12 M16 20 L21.5 14" stroke="#451a03" stroke-width="3.2" stroke-linecap="round" fill="none"/>`,
        `${SUELO_E("#92400e")}<ellipse cx="14" cy="22" rx="6" ry="4.4" fill="#22c55e"/><circle cx="20" cy="16.5" r="4" fill="#22c55e"/><circle cx="21.4" cy="15.6" r="1" fill="#1f2937"/><path d="M9 22 L4 25.5 L9.5 25 Z" fill="#22c55e"/>`,
        `${SUELO_E("#92400e")}${DINO_E}`,
        `${SUELO_E("#92400e")}${DINO_E}<path d="M21.6 6 L22.4 2.4 L24 4.6 L25.4 1.8 L26.6 4.6 L28.4 2.6 L28.4 6.4 Z" fill="#facc15" stroke="#a16207" stroke-width=".6"/>`,
    ],
    espacio: [
        `<path d="M16 9 L17.8 14.2 L23 16 L17.8 17.8 L16 23 L14.2 17.8 L9 16 L14.2 14.2 Z" fill="#fde047"/>`,
        `<path d="M16.0 5.0 L18.7 12.3 L26.5 12.6 L20.4 17.4 L22.5 24.9 L16.0 20.6 L9.5 24.9 L11.6 17.4 L5.5 12.6 L13.3 12.3 Z" fill="#facc15" stroke="#a16207" stroke-width=".8" stroke-linejoin="round"/>`,
        `<path d="M16.0 6.0 L16.0 2.5 M23.1 8.9 L25.5 6.5 M26.0 16.0 L29.5 16.0 M23.1 23.1 L25.5 25.5 M16.0 26.0 L16.0 29.5 M8.9 23.1 L6.5 25.5 M6.0 16.0 L2.5 16.0 M8.9 8.9 L6.5 6.5" stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round"/>${SOL_E(8)}`,
        `<ellipse cx="16" cy="16" rx="14" ry="6.5" fill="none" stroke="#94a3b8" stroke-width="1.2"/>${SOL_E(6)}<circle cx="4" cy="19" r="2.6" fill="#38bdf8"/><circle cx="26.5" cy="11.6" r="2" fill="#f43f5e"/><circle cx="22" cy="22" r="1.6" fill="#22c55e"/>`,
    ],
    mar: [
        `${SUELO_E("#fcd34d")}<circle cx="13" cy="19" r="4" fill="none" stroke="#0ea5e9" stroke-width="1.8"/><circle cx="20" cy="11" r="2.6" fill="none" stroke="#0ea5e9" stroke-width="1.6"/>`,
        `${SUELO_E("#fcd34d")}<path d="M8 16 Q15 9 22 16 Q15 23 8 16 Z" fill="#fb923c"/><path d="M21 16 L27 11.5 L27 20.5 Z" fill="#fb923c"/><circle cx="12.4" cy="15" r="1.1" fill="#1f2937"/>`,
        `${SUELO_E("#fcd34d")}<path d="M3 18 Q9 6 20 9 Q25 10.5 27 15 L31 12 L30 19 L26 18 Q20 22 12 20 Q7 19.6 3 18 Z" fill="#38bdf8"/><path d="M14 9 L18 3.4 L20 9.4 Z" fill="#0ea5e9"/><circle cx="8" cy="15.4" r="1" fill="#1f2937"/>`,
        `${SUELO_E("#fcd34d")}<path d="M3 17 Q4 8 14 8 Q24 8 25 17 L30 12 L30 23 L25 19 Q22 25 13 25 Q4 25 3 17 Z" fill="#3b82f6"/><path d="M5 19 Q12 23 20 20" stroke="#dbeafe" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="8" cy="15" r="1.1" fill="#1f2937"/><path d="M13 7 V3.4 M13 3.4 Q11 1.6 9.6 3 M13 3.4 Q15 1.6 16.4 3" stroke="#0ea5e9" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,
    ],
    granja: [
        `${SUELO_E("#65a30d")}<ellipse cx="16" cy="20" rx="5.4" ry="7" fill="#fffbeb" stroke="#a16207" stroke-width="1"/>`,
        `${SUELO_E("#65a30d")}${POLLITO_E(14, 21, 6)}`,
        `${SUELO_E("#65a30d")}${GALLINA_E}`,
        `${SUELO_E("#65a30d")}<g transform="translate(-4 -2)">${GALLINA_E}</g>${POLLITO_E(22, 25, 2.6)}${POLLITO_E(27, 22, 2.2)}`,
    ],
};

/** Dibujo de cada estatus: semilla en la tierra, arbolito, árbol y árbol con frutos; o los del mundo de quien juega. */
function svgEstatus(estatus, clave = perfilEnUso().mundo) {
    const tierra = '<path d="M3 29 Q16 21 29 29 Z" fill="#92400e"/>';
    const tronco = '<path d="M14.5 29 L15 17 L17 17 L17.5 29 Z" fill="#78350f"/>';
    const copa = '<circle cx="16" cy="12" r="9" fill="#15803d"/><circle cx="12" cy="10" r="3" fill="#22c55e" opacity=".7"/>';
    const dibujos = {
        semilla: `${tierra}<ellipse cx="16" cy="22" rx="3.6" ry="5" fill="#713f12" transform="rotate(-20 16 22)"/><path d="M15 19 Q16 17 17.5 18" stroke="#fde68a" stroke-width="1.2" fill="none"/>`,
        arbolito: `${tierra}<path d="M16 26 V14" stroke="#15803d" stroke-width="2.4" stroke-linecap="round"/>` +
            '<path d="M16 17 Q9 16 8 9 Q15 9 16 17 Z" fill="#22c55e"/><path d="M16 14 Q23 13 24 6 Q17 6 16 14 Z" fill="#16a34a"/>',
        arbol: `${tierra}${tronco}${copa}`,
        frutos: `${tierra}${tronco}${copa}<circle cx="11" cy="15" r="2.3" fill="#dc2626"/><circle cx="20" cy="9" r="2.3" fill="#dc2626"/><circle cx="19" cy="16" r="2.3" fill="#dc2626"/>`,
    };
    const propio = ESTATUS_MUNDO[clave]?.[ESTATUS.indexOf(estatus)];
    return `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false" data-estatus="${estatus}">${propio || dibujos[estatus]}</svg>`;
}

// EL MÉTODO, A LA VISTA. Cada tabla se aprende en tres pasos, y quien juega ve en cuál va:
// descubrirla (ver cómo se arma), practicarla (hasta sabérsela) y recordarla (escribirla
// rápido en días distintos). Sale de lo que el juego ya sabe: si la vio o la jugó, y su estatus.
const PASOS_TABLA = ["Descubrir", "Practicar", "Recordar"];
/** Cuántos de los tres pasos lleva hechos una tabla. */
function pasosHechos(n, estatus = estatusTabla(n)) {
    if (estatus === "arbol" || estatus === "frutos") return 3;
    if (estatus === "arbolito") return 2;
    return descubiertas.includes(n) || tablaYaJugada(n) ? 1 : 0;
}
function pasosDeTabla(n, estatus) {
    const hechos = pasosHechos(n, estatus);
    const ahora = hechos < 3 ? `ahora toca ${PASOS_TABLA[hechos].toLowerCase()}` : "los tres pasos, hechos";
    return `<ol class="pasos-tabla" data-hechos="${hechos}" aria-label="Tabla del ${n}: ${ahora}">` +
        PASOS_TABLA.map((p, i) => `<li class="${i < hechos ? "hecho" : i === hechos ? "ahora" : ""}">${i < hechos ? "✓ " : ""}${p}</li>`).join("") + "</ol>";
}

/** Lo que toca en una tabla, en palabras: «ahora toca practicar» o «los tres pasos, hechos». */
const pasoQueToca = (hechos) => hechos < 3 ? `ahora toca ${PASOS_TABLA[hechos].toLowerCase()}` : "los tres pasos, hechos";
/** En el menú no caben las palabras: tres puntos (lleno = hecho, aro = el que toca). Solo se ven; el paso se dice aparte. */
const puntosDePasos = (hechos) => `<span class="pasos-menu" data-hechos="${hechos}" aria-hidden="true">` +
    PASOS_TABLA.map((_, i) => `<span class="punto-paso${i < hechos ? " hecho" : i === hechos ? " ahora" : ""}"></span>`).join("") + "</span>";

/** Repinta los puntos de las tablas del menú en lista (el menú se arma una sola vez, al cargar). */
function pintarPasosMenu() {
    document.querySelectorAll("#grid-tablas-container [data-tabla]").forEach((caja) => {
        const hechos = pasosHechos(Number(caja.dataset.tabla));
        caja.innerHTML = puntosDePasos(hechos) + `<span class="sr-only">, ${pasoQueToca(hechos)}</span>`;
        caja.closest("button")?.classList.toggle("tabla-sabida", tablaSabida(Number(caja.dataset.tabla)));
    });
}

function dibujoEstatus(estatus, clave) {
    return `<span class="estatus-dibujo">${svgEstatus(estatus, clave)}</span>`;
}

/**
 * Tras una partida: las tablas que llegaron a un estatus mayor que el
 * mejor que ya tuvieron. Se guarda el mejor, así que bajar (un fallo)
 * y volver a subir no se celebra dos veces. La semilla no se celebra:
 * es solo haber empezado.
 */
function subidasDeEstatus() {
    const mejores = mejoresEstatus();
    const subidas = [];
    for (let n = 1; n <= TABLAS; n++) {
        const ahora = estatusTabla(n);
        const nivel = ESTATUS.indexOf(ahora);
        if (nivel > (mejores[n] ?? -1)) {
            if (nivel >= 1 && mejores[n] !== undefined) subidas.push({ tabla: n, estatus: ahora });
            mejores[n] = nivel;
        }
    }
    almacen.guardar("estatus", JSON.stringify(mejores));
    return subidas;
}

function mejoresEstatus() {
    let g = null;
    try { g = JSON.parse(almacen.leer("estatus") || "null"); } catch (e) { g = null; }
    const limpio = {};
    if (g && typeof g === "object") {
        for (const [n, v] of Object.entries(g)) {
            if (Number(n) >= 1 && Number(n) <= TABLAS && Number.isInteger(v) && v >= -1 && v < ESTATUS.length) limpio[n] = v;   // -1: sin jugar
        }
    }
    return limpio;
}

/** Al empezar una partida, lo de antes queda anotado: así se ve qué subió en ella. */
function anotarEstatus() {
    const mejores = mejoresEstatus();
    for (let n = 1; n <= TABLAS; n++) {
        if (mejores[n] === undefined) mejores[n] = Math.max(-1, ESTATUS.indexOf(estatusTabla(n)));
    }
    almacen.guardar("estatus", JSON.stringify(mejores));
}

/** «¡Tu tabla del 7 ya es un árbol!» o «¡Crecieron tus tablas: la del 2 ya es un arbolito y la del 5 ya es un árbol!». */
function textoSubidas(subidas) {
    const un = (estatus) => unEstatus(estatus);
    if (subidas.length === 1) return `¡Tu tabla del ${subidas[0].tabla} ya es ${un(subidas[0].estatus)}!`;
    const partes = subidas.map(({ tabla, estatus }) => `la del ${tabla} ya es ${un(estatus)}`);
    return `¡Crecieron tus tablas: ${partes.slice(0, -1).join(", ")} y ${partes.at(-1)}!`;
}

/**
 * Cómo se pregunta: eligiendo mientras se aprende, escribiendo en cuanto
 * ya salió bien. Lo nuevo y lo recién fallado van con opciones, que
 * enseñan; lo que ya se acertó se escribe, que es como se demuestra.
 */
function seEscribe(a, b) {
    const ultimo = intentosDe(a, b).at(-1);
    return Boolean(ultimo && ultimo.ok && !ultimo.a);
}

// --- LO APRENDIDO EN ESTA PARTIDA ---
let florecidasAlEmpezar = new Set();
let marchitasAlEmpezar = new Set();
let hechosDeLaPartida = new Set();
let estrellasAlEmpezar = 0;

function clavesEnEstado(estado) {
    return new Set(Object.keys(hechos).filter((k) => {
        const [a, b] = k.split("x").map(Number);
        return estadoHecho(a, b) === estado;
    }));
}

function enumerar(lista) {
    return lista.length === 1 ? lista[0] : `${lista.slice(0, -1).join(", ")} y ${lista.at(-1)}`;
}

/**
 * Lo que dice la victoria, de mejor a peor noticia. Florecer exige otro
 * día, así que lo normal tras una partida es que haya cosas «casi»: se
 * dice qué falta para que florezcan, para que valga la pena volver.
 */
function fraseDeLoAprendido() {
    const jugadas = (estado) => [...hechosDeLaPartida].filter((k) => {
        const [a, b] = k.split("x").map(Number);
        return estadoHecho(a, b) === estado;
    });
    const nuevas = jugadas("florecida").filter((k) => !florecidasAlEmpezar.has(k));
    const regadas = jugadas("florecida").filter((k) => {
        const [a, b] = k.split("x").map(Number);
        return marchitasAlEmpezar.has(k) && !estaMarchita(a, b);
    });
    if (nuevas.length >= 5) return `¡${nuevas.length} multiplicaciones ${mundo().dice.yaPl}! Ya te las sabes de memoria.`;
    if (nuevas.length > 0) {
        const lista = enumerar(nuevas.map((k) => k.replace("x", " × ")));
        return nuevas.length === 1
            ? `¡${lista} ${mundo().dice.ya}! Ya te la sabes de memoria.`
            : `¡${lista} ${mundo().dice.yaPl}! Ya te las sabes de memoria.`;
    }
    if (regadas.length > 0) {
        return regadas.length === 1
            ? `¡${mundo().dice.cuidaste} 1 ${mundo().nombreFlor}! Sigue en tu mundo.`
            : `¡${mundo().dice.cuidaste} ${regadas.length} ${mundo().nombreFlores}! Siguen en tu mundo.`;
    }
    const casi = jugadas("casi").length;
    if (casi > 0) {
        return casi === 1
            ? `1 multiplicación está casi. Otro día, escríbela rápido y ${mundo().dice.sera}.`
            : `${casi} multiplicaciones están casi. Otro día, escríbelas rápido y ${mundo().dice.seran}.`;
    }
    const enCamino = jugadas("practica").length;
    // Todo lo jugado ya estaba sabido y no se falló nada: antes decía «Llevas 0 en camino».
    if (enCamino === 0) {
        const sabidas = jugadas("florecida").length;
        return sabidas > 0 ? `Repasaste ${sabidas === 1 ? "1 multiplicación que ya sabías" : `${sabidas} multiplicaciones que ya sabías`}: así no se olvidan.`
            : "¡Partida completa! Cada partida te acerca a saberlas de memoria.";
    }
    return enCamino === 1
        ? `Llevas 1 multiplicación en camino. Sigue practicando y ${mundo().dice.sera}.`
        : `Llevas ${enCamino} multiplicaciones en camino. Sigue practicando y ${mundo().dice.seran}.`;
}

const NOMBRES_ESTADO = { florecida: "ya te la sabes", marchita: "se te está olvidando, toca repasarla", casi: "casi", practica: "practicando", nuevo: "sin jugar" };
const simboloEstado = (estado) => ({ florecida: mundo().flor, marchita: mundo().dice.marca, casi: mundo().capullo, practica: mundo().brote, nuevo: "" })[estado];

// --- MI JARDÍN ---
//
// Antes, el jardín se vaciaba al terminar cada partida y lo único que
// quedaba eran las estrellas, que cuentan respuestas, no lo aprendido.
// Ahora hay un jardín permanente con una planta por multiplicación:
// verlo es ver lo que se sabe, y repasar es regarlo.
const PLANTA = {
    nuevo: { emoji: "🟫", get nombre() { return mundo().dice.nuevo; } },
    practica: { get emoji() { return mundo().brote; }, nombre: "practicando" },
    casi: { emoji: "🌷", nombre: "capullo, casi" },
    marchita: { get emoji() { return mundo().dice.marca; }, get nombre() { return `${mundo().dice.olvidado}, ${mundo().dice.cuidalo}`; } },
};

function plantaDe(a, b) {
    if (estaMarchita(a, b)) return { estado: "marchita", ...PLANTA.marchita };
    const estado = estadoHecho(a, b);
    if (estado === "florecida") return { estado, emoji: mundo().flora[a - 1], nombre: `${mundo().nombreFlor}, te la sabes` };
    if (estado === "casi") return { estado, emoji: mundo().capullo, nombre: mundo().nombreCapullo };
    return { estado, ...PLANTA[estado] };
}

function actualizarCuentaFlores() {
    const n = cuentaPorEstado().florecida;
    document.querySelectorAll(".cuenta-flores").forEach((e) => { e.textContent = String(n); });
    // Lo que se cuenta depende del mundo: «flores», «dinosaurios», «estrellas»…
    document.querySelectorAll(".nombre-flores").forEach((e) => { e.textContent = mundo().nombreFlores; });
    // El lugar donde crecen las 54 se llama como el mundo de cada quien: «Mi huerto», «Mi selva»…
    document.querySelectorAll(".nombre-lugar").forEach((e) => { e.textContent = mundo().lugar; });
    // La leyenda, con las palabras del mundo: «Por encontrar», «Dormido: despiértalo repasándolo».
    document.querySelectorAll(".dice-estatus2").forEach((e) => { e.textContent = nombreEstatus("arbolito"); });
    document.querySelectorAll(".dice-marca").forEach((e) => { e.textContent = mundo().dice.marca; });
    document.querySelectorAll(".dice-nuevo").forEach((e) => { e.textContent = mayuscula(mundo().dice.nuevo); });
    document.querySelectorAll(".dice-olvidado").forEach((e) => { e.textContent = `${mayuscula(mundo().dice.olvidado)}: ${mundo().dice.cuidalo}`; });
}

function consejoDelJardin(cuenta, marchitas) {
    if (marchitas > 0) return marchitas === 1
        ? `${mayuscula(mundo().dice.un)} ${mundo().nombreFlor} ${mundo().dice.olvida}: repasa su multiplicación en «Practicar lo que me falta» y ${mundo().dice.vuelve}.`
        : `${marchitas} ${mundo().nombreFlores} ${mundo().dice.olvidan}: repasa sus multiplicaciones en «Practicar lo que me falta» y ${mundo().dice.vuelven}.`;
    if (cuenta.casi > 0) return `Lo que está casi ${mundo().dice.sera} cuando lo escribas rápido otro día.`;
    if (cuenta.practica > 0) return "Lo que practicas avanza cuando aciertas: sigue practicando.";
    if (cuenta.nuevo === plantas().length) return `Juega una tabla y verás crecer tu ${mundo().lugar}.`;
    return "¡Qué mundo! Repásalo de vez en cuando para que nada se te olvide.";
}

const ORDEN_PLANTA = { nuevo: 0, practica: 1, casi: 2, florecida: 3 };
/** Cómo cambió una planta desde la última visita: crece, marchita, revive o nada. */
function cambioDePlanta(antes, ahora) {
    if (!antes || antes === ahora) return null;
    if (ahora === "marchita") return "marchita";
    if (antes === "marchita") return "revive";
    return (ORDEN_PLANTA[ahora] ?? 0) > (ORDEN_PLANTA[antes] ?? 0) ? "crece" : null;
}

function mostrarJardin() {
    const contenedor = document.getElementById("jardin-bancales");
    contenedor.replaceChildren();
    let marchitas = 0;
    let vistos = null;
    try { vistos = JSON.parse(almacen.leer("vistos") || "null"); } catch (e) { vistos = null; }
    if (!vistos || typeof vistos !== "object") vistos = null;   // la primera vez no se anima nada
    const ahora = {};
    for (let a = 1; a <= TABLAS; a++) {
        const bancal = document.createElement("section");
        bancal.className = "bancal-tabla bg-gradient-to-b from-amber-50 to-amber-100 border-b-4 border-amber-800/40 rounded-2xl px-2 py-2";
        bancal.setAttribute("aria-labelledby", `bancal-${a}`);
        const titulo = document.createElement("h3");
        titulo.id = `bancal-${a}`;
        // En el teléfono, «Tabla del 1 · Semilla» y «Ver la tabla del 1» se
        // partían en renglones sueltos: ahora cada parte va entera, y si no
        // caben juntas, el enlace baja a la derecha.
        titulo.className = "text-sm font-bold text-green-900 mb-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5";
        const estatus = estatusTabla(a);
        bancal.dataset.estatus = estatus || "";
        titulo.innerHTML = `<span class="flex items-center gap-1">${estatus ? dibujoEstatus(estatus) : ""}<button type="button" class="enlace-tactil hover:underline whitespace-nowrap">Tabla del ${a}</button>` +
            (estatus ? `<span class="estatus-nombre text-xs font-semibold text-green-800 whitespace-nowrap">${mayuscula(nombreEstatus(estatus))}</span>` : "") + "</span>" +
            `<button type="button" class="descubrir-bancal enlace-tactil text-sm font-semibold text-indigo-800 hover:underline whitespace-nowrap ml-auto"><span aria-hidden="true">🔍</span> Ver la tabla del ${a}</button>`;
        const [practicar, ver] = titulo.querySelectorAll("button");
        practicar.onclick = () => startTable(a);
        ver.onclick = () => mostrarDescubrir(a);
        const fila = document.createElement("ul");
        fila.className = "flex flex-wrap gap-1";
        for (let b = a; b <= MULTIPLICADORES; b++) {
            const p = plantaDe(a, b);
            if (p.estado === "marchita") marchitas++;
            const li = document.createElement("li");
            li.className = `planta planta-${p.estado}`;
            li.dataset.planta = `${a}x${b}`;
            li.dataset.estado = p.estado;
            ahora[`${a}x${b}`] = p.estado;
            const cambio = vistos && cambioDePlanta(vistos[`${a}x${b}`], p.estado);
            if (cambio) li.classList.add(`cambia-${cambio}`);
            const otra = b !== a && b <= TABLAS ? ` y ${b} por ${a}` : "";
            li.innerHTML = `<span class="dibujo">${svgPlanta(p.estado, perfilEnUso().mundo, a, variedadDePlanta(a, b))}</span>` +
                `<span class="etiqueta" aria-hidden="true">${a}×${b}</span>` +
                `<span class="sr-only">${a} por ${b}${otra}: ${p.nombre}</span>`;
            fila.appendChild(li);
        }
        bancal.append(titulo, fila);
        titulo.insertAdjacentHTML("afterend", pasosDeTabla(a, estatus));
        contenedor.appendChild(bancal);
    }

    almacen.guardar("vistos", JSON.stringify(ahora));
    pintarLeyendaEstatus();
    pintarAlbumRebeldes();
    // La leyenda, con los dibujos del mundo de quien juega.
    document.querySelectorAll("#screen-jardin [data-leyenda]").forEach((l) => {
        l.innerHTML = svgPlanta(l.dataset.leyenda, perfilEnUso().mundo, 1);
    });
    const cuenta = cuentaPorEstado();
    const total = plantas().length;
    document.getElementById("jardin-resumen").innerText = `${cuenta.florecida} de ${total} ${mundo().nombreFlores}`;
    const barra = document.getElementById("jardin-progreso");
    barra.setAttribute("aria-valuenow", String(cuenta.florecida));
    barra.setAttribute("aria-valuetext", `${cuenta.florecida} de ${total} ${mundo().nombreFlores}`);
    document.getElementById("jardin-barra").style.width = `${(cuenta.florecida / total) * 100}%`;
    document.getElementById("jardin-consejo").innerText = consejoDelJardin(cuenta, marchitas);
    pintarAmigos();
    actualizarBotonesFalta();
    mostrarPantalla("screen-jardin");
}

/** La leyenda de los estatus, con lo que pide cada uno (sin tiempo, con «Sin prisa»). */
function pintarLeyendaEstatus() {
    const N = ESTATUS.map((e) => nombreEstatus(e));
    const nombres = { semilla: `${mayuscula(N[0])}: la empezaste`, arbolito: `${mayuscula(N[1])}: te la sabes`, arbol: `${mayuscula(N[2])}: te la sabes toda`, frutos: `${mayuscula(N[3])}: y no la olvidas` };
    document.getElementById("estatus-leyenda").innerHTML = ESTATUS
        .map((e) => `<li class="flex items-center gap-1">${dibujoEstatus(e)} ${nombres[e]}</li>`).join("");
    document.getElementById("estatus-explica").innerText = sinPrisaActiva()
        ? `Juegas «Sin prisa»: no cuenta el tiempo. La tabla es ${unEstatus("arbol")} cuando escribes bien todas sus multiplicaciones en dos días distintos, y ${unEstatus("frutos")} cuando lo logras en tres días distintos, si no dejas de repasarla.`
        : `La tabla es ${unEstatus("arbol")} cuando escribes rápido todas sus multiplicaciones en dos días distintos, y ${unEstatus("frutos")} cuando lo logras en tres días distintos, si no dejas de repasarla. Con «Sin prisa», en la Aventura, no cuenta el tiempo.`;
}

// --- DESCUBRIR UNA TABLA ---
//
// La primera vez que se elige una tabla en el menú, antes de las
// preguntas, se ve cómo se forma: una fila de N puntos, otra, otra…
// hasta 10, con la cuenta de N en N y la multiplicación de cada paso.
// Al terminar, el truco de la tabla y cuáles de sus multiplicaciones
// ya se vieron en tablas de antes (7 × 3 es 3 × 7). Se puede saltar en
// cualquier momento, y volver a ver desde «Mi jardín».
//
// Solo aparece sola si la tabla no se descubrió ni se jugó: a quien ya
// la practica no se le interrumpe.
let descubiertas = [];
let descubriendo = { tabla: 2, filas: 0 };

function cargarDescubiertas() {
    try {
        const g = JSON.parse(almacen.leer("descubiertas") || "[]");
        descubiertas = Array.isArray(g) ? g.filter((n) => Number.isInteger(n) && n >= 1 && n <= TABLAS) : [];
    } catch (e) {
        descubiertas = [];
    }
}

function tablaYaJugada(n) {
    for (let b = 1; b <= MULTIPLICADORES; b++) {
        if (intentosDe(n, b).length > 0) return true;
    }
    return false;
}

/** Desde el menú: la primera vez, descubrir; si no, a practicar. */

// --- ACCIÓN DE HACER CRECER UNA FLOR EN EL JARDÍN ---
function sproutFlower(florecio = false) {
    const plot = document.getElementById("garden-plot");
    document.getElementById("garden-vacio")?.remove();
    const flower = document.createElement("div");
    
    const can = document.getElementById("watering-can");
    can.classList.add("animate-pour");
    setTimeout(() => {
        can.classList.remove("animate-pour");
    }, 1500);

    // La que florece (ya se sabe de memoria) crece más y brilla.
    flower.className = `absolute text-4xl animate-bloom transition-all duration-300${florecio ? " flor-florecida" : ""}`;
    
    // Distribución basada en el porcentaje actual de avance
    const percentage = (score / targetScore) * 100;
    const leftPos = Math.min(Math.max(percentage, 5), 90) + (Math.random() * 4 - 2); 
    
    const sizeScale = 0.8 + (Math.random() * 0.4);
    const swayDelay = Math.random() * 2;
    // Cada acierto deja un capullo del color de la tabla; lo que
    // florece de verdad (se sabe de memoria) sale ya florecido.
    const dibujo = svgPlanta(florecio ? "florecida" : "casi", perfilEnUso().mundo, numA || 1, variedadDePlanta(numA || 1, numB || 1));

    flower.style.left = `${leftPos}%`;
    flower.style.bottom = "8px";
    flower.style.transform = `scale(${sizeScale})`;
    flower.style.animationDelay = `${swayDelay}s`;
    
    flower.innerHTML = `
                <div class="relative flex flex-col items-center">
                    <span class="animate-sway inline-block planta-partida" aria-hidden="true">${dibujo}</span>
                </div>
            `;

    plot.appendChild(flower);
}
