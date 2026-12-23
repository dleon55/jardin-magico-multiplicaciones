// Otras maneras de jugar: «Antes de multiplicar», «Enséñale a Lumi», lo propio de Pro y jugar en equipo.
//
// Salió de index.html (Hito 7.7, segunda parte) tal cual, sin cambiar lo que hace. Es un
// script clásico que solo declara: lo que lee o guarda vive dentro de funciones, que
// se llaman cuando el principal ya cargó (ver pruebas/archivos.spec.mjs).

// --- ANTES DE MULTIPLICAR (js/semillero.js) ---
//
// Rondas de seis preguntas con dibujo, una oportunidad cada una. Lumi
// dice cada pregunta en voz: es el juego de quien aún no lee.
const piezaSemillero = (id) => document.getElementById(`semillero-${id}`);

function mostrarSemillero() {
    initAudio();
    cancelarEspera();
    callarVoz();
    semillero = { preguntas: rondaDeSemillero(), n: 0, bien: 0, paso: "pregunta" };
    mostrarPantalla("screen-semillero");
    siguienteDeSemillero();
}

function siguienteDeSemillero() {
    const s = semillero;
    if (!s) return;
    if (s.paso === "fin") { backToSelector(); return; }
    if (s.n >= SEMILLERO_PREGUNTAS) { terminarSemillero(); return; }
    const pregunta = s.preguntas[s.n];
    s.n++;
    s.paso = "pregunta";
    piezaSemillero("cuenta").textContent = `${s.n} de ${SEMILLERO_PREGUNTAS}`;
    piezaSemillero("nota").textContent = "";
    piezaSemillero("sigue").classList.add("hidden");
    piezaSemillero("pregunta").textContent = pregunta.texto;
    piezaSemillero("dibujo").innerHTML = pregunta.dibujo;
    lumi("lumi-semillero", "pensando");
    piezaSemillero("opciones").replaceChildren(...pregunta.opciones.map((valor) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "semillero-opcion bubble-font bg-white hover:bg-sky-50 border-4 border-sky-200 text-gray-900 text-3xl rounded-2xl shadow-md px-2 py-4 min-h-11";
        b.dataset.valor = String(valor);
        b.textContent = String(valor);
        b.onclick = () => responderSemillero(valor, b);
        return b;
    }));
    piezaSemillero("pregunta").focus({ preventScroll: true });
    speak(pregunta.voz);
}

function responderSemillero(valor, boton) {
    const s = semillero;
    if (!s || s.paso !== "pregunta") return;
    s.paso = "respondida";
    const pregunta = s.preguntas[s.n - 1];
    const acerto = valor === pregunta.respuesta;
    for (const b of piezaSemillero("opciones").querySelectorAll("button")) {
        b.disabled = true;
        if (Number(b.dataset.valor) === pregunta.respuesta) b.classList.add("ensenar-buena");
    }
    if (acerto) {
        s.bien++;
        ganarEstrellas(1);
        avanzarMision("acierto");
        sonar("acierto");
    } else boton.classList.add("ensenar-mala");
    const nota = acerto ? `¡Bien! ${pregunta.explicacion}` : pregunta.porQue[valor];
    piezaSemillero("nota").textContent = nota;
    lumi("lumi-semillero", acerto ? "celebrando" : "animando");
    const sigue = piezaSemillero("sigue");
    sigue.textContent = s.n >= SEMILLERO_PREGUNTAS ? "Terminar" : "Siguiente";
    sigue.classList.remove("hidden");
    sigue.focus();
    speak(textoParaVoz(nota));
}

function terminarSemillero() {
    const s = semillero;
    s.paso = "fin";
    anotarActividad("semillero", { rondas: 1, bien: s.bien, preguntas: SEMILLERO_PREGUNTAS });
    const dicho = s.bien === SEMILLERO_PREGUNTAS ? "¡Todas! Ya casi estás para las tablas."
        : s.bien === 0 ? "Hoy costó. Mira los dibujos con calma y prueba otra vez."
        : `Acertaste ${s.bien} de ${SEMILLERO_PREGUNTAS}. ¡Vas muy bien!`;
    piezaSemillero("cuenta").textContent = "";
    piezaSemillero("pregunta").textContent = dicho;
    piezaSemillero("dibujo").innerHTML = "";
    piezaSemillero("opciones").replaceChildren();
    piezaSemillero("nota").textContent = s.bien ? `Ganaste ${s.bien === 1 ? "1 estrella" : `${s.bien} estrellas`}.` : "";
    lumi("lumi-semillero", s.bien ? "celebrando" : "animando");
    const sigue = piezaSemillero("sigue");
    sigue.textContent = "Volver al inicio";
    sigue.classList.remove("hidden");
    sigue.focus();
    speak(dicho);
}

