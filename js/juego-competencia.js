// COMPETENCIA POR EQUIPOS, en el salón (pedido de una niña que lo probó: «en mi
// escuela la maestra pone juegos para competir por equipos»).
//
// Se juega en un solo aparato, proyectado. De 2 a 4 equipos; cada uno elige SU
// tabla, así compite parejo quien va empezando con quien ya sabe más. Por turnos,
// cada equipo recibe una multiplicación de su tabla y dice la respuesta en voz
// alta; quien proyecta toca la que dijeron. Al fallar se muestra la correcta: se
// aprende también mirando el turno de los demás. Gana quien acierte más al final
// de las rondas. No toca el avance de ningún jardín: es un juego de clase.
//
// Es un script clásico que solo declara.

const COMPETENCIA_NOMBRES = ["Los Girasoles", "Los Cometas", "Las Ardillas", "Los Volcanes"];
const COMPETENCIA_COLORES = ["comp-1", "comp-2", "comp-3", "comp-4"];
const COMPETENCIA_TABLAS = [2, 3, 4, 5, 6, 7, 8, 9, "mix"];
const COMPETENCIA_RONDAS = [3, 5, 8];
let competencia = null;
let armadoCompetencia = { equipos: 2, rondas: 5, nombres: [...COMPETENCIA_NOMBRES], tablas: [2, 3, 4, 5] };

/** Las `n` multiplicaciones de un equipo, sin repetir mientras alcance (×2 a ×10). */
function preguntasDeEquipo(tabla, n) {
    const salen = [];
    while (salen.length < n) {
        const tanda = tabla === "mix"
            ? barajar([2, 3, 4, 5, 6, 7, 8, 9].flatMap((a) => [3, 4, 6, 7, 8, 9].map((b) => ({ a, b })))).slice(0, 9)
            : barajar([2, 3, 4, 5, 6, 7, 8, 9, 10]).map((b) => ({ a: tabla, b }));
        salen.push(...tanda);
    }
    return salen.slice(0, n);
}

/** Los equipos con más aciertos (más de uno si empatan). */
function ganadoresDe(equipos) {
    const mejor = Math.max(...equipos.map((e) => e.puntos));
    return equipos.filter((e) => e.puntos === mejor);
}

const nombreTabla = (t) => (t === "mix" ? "todas" : `la del ${t}`);

function mostrarCompetencia() {
    initAudio();
    // La tabla de la clase, para todos.
    const clase = ajustes.tablaClase;
    if (clase && clase !== armadoCompetencia.clase) armadoCompetencia.tablas.fill(clase);
    armadoCompetencia.clase = clase;
    pintarArmado();   // antes: el título, a donde va el foco, se oculta al jugar
    mostrarPantalla("screen-competencia");
}

function pintarArmado() {
    document.getElementById("comp-intro").classList.remove("hidden");
    document.getElementById("comp-armar").classList.remove("hidden");
    document.getElementById("comp-jugar").classList.add("hidden");
    document.getElementById("comp-final").classList.add("hidden");
    const seguir = document.getElementById("comp-seguir");
    seguir.classList.toggle("hidden", !competencia);
    if (competencia) seguir.textContent = `Seguir la competencia (ronda ${Math.min(rondaDelTurno() + 1, competencia.rondas)} de ${competencia.rondas})`;
    const elegir = (caja, valores, actual, texto, alElegir) => {
        document.getElementById(caja).replaceChildren(...valores.map((v) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "btn-comp-opcion";
            b.textContent = texto(v);
            b.setAttribute("aria-pressed", String(v === actual));
            b.onclick = () => { alElegir(v); pintarArmado(); };
            return b;
        }));
    };
    elegir("comp-cuantos", [2, 3, 4], armadoCompetencia.equipos, String, (v) => { armadoCompetencia.equipos = v; });
    elegir("comp-rondas", COMPETENCIA_RONDAS, armadoCompetencia.rondas, (v) => `${v} por equipo`, (v) => { armadoCompetencia.rondas = v; });
    const lista = document.getElementById("comp-equipos");
    lista.replaceChildren(...Array.from({ length: armadoCompetencia.equipos }, (_, i) => {
        const fila = document.createElement("div");
        fila.className = `comp-fila ${COMPETENCIA_COLORES[i]}`;
        const nombre = document.createElement("input");
        nombre.type = "text";
        nombre.maxLength = 20;
        nombre.autocomplete = "off";
        nombre.className = "comp-nombre";
        nombre.value = armadoCompetencia.nombres[i];
        nombre.setAttribute("aria-label", `Nombre del equipo ${i + 1}`);
        nombre.oninput = () => { armadoCompetencia.nombres[i] = nombre.value; };
        const tabla = document.createElement("select");
        tabla.className = "comp-tabla";
        tabla.setAttribute("aria-label", `Tabla del equipo ${i + 1}`);
        tabla.replaceChildren(...COMPETENCIA_TABLAS.map((t) => new Option(t === "mix" ? "Todas" : `Tabla del ${t}`, String(t), false, t === armadoCompetencia.tablas[i])));
        tabla.onchange = () => { armadoCompetencia.tablas[i] = tabla.value === "mix" ? "mix" : Number(tabla.value); };
        fila.append(nombre, tabla);
        return fila;
    }));
}

