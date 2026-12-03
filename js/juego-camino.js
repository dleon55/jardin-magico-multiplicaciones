// Qué toca ahora: «Seguir», el repaso de la semana, la Expedición de hoy, el diagnóstico y «Mi progreso».
//
// Salió de index.html (Hito 7.7, segunda parte) tal cual, sin cambiar lo que hace. Es un
// script clásico que solo declara: lo que lee o guarda vive dentro de funciones, que
// se llaman cuando el principal ya cargó (ver pruebas/archivos.spec.mjs).

// --- SEGUIR: UN SOLO CAMINO ---
//
// El menú ofrecía muchas entradas sueltas y un niño no sabía qué hacer
// después. «Seguir» elige lo que toca, en este orden:
//   1. regar lo que se marchita (si no, se pierde lo aprendido);
//   2. terminar la tabla empezada: hasta que cada multiplicación haya
//      salido bien la última vez (florecer pide otro día: eso lo hace
//      el repaso);
//   3. descubrir la siguiente tabla, de la más fácil a la más difícil;
//   4. repasar lo «casi», para que florezca;
//   5. con todo florecido, la Aventura o un reto de lógica.
// Las tablas van de lo fácil a lo difícil: la del 2 y la del 5 (las
// del doble y del reloj), luego 3, 4, 9 (con su truco), 6, 7, 8 y la
// del 1 al final, que no pide memoria.
const ORDEN_TABLAS = [2, 5, 3, 4, 9, 6, 7, 8, 1];

/**
 * Cuántas multiplicaciones de la tabla `n` faltan por aprender: las que
 * nunca se han respondido y las que la última vez salieron mal. Las
 * demás ya se saben un poco; afianzarlas es cosa del repaso (paso 4).
 */
function faltanEnTabla(n) {
    let faltan = 0;
    for (let b = 1; b <= MULTIPLICADORES; b++) {
        const ultimo = intentosDe(n, b).at(-1);
        if (!ultimo || !ultimo.ok) faltan++;
    }
    return faltan;
}

