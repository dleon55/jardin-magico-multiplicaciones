// La partida: empezarla, armar las preguntas y sus opciones, las pistas y qué pasa al responder.
//
// Salió de index.html (Hito 7.7, segunda parte) tal cual, sin cambiar lo que hace. Es un
// script clásico que solo declara: lo que lee o guarda vive dentro de funciones, que
// se llaman cuando el principal ya cargó (ver pruebas/archivos.spec.mjs).

// --- SISTEMA DE INICIO DE PARTIDA ---
let rondaDe = null;   // de quién fue la última ronda (para seguirla o empezar de cero)
function startTable(table) {
    initAudio();
    pintarTurno();
    document.getElementById("aviso-repaso").classList.remove("hidden");
    // Otra ronda de la misma tabla, de la misma persona, sigue donde quedó la anterior: con
    // rondas de 5, dos seguidas recorren la tabla entera y lo fallado vuelve aunque la
    // ronda se haya acabado.
    const sigue = !equipo && typeof table === "number" && table === currentTable && rondaDe === perfilActual;
    rondaDe = equipo ? null : perfilActual;
    currentTable = table;
    score = 0;
    // Meta fija: equivocarse ya no la mueve. Una tabla se practica en rondas cortas, de 5:
    // diez seguidas de la misma tabla aburrían (una niña de 8 años lo dejó a los pocos
    // minutos). Los demás temas arman su mazo de diez; en Brote, todo va a la mitad. En
    // equipo son diez, entre todos.
    targetScore = !equipo && (esBrote() || typeof table === "number") ? PARTIDA_CORTA : 10;
    if (!sigue) {
        colaRepaso = [];
        bolsa = []; // la de otra tabla no sirve: se llena al pedir la primera
        ultimoHecho = "";
    }
    repasoActual = null;
    florecidasAlEmpezar = clavesEnEstado("florecida");
    anotarEstatus();
    marchitasAlEmpezar = new Set([...florecidasAlEmpezar].filter((k) => {
        const [a, b] = k.split("x").map(Number);
        return estaMarchita(a, b);
    }));
    hechosDeLaPartida = new Set();
    estrellasAlEmpezar = globalStars;
    aciertosPorOp = { "×": 0, "÷": 0, "L": 0, "F": 0, "R": 0, "M": 0, "A": 0, "$": 0, "%": 0, "D": 0, "T": 0, "C": 0 };
    rachaPartida = 0;
    inicioPartida = Date.now();
    fallosSeguidos = 0;
    metaEnEstaPartida = false;
    callarGloboLumi();
    // En los temas nuevos, Lumi lleva el objeto del tema (y lo sigue
    // llevando en la victoria); en las tablas, nada.
    ponerAccesorioLumi("lumi-partida", table);
    ponerAccesorioLumi("lumi-victoria", table);

    // Los amigos comprados en el vivero acompañan la partida: se ven
    // arriba del bancal, donde no tapan las flores que van naciendo.
    const plot = document.getElementById("garden-plot");
    plot.innerHTML = "";
    // Vacío, el bancal parecía roto: dice qué va a pasar ahí.
    const vacio = document.createElement("p");
    vacio.id = "garden-vacio";
    vacio.className = "absolute inset-0 flex items-center justify-center";
    vacio.innerHTML = `<span class="bg-black/50 text-white text-sm font-bold rounded-full px-3 py-1">Aquí ${({ "apareció": "aparece", "llegó": "llega" })[mundo().crecio] || "crece"} lo que aciertes</span>`;
    plot.appendChild(vacio);
    if (compras.length > 0) {
        const amigos = document.createElement("div");
        amigos.id = "garden-amigos";
        amigos.setAttribute("aria-hidden", "true");
        amigos.className = "absolute top-1 right-2 text-lg flex gap-1";
        amigos.textContent = compras.map((id) => VIVERO.find((v) => v.id === id).emoji).join("");
        plot.appendChild(amigos);
    }

    mostrarPantalla("screen-game");

    document.getElementById("help-panel").classList.add("hidden");
    ponerTextoAyuda(false);
    document.getElementById("btn-help").setAttribute("aria-expanded", "false");

    updateHUD();
    nextQuestion();
    // Y lo presenta con una frase, que también queda escrita.
    const tema = LUMI_TEMAS[table];
    if (tema) {
        decirLumi(tema.hola, GLOBO_TEMA_MS);
        const leido = document.createElement("span");
        leido.className = "sr-only";
        leido.textContent = `Lumi: «${tema.hola}»`;
        document.getElementById("game-feedback").replaceChildren(leido);
    }
}

function backToSelector() {
    cancelarEspera();
    callarVoz();
    if (desdeProgreso && PANTALLAS_PROGRESO.includes(pantallaActual)) { mostrarProgreso(); return; }
    terminarEquipo();
    // Lo que se empezó en un módulo vuelve a su módulo.
    if (moduloOrigen && pantallaActual !== "screen-modulo") { const m = moduloOrigen; moduloOrigen = null; abrirModulo(m); return; }
    mostrarPantalla("screen-selector");
    document.getElementById("global-stars").innerText = globalStars;
    decirEnBrote(fraseDeHoyBrote());
}

