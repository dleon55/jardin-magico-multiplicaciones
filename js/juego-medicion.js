// LA MEDICIÓN DE ENTRADA Y DE SALIDA (para un piloto de dos semanas).
//
// El diagnóstico de la bienvenida se adapta y se detiene al fallar: sirve para
// saber por dónde empezar, no para comparar. La medición es fija: las mismas 16
// multiplicaciones (dos por tabla, del 2 al 9, entre ×3 y ×9) al empezar y al
// terminar. En la salida van volteadas (7 × 4 se vuelve 4 × 7) y en otro orden,
// para que no se responda de memoria la posición. Se guarda cuántas salieron
// bien, qué tablas salieron completas y la mediana de segundos de las correctas.
// Nunca se dice si una respuesta estuvo bien, ni al final: es para medir, no un examen.
//
// Es un script clásico que solo declara.

const MEDICION_HECHOS = [[2, 7], [5, 6], [3, 8], [4, 7], [9, 6], [6, 7], [7, 9], [8, 4],
    [2, 9], [5, 8], [3, 6], [4, 3], [9, 4], [6, 8], [7, 5], [8, 7]];   // 16 hechos distintos
const MEDICION_TOPE_MS = 30000;   // una pregunta abandonada no arruina la mediana
let medicion = null;
const TOQUE_DOBLE_MS = 300;

/** Desactiva un momento los botones de una pregunta nueva: el segundo toque de un doble toque no cae en ellos.
 *  Al volver, le regresa el foco que perdió al desactivarse (teclado). */
function bloquearUnMomento(selector) {
    const botones = [...document.querySelectorAll(selector)], foco = document.activeElement;
    botones.forEach((b) => { b.disabled = true; });
    setTimeout(() => {
        botones.forEach((b) => { b.disabled = false; });
        if (document.activeElement === document.body && botones.includes(foco)) foco.focus();
    }, TOQUE_DOBLE_MS);
}

/** Las 16 preguntas de una medición ("entrada" o "salida"). */
function preguntasDeMedicion(cual) {
    if (cual !== "salida") return MEDICION_HECHOS.map(([a, b]) => ({ a, b }));
    // Volteadas y en otro orden fijo: primero las de posición impar, luego las pares, al revés.
    const orden = [...MEDICION_HECHOS.filter((_, i) => i % 2), ...MEDICION_HECHOS.filter((_, i) => !(i % 2))].reverse();
    return orden.map(([a, b]) => ({ a: b, b: a }));
}

/** Resumen de las respuestas [{a, b, bien, ms}]: { bien, total, seg, sabidas }. */
function resumenDeMedicion(respuestas) {
    const tiempos = respuestas.filter((r) => r.bien).map((r) => Math.min(r.ms, MEDICION_TOPE_MS)).sort((x, y) => x - y);
    const mitad = Math.floor(tiempos.length / 2);
    const mediana = !tiempos.length ? null : tiempos.length % 2 ? tiempos[mitad] : (tiempos[mitad - 1] + tiempos[mitad]) / 2;
    const porTabla = new Map();
    for (const r of respuestas) {
        // La tabla de cada pregunta es la del hecho original (en la salida van volteadas).
        const t = MEDICION_HECHOS.find(([a, b]) => (a === r.a && b === r.b) || (a === r.b && b === r.a))?.[0];
        porTabla.set(t, (porTabla.get(t) ?? 0) + (r.bien ? 1 : 0));
    }
    return {
        bien: respuestas.filter((r) => r.bien).length,
        total: respuestas.length,
        seg: mediana === null ? null : Math.round(mediana / 100) / 10,
        sabidas: [...porTabla].filter(([, n]) => n === 2).map(([t]) => t).sort((x, y) => x - y),
    };
}

/** Lo guardado de una medición de un perfil, o null. */
function leerMedicion(perfil, cual) {
    try {
        const m = JSON.parse(almacen.leerDe(perfil, `medicion-${cual}`) || "null");
        return m && Number.isInteger(m.bien) && Number.isInteger(m.total) && typeof m.fecha === "string" ? m : null;
    } catch (e) { return null; }
}

/** «(8 de enero): 12 de 16 bien · 5.2 s por respuesta»; sin correctas, sin segundos. */
const textoDeMedicion = (m) => `(${fechaLarga(m.fecha)}): ${m.bien} de ${m.total} bien${m.seg === null ? "" : ` · ${String(m.seg).replace(".", ",")} s por respuesta`}`;

/** La que cuenta: si se repitió, la primera, porque la repetida ya conocía las preguntas. */
const medicionQueCuenta = (perfil, cual) => leerMedicion(perfil, `${cual}-anterior`) || leerMedicion(perfil, cual);

/** La línea para quien acompaña: antes, después y cuánto cambió. "" si no hay medición. */
function lineaDeMedicion(perfil) {
    const e = medicionQueCuenta(perfil, "entrada");
    const s = medicionQueCuenta(perfil, "salida");
    if (!e) return "";
    let linea = `Medición de entrada ${textoDeMedicion(e)}.`;
    if (s) {
        const d = s.bien - e.bien;
        linea += ` Medición de salida ${textoDeMedicion(s)}. ` +
            `Cambio: ${d > 0 ? `${d} más bien` : d === 0 ? "las mismas bien" : `${-d} menos bien`}` +
            (e.seg !== null && s.seg !== null && e.seg !== s.seg ? `, ${String(Math.abs(Math.round((e.seg - s.seg) * 10) / 10)).replace(".", ",")} s ${s.seg < e.seg ? "más rápido" : "más lento"}.` : ".");
    }
    for (const cual of ["entrada", "salida"]) {
        const r = leerMedicion(perfil, `${cual}-anterior`) && leerMedicion(perfil, cual);
        if (r) linea += ` La de ${cual} se repitió ${textoDeMedicion(r)}; cuenta la primera.`;
    }
    return linea;
}