/** Lo que propone «Seguir»: { tipo, tabla?, que, detalle }. */
function siguientePaso(sinAventura = false) {
    const clase = tablaDeClase();
    if (clase) return { tipo: "tabla", tabla: clase, que: `Tabla del ${clase}`, detalle: "La tabla de la clase.", cara: "contenta" };
    const marchitas = plantas().filter(({ a, b }) => estaMarchita(a, b)).length;
    if (marchitas > 0) return { tipo: "falta", que: `${mundo().dice.cuidar} tu ${mundo().lugar}`, detalle: marchitas === 1 ? `${mayuscula(mundo().dice.un)} ${mundo().nombreFlor} ${mundo().dice.olvida}: repasa su multiplicación y ${mundo().dice.vuelve}.` : `${marchitas} ${mundo().nombreFlores} ${mundo().dice.olvidan}: repasa sus multiplicaciones y ${mundo().dice.vuelven}.`, cara: "animando" };
    // El camino: si lo aprendido acaba de abrir un mundo de la Aventura,
    // va primero (antes que la tabla empezada: con las plantas
    // compartidas, la siguiente tabla ya cuenta como empezada). Un mundo se propone hasta que
    // se juega una vez; después «Seguir» vuelve a las tablas, para que
    // un jefe difícil no detenga lo demás (el camino lo sigue mostrando).
    const tramo = CAMINO.find((t) => estadoTramo(t).estado === "abierto" && !(t.mundo !== undefined && yaJugoMundo(t.mundo)));
    if (!sinAventura && tramo?.mundo !== undefined) {
        const m = AVENTURA_MUNDOS[tramo.mundo];
        return { tipo: "aventura", mundo: tramo.mundo, que: `La Aventura: ${m.nombre}`,
            detalle: tramo.mundo === 0 ? `¡A vencer a los ${m.plural} con lo que sabes!` : `¡Ya sabes sus tablas! Se abrió el mundo de los ${m.plural}.`, cara: "celebrando" };
    }
    const enCurso = ORDEN_TABLAS.find((n) => tablaYaJugada(n) && faltanEnTabla(n) > 0);
    if (enCurso) {
        const f = faltanEnTabla(enCurso);
        return { tipo: "tabla", tabla: enCurso, que: `Tabla del ${enCurso}`, detalle: f === 1 ? "Te falta una por aprender." : `Te faltan ${f} por aprender.`, cara: "contenta" };
    }
    // Un jardín sin nada jugado: antes de la del 2, averiguar qué ya sabe.
    if (ORDEN_TABLAS.every((n) => !tablaYaJugada(n)) && !almacen.leer("diagnostico")) {
        return { tipo: "diagnostico", que: "¿Qué tablas ya sabes?", detalle: "Unas preguntas cortas, para no empezar por lo que ya sabes.", cara: "pensando" };
    }
    const nueva = ORDEN_TABLAS.find((n) => !tablaYaJugada(n));
    if (nueva) return { tipo: "tabla", tabla: nueva, que: `Tabla del ${nueva}`, detalle: "Nueva: vamos a descubrirla.", cara: "sorprendida" };
    const casi = hechosQueFaltan().length;
    if (casi > 0) return { tipo: "falta", que: "Terminar lo que está casi", detalle: casi === 1 ? `Una está casi: escríbela rápido y ${mundo().dice.sera}.` : `${casi} están casi: escríbelas rápido y ${mundo().dice.seran}.`, cara: "contenta" };
    // Con todas las tablas sabidas, una vez por semana toca repasarlas todas (Hito 6.6).
    if (repasoPendiente()) return { tipo: "repaso", que: "Repaso de la semana", detalle: "Diez de todas las tablas, para que nada se olvide.", cara: "contenta" };
    const ultimoNivel = AVENTURA_MUNDOS.length * NIVELES_POR_MUNDO - 1;
    if (!sinAventura && (aventuraGuardada.alcanzado ?? 0) < ultimoNivel) return { tipo: "aventura", que: "La Aventura", detalle: "¡Tu mundo está completo! Ve por el siguiente nivel.", cara: "celebrando" };
    return { tipo: "logica", que: "Un reto de lógica", detalle: "¡Tu mundo está completo! Pon a prueba tu cabeza.", cara: "celebrando" };
}

/** Pinta el botón «Seguir» con lo que toca. */
function pintarSeguir() {
    const p = siguientePaso();
    document.getElementById("seguir-que").textContent = p.que;
    document.getElementById("seguir-detalle").textContent = p.detalle;
    const boton = document.getElementById("btn-seguir");
    boton.dataset.tipo = p.tipo;
    boton.setAttribute("aria-label", `Seguir: ${p.que}`);   // el detalle va como descripción
    lumi("lumi-seguir", p.cara);
}

/** Hace lo que propone «Seguir». */
function seguir() {
    hacerPaso(siguientePaso());
}

function hacerPaso(p) {
    if (p.tipo === "tabla") elegirTabla(p.tabla);
    else if (p.tipo === "falta") startTable("falta");
    else if (p.tipo === "aventura") mostrarAventura();
    else if (p.tipo === "diagnostico") empezarDiagnostico();
    else if (p.tipo === "repaso") startTable("mix");
    else startTable("logica");
}

// --- REPASO DE LA SEMANA (Hito 6.6) ---
//
// Cuando ya se saben las ocho tablas, el mundo está completo y no queda
// nada nuevo. Las flores ya se marchitan solas si no se practican; el
// repaso se adelanta: una vez por semana, diez preguntas de todas las
// tablas mezcladas (el Desafío del Arcoíris). Al ganarlo, el sol del
// mundo brilla con rayos hasta el lunes siguiente, y hay 5 estrellas.
const BONO_REPASO = 5;
const TABLAS_DEL_REPASO = [2, 3, 4, 5, 6, 7, 8, 9];

/** El lunes de la semana de una fecha (AAAA-MM-DD): así se nombra cada semana. */
function lunesDe(fecha) {
    const dia = new Date(`${fecha}T00:00:00Z`).getUTCDay();   // 0 = domingo
    return fechaMenos(fecha, (dia + 6) % 7);
}