// --- OPCIONES INCORRECTAS QUE SÍ ENSEÑAN ---
//
// Antes las tres falsas se sacaban sumando ±1, ±2 o ±3 al resultado.
// Eso tenía dos problemas, y el segundo era grave:
//
//   1. El error que comete un niño de verdad -decir 49 o 63 en vez de
//      56, confundirse de tabla vecina, sumar en lugar de multiplicar-
//      no aparecía nunca, así que nunca se corregía.
//   2. Para 7 × 8 = 56 las opciones salían del rango 53-59, donde
//      NINGUNA es múltiplo de 7 salvo la correcta. Quien reconocía la
//      tabla acertaba sin calcular el producto.
//
// Ahora las falsas son productos plausibles. Elegir exige el hecho
// exacto, y cuál se elige dice qué confunde el niño.
function generarOpciones(a, b, correcta) {
    // Por orden de valor pedagógico. El orden importa: las primeras son
    // las que más se parecen al error real, y son las que se intentan
    // colocar antes.
    const candidatos = [
        a * (b + 1),        // se pasó un grupo al contar
        a * (b - 1),        // se quedó corto un grupo
        (a + 1) * b,        // se confundió de tabla, la de arriba
        (a - 1) * b,        // se confundió de tabla, la de abajo
        a + b,              // sumó en vez de multiplicar (el clásico)
        correcta + 10,      // se equivocó en las decenas
        correcta - 10,
    ];

    // Dígitos cambiados de sitio (56 -> 65): error de escritura, muy
    // común al pasar de la cabeza al papel. Solo para dos cifras.
    if (correcta >= 10 && correcta <= 99) {
        const texto = String(correcta);
        candidatos.push(parseInt(texto[1] + texto[0], 10));
    }

    return completarOpciones(correcta, candidatos.slice(0, 4), candidatos.slice(4));
}

/**
 * Opciones al dividir (56 ÷ 8 = 7). Los errores de verdad: pasarse o
 * quedarse corto un grupo (8 o 6) y responder con el divisor (8), que
 * es confundir cuántos grupos hay con cuántos van en cada uno.
 */
function generarOpcionesDivision(divisor, cociente) {
    return completarOpciones(cociente, [cociente + 1, cociente - 1, divisor], [cociente + 2, cociente - 2]);
}

function completarOpciones(correcta, principales, secundarios) {
    const opciones = [correcta];
    const agregar = (valor) => {
        if (opciones.length < 4 && valor > 0 && !opciones.includes(valor)) {
            opciones.push(valor);
        }
    };

    // Se barajan los candidatos de prioridad parecida para que las tres
    // falsas no sean siempre las mismas en el mismo orden.
    barajar(principales).forEach(agregar);
    barajar(secundarios).forEach(agregar);

    // Red de seguridad: con factores muy pequeños (2 × 2) quedan pocos
    // candidatos válidos. Se completa con vecinos, que es lo que había
    // antes y aquí sí es razonable porque los números son chicos.
    let desvio = 1;
    while (opciones.length < 4 && desvio < 12) {
        agregar(correcta + desvio);
        agregar(correcta - desvio);
        desvio++;
    }

    return barajar(opciones);
}

function barajar(lista) {
    const copia = lista.slice();
    // Fisher-Yates. `sort(() => Math.random() - 0.5)` no baraja de forma
    // uniforme: deja sesgos según el algoritmo de ordenación.
    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
}

// --- COLA DE REPASO ---

/**
 * Programa un hecho para que reaparezca dentro de `enTurnos` preguntas.
 * `extra` lleva la operación y el problema ({ op, t }) en los problemas
 * cortos: vuelve la MISMA historia, no otra con los mismos números.
 */
function programarRepaso(a, b, enTurnos, repasosHechos, extra = {}) {
    const claveDe = (r) => `${r.a}x${r.b}${r.op ?? ""}${r.t ?? ""}${r.reto ? JSON.stringify(r.reto) : ""}`;
    const clave = claveDe({ a, b, ...extra });
    const existente = colaRepaso.find((r) => claveDe(r) === clave);
    if (existente) {
        existente.enTurnos = enTurnos;
        if (equipo) existente.de = perfilActual;
        return;
    }
    // En equipo, el repaso es de quien falló: vuelve en su turno, no en el de otra persona.
    colaRepaso.push({ a, b, ...extra, enTurnos, repasosHechos: repasosHechos || 0, ...(equipo ? { de: perfilActual } : {}) });
}

/**
 * Devuelve el hecho que toca repasar, o null.
 *
 * Cada llamada adelanta el reloj de toda la cola. Espaciado: la primera
 * vuelta a los 2 turnos y la segunda a los 5. No vale repetir el hecho
 * justo después de fallarlo -se contesta copiando lo que acaba de
 * leerse- ni dejarlo para el final, cuando ya se olvidó.
 */
function tomarRepasoPendiente() {
    colaRepaso.forEach((r) => { r.enTurnos--; });
    const indice = colaRepaso.findIndex((r) => r.enTurnos <= 0 && (!r.de || r.de === perfilActual));
    if (indice === -1) {
        return null;
    }
    return colaRepaso.splice(indice, 1)[0];
}