// --- ENSÉÑALE A LUMI (js/ensenar.js) ---
function mostrarEnsenar() {
    initAudio();
    cancelarEspera();
    callarVoz();
    ensenar = { n: 0, bien: 0, duda: null, paso: "juzgar", primera: true, total: esBrote() ? DUDAS_BROTE : DUDAS_POR_RONDA };
    mostrarPantalla("screen-ensenar");
    document.getElementById("ensenar-expedicion").classList.toggle("hidden", expedicion?.paso !== 2);
    siguienteDuda();
}

function botonEnsenar(texto, accion, clases = "") {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `btn-ensenar bg-white hover:bg-sky-50 border-4 border-sky-200 text-gray-800 font-bold text-lg rounded-2xl shadow-md px-3 py-3 min-h-11 ${clases}`;
    b.textContent = texto;
    b.onclick = () => accion(b);
    return b;
}

/** La siguiente duda de la ronda, o el final. */
function siguienteDuda() {
    if (!ensenar) return;
    const sigue = document.getElementById("ensenar-sigue");
    sigue.classList.add("hidden");
    document.getElementById("ensenar-nota").textContent = "";
    if (ensenar.paso === "fin") { backToSelector(); return; }
    if (ensenar.n >= ensenar.total) { terminarEnsenar(); return; }
    ensenar.n++;
    ensenar.duda = nuevaDuda();
    ensenar.paso = "juzgar";
    ensenar.primera = true;
    const { pregunta } = ensenar.duda;
    document.getElementById("ensenar-cuenta").textContent = `Duda ${ensenar.n} de ${ensenar.total}`;
    const caja = document.getElementById("ensenar-pregunta");
    caja.textContent = pregunta.texto;
    // El dibujo de la pregunta (el reloj, el calendario), si lo trae.
    if (pregunta.dibujo) caja.insertAdjacentHTML("beforeend", `<span class="flex justify-center mt-2">${pregunta.dibujo}</span>`);
    const dice = fraseDeLumi(ensenar.duda);
    document.getElementById("ensenar-dice").textContent = dice;
    lumi("lumi-ensenar", "pensando");
    document.getElementById("ensenar-botones").replaceChildren(
        botonEnsenar("Sí, está bien", () => juzgarALumi(true), "ensenar-si"),
        botonEnsenar("No, te equivocaste", () => juzgarALumi(false), "ensenar-no"));
    speak(`${pregunta.voz || textoParaVoz(pregunta.texto)} ${textoParaVoz(dice)}`);
}

/** Cierra la duda: la nota, la cara de Lumi y el botón para seguir. */
function cerrarDuda(acerto, nota, dice) {
    ensenar.paso = "resuelta";
    document.getElementById("ensenar-botones").querySelectorAll("button").forEach((b) => { b.disabled = true; });
    document.getElementById("ensenar-dice").textContent = dice;
    document.getElementById("ensenar-nota").textContent = nota;
    lumi("lumi-ensenar", acerto ? "celebrando" : "animando");
    if (acerto) {
        ensenar.bien++;
        ganarEstrellas(1);
        avanzarMision("acierto");
        sonar("acierto");
    }
    const sigue = document.getElementById("ensenar-sigue");
    sigue.textContent = ensenar.n >= ensenar.total ? "Terminar" : "Otra duda";
    sigue.classList.remove("hidden");
    sigue.focus();
    speak(textoParaVoz(`${dice} ${nota}`));
}