/** Las semanas con el repaso hecho (por su lunes), sin repetir. */
function leerRepasos(guardado = almacen.leer("repasos")) {
    try {
        const semanas = JSON.parse(guardado || "[]");
        return Array.isArray(semanas) ? [...new Set(semanas.filter(esFecha))] : [];
    } catch (e) { return []; }
}

const repasoHechoEstaSemana = () => leerRepasos().includes(lunesDe(hoy()));
const repasoPendiente = () => TABLAS_DEL_REPASO.every((n) => tablaSabida(n)) && !repasoHechoEstaSemana();

/** Al ganar el Desafío con el repaso pendiente: se anota la semana y se premia. Devuelve lo que se dice, o "". */
function anotarRepaso() {
    if (currentTable !== "mix" || equipo || !repasoPendiente()) return "";
    const semanas = [...leerRepasos(), lunesDe(hoy())].slice(-60);
    almacen.guardar("repasos", JSON.stringify(semanas));
    ganarEstrellas(BONO_REPASO);
    return `¡Repaso de la semana hecho! Ganaste ${BONO_REPASO} estrellas más. Llevas ${semanas.length === 1 ? "1 semana" : `${semanas.length} semanas`} cuidando lo que sabes.`;
}

// --- EXPEDICIÓN DE HOY (Hito 4.5) ---
//
// Un recorrido corto y distinto cada día, en dos paradas: primero lo
// que toca aprender (lo mismo que propone «Seguir», pero siempre una
// partida de tablas, nunca la Aventura) y después una ronda de
// «Enséñale a Lumi». Al completarla se planta un banderín en el mundo:
// uno por día, con 5 estrellas la primera vez del día. Se puede
// repetir, y dejarla a medias no quita nada.
const BONO_EXPEDICION = 5;

/** La primera parada, o null si aún no hay nada jugado (primero va el diagnóstico). */
function paradaUno() {
    const p = siguientePaso(true);
    return p.tipo === "diagnostico" ? null : p;
}

/** Los días con la expedición completa, sin repetir. */
function leerExpediciones(guardado = almacen.leer("expediciones")) {
    try {
        const dias = JSON.parse(guardado || "[]");
        return Array.isArray(dias) ? [...new Set(dias.filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)))] : [];
    } catch (e) { return []; }
}

const cuentaBanderines = (n) => (n === 1 ? "1 banderín" : `${n} banderines`);

function pintarExpedicion() {
    // Solo con el mundo a la vista; ahí ocupa el lugar de «Seguir».
    const p = ajustes.lista === true ? null : paradaUno();
    document.getElementById("expedicion").classList.toggle("hidden", !p);
    document.getElementById("seguir").classList.toggle("hidden", Boolean(p));
    if (!p) return;
    lumi("lumi-expedicion", p.cara);
    const sigue = siguientePaso();
    const tambien = document.getElementById("expedicion-tambien");
    tambien.classList.toggle("hidden", sigue.tipo !== "aventura");
    tambien.textContent = sigue.tipo === "aventura" ? `También puedes ir a ${sigue.que}` : "";
    const dias = leerExpediciones();
    const hecha = dias.includes(hoy());
    document.getElementById("expedicion-parada-1").textContent = p.que;
    // Si la parada es una tabla, sus tres pasos al lado: así se ve qué se va a hacer con ella.
    const pasos = document.getElementById("expedicion-pasos");
    const hechos = p.tipo === "tabla" ? pasosHechos(p.tabla) : null;
    pasos.innerHTML = hechos === null ? "" : `${puntosDePasos(hechos)}<span class="sr-only">, ${pasoQueToca(hechos)}</span>`;
    document.getElementById("expedicion-estado").textContent = hecha ? `¡Hecha hoy! Llevas ${cuentaBanderines(dias.length)}. Puedes repetirla.`
        : dias.length ? `Llevas ${cuentaBanderines(dias.length)}. ¡Planta el de hoy!`
        : "Dos paradas cortas y plantas un banderín en tu mundo.";
    const boton = document.getElementById("btn-expedicion");
    boton.textContent = hecha ? "Repetir la expedición" : "Empezar la expedición";
    boton.dataset.hecha = hecha ? "1" : "0";
    // La flecha señala lo que toca hoy: con la expedición ya hecha, no insiste.
    document.getElementById("expedicion-senal").classList.toggle("hidden", hecha || !brotePideSenal());
}