// --- BOLSA DE PREGUNTAS ---
//
// Antes cada pregunta se sorteaba de cero, sin memoria. Medido sobre
// partidas de 10 preguntas de una tabla:
//
//   - el 61 % tenía la MISMA pregunta dos veces seguidas;
//   - salían de media 6,5 hechos distintos de 10;
//   - prácticamente ninguna partida recorría la tabla completa.
//
// Es decir: en la tabla del 7 se podía jugar sin ver nunca el 7 × 8, y
// ver tres veces el 7 × 2. Quien juega lo nota como "siempre me sale lo
// mismo", y tiene razón.
//
// Ahora es como sacar papeletas de una bolsa: cada hecho sale UNA vez,
// en orden aleatorio, y solo cuando la bolsa se vacía se vuelve a
// llenar. Diez preguntas de una tabla = la tabla entera, sin huecos.
let bolsa = [];

// --- PRACTICAR LO QUE FALTA ---
//
// La cola de repaso solo vive dentro de una partida: al cerrar el juego,
// lo fallado se olvidaba. El mapa sí lo recuerda, así que de él sale una
// partida que pregunta justo eso, días después.
//
// Pendiente es todo lo jugado que aún no florece («practicando» y
// «casi») y las flores marchitas, que piden riego.
function hechosQueFaltan() {
    const pendientes = barajar(Object.keys(hechos).filter((k) => {
        const [a, b] = k.split("x").map(Number);
        return ["practica", "casi"].includes(estadoHecho(a, b)) || estaMarchita(a, b);
    }));
    // Por urgencia: lo fallado la última vez; luego lo que se practica;
    // luego lo «casi» de otro día, que hoy puede florecer, y las
    // marchitas; al final lo «casi» de hoy, que no florece hasta otro día.
    const prioridad = (k) => {
        const [a, b] = k.split("x").map(Number);
        const ultimo = intentosDe(a, b).at(-1);
        if (!ultimo.ok) return 0;
        if (estadoHecho(a, b) === "practica") return 1;
        if (estaMarchita(a, b)) return 2;
        return ultimo.d === hoy() ? 3 : 2;
    };
    return pendientes.sort((x, y) => prioridad(x) - prioridad(y))
        .map((k) => { const [a, b] = k.split("x").map(Number); return { a, b }; });
}

function bolsaDeLoQueFalta() {
    const lista = hechosQueFaltan();
    // Con muy pocos pendientes se preguntaría lo mismo una y otra vez:
    // se completa con otros hechos de esas mismas tablas, primero los
    // ya florecidos (así se mantienen frescos).
    //
    // Si a mitad de partida ya no queda nada pendiente (todo floreció),
    // se sigue con las tablas que se estaban jugando.
    if (lista.length < 4) {
        const usadas = new Set(lista.map((h) => claveHecho(h.a, h.b)));
        const tablas = [...new Set([
            ...lista.map((h) => h.a),
            ...[...hechosDeLaPartida].map((k) => Number(k.split("x")[0])),
        ])];
        if (tablas.length === 0) tablas.push(2);   // sin datos: no debería pasar, el botón no se ve
        const relleno = barajar(tablas.flatMap((a) =>
            Array.from({ length: MULTIPLICADORES }, (_, i) => ({ a, b: i + 1 }))
                .filter((h) => !usadas.has(claveHecho(h.a, h.b)))));
        relleno.sort((x, y) => (estadoHecho(y.a, y.b) === "florecida") - (estadoHecho(x.a, x.b) === "florecida"));
        lista.push(...relleno.slice(0, 4 - lista.length));
    }
    // La bolsa se saca por el final: se invierte para que salga primero
    // lo más urgente.
    return lista.reverse();
}

function actualizarBotonesFalta() {
    const n = hechosQueFaltan().length;
    document.querySelectorAll(".btn-falta").forEach((boton) => {
        boton.classList.toggle("hidden", n === 0);
        boton.querySelector(".cuenta-falta").textContent = String(n);
    });
}