/** Para el enlace de avance: «12.52» (bien y décimas) o «12.52-15.31»; "" sin medición. */
function medicionParaEnlace(perfil) {
    const parte = (m) => `${m.bien}.${m.seg === null ? 0 : Math.min(300, Math.round(m.seg * 10))}`;
    const e = medicionQueCuenta(perfil, "entrada");
    const s = medicionQueCuenta(perfil, "salida");
    return e ? parte(e) + (s ? `-${parte(s)}` : "") : "";
}

/** Lo que trae «med=…»: { entrada, salida? } con { bien, seg }, o null si no tiene sentido. */
function leerMedicionDeEnlace(texto) {
    const m = /^(\d{1,2})\.(\d{1,3})(?:-(\d{1,2})\.(\d{1,3}))?$/.exec(String(texto ?? ""));
    if (!m) return null;
    const parte = (bien, dec) => ({ bien: Number(bien), seg: Number(dec) ? Number(dec) / 10 : null });
    const r = { entrada: parte(m[1], m[2]) };
    if (m[3] !== undefined) r.salida = parte(m[3], m[4]);
    return [r.entrada, r.salida].every((x) => !x || (x.bien <= 16 && (x.seg === null || x.seg <= 30))) ? r : null;
}

/** «12 → 15 de 16» para la tabla del grupo. */
function medicionEnGrupo(texto) {
    const m = leerMedicionDeEnlace(texto);
    if (!m) return "—";
    const seg = (x) => (x.seg === null ? "" : ` (${String(x.seg).replace(".", ",")} s)`);
    return m.salida ? `${m.entrada.bien}${seg(m.entrada)} → ${m.salida.bien}${seg(m.salida)} de 16` : `${m.entrada.bien}${seg(m.entrada)} de 16; falta la salida`;
}

// --- La pantalla ---

function empezarMedicion(cual) {
    initAudio();
    medicion = { cual, preguntas: preguntasDeMedicion(cual), i: 0, respuestas: [] };
    document.getElementById("med-titulo").textContent = cual === "salida" ? "Medición de salida" : "Medición de entrada";
    document.getElementById("med-pregunta").classList.remove("hidden");
    document.getElementById("med-resultado").classList.add("hidden");
    mostrarPantalla("screen-medicion");
    pintarPreguntaMedicion();
    speak("Responde lo que sepas, sin prisa. Si no la sabes, toca «No la sé».");
}

function pintarPreguntaMedicion() {
    const { a, b } = medicion.preguntas[medicion.i];
    document.getElementById("med-progreso").textContent = `Pregunta ${medicion.i + 1} de ${medicion.preguntas.length}`;
    document.getElementById("med-op").textContent = `${a} × ${b}`;
    document.getElementById("med-opciones").replaceChildren(...opcionesDiagnostico(a, b).map((v) => {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "btn-med min-h-11 bg-white hover:bg-sky-50 border-4 border-sky-200 rounded-2xl py-3 text-3xl font-bold text-gray-800 shadow-md";
        boton.dataset.valor = String(v);
        boton.textContent = String(v);
        boton.onclick = () => responderMedicion(v);
        return boton;
    }));
    medicion.desde = performance.now();
    bloquearUnMomento("#med-opciones button, #med-nose");
}

/** Una respuesta (null = «No la sé»). No se dice si estuvo bien. */
function responderMedicion(valor) {
    if (!medicion || medicion.i >= medicion.preguntas.length) return;
    const { a, b } = medicion.preguntas[medicion.i];
    medicion.respuestas.push({ a, b, bien: valor === a * b, ms: Math.round(performance.now() - medicion.desde) });
    medicion.i++;
    if (medicion.i < medicion.preguntas.length) { pintarPreguntaMedicion(); return; }
    const clave = `medicion-${medicion.cual}`, previa = almacen.leer(clave);
    // Solo se anota la primera: repetir otra vez no la borra.
    if (previa && !leerMedicion(perfilActual, `${medicion.cual}-anterior`)) almacen.guardar(`${clave}-anterior`, previa);
    almacen.guardar(clave, JSON.stringify({ ...resumenDeMedicion(medicion.respuestas), fecha: hoy() }));
    document.getElementById("med-pregunta").classList.add("hidden");
    document.getElementById("med-resultado").classList.remove("hidden");
    document.getElementById("med-progreso").textContent = "";
    document.getElementById("med-resumen").textContent = "¡Listo! Gracias por responder.";
    callarVoz();
    speak("¡Listo! Gracias por responder.");
    const titulo = document.getElementById("med-titulo");
    titulo.setAttribute("tabindex", "-1");
    titulo.focus({ preventScroll: true });
}

/** A su inicio: en la de adultos está «Borrar este avance». */
function terminarMedicion() {
    medicion = null;
    backToSelector();
}