/** «Sí, está bien» o «No, te equivocaste». */
function juzgarALumi(diceQueSi) {
    if (!ensenar || ensenar.paso !== "juzgar") return;
    const { duda } = ensenar;
    const { pregunta } = duda;
    if (duda.acierta) {
        if (diceQueSi) cerrarDuda(true, `¡Bien visto! ${pregunta.explicacion}`, "¡Sí la sabía!");
        else cerrarDuda(false, `Esta vez Lumi tenía razón. ${pregunta.explicacion}`, `Creo que sí era ${duda.dicha.etiqueta}…`);
        return;
    }
    if (diceQueSi) {
        anotarActividad("ensenar", { pasados: 1 });
        cerrarDuda(false, `No estaba bien. Dile a Lumi: «${duda.error}»`, "Mmm… algo no me cuadra.");
        return;
    }
    anotarActividad("ensenar", { atrapados: 1 });
    // Lumi se equivocó y se lo dijeron: ahora, a enseñarle la buena.
    ensenar.paso = "corregir";
    document.getElementById("ensenar-dice").textContent = "¡Ay! Entonces, ¿cuál es la buena?";
    document.getElementById("ensenar-nota").textContent = "";
    document.getElementById("ensenar-botones").replaceChildren(...pregunta.opciones
        .filter((o) => o.valor !== duda.dicha.valor)
        .map((o) => { const b = botonEnsenar(o.etiqueta, (boton) => corregirALumi(o, boton), "ensenar-opcion"); b.dataset.valor = String(o.valor); return b; }));
    speak("¡Ay! Entonces, ¿cuál es la buena?");
}

/** Elegir la respuesta buena para enseñársela a Lumi. */
function corregirALumi(opcion, boton) {
    if (!ensenar || ensenar.paso !== "corregir") return;
    const { duda } = ensenar;
    if (opcion.valor === duda.pregunta.respuesta) {
        boton.classList.add("ensenar-buena");
        // Solo a la primera cuenta como enseñada (y da la estrella).
        cerrarDuda(ensenar.primera, `Dile a Lumi: «${duda.error}»${ensenar.primera ? " Le enseñaste: +1 estrella." : ""}`, "¡Ah, ya entendí! Gracias por enseñarme.");
        return;
    }
    ensenar.primera = false;
    boton.disabled = true;
    boton.classList.add("ensenar-mala");
    document.getElementById("ensenar-nota").textContent = `Esa tampoco. ${duda.pregunta.porQue?.[opcion.valor] ?? ""} Prueba otra.`.replace("  ", " ");
}

function terminarEnsenar() {
    ensenar.paso = "fin";
    const { bien } = ensenar;
    anotarActividad("ensenar", { rondas: 1, dudas: ensenar.total, bien });
    document.getElementById("ensenar-cuenta").textContent = `${bien} de ${ensenar.total}`;
    document.getElementById("ensenar-pregunta").textContent = bien === ensenar.total ? "¡Lumi aprendió todo contigo!" : "¡Gracias por la clase!";
    const dice = bien === 0 ? "Hoy nos costó a los dos. ¿Lo intentamos otra vez?"
        : `Resolvimos ${bien === 1 ? "1 duda" : `${bien} dudas`} de ${ensenar.total}. ¡Qué bien enseñas!`;
    document.getElementById("ensenar-dice").textContent = dice;
    document.getElementById("ensenar-botones").replaceChildren();
    const banderin = expedicion?.paso === 2 ? completarExpedicion() : "";
    document.getElementById("ensenar-nota").textContent = [bien ? `Ganaste ${bien === 1 ? "1 estrella" : `${bien} estrellas`}.` : "", banderin].filter(Boolean).join(" ");
    lumi("lumi-ensenar", bien ? "celebrando" : "animando");
    const sigue = document.getElementById("ensenar-sigue");
    sigue.textContent = "Volver al inicio";
    sigue.classList.remove("hidden");
    sigue.focus();
    if (banderin) sonar("nivel");
    speak([dice, banderin].filter(Boolean).join(" "));
}