// --- LÓGICA DE PREGUNTAS ---
function nextQuestion() {
    document.getElementById("game-feedback").innerText = "";
    lumi("lumi-partida", document.getElementById("help-panel").classList.contains("hidden") ? "contenta" : "pensando");
    document.getElementById("game-feedback").className = "min-h-8 text-center text-xl font-bold transition-all duration-300";

    const buttons = document.querySelectorAll(".btn-option");
    buttons.forEach(btn => {
        // `relative` es necesario: el número del atajo se posiciona dentro.
        btn.className = "btn-option relative bg-white hover:bg-sky-50 border-4 border-sky-200 active:scale-95 py-4 px-6 text-3xl font-bold rounded-2xl shadow-md text-gray-700 transition duration-150";
        btn.disabled = false;
        btn.removeAttribute("aria-label");
    });

    if (equipo) pasarTurno();

    // Primero mira si toca repasar algo fallado; si no, saca de la bolsa.
    repasoActual = tomarRepasoPendiente();
    let hechoSacado = null;
    if (repasoActual) {
        numA = repasoActual.a;
        numB = repasoActual.b;
    } else {
        const hecho = sacarDeLaBolsa();
        hechoSacado = hecho;
        numA = hecho.a;
        numB = hecho.b;
        // Al repasar lo pendiente, la pareja sale en cualquiera de sus
        // dos órdenes: saberse 7 × 8 es saberse también 8 × 7.
        if (currentTable === "falta" && numA !== numB && numB <= TABLAS && Math.random() < 0.5) {
            [numA, numB] = [numB, numA];
        }
    }

    ultimoHecho = claveHecho(numA, numB);
    pregunta = armarPregunta(repasoActual || { a: numA, b: numB, op: hechoSacado?.op, t: hechoSacado?.t, reto: hechoSacado?.reto });
    // Los números de un reto salen del reto mismo (la ayuda de «partir»
    // dibuja su rectángulo con ellos).
    if (pregunta.tipo === "logica") [numA, numB] = numerosDelReto(pregunta.reto);
    if (pregunta.tipo === "fraccion") [numA, numB] = numerosDeFraccion(pregunta.reto);
    if (pregunta.tipo === "residuo") [numA, numB] = [pregunta.reto.d, pregunta.reto.q];
    if (pregunta.tipo === "multiplos") [numA, numB] = numerosDeMultiplos(pregunta.reto);
    if (pregunta.tipo === "area") [numA, numB] = [pregunta.reto.a, pregunta.reto.b];
    if (pregunta.tipo === "dinero") [numA, numB] = numerosDeDinero(pregunta.reto);
    if (pregunta.tipo === "porcentaje") [numA, numB] = numerosDePorcentaje(pregunta.reto);
    if (pregunta.tipo === "decimales") [numA, numB] = numerosDeDecimales(pregunta.reto);
    if (pregunta.tipo === "tiempo") [numA, numB] = numerosDeTiempo(pregunta.reto);
    if (pregunta.tipo === "calendario") [numA, numB] = numerosDeCalendario(pregunta.reto);
    correctAnswer = pregunta.respuesta;
    ayudaGirada = false;
    ayudaRect = null;

    // Al dividir o en un problema se escribe solo si la multiplicación
    // de debajo ya floreció: entonces lo nuevo es solo darle la vuelta.
    // Lo recién fallado se elige, como siempre.
    // Los retos de lógica se eligen siempre: varios no tienen una
    // respuesta que se pueda escribir (¿cuál da más?).
    modoEscrito = pregunta.tipo === "mult"
        ? seEscribe(numA, numB)
        : !["logica", "residuo", "multiplos", "area", "dinero", "porcentaje", "decimales", "tiempo", "calendario"].includes(pregunta.tipo) && !pregunta.tiras && !repasoActual && estadoHecho(numA, numB) === "florecida";
    // «3, sobran 2» no cabe con la letra grande de un número.
    document.getElementById("opciones").classList.toggle("opciones-largas", pregunta.tipo === "residuo" || !!pregunta.opcionesLargas);
    // «135 min»: un tamaño menos, para que quepa en un renglón en el teléfono.
    document.getElementById("opciones").classList.toggle("opciones-medianas", !!pregunta.opcionesMedianas);
    document.getElementById("escritura-aviso").innerText = pregunta.tipo === "mult"
        ? "Esta ya te salió bien: ahora escríbela."
        : "Esta multiplicación ya te la sabes: escribe la respuesta.";
    document.getElementById("opciones").classList.toggle("hidden", modoEscrito);
    document.getElementById("girasol").classList.toggle("girasol-escrito", modoEscrito);
    document.getElementById("escritura").classList.toggle("hidden", !modoEscrito);
    escrito = "";
    pintarLetra();
    if (modoEscrito && letra.modo === "dedo") pizarraJuego.borrar();
    mostrarEscrito();
    document.querySelectorAll("#escritura .btn-tecla").forEach((t) => { t.disabled = false; });
    actualizarListo();
    ayudaUsada = !document.getElementById("help-panel").classList.contains("hidden");
    inicioPregunta = performance.now();

    // Un problema no cabe en el girasol: se escribe encima, y el
    // girasol solo pregunta. El lector de pantalla lo lee desde aquí.
    const textoPregunta = document.getElementById("question-text");
    const problema = document.getElementById("problema-texto");
    // «3/4 de 24» tampoco cabe en el girasol.
    const largo = ["problema", "logica", "fraccion", "multiplos", "area", "dinero", "porcentaje", "decimales", "tiempo", "calendario"].includes(pregunta.tipo);
    problema.classList.toggle("hidden", !largo);
    // Con la pregunta escrita arriba, el girasol solo dice «¿?»: pequeño,
    // para que las opciones queden a la vista sin desplazarse.
    document.getElementById("girasol").classList.toggle("girasol-chico", largo);
    if (largo) {
        problema.innerText = pregunta.texto;
        // Un dibujo que es parte de la pregunta (el reloj): al lado del
        // texto, para que las opciones sigan a la vista en el teléfono.
        if (pregunta.dibujo) {
            const fila = document.createElement("span");
            fila.className = "dibujo-pregunta flex items-center justify-center gap-3";
            const texto = document.createElement("span");
            texto.textContent = pregunta.texto;
            fila.append(texto);
            fila.insertAdjacentHTML("beforeend", pregunta.dibujo);
            problema.replaceChildren(fila);
        }
        const visible = document.createElement("span");
        visible.setAttribute("aria-hidden", "true");
        visible.textContent = "¿?";
        const leido = document.createElement("span");
        leido.className = "sr-only";
        leido.textContent = pregunta.descripcion ? `${pregunta.texto} ${pregunta.descripcion}` : pregunta.texto;
        textoPregunta.replaceChildren(visible, leido);
    } else {
        problema.innerText = "";
        textoPregunta.innerText = pregunta.texto;
    }
    // «56 ÷ 8» tiene una cifra más que «7 × 8»: un tamaño menos para
    // que no se salga del girasol.
    const chica = pregunta.tipo === "div";
    textoPregunta.classList.toggle("text-2xl", chica);
    textoPregunta.classList.toggle("md:text-3xl", chica);
    textoPregunta.classList.toggle("text-3xl", !chica);
    textoPregunta.classList.toggle("md:text-4xl", !chica);

    speak(equipo ? `Turno de ${playerName || "quien sigue"}. ${pregunta.voz}` : pregunta.voz);

    // Un reto trae sus opciones, y su texto puede no ser el valor
    // («6 × 7» vale 42).
    const optionsArray = pregunta.opciones || (seDivide()
        ? generarOpcionesDivision(numA, numB)
        : generarOpciones(numA, numB, correctAnswer)).map((v) => ({ valor: v, etiqueta: String(v) }));

    for (let i = 0; i < 4; i++) {
        const optBtn = document.getElementById(`opt-${i}`);
        optBtn.innerText = optionsArray[i].etiqueta;
        // El valor se guarda aparte: el texto del botón cambia al
        // marcarlo (✓/✗) y no debe ser la fuente de verdad.
        optBtn.dataset.valor = String(optionsArray[i].valor);
        optBtn.dataset.etiqueta = optionsArray[i].etiqueta;
    }

    if (!document.getElementById("help-panel").classList.contains("hidden")) {
        generateHelpVisual();
    }
}