function empezarExpedicion() {
    const p = paradaUno();
    if (!p) return;
    hacerPaso(p);
    expedicion = { paso: 1 };
}

/** De la victoria de la primera parada a la segunda. */
function seguirExpedicion() {
    expedicion = { paso: 2 };
    mostrarEnsenar();
}

/** Cierra la expedición: el banderín y las estrellas, una vez por día. Devuelve lo que se dice. */
function completarExpedicion() {
    const dias = leerExpediciones();
    const primera = !dias.includes(hoy());
    if (primera) {
        almacen.guardar("expediciones", JSON.stringify([...dias, hoy()].slice(-60)));
        ganarEstrellas(BONO_EXPEDICION);
    }
    expedicion = null;
    return primera ? `¡Expedición completa! Plantaste un banderín en tu mundo y ganaste ${BONO_EXPEDICION} estrellas más.`
        : "¡Expedición completa otra vez! Tu banderín de hoy ya está plantado.";
}

// --- DIAGNÓSTICO INICIAL ---
//
// Dos multiplicaciones por tabla, de la más fácil a la más difícil (sin
// la del 1, que no pide memoria). Una tabla «se sabe» si las dos salen
// bien. Al fallar dos tablas seguidas se para: las siguientes son más
// difíciles. Nunca pasa de 16 preguntas. Lo que ya se sabe se siembra
// como «casi» (no florecido: florecer sigue pidiendo escribirla rápido
// en dos días distintos), así «Seguir» empieza por la primera que falta.
const TABLAS_DIAGNOSTICO = [2, 5, 3, 4, 9, 6, 7, 8];
const PREGUNTAS_POR_TABLA = 2;
let diag = null;

/** Opciones para a × b: la correcta y errores típicos (vecinas y la suma). */
function opcionesDiagnostico(a, b) {
    const p = a * b;
    const falsas = [a * (b + 1), a * (b - 1), (a + 1) * b, a + b, (a - 1) * b, p + 10]
        .filter((x, i, l) => x > 0 && x !== p && l.indexOf(x) === i).slice(0, 3);
    return barajar([p, ...falsas]);
}

function empezarDiagnostico() {
    initAudio();
    // De cada tabla, dos multiplicaciones distintas entre ×3 y ×9: las
    // de ×1, ×2 y ×10 se adivinan sin saber la tabla.
    const preguntas = TABLAS_DIAGNOSTICO.map((a) => ({ a, bs: barajar([3, 4, 5, 6, 7, 8, 9]).slice(0, PREGUNTAS_POR_TABLA) }));
    diag = { preguntas, tabla: 0, dentro: 0, bien: 0, hechas: 0, sabidas: [], fallidasSeguidas: 0 };
    document.getElementById("diag-pregunta").classList.remove("hidden");
    document.getElementById("diag-resultado").classList.add("hidden");
    document.getElementById("diag-saltar").classList.remove("invisible");
    mostrarPantalla("screen-diagnostico");
    pintarPreguntaDiagnostico();
    speak("¿Qué tablas ya sabes? Responde sin prisa.");
}

function pintarPreguntaDiagnostico() {
    const { a, bs } = diag.preguntas[diag.tabla];
    const b = bs[diag.dentro];
    diag.actual = { a, b };
    document.getElementById("diag-progreso").textContent = `Pregunta ${diag.hechas + 1}`;
    document.getElementById("diag-op").textContent = `${a} × ${b}`;
    const caja = document.getElementById("diag-opciones");
    caja.replaceChildren(...opcionesDiagnostico(a, b).map((v) => {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "btn-diag min-h-11 bg-white hover:bg-sky-50 border-4 border-sky-200 rounded-2xl py-3 text-3xl font-bold text-gray-800 shadow-md";
        boton.dataset.valor = String(v);
        boton.textContent = String(v);
        boton.onclick = () => responderDiagnostico(v);
        return boton;
    }));
    lumi("lumi-diag", "pensando");
}