function empezarCompetencia() {
    const { equipos: n, rondas } = armadoCompetencia;
    competencia = {
        rondas,
        turno: 0,
        equipos: Array.from({ length: n }, (_, i) => {
            const tabla = armadoCompetencia.tablas[i];
            return { nombre: armadoCompetencia.nombres[i].trim() || COMPETENCIA_NOMBRES[i], tabla, color: COMPETENCIA_COLORES[i], puntos: 0, preguntas: preguntasDeEquipo(tabla, rondas) };
        }),
    };
    jugarCompetencia();
}

/** La nueva, o la de a medias donde iba, con la misma pregunta. */
function jugarCompetencia() {
    document.getElementById("comp-armar").classList.add("hidden");
    document.getElementById("comp-intro").classList.add("hidden");   // en el proyector, que quepa el botón de seguir
    document.getElementById("comp-jugar").classList.remove("hidden");
    siguienteCompetencia();
}

/** Quién juega ahora: los turnos van equipo por equipo, ronda por ronda. */
const equipoDelTurno = () => competencia.equipos[competencia.turno % competencia.equipos.length];
const rondaDelTurno = () => Math.floor(competencia.turno / competencia.equipos.length);

function pintarMarcadorComp() {
    const actual = equipoDelTurno();
    document.getElementById("comp-marcador").replaceChildren(...competencia.equipos.map((e) => {
        const li = document.createElement("li");
        li.className = `comp-marca ${e.color}${e === actual && competencia.turno < competencia.equipos.length * competencia.rondas ? " comp-actual" : ""}`;
        // El nombre aparte de los puntos: si el marcador tiene que ir en una fila, se acorta
        // el nombre con «…» y los puntos se ven siempre (el texto no cambia: «Nombre: 3»).
        const nombre = document.createElement("span");
        nombre.className = "comp-marca-nombre";
        nombre.textContent = e.nombre;
        li.replaceChildren(nombre, `: ${e.puntos}`);
        return li;
    }));
}

function pintarTurnoComp() {
    const e = equipoDelTurno();
    const { a, b } = e.preguntas[rondaDelTurno()];
    pintarMarcadorComp();
    document.getElementById("comp-ronda").textContent = `Ronda ${rondaDelTurno() + 1} de ${competencia.rondas}`;
    const turno = document.getElementById("comp-turno");
    turno.textContent = `Turno de ${e.nombre} · ${nombreTabla(e.tabla)}`;
    turno.className = `comp-turno ${e.color}`;
    document.getElementById("comp-op").textContent = `${a} × ${b}`;
    document.getElementById("comp-eco").textContent = "";
    document.getElementById("comp-siguiente").classList.add("hidden");
    document.getElementById("comp-opciones").replaceChildren(...opcionesDiagnostico(a, b).map((v) => {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "btn-comp";
        boton.dataset.valor = String(v);
        boton.textContent = String(v);
        boton.onclick = () => responderCompetencia(v);
        return boton;
    }));
    ajustarMarcadorComp();
    addEventListener("resize", ajustarMarcadorComp);   // la misma función no se registra dos veces
    speak(`Turno de ${e.nombre}. ${a} por ${b}.`);
}