// --- SISTEMA DE AYUDA VISUAL (Para entender la lógica) ---
/** Icono, sin emoji, y texto del botón de ayuda: abrir u ocultar. */
function ponerTextoAyuda(abierta) {
    document.querySelector("#btn-help .texto-ayuda").textContent = abierta ? "Ocultar ayuda" : "¿Necesitas ayuda mágica?";
}

function toggleHelp() {
    const panel = document.getElementById("help-panel");
    const btn = document.getElementById("btn-help");
    if (panel.classList.contains("hidden")) {
        panel.classList.remove("hidden");
        ayudaUsada = true;
        ponerTextoAyuda(true);
        btn.setAttribute("aria-expanded", "true");
        lumi("lumi-partida", "pensando");
        generateHelpVisual();
        // En el teléfono vertical se abría debajo de la orilla y parecía que no pasaba nada.
        panel.scrollIntoView({ block: "nearest", behavior: calmaEfectiva() ? "auto" : "smooth" });
        callarVoz();
        speak(pistaPara().voz);
    } else {
        panel.classList.add("hidden");
        ponerTextoAyuda(false);
        btn.setAttribute("aria-expanded", "false");
        lumi("lumi-partida", "contenta");
    }
}

// Antes la ayuda dibujaba numA grupos de numB emojis: con 9 × 10 eran
// 90 emojis sueltos, imposibles de contar. Ahora es un RECTÁNGULO de
// filas × columnas: se cuenta de un vistazo (fila a fila, de 5 en 5),
// es el modelo del área que verán más adelante, y al girarlo se VE que
// 3 × 4 y 4 × 3 son los mismos puntos.
let ayudaGirada = false;