// --- LOS TRES TONOS: lo propio de Pro ---
//
// Pro mide: la precisión de lo respondido y el tiempo de cada partida
// contra la mejor marca propia (nunca contra otros). Con «Sin prisa» o
// en equipo no se mide el tiempo.
// Se redondea a segundos antes de partir en minutos: 1:59,6 era «1:00» y no «2:00».
const minSeg = (ms) => { const t = Math.round(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };

function leerMarcas() {
    try {
        const m = JSON.parse(almacen.leer("marcas") || "{}");
        return m && typeof m === "object" && !Array.isArray(m) ? m : {};
    } catch (e) { return {}; }
}

/** «38 de 54 · precisión 93%» */
function datosPro() {
    const intentos = Object.values(hechos).flat();
    const partes = [`${cuentaPorEstado().florecida} de ${plantas().length}`];
    if (intentos.length) partes.push(`precisión ${Math.round((intentos.filter((i) => i.ok).length / intentos.length) * 100)}%`);
    const marcas = Object.keys(leerMarcas()).filter((k) => !/^\d+$/.test(k)).length;   // sin las de tablas de antes (partidas de diez), que ya no cuentan
    if (marcas) partes.push(marcas === 1 ? "1 marca" : `${marcas} marcas`);
    return partes.join(" · ");
}

/** En la victoria (solo Pro): el tiempo de la partida y la mejor marca en ese juego. */
function marcarTiempo() {
    const linea = document.getElementById("victoria-tiempo");
    const medir = tonoActual() === "pro" && !sinPrisaActiva() && !equipo && inicioPartida > 0;
    linea.classList.toggle("hidden", !medir);
    if (!medir) { linea.textContent = ""; return; }
    const ms = Math.max(0, Date.now() - inicioPartida);
    const marcas = leerMarcas();
    // Las tablas van en rondas de 5 desde diciembre de 2026: su marca lleva otra clave, para no
    // compararla con las de partidas de 10 (40 s contra 25 s parecía un récord y no lo era).
    const clave = typeof currentTable === "number" ? `${currentTable}r5` : String(currentTable);
    const mejor = Number.isFinite(marcas[clave]) && marcas[clave] > 0 ? marcas[clave] : null;
    if (mejor === null || ms < mejor) {
        marcas[clave] = ms;
        almacen.guardar("marcas", JSON.stringify(marcas));
        linea.textContent = mejor === null ? `Tiempo: ${minSeg(ms)}. Es tu primera marca aquí: a vencerla.`
            : `Tiempo: ${minSeg(ms)}. ¡Nueva marca! La anterior era ${minSeg(mejor)}.`;
    } else {
        linea.textContent = `Tiempo: ${minSeg(ms)}. Tu mejor marca: ${minSeg(mejor)}.`;
    }
}

// --- EN EQUIPO (issue #70) ---
//
// Dos o tres niños se turnan en el mismo aparato, sin servidor. En
// cada pregunta se carga el jardín de quien tiene el turno: lo que
// contesta crece en su jardín, con sus estrellas y su meta de hoy. La
// meta del equipo es común (10 aciertos entre todos), no se compara a
// nadie y no hay mensajes entre niños. Al terminar o salir, vuelve el
// jardín de quien abrió el modo.
const MAX_EQUIPO = 3;
let equipo = null;   // { ids, turno, original }

function mostrarEquipo() {
    cancelarEspera();
    callarVoz();
    document.getElementById("equipo-aviso").textContent = "";
    pintarEquipo([perfilActual]);
    mostrarPantalla("screen-equipo");
}

function pintarEquipo(marcados) {
    const caja = document.getElementById("equipo-jugadores");
    caja.replaceChildren(...perfiles.filter((p) => p.iniciado).map((p) => {
        const label = document.createElement("label");
        label.className = "jugador-equipo flex items-center gap-2 min-h-11 px-3 py-1 rounded-full border-2 border-rose-200 bg-white font-bold text-gray-900 cursor-pointer has-[:checked]:bg-rose-100 has-[:checked]:border-rose-500";
        const caja = document.createElement("input");
        caja.type = "checkbox";
        caja.value = p.id;
        caja.checked = marcados.includes(p.id);
        caja.className = "w-5 h-5 accent-rose-600";
        caja.addEventListener("change", marcarTablasEquipo);
        const nombre = document.createElement("span");
        nombre.textContent = `${p.emoji} ${nombreDe(p)}`;
        label.append(caja, nombre);
        return label;
    }));
    const tablas = document.getElementById("equipo-tablas");
    tablas.replaceChildren(...[...ORDEN_TABLAS.filter((n) => n !== 1).sort((x, y) => x - y), "mix"].map((t) => {
        const b = document.createElement("button");
        b.type = "button";
        b.dataset.tabla = String(t);
        b.className = `btn-tabla-equipo min-h-11 rounded-xl border-2 border-rose-300 bg-white hover:bg-rose-50 font-bold text-rose-900 ${t === "mix" ? "col-span-2" : ""}`;
        b.textContent = t === "mix" ? "Todas" : `Del ${t}`;
        b.setAttribute("aria-label", t === "mix" ? "Todas las tablas mezcladas" : `Tabla del ${t}`);
        b.onclick = () => empezarEquipo(t);
        return b;
    }));
    marcarTablasEquipo();
}

/**
 * Con menos de dos marcados, las tablas se ven en espera (borde punteado,
 * fondo gris) y el lector de pantalla oye qué falta. Siguen respondiendo
 * al toque para decirlo: un botón muerto no le explica nada a un niño.
 */
function marcarTablasEquipo() {
    const listos = elegidosEquipo().length >= 2;
    document.getElementById("equipo-falta").classList.toggle("hidden", listos);
    document.querySelectorAll("#equipo-tablas .btn-tabla-equipo").forEach((b) => {
        b.dataset.espera = String(!listos);
        if (listos) b.removeAttribute("aria-describedby"); else b.setAttribute("aria-describedby", "equipo-falta");
        b.classList.toggle("border-dashed", !listos);
        b.classList.toggle("bg-gray-50", !listos);
        b.classList.toggle("bg-white", listos);
    });
}

function elegidosEquipo() {
    return [...document.querySelectorAll("#equipo-jugadores input:checked")].map((c) => c.value);
}

/** Añade a quien falta: si ya tiene jardín, lo marca; si no, se lo crea. */
function anadirCompanero(evento) {
    evento?.preventDefault();
    const campo = document.getElementById("equipo-nombre");
    const nombre = campo.value.trim().slice(0, 20);
    if (!nombre) return false;
    const marcados = elegidosEquipo();
    const igual = (x, y) => x.toLocaleLowerCase("es") === y.toLocaleLowerCase("es");
    // A quien se crea aquí le toca un personaje que nadie usa: en el
    // turno se distingue también por el dibujo, no solo por el nombre.
    const usados = new Set(perfiles.map((p) => p.emoji));
    const libre = [PERSONAJE_INICIAL, ...PERSONAJES].find((e) => !usados.has(e)) ?? PERSONAJE_INICIAL;
    const perfil = perfiles.find((p) => p.iniciado && igual(p.nombre, nombre)) || nuevoPerfil(nombre, true, MUNDO_INICIAL, libre);
    guardarPerfiles();
    campo.value = "";
    pintarEquipo([...marcados, perfil.id]);   // también marca las tablas
    document.getElementById("equipo-aviso").textContent = `${nombre} se une al equipo.`;
    return false;
}

function empezarEquipo(tabla) {
    const ids = elegidosEquipo();
    const aviso = document.getElementById("equipo-aviso");
    if (ids.length < 2) { aviso.textContent = "Elijan al menos a dos para jugar en equipo."; return; }
    if (ids.length > MAX_EQUIPO) { aviso.textContent = `Como mucho ${MAX_EQUIPO}: así a nadie le toca esperar demasiado.`; return; }
    // Empieza quien abrió el modo; los demás, en el orden de la lista.
    ids.sort((x, y) => (y === perfilActual) - (x === perfilActual));
    equipo = { ids, turno: -1, original: perfilActual };
    startTable(tabla);
}

/** Antes de cada pregunta: le toca al siguiente, con su jardín. */
function pasarTurno() {
    equipo.turno = (equipo.turno + 1) % equipo.ids.length;
    usarPerfil(equipo.ids[equipo.turno]);
    pintarTurno();
}

function pintarTurno() {
    const banda = document.getElementById("turno-equipo");
    banda.classList.toggle("hidden", !equipo);
    if (!equipo) { banda.textContent = ""; return; }
    const p = perfilEnUso();
    banda.textContent = `Turno de ${p.emoji} ${nombreDe(p)} · Entre todos: ${score}\u00a0de\u00a0${targetScore}`;
}

function nombresEquipo() {
    const nombres = equipo.ids.map((id) => nombreDe(perfiles.find((p) => p.id === id)));
    return `${nombres.slice(0, -1).join(", ")} y ${nombres.at(-1)}`;
}

/** Al terminar o salir: vuelve el jardín de quien abrió el modo. */
function terminarEquipo() {
    if (!equipo) return;
    const original = equipo.original;
    equipo = null;
    pintarTurno();
    if (perfiles.some((p) => p.id === original)) usarPerfil(original);
}