/** Una respuesta (null = «No la sé»). Sin decir si estuvo bien: es para saber, no un examen. */
function responderDiagnostico(valor) {
    if (!diag || !diag.actual) return;
    const { a, b } = diag.actual;
    const bien = valor === a * b;
    // No se guarda cada respuesta: una tabla que no sabe quedaría como
    // «ya jugada» y se saltaría «Descubre la tabla». Al final solo se
    // siembra lo que sabe; lo demás sigue nuevo.
    diag.hechas++;
    if (bien) diag.bien++;
    diag.dentro++;
    if (diag.dentro >= PREGUNTAS_POR_TABLA) {
        if (diag.bien === PREGUNTAS_POR_TABLA) { diag.sabidas.push(a); diag.fallidasSeguidas = 0; }
        else diag.fallidasSeguidas++;
        diag.tabla++;
        diag.dentro = 0;
        diag.bien = 0;
    }
    const fin = diag.fallidasSeguidas >= 2 || diag.tabla >= diag.preguntas.length;
    if (fin) mostrarResultadoDiagnostico();
    else pintarPreguntaDiagnostico();
}

/** Siembra como «casi» las tablas que ya sabe (y la del 1, si sabe la del 2). */
function sembrarSabidas(sabidas) {
    const tablas = sabidas.includes(2) ? [1, ...sabidas] : sabidas;
    for (const a of tablas) {
        for (let b = 1; b <= MULTIPLICADORES; b++) {
            // Dos aciertos seguidos: «casi». Solo si no estaba ya mejor.
            if (["florecida", "casi"].includes(estadoHecho(a, b))) continue;
            registrarIntento(a, b, true, { modo: "o" });
            registrarIntento(a, b, true, { modo: "o" });
        }
    }
}

const listaTablas = (ts) => ts.length === 1 ? `la del ${ts[0]}`
    : `${ts.slice(0, -1).map((t) => `la del ${t}`).join(", ")} y la del ${ts.at(-1)}`;

function mostrarResultadoDiagnostico() {
    const sabidas = [...diag.sabidas].sort((x, y) => x - y);
    sembrarSabidas(diag.sabidas);
    almacen.guardar("diagnostico", hoy());
    diag.actual = null;
    document.getElementById("diag-pregunta").classList.add("hidden");
    document.getElementById("diag-resultado").classList.remove("hidden");
    document.getElementById("diag-saltar").classList.add("invisible");   // ya terminó: no hay qué saltar (invisible: «enlace-tactil» le gana a «hidden»)
    document.getElementById("diag-progreso").textContent = `${diag.hechas} preguntas`;
    const resumen = sabidas.length
        ? `¡Ya sabes ${listaTablas(sabidas)}!`
        : "¡Empezamos desde el principio!";
    const detalle = sabidas.length
        ? `Las puse en tu mundo como «casi»: ${mundo().dice.seran} cuando las escribas rápido otro día. Ahora vamos por lo que falta.`
        : "Así cada tabla es nueva: vamos a descubrir la del 2.";
    document.getElementById("diag-resumen").textContent = resumen;
    document.getElementById("diag-detalle").textContent = detalle;
    lumi("lumi-diag", sabidas.length ? "celebrando" : "contenta");
    if (sabidas.length) sonar("florecer");
    callarVoz();
    speak(`${resumen} ${detalle}`);
    const titulo = document.getElementById("diag-titulo");
    titulo.setAttribute("tabindex", "-1");
    titulo.focus({ preventScroll: true });
}

/** Saltar: no pregunta nada y no vuelve a proponerlo. */

// --- EL MUNDO VIVO (js/mundo.js) ---
//
// El inicio es un mundo: cada lugar es un botón sobre el dibujo. Los
// despiertos abren sus juegos; los dormidos dicen qué tablas faltan.

// --- MI PROGRESO (Hito 4.7) ---
//
// Una sola pantalla con el resumen del camino, el jardín, el mapa y el
// vivero. No guarda nada: todo se calcula de lo ya guardado. Con el mundo
// a la vista sustituye a los cuatro botones del inicio; con la lista,
// esos botones siguen.
const tantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