function generateHelpVisual() {
    // En los retos, el rectángulo solo ayuda a partir una multiplicación.
    const sinDibujo = pregunta?.tipo === "logica" && pregunta.clase !== "partir";
    document.getElementById("btn-girar").classList.toggle("hidden", ["logica", "fraccion", "residuo", "multiplos", "area", "dinero", "porcentaje", "decimales", "tiempo", "calendario"].includes(pregunta?.tipo));
    pintarControlesAyuda(false);   // los dibujos de retos y fracciones no se tocan
    if (pregunta?.tipo === "residuo") {
        pintarControlesAyuda(false);
        dibujarResiduo();
        return;
    }
    if (pregunta?.tipo === "multiplos") {
        dibujarMultiplos();
        return;
    }
    if (pregunta?.tipo === "area") {
        dibujarArea();
        return;
    }
    if (pregunta?.tipo === "dinero") {
        dibujarDinero();
        return;
    }
    if (pregunta?.tipo === "porcentaje") {
        dibujarPorcentaje();
        return;
    }
    if (pregunta?.tipo === "decimales") {
        dibujarDecimales();
        return;
    }
    if (pregunta?.tipo === "tiempo") {
        dibujarTiempo();
        return;
    }
    if (pregunta?.tipo === "calendario") {
        dibujarCalendario();
        return;
    }
    if (pregunta?.tipo === "fraccion") {
        if (pregunta.tiras) dibujarTiras(pregunta.tiras);
        else dibujarFraccion();
        return;
    }
    if (sinDibujo) {
        document.getElementById("help-truco").innerText = pistaPara().texto;
        document.getElementById("help-explain").innerText = "";
        document.getElementById("help-visual-container").replaceChildren();
        return;
    }
    const manipulable = ayudaManipulable();
    if (!manipulable) ayudaRect = null;
    const rect = manipulable ? rectAyuda() : { filas: ayudaGirada ? numB : numA, columnas: ayudaGirada ? numA : numB, corte: 0 };
    const { filas, columnas, corte } = rect;
    const deLaPregunta = esRectDeLaPregunta(rect);
    pintarControlesAyuda(manipulable, rect);

    document.getElementById("help-truco").innerText = pistaPara().texto;
    // Al dividir, el rectángulo es el mismo, pero lo que se busca es
    // otro: cuántos hay en cada fila, sabiendo el total y las filas.
    const total = numA * numB;
    document.getElementById("help-explain").innerText = pregunta?.clase === "partir"
        ? `${numA} × ${numB}: ${numA} filas de ${numB}. A la izquierda del hueco hay ${numA} × 5; cuenta cuántas columnas quedan a la derecha.`
        : seDivide()
        ? (ayudaGirada
            ? `Girado: ${total} puntos en filas de ${numA}. ¿Cuántas filas hay? Es la misma respuesta.`
            : `${total} puntos repartidos en ${numA} filas iguales. ¿Cuántos hay en cada fila?`)
        : manipulable && (!deLaPregunta || corte)
            ? textoAyudaTocada(rect)
        : ayudaGirada
            ? `Girado: ${filas} filas de ${columnas}. ¡Son los mismos puntos! ${numA} × ${numB} da lo mismo que ${numB} × ${numA}.`
            : `${numA} × ${numB}: ${filas} ${filas === 1 ? "fila" : "filas"} de ${columnas} ${columnas === 1 ? "punto" : "puntos"}. Cuéntalos fila a fila.${manipulable ? " Toca una fila para partirlo." : ""}`;

    const rejilla = document.createElement("div");
    rejilla.className = "inline-grid gap-1 bg-white border-2 border-indigo-100 rounded-xl p-3";
    rejilla.style.gridTemplateColumns = `repeat(${columnas}, auto)`;
    for (let f = 0; f < filas; f++) {
        for (let c = 0; c < columnas; c++) {
            const punto = document.createElement("span");
            // Filas de dos colores alternos, para no perderse al contar.
            // Partido, cada parte de un color: se ven los dos rectángulos.
            const color = corte ? (f < corte ? "bg-indigo-500" : "bg-orange-600") : (f % 2 ? "bg-orange-600" : "bg-indigo-500");
            punto.className = `punto block w-3 h-3 md:w-4 md:h-4 rounded-full ${color}`;
            punto.dataset.fila = String(f);
            // Un hueco cada 5 columnas y cada 5 filas: contar de 5 en 5.
            if (c > 0 && c % 5 === 0) punto.style.marginLeft = "0.5rem";
            if (corte && f === corte) {
                punto.classList.add("tras-corte");
                punto.style.marginTop = "1rem";
            } else if (!corte && f > 0 && f % 5 === 0) punto.style.marginTop = "0.5rem";
            rejilla.appendChild(punto);
        }
    }
    if (manipulable) hacerTocable(rejilla, rect);
    else rejilla.setAttribute("aria-hidden", "true");
    document.getElementById("ayuda-total").innerText = manipulable ? totalAyuda(rect) : "";
    const contenedor = document.getElementById("help-visual-container");
    contenedor.replaceChildren(rejilla);
}

// --- PISTAS DESDE LO QUE YA SE SABE ---
//
// El truco de la tabla es el mismo para todos. Pero quien ya se sabe
// 7 × 7 llega a 7 × 8 con un paso: «una vez más 7». Partir de un
// hecho que ya se sabe para deducir el que falta es de lo que mejor
// funciona con las tablas dificiles, y el juego ya sabe qué domina
// cada quien. Se busca una vecina sabida (florecida, o si no, «casi»):
//   - un factor una vez más o una vez menos: 7 × 7 → 7 × 8, 7 × 9 → 7 × 8;
//   - la mitad de un factor par: 4 × 8 es el doble de 4 × 4.
// Antes de responder, el puente no da el resultado: el último paso lo
// hace quien juega. Después de un fallo, sí, para que lo una a lo que
// ya sabe.

// --- CONFUSIONES TÍPICAS ---
//
// Un fallo no es un número al azar: casi siempre es una de cuatro
// confusiones conocidas. Reconocerla permite decirla con cariño («la de
// al lado») y, si se repite, practicar juntas las dos que se cruzan.
//   vecina: la de al lado en la tabla (6 × 8 → 42, que es 6 × 7);
//   suma: sumar en lugar de multiplicar (6 × 8 → 14);
//   cifras: las cifras al revés (7 × 9 → 36);
//   tabla: otra de la misma tabla (6 × 8 → 30, que es 6 × 5).
/** ¿Quedó cerca? A un paso de la tabla o menos (7 × 8: de 48 a 64). Decir «casi» a lo que quedó lejos no es cierto. */
const quedoCerca = (a, b, dada) => Number.isFinite(dada) && Math.abs(dada - a * b) <= Math.max(a, b);