/**
 * Último recurso, solo en el proyector: si con el marcador en dos filas la pantalla no
 * alcanza («Inicio» se salía a 1280 × 610 con «Letra grande», a 960 × 540 sin ella, o
 * con nombres largos), va en una sola fila, con el mismo ancho para cada equipo. Si
 * cabe, se queda como siempre.
 */
function ajustarMarcadorComp() {
    const jugar = document.getElementById("comp-jugar");
    jugar.classList.remove("comp-apretado");
    if (pantallaActual !== "screen-competencia" || jugar.classList.contains("hidden") || !matchMedia("(min-width: 900px)").matches) return;
    if (document.documentElement.scrollHeight > innerHeight + 1) jugar.classList.add("comp-apretado");
}

function responderCompetencia(valor) {
    const botones = [...document.querySelectorAll("#comp-opciones button")];
    if (!competencia || botones.some((b) => b.disabled)) return;
    const e = equipoDelTurno();
    const { a, b } = e.preguntas[rondaDelTurno()];
    const bien = valor === a * b;
    if (bien) e.puntos++;
    // También sin color: ✓ y tachada («✗» junto a un número parece multiplicar).
    botones.forEach((boton) => {
        boton.disabled = true;
        const v = Number(boton.dataset.valor);
        if (v === a * b) {
            boton.classList.add("comp-correcta");
            boton.append(" ✓");
            boton.setAttribute("aria-label", `${v}, correcta`);
        } else if (v === valor) boton.classList.add("comp-fallo");
    });
    const eco = bien ? `¡Bien, ${e.nombre}! Un punto.` : `${quedoCerca(a, b, valor) ? "Casi" : "Todavía no"}. ${a} × ${b} = ${a * b}.`;
    document.getElementById("comp-eco").textContent = eco;
    sonar(bien ? "acierto" : "fallo");
    speak(eco);
    pintarMarcadorComp();
    competencia.turno++;
    const ultimo = competencia.turno >= competencia.equipos.length * competencia.rondas;
    const sigue = document.getElementById("comp-siguiente");
    sigue.textContent = ultimo ? "Ver quién ganó" : "Siguiente equipo";
    sigue.classList.remove("hidden");
    sigue.focus({ preventScroll: true });
}

function siguienteCompetencia() {
    if (competencia.turno >= competencia.equipos.length * competencia.rondas) terminarCompetencia();
    else pintarTurnoComp();
}

function terminarCompetencia() {
    document.getElementById("comp-jugar").classList.add("hidden");
    document.getElementById("comp-final").classList.remove("hidden");
    const ganan = ganadoresDe(competencia.equipos);
    const titulo = ganan.length === 1 ? `¡Ganó ${ganan[0].nombre}!` : `¡Empate entre ${ganan.map((e) => e.nombre).join(" y ")}!`;
    document.getElementById("comp-ganador").textContent = titulo;
    document.getElementById("comp-podio").replaceChildren(...[...competencia.equipos].sort((x, y) => y.puntos - x.puntos).map((e) => {
        const li = document.createElement("li");
        li.className = `comp-marca ${e.color}`;
        li.textContent = `${e.nombre}: ${e.puntos} de ${competencia.rondas} (${nombreTabla(e.tabla)})`;
        return li;
    }));
    // Primero el grupo, después quién ganó: arriba y en la voz.
    const total = competencia.equipos.reduce((s, e) => s + e.puntos, 0);
    const todos = document.getElementById("comp-todos");
    todos.textContent = `Entre todos: ${total} de ${competencia.equipos.length * competencia.rondas} bien.`;
    competencia = null;   // terminada: no se ofrece seguirla
    sonar("florecer");
    if (!calmaEfectiva()) for (let i = 0; i < 40; i++) setTimeout(createConfetti, i * 100);
    speak(`Entre todos, ${total} bien. ${titulo}`);
    todos.focus({ preventScroll: true });
}