/** Los números del progreso. */
function resumenDeProgreso() {
    const tablas = [];
    for (let n = 1; n <= TABLAS; n++) tablas.push({ n, estado: tablaSabida(n) ? "sabida" : tablaYaJugada(n) ? "empezada" : "nueva" });
    return {
        tramos: CAMINO.filter((t) => estadoTramo(t).estado === "hecho").length,
        actual: tramoActual(),
        plantas: cuentaPorEstado(),
        tablas,
        sabidas: tablas.filter((t) => t.estado === "sabida").length,
        amigos: compras.length,
        banderines: leerExpediciones().length,
        racha: rachaActual(),
    };
}

/** La línea de la tarjeta del inicio. */
function resumenCortoDeProgreso() {
    const r = resumenDeProgreso();
    return `${r.tramos} de ${CAMINO.length} tramos · ${tantos(r.plantas.florecida, mundo().nombreFlor, mundo().nombreFlores)} · ${tantos(globalStars, "estrella", "estrellas")}`;
}

function mostrarProgreso() {
    cancelarEspera();
    callarVoz();
    pintarProgreso();
    mostrarPantalla("screen-progreso");
    const r = resumenDeProgreso();
    decirEnBrote(`Tu progreso. Llevas ${tantos(r.plantas.florecida, mundo().nombreFlor, mundo().nombreFlores)}. Sabes ${tantos(r.sabidas, "tabla", "tablas")}. Tienes ${tantos(globalStars, "estrella", "estrellas")}.`);
    desdeProgreso = true;   // desde aquí, «Menú» en las cuatro pantallas vuelve aquí
}

function pintarProgreso() {
    const r = resumenDeProgreso();
    const pon = (id, texto) => { document.getElementById(`progreso-${id}`).textContent = texto; };
    pon("lumi", textoEtapaLumi());
    // El camino.
    pon("camino-texto", r.actual ? `${r.tramos} de ${CAMINO.length} tramos · Ahora: ${nombreTramo(r.actual)}` : `¡Camino completo: ${r.tramos} de ${CAMINO.length} tramos!`);
    document.getElementById("progreso-camino-barra").style.width = `${(r.tramos / CAMINO.length) * 100}%`;
    // El jardín: una barra en tres tramos (florecidas, casi, en práctica); lo que falta queda en blanco.
    const total = plantas().length;
    pon("jardin-texto", `${r.plantas.florecida} de ${total} ${mundo().nombreFlores}`);
    document.getElementById("progreso-jardin-barra").replaceChildren(...["florecida", "casi", "practica"].map((estado) => {
        const tramo = document.createElement("span");
        tramo.className = `tramo-barra tramo-${estado}`;
        tramo.dataset.estado = estado;
        tramo.style.width = `${(r.plantas[estado] / total) * 100}%`;
        return tramo;
    }));
    pon("jardin-detalle", `${tantos(r.plantas.casi, "está casi", "están casi")} · ${r.plantas.practica} en práctica · ${r.plantas.nuevo} por descubrir`);
    // El mapa: una ficha por tabla.
    pon("mapa-texto", `Sabes ${r.sabidas} de ${TABLAS} tablas`);
    document.getElementById("progreso-mapa-fichas").replaceChildren(...r.tablas.map(({ n, estado }) => {
        const ficha = document.createElement("span");
        ficha.className = `ficha-tabla ficha-${estado}`;
        ficha.dataset.tabla = String(n);
        ficha.textContent = estado === "sabida" ? `${n} ✓` : estado === "empezada" ? `${n} •` : String(n);
        return ficha;
    }));
    // El vivero.
    pon("vivero-texto", `${tantos(globalStars, "estrella", "estrellas")} · Tienes ${r.amigos} de ${VIVERO.length} de la tienda`);
    pon("vivero-detalle", document.getElementById("vivero-antojo").textContent);
    // Lo demás que se ha ganado, si hay.
    pon("datos", [r.banderines ? `${cuentaBanderines(r.banderines)} de expedición` : "", r.racha >= 2 ? `${r.racha} días seguidos con la meta` : ""].filter(Boolean).join(" · "));
}