function confusionDe(a, b, r) {
    if (!Number.isInteger(r) || r === a * b) return null;
    // Con un 1, sumar y la de al lado dan lo mismo (3 + 1 = 4 × 1): lo
    // probable es que haya sumado, así que eso va primero.
    if ((a === 1 || b === 1) && r === a + b) return { tipo: "suma" };
    for (const [x, y] of [[a, b], [b, a]]) {
        for (const d of [-1, 1]) {
            const k = y + d;
            if (k >= 1 && k <= MULTIPLICADORES && x * k === r) return { tipo: "vecina", con: [x, k] };
        }
    }
    if (r === a + b) return { tipo: "suma" };
    const p = String(a * b);
    if (p.length === 2 && p[1] !== "0" && Number(`${p[1]}${p[0]}`) === r) return { tipo: "cifras" };
    for (const x of [a, b]) {
        if (x > 1 && r % x === 0 && r / x >= 1 && r / x <= MULTIPLICADORES) return { tipo: "tabla", con: [x, r / x] };
    }
    return null;
}

/** Cómo se dice la confusión, sin regañar. */
function textoConfusion(a, b, r, c) {
    if (c.tipo === "vecina") return `Diste ${r}, que es ${c.con[0]} × ${c.con[1]}: la de al lado.`;
    if (c.tipo === "suma") return `Sumaste: ${a} + ${b} = ${r}. Multiplicar es ${a} veces ${b}.`;
    if (c.tipo === "cifras") return `Tenías las cifras, pero al revés: es ${a * b}.`;
    return `${r} es ${c.con[0]} × ${c.con[1]}, de la misma tabla.`;
}

/** Una huella de la confusión, para contar cuántas veces se repite. */
const huellaConfusion = (c) => (c.con ? `${c.tipo}:${Math.min(...c.con)}x${Math.max(...c.con)}` : c.tipo);

/** Cuántas veces este hecho falló con la misma confusión (contando la de ahora). */
function vecesConfusion(a, b, c) {
    const huella = huellaConfusion(c);
    return intentosDe(a, b).filter((i) => !i.ok && Number.isInteger(i.r))
        .map((i) => confusionDe(a, b, i.r)).filter((x) => x && huellaConfusion(x) === huella).length;
}

/** Las confusiones más frecuentes de un jardín (para la vista de adultos). */
function confusionesFrecuentes(h) {
    const cuenta = new Map();
    for (const [k, lista] of Object.entries(h)) {
        const [a, b] = k.split("x").map(Number);
        for (const i of lista) {
            if (i.ok || !Number.isInteger(i.r)) continue;
            const c = confusionDe(a, b, i.r);
            if (!c) continue;
            const nombre = c.tipo === "suma" ? "sumar en lugar de multiplicar"
                : c.tipo === "cifras" ? "escribir las cifras al revés"
                : `${a} × ${b} con ${c.con[0]} × ${c.con[1]}`;
            cuenta.set(nombre, (cuenta.get(nombre) || 0) + 1);
        }
    }
    return [...cuenta].filter(([, n]) => n >= 2).sort((x, y) => y[1] - x[1]).slice(0, 3);
}

function puenteDesdeLoSabido(a, b, conResultado = false) {
    if (estadoHecho(a, b) === "florecida") return null;   // ya se la sabe
    const valida = (x, y) => x >= 1 && y >= 1 && x <= MULTIPLICADORES && y <= MULTIPLICADORES &&
        claveValida(claveHecho(x, y));
    const vecinas = [];
    const anadir = (x, y, tipo, paso) => {
        if (valida(x, y) && !(x === a && y === b)) vecinas.push({ x, y, tipo, paso });
    };
    anadir(a, b - 1, "mas", a);    // una vez más a
    anadir(a - 1, b, "mas", b);    // una vez más b
    anadir(a, b + 1, "menos", a);  // una vez menos a
    anadir(a + 1, b, "menos", b);
    if (b % 2 === 0) anadir(a, b / 2, "doble");
    if (a % 2 === 0) anadir(a / 2, b, "doble");
    // Lo más seguro primero: florecida antes que «casi»; sumar antes
    // que restar o doblar. Nunca la de ×1: ese puente es contar.
    const nivel = { florecida: 0, casi: 1 };
    const orden = { mas: 0, menos: 1, doble: 2 };
    const elegida = vecinas
        .filter((v) => v.x !== 1 && v.y !== 1 && estadoHecho(v.x, v.y) in nivel)
        .sort((u, v) => nivel[estadoHecho(u.x, u.y)] - nivel[estadoHecho(v.x, v.y)] || orden[u.tipo] - orden[v.tipo])[0];
    if (!elegida) return null;
    const { x, y, tipo, paso } = elegida;
    const p = x * y;
    const r = conResultado ? ` = ${a * b}` : "";
    const como = tipo === "mas" ? `${x} × ${y} y una vez más ${paso}: ${p} + ${paso}${r}`
        : tipo === "menos" ? `${x} × ${y} y una vez menos ${paso}: ${p} − ${paso}${r}`
        : `el doble de ${x} × ${y}: ${p} + ${p}${r}`;
    return { x, y, texto: `Desde lo que ya sabes: ${x} × ${y} = ${p}. Entonces ${a} × ${b} es ${como}.` };
}

// Los signos se leen mal o no se leen: se dicen con palabras.
function textoParaVoz(texto) {
    return texto
        .replace(/\b(\d{1,2})\/(\d{1,2})\b/g, (_, m, d) => nombreFraccion(Number(m), Number(d)))
        .replace(/×\s*\?/g, " por cuánto ").replace(/÷/g, " entre ").replace(/…/g, "")
        .replace(/×/g, " por ").replace(/\+/g, " más ").replace(/−/g, " menos ").replace(/ → ¿\?/g, ", y otra vez el doble")
        .replace(/→/g, ",").replace(/ = /g, " es ").replace(/ +/g, " ").replace(/ ,/g, ",");
}

// --- MANEJO DE SELECCIÓN DE RESPUESTA ---
/**
 * Marca un botón como acertado o fallado con COLOR Y SÍMBOLO. Solo el
 * color (verde/rojo) no lo distingue quien no ve bien esos dos tonos,
 * que es uno de cada doce niños.
 */
function marcarOpcion(boton, acierto) {
    boton.classList.remove("border-sky-200");
    if (acierto) {
        boton.classList.add("bg-green-100", "border-green-600", "text-green-800");
    } else {
        boton.classList.add("bg-red-100", "border-red-600", "text-red-800");
    }
    const marca = document.createElement("span");
    marca.className = "ml-2 text-2xl";
    marca.setAttribute("aria-hidden", "true");
    marca.textContent = acierto ? "✓" : "✗";
    boton.appendChild(marca);
    boton.setAttribute("aria-label", `${boton.dataset.etiqueta || boton.dataset.valor}, ${acierto ? "correcta" : "incorrecta"}`);
}

function selectOption(index) {
    const selectedBtn = document.getElementById(`opt-${index}`);
    if (selectedBtn.disabled || modoEscrito) return;   // doble toque o tecla repetida
    evaluar(Number(selectedBtn.dataset.valor), selectedBtn);
}

// --- RESPUESTA ESCRITA ---
// Dos cifras bastan: el producto más alto es 9 × 10 = 90.
function teclear(digito) {
    if (!modoEscrito || espera || escrito.length >= 2) return;
    escrito = escrito === "0" ? String(digito) : escrito + String(digito);
    mostrarEscrito();
    actualizarListo();
}

function borrarDigito() {
    if (!modoEscrito || espera) return;
    escrito = escrito.slice(0, -1);
    mostrarEscrito();
    actualizarListo();
}

// Colores de la caja: los de base se quitan al marcar el resultado. Si
// conviven, gana el que la hoja de estilos define después, y el verde
// o el rojo podían no verse.
const COLOR_CAJA = {
    base: ["border-indigo-300", "bg-white", "text-gray-800"],
    bien: ["border-green-600", "bg-green-100", "text-green-800"],
    mal: ["border-red-600", "bg-red-100", "text-red-800"],
};

function mostrarEscrito(resultado = null) {
    const caja = document.getElementById("escrito");
    caja.textContent = escrito + (resultado === "bien" ? " ✓" : resultado === "mal" ? " ✗" : "");
    caja.classList.remove(...COLOR_CAJA.base, ...COLOR_CAJA.bien, ...COLOR_CAJA.mal);
    caja.classList.add(...COLOR_CAJA[resultado ?? "base"]);
}

function actualizarListo() {
    document.getElementById("tecla-listo").disabled = escrito === "" || Boolean(espera);
}

function responderEscrito() {
    if (!modoEscrito || espera || escrito === "") return;
    evaluar(Number(escrito), null);
}

// --- ESCRIBIR CON EL DEDO, TAMBIÉN EN EL JUEGO ---
// Al responder escribiendo se puede usar el teclado de la pantalla o
// escribir con el dedo, como en la Aventura. Cada jugador elige y se
// recuerda («letra», en su jardín). Lo leído se ve en la caja y solo
// cuenta al tocar «Listo»: una mala lectura no es un error.
let letra = { modo: "teclas", muestras: {} };
const MUESTRAS_POR_CIFRA = 3;   // las más recientes: la letra cambia al crecer

/** Una nube guardada es válida si son 32 puntos con números razonables. */
function nubeValida(n) {
    return Array.isArray(n) && n.length === PUNTOS_NUBE &&
        n.every((q) => Array.isArray(q) && q.length === 2 && q.every((v) => Number.isFinite(v) && Math.abs(v) <= 2));
}

function cargarLetra() {
    let g = null;
    try { g = JSON.parse(almacen.leer("letra") || "null"); } catch (e) { g = null; }
    letra = { modo: g && g.modo === "dedo" ? "dedo" : "teclas", muestras: {} };
    const m = g && typeof g.muestras === "object" && g.muestras ? g.muestras : {};
    for (let c = 0; c <= 9; c++) {
        const nubes = Array.isArray(m[c]) ? m[c].filter(nubeValida).slice(-MUESTRAS_POR_CIFRA) : [];
        if (nubes.length) letra.muestras[c] = nubes;
    }
}

/** La letra de otro jardín, sin cargarlo (vista para adultos). */
function letraDePerfil(id) {
    if (id === perfilActual) return letra;
    const antes = letra;
    const leer = almacen.leer;
    try {
        almacen.leer = (clave) => almacen.leerDe(id, clave);
        cargarLetra();
        return letra;
    } finally {
        almacen.leer = leer;
        letra = antes;
    }
}

/** Olvida lo aprendido de su letra; se queda con teclas o dedo como estaba. */
function olvidarLetraDe(id) {
    const nueva = { modo: letraDePerfil(id).modo, muestras: {} };
    try { localStorage.setItem(almacen.clave("letra", id), JSON.stringify(nueva)); } catch (e) { /* sin memoria */ }
    if (id === perfilActual) letra = nueva;
}
