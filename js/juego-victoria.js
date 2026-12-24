// El final de una partida: la victoria, las celebraciones, las esperas y compartir el puntaje.
//
// Salió de index.html (Hito 7.7, segunda parte) tal cual, sin cambiar lo que hace. Es un
// script clásico que solo declara: lo que lee o guarda vive dentro de funciones, que
// se llaman cuando el principal ya cargó (ver pruebas/archivos.spec.mjs).

// --- CELEBRACIONES ---
//
// Cada logro tiene su momento, corto (600 ms o menos) y sin retrasar la
// siguiente pregunta: el botón acertado salta, las estrellas brincan,
// una racha la dice Lumi, florecer hace crecer la flor con brillo y
// muestra el bono, y en la victoria las estrellas salen una a una. Con
// «Menos movimiento» no se mueve nada, pero el mensaje está en el texto.
const FRASES_RACHA = { 3: "¡Tres seguidas! 🔥", 5: "¡Cinco seguidas! ¡Imparable!", 8: "¡Ocho seguidas! ¡Qué memoria!" };
const GLOBO_LUMI_MS = 1800;
const GLOBO_TEMA_MS = 3200;   // la frase del tema y el truco se leen con calma
let globoLumi = null;
let inicioPartida = 0;    // para el tiempo de la partida (tono Pro)
let fallosSeguidos = 0;   // al segundo fallo seguido, Lumi da el truco del tema

/** Vuelve a lanzar una animación de una vez (clase que se quita al acabar). */
function celebrar(elemento, clase) {
    if (!elemento) return;
    elemento.classList.remove(clase);
    void elemento.offsetWidth;
    elemento.classList.add(clase);
}

/** Lumi dice algo en su globo, un momento. El texto también va en #game-feedback. */
function decirLumi(texto, ms = GLOBO_LUMI_MS) {
    const globo = document.getElementById("globo-lumi");
    clearTimeout(globoLumi);
    globo.textContent = texto;
    globo.classList.remove("hidden");
    celebrar(globo, "aparece");
    globoLumi = setTimeout(callarGloboLumi, ms);
}
function callarGloboLumi() {
    clearTimeout(globoLumi);
    document.getElementById("globo-lumi").classList.add("hidden");
}

/** «+3 ⭐» que sale de las estrellas de la partida al florecer. */
function mostrarBono(cantidad) {
    const pastilla = document.getElementById("pastilla-estrellas");
    pastilla.querySelector(".bono-flota")?.remove();
    const bono = document.createElement("span");
    bono.className = "bono-flota";
    bono.setAttribute("aria-hidden", "true");
    bono.textContent = `+${cantidad} ⭐`;
    pastilla.appendChild(bono);
    setTimeout(() => bono.remove(), 1400);
}

function mostrarPantalla(id) {
    if (!PANTALLAS_EXPEDICION.includes(id)) expedicion = null;
    cerrarQRDeReto(false);   // el QR en grande no sobrevive a un cambio de pantalla
    if (id !== "screen-progreso" && !PANTALLAS_PROGRESO.includes(id)) desdeProgreso = false;
    // Lo que se empieza desde un módulo recuerda su módulo; volver al inicio lo olvida.
    if (pantallaActual === "screen-modulo" && id !== "screen-modulo" && id !== "screen-selector") moduloOrigen = moduloActual;
    // Lo que vive en el inicio (Jugar y Mi avance) vuelve al inicio, aunque antes se jugara en un módulo.
    if (id === "screen-selector" || PANTALLAS_DEL_INICIO.includes(id)) moduloOrigen = null;
    document.querySelectorAll(".volver-a").forEach((e) => { e.textContent = moduloOrigen && id !== "screen-modulo" ? LUGARES.find((l) => l.id === moduloOrigen).corto : "Inicio"; });
    PANTALLAS.forEach((p) => document.getElementById(p).classList.toggle("hidden", p !== id));
    if (id === "screen-welcome") pintarBienvenida();
    pintarPestanasAvance(id);
    if (id === "screen-selector") {
        pintarSeguir();
        actualizarResumenMenuAventura();
        actualizarBotonesFalta();
        actualizarCuentaFlores();
        pintarPasosMenu();
        anunciarLumi(crecerLumi());
        pintarMundoVivo();
        actualizarEstrellas();
        actualizarMision();
        document.getElementById("progreso-resumen").textContent = resumenCortoDeProgreso();
        document.getElementById("cabecera-lema").textContent = saludoDeLumi();   // Lumi saluda: la hora y lo que recuerda
    }
    if (id !== "screen-aventura-juego") detenerAventura();   // el nivel no sigue de fondo
    pantallaActual = id;
    if (id === "screen-selector") estrenarVersionSiToca();   // ya en el inicio: buen momento para la versión nueva
    // El aviso de «clase lista» se ve al llegar; al ponerse a jugar ya no hace falta.
    if (!["screen-welcome", "screen-guia", "screen-selector"].includes(id)) document.getElementById("aviso-clase").classList.add("hidden");
    // Con el tiempo de la sesión cumplido, la despedida sale al volver al inicio.
    if ((id === "screen-selector" || id === "screen-modulo") && sesionVencida()) setTimeout(despedirSiToca, 0);
    if (id === "screen-welcome") despertarLumi();
    if (id === "screen-victory") lumi("lumi-victoria", "celebrando");
    aplicarMundo();
    entrarPantalla(document.getElementById(id));
    window.scrollTo(0, 0);
    elegirMusica();
    // El primero que se ve: el inicio tiene dos (el mundo y la lista).
    // Con «Más temas» plegado no se ve ninguno: el inicio empieza entonces por «Hoy».
    const destino = [...document.querySelectorAll(`#${id} [data-foco]`)].find((e) => e.offsetParent !== null && !e.closest("details:not([open])"))
        || (id === "screen-selector" ? document.getElementById("hoy-titulo") : null);
    if (destino) {
        destino.setAttribute("tabindex", "-1");
        destino.focus({ preventScroll: true });
    }
    // El reto del enlace se abre al llegar al inicio (después de la bienvenida).
    if (id === "screen-selector" && retoPendiente) {
        const codigo = retoPendiente;
        retoPendiente = null;
        mostrarRetos(codigo);
    }
}

// --- ESPERAS QUE SE PUEDEN ADELANTAR ---
//
// Antes, tras cada respuesta había una espera fija e insalvable: 1,6 s
// al acertar y 3,5 s al fallar. A quien va rápido le frena justo cuando
// está ganando fluidez, que es el objetivo de practicar las tablas.
//
// Ahora cada espera tiene un MÍNIMO (antes no se puede saltar) y un
// AUTOMÁTICO (si no se hace nada, avanza sola). Tras fallar, el mínimo
// garantiza que la respuesta correcta se vea y se oiga antes de seguir;
// tras acertar no hace falta mínimo.
let espera = null;   // { alContinuar, desde, temporizador }

/** Cuánto esperar sola tras un mensaje: medio segundo por palabra, entre 3,5 y 12 s (Brote, un tercio más). */
function esperaParaLeer(texto) {
    const palabras = String(texto ?? "").trim().split(/\s+/).filter(Boolean).length;
    const ms = Math.min(12000, Math.max(3500, palabras * 500));
    return document.body.dataset.tono === "brote" ? Math.min(16000, Math.round(ms * 1.33)) : ms;
}

function programarSiguiente(minimoMs, automaticoMs, alContinuar) {
    cancelarEspera();
    espera = {
        alContinuar,
        desde: performance.now() + minimoMs,
        temporizador: setTimeout(() => continuar(false), automaticoMs),
    };
    const boton = document.getElementById("btn-siguiente");
    boton.classList.remove("hidden");
    // Deshabilitado durante el mínimo, para que se entienda por qué no
    // responde. Se habilita solo cuando ya se puede usar.
    boton.disabled = minimoMs > 0;
    if (minimoMs > 0) {
        setTimeout(() => { if (espera) boton.disabled = false; }, minimoMs);
    }
}

/**
 * Pasa a lo siguiente. `porUsuario` distingue saltar de esperar:
 *
 *  - Si quien juega SALTA (botón, Enter), corta la voz: ha decidido
 *    no esperar, y seguir hablando solo retrasaría la pregunta nueva.
 *  - Si la espera TERMINA SOLA, la voz NO se corta: la felicitación con
 *    el hecho completo dura unos 3 s y la espera automática 1,6 s, así
 *    que cortarla aquí era volver al fallo de antes —frases a medias—.
 *    La pregunta siguiente se encola detrás.
 */
function continuar(porUsuario = true) {
    if (!espera || performance.now() < espera.desde) {
        return;
    }
    const accion = espera.alContinuar;
    cancelarEspera();
    if (porUsuario) callarVoz();
    accion();
}

function cancelarEspera() {
    if (espera) {
        clearTimeout(espera.temporizador);
        espera = null;
    }
    const boton = document.getElementById("btn-siguiente");
    if (boton) boton.classList.add("hidden");
}

// --- SISTEMA DE VICTORIA ---
function endGameSuccess() {
    cancelarEspera();
    callarVoz();
    playVictorySound();

    if (!calmaEfectiva()) {
        for (let i = 0; i < 40; i++) {
            setTimeout(createConfetti, i * 100);
        }
    }

    document.getElementById("victory-player-name").innerText = playerName ? `, ${playerName}` : "";

    const tableName = currentTable === "mix" ? "El Desafío del Arcoíris"
        : currentTable === "falta" ? "Lo que te faltaba"
        : currentTable === "div" ? "La división de Lumi"
        : currentTable === "problemas" ? "Los problemas de Lumi"
        : currentTable === "logica" ? "Los retos de lógica"
        : currentTable === "residuo" ? "Dividir con lo que sobra"
        : currentTable === "multiplos" ? "Múltiplos y divisores"
        : currentTable === "area" ? "Perímetro y área"
        : currentTable === "dinero" ? "Decimales y dinero"
        : currentTable === "porcentajes" ? "Porcentajes"
        : currentTable === "decimales" ? "Fracciones decimales"
        : currentTable === "tiempo" ? "Medidas de tiempo"
        : currentTable === "calendario" ? "El calendario"
        : currentTable === "fracciones" ? (claseFracciones === "mezcla" ? "Las fracciones de Lumi" : `Fracciones: ${NOMBRE_CLASE_FRACCION[claseFracciones]}`)
        : `La tabla del ${currentTable}`;
    document.getElementById("victory-table-name").innerText = tableName;

    const aprendido = ["div", "residuo", "multiplos", "area", "dinero", "porcentajes", "decimales", "tiempo", "calendario", "problemas", "logica", "fracciones"].includes(currentTable)
        ? fraseDeLoResuelto()
        : fraseDeLoAprendido();
    document.getElementById("victoria-aprendido").innerText = aprendido;
    marcarTiempo();
    const atrapo = pintarRecuerdosVictoria();

    // Si una tabla subió de estatus en esta partida, se celebra aparte.
    // En equipo no: cada quien lo verá en su próxima partida.
    const subidas = equipo ? [] : subidasDeEstatus();
    const avisoEstatus = document.getElementById("victoria-estatus");
    avisoEstatus.classList.toggle("hidden", subidas.length === 0);
    const fraseEstatus = subidas.length ? textoSubidas(subidas) : "";
    if (subidas.length) {
        const mayor = subidas.reduce((m, x) => ESTATUS.indexOf(x.estatus) > ESTATUS.indexOf(m.estatus) ? x : m);
        avisoEstatus.innerHTML = `${dibujoEstatus(mayor.estatus)}<span></span>`;
        avisoEstatus.querySelector("span:last-child").textContent = fraseEstatus;
    } else avisoEstatus.replaceChildren();

    // La misión se revisa ANTES de contar las estrellas, para que su
    // premio entre en la cuenta de esta partida.
    // Si la meta de hoy se cumplió en esta partida, la victoria lo recuerda.
    const avisoMision = document.getElementById("victoria-mision");
    avisoMision.classList.toggle("hidden", !metaEnEstaPartida);
    avisoMision.innerText = metaEnEstaPartida ? `☀️ ¡Meta de hoy cumplida! Ganaste ${BONO_MISION} estrellas más.` : "";
    // El repaso de la semana, también antes de contar las estrellas.
    const avisoRepaso = document.getElementById("victoria-repaso");
    avisoRepaso.textContent = anotarRepaso();
    avisoRepaso.classList.toggle("hidden", !avisoRepaso.textContent);

    const ganadas = globalStars - estrellasAlEmpezar;
    const antojo = siguienteAntojo();
    const meta = !antojo ? ""
        : globalStars >= antojo.precio ? ` ¡Ya te alcanza para ${articulo(antojo)} en la Tienda!`
        : ` Te faltan ${antojo.precio - globalStars} para ${articulo(antojo)}.`;
    const textoEstrellas = `Ganaste ${ganadas} ${ganadas === 1 ? "estrella" : "estrellas"} en esta partida.${meta}`;
    document.getElementById("victoria-estrellas").innerText = `⭐ ${textoEstrellas}`;

    if (equipo) {
        // Lo del equipo: la meta común, sin contar quién acertó más.
        document.getElementById("victory-player-name").innerText = `, ${nombresEquipo()}`;
        document.getElementById("victoria-aprendido").innerText =
            `Entre todos acertaron ${score}. Cada respuesta creció en el mundo de quien la contestó.`;
        document.getElementById("victoria-estrellas").innerText = "⭐ Cada quien se lleva las estrellas de sus aciertos a su mundo.";
        avisoMision.classList.add("hidden");
    }
    // En expedición, la victoria ofrece la segunda parada (entrar a «En equipo» ya la canceló).
    document.getElementById("victoria-expedicion").classList.toggle("hidden", expedicion?.paso !== 1);
    // El premio de la ronda, a la vista: las plantas que crecieron con cada acierto (antes solo
    // se veían en una franja al fondo de la partida).
    const crecidas = equipo ? [] : [...document.querySelectorAll("#garden-plot .animate-bloom svg")];
    const plantasVictoria = document.getElementById("victoria-plantas"), crecio = document.getElementById("victoria-crecio");
    plantasVictoria.replaceChildren(...crecidas.map((s) => s.cloneNode(true)));
    plantasVictoria.classList.toggle("hidden", crecidas.length === 0);
    crecio.classList.toggle("hidden", crecidas.length === 0);
    crecio.textContent = `Esto ${mundo().crecio} en esta ronda:`;   // sin nombrarlo: en cada mundo es otra cosa (matas, huevos, estrellas…)
    // Las tablas van en rondas de 5: otra ronda sigue donde quedó esta (fuera de la expedición y del equipo).
    const otra = document.getElementById("btn-otra-ronda");
    const hayOtra = typeof currentTable === "number" && !equipo && !expedicion && !sesionVencida();   // con el tiempo cumplido, toca despedirse
    otra.classList.toggle("hidden", !hayOtra);
    if (hayOtra) otra.textContent = `Otra ronda de la tabla del ${currentTable}`;
    ordenarVictoria();
    mostrarPantalla("screen-victory");
    celebrar(document.getElementById("estrellas-victoria"), "aparecen");
    if (atrapo) celebrar(document.getElementById("victoria-rebelde"), "aparecen");
    if (subidas.length) {
        celebrar(avisoEstatus, "aparecen");
        setTimeout(() => sonar("nivel"), 700);
    }

    const logro = currentTable === "falta" ? "Repasaste lo que te faltaba" : `Completaste ${tableName.charAt(0).toLowerCase()}${tableName.slice(1)}`;
    if (equipo) {
        speak(`¡Lo lograron juntos, ${nombresEquipo()}! Entre todos acertaron ${score}.`);
        terminarEquipo();
        return;
    }
    speak(`¡Increíble${playerName ? `, ${playerName}` : ""}! ${logro}. ${textoParaVoz(aprendido)}` +
        (metaEnEstaPartida ? " ¡Y cumpliste la meta de hoy!" : "") +
        (fraseEstatus ? ` ${fraseEstatus}` : ""));
}


/**
 * La victoria de una partida de dividir o de problemas. No florece nada
 * (no cuentan para el jardín), así que se dice lo que se resolvió y la
 * idea que hay que llevarse.
 */
function fraseDeLoResuelto() {
    if (currentTable === "fracciones") {
        const n = aciertosPorOp["F"];
        // La idea que hay que llevarse, según la última pregunta.
        const idea = {
            sumar: "Con el mismo número de abajo, se suman o se restan solo los de arriba.",
            sumarDistinto: "Con distinto número de abajo, primero se pasan al mismo y luego se suman los de arriba.",
            equivalente: "Una fracción no cambia si multiplicas arriba y abajo por lo mismo.",
            comparar: "Para comparar, pásalas al mismo número de abajo.",
        }[pregunta?.clase] || "Para sacar 3/4 de un número, se divide entre 4 y se multiplica por 3.";
        return `Resolviste ${n} ${n === 1 ? "fracción" : "fracciones"}. ${idea}`;
    }
    if (currentTable === "calendario") {
        const n = aciertosPorOp["C"];
        return `Resolviste ${n} ${n === 1 ? "pregunta" : "preguntas"} del calendario. Una semana tiene 7 días: por eso 3 semanas son 21 días, y en 10 días se avanza 1 semana y 3 días más.`;
    }
    if (currentTable === "tiempo") {
        const n = aciertosPorOp["T"];
        return `Resolviste ${n} ${n === 1 ? "pregunta" : "preguntas"} de tiempo. Una hora tiene 60 minutos, no 100: por eso 3:50 y 20 minutos más son las 4:10. Cada número del reloj son 5 minutos, como la tabla del 5.`;
    }
    if (currentTable === "decimales") {
        const n = aciertosPorOp["D"];
        return `Resolviste ${n} ${n === 1 ? "pregunta" : "preguntas"} de fracciones decimales. 3/10 es 0.3 y 25/100 es 0.25: los décimos van en la primera cifra después del punto, y los centésimos en las dos primeras.`;
    }
    if (currentTable === "porcentajes") {
        const n = aciertosPorOp["%"];
        return `Resolviste ${n} ${n === 1 ? "pregunta" : "preguntas"} de porcentajes. Un porcentaje es «tantos de cada 100»: el 50% es la mitad, el 25% la cuarta parte y el 10% la décima parte.`;
    }
    if (currentTable === "dinero") {
        const n = aciertosPorOp["$"];
        return `Resolviste ${n} ${n === 1 ? "pregunta" : "preguntas"} de decimales y dinero. 100 centavos son un peso: al sumar se lleva y al restar se pide prestado, como con los números de siempre.`;
    }
    if (currentTable === "area") {
        const n = aciertosPorOp["A"];
        return `Resolviste ${n} ${n === 1 ? "pregunta" : "preguntas"} de perímetro y área. El área son los cuadritos de adentro (largo × ancho); el perímetro, la orilla (los cuatro lados sumados).`;
    }
    if (currentTable === "multiplos") {
        const n = aciertosPorOp["M"];
        return `Resolviste ${n} ${n === 1 ? "pregunta" : "preguntas"} de múltiplos y divisores. Un múltiplo de 6 está en su tabla; un divisor de 24 es un número en cuya tabla está el 24.`;
    }
    if (currentTable === "residuo") {
        const n = aciertosPorOp["R"];
        return `Resolviste ${n} ${n === 1 ? "división" : "divisiones"} con residuo. Lo que sobra siempre es menos que el número entre el que divides: si no, cabría otra vez.`;
    }
    if (currentTable === "logica") {
        const n = aciertosPorOp["L"];
        return `Resolviste ${n} ${n === 1 ? "reto" : "retos"} de lógica. Pensar con las tablas, y no solo recordarlas, es saberlas de verdad.`;
    }
    if (currentTable === "div") {
        const total = numA * numB;
        return `Resolviste ${aciertosPorOp["÷"] === 1 ? "1 división" : `${aciertosPorOp["÷"]} divisiones`}. Dividir es multiplicar al revés: como ${numA} × ${numB} = ${total}, ${total} ÷ ${numA} = ${numB}.`;
    }
    const m = aciertosPorOp["×"];
    const d = aciertosPorOp["÷"];
    const de = (n, que) => `${n} ${n === 1 ? "problema" : "problemas"} de ${que}`;
    return `Resolviste ${de(m, "multiplicar")} y ${de(d, "dividir")}. Lo difícil era saber cuál tocaba, ¡y lo supiste!`;
}

// --- Compartir el puntaje como imagen ---
/**
 * Un dibujo SVG del juego como imagen suelta, para pintarla en un
 * lienzo: fuera de la página no hay variables CSS, así que se cambian
 * por sus valores.
 */
function imagenDeArte(svg, estado = "quieto") {
    const raiz = getComputedStyle(document.documentElement);
    // Sin la hoja de estilos se verían todas las caras a la vez: se
    // dejan solo las piezas del estado pedido.
    const doc = new DOMParser().parseFromString(svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '), "image/svg+xml");
    doc.querySelectorAll("[data-e]").forEach((n) => { if (!n.dataset.e.split(" ").includes(estado)) n.remove(); });
    const suelto = new XMLSerializer().serializeToString(doc.documentElement).replace(/var\((--[\w-]+)\)/g, (_, v) => raiz.getPropertyValue(v).trim() || "#000");
    return new Promise((ok) => {
        const img = new Image();
        img.onload = () => ok(img);
        img.onerror = () => ok(null);
        img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(suelto)}`;
    });
}

/** Dibuja la tarjeta del jugador en un lienzo de 1080 × 1080. */
async function dibujarTarjetaPuntaje() {
    const lienzo = document.createElement("canvas");
    lienzo.width = 1080;
    lienzo.height = 1080;
    const c = lienzo.getContext("2d");
    const fondo = c.createLinearGradient(0, 0, 1080, 1080);
    fondo.addColorStop(0, "#4338ca");
    fondo.addColorStop(1, "#c026d3");
    c.fillStyle = fondo;
    c.fillRect(0, 0, 1080, 1080);
    c.fillStyle = "rgba(255,255,255,0.92)";
    c.beginPath();
    c.roundRect ? c.roundRect(70, 70, 940, 940, 60) : c.rect(70, 70, 940, 940);
    c.fill();
    c.textAlign = "center";
    c.fillStyle = "#312e81";
    c.font = "bold 58px 'Fredoka One', sans-serif";
    c.fillText("La Aventura de Lumi y las tablas", 540, 190);
    const heroe = await imagenDeArte(svgHeroe(aventuraGuardada.heroe));
    if (heroe) c.drawImage(heroe, 540 - 150, 215, 300, 300);
    const g = aventuraGuardada;
    const m = Math.floor(g.alcanzado / NIVELES_POR_MUNDO);
    c.font = "bold 70px 'Fredoka One', sans-serif";
    c.fillStyle = "#86198f";
    c.fillText(playerName || "Lumi y las tablas", 540, 600);
    c.fillStyle = "#111827";
    c.font = "bold 96px 'Fredoka One', sans-serif";
    c.fillText(`${puntajeAventura()} puntos`, 540, 730);
    c.font = "48px 'Quicksand', sans-serif";
    c.fillText(`★ ${estrellasAventura()} estrellas · Mundo ${m + 1}: ${AVENTURA_MUNDOS[m].plural}`, 540, 820);
    c.fillStyle = "#4b5563";
    c.font = "36px 'Quicksand', sans-serif";
    c.fillText(fechaLarga(hoy()), 540, 900);
    c.fillText("dleon55.github.io/jardin-magico-multiplicaciones", 540, 960);
    return lienzo;
}

async function compartirPuntaje() {
    const aviso = document.getElementById("aviso-compartir");
    const lienzo = await dibujarTarjetaPuntaje();
    const blob = await new Promise((ok) => lienzo.toBlob(ok, "image/png"));
    if (!blob) { aviso.textContent = "No se pudo crear la imagen en este aparato."; return; }
    const nombre = `aventura-${(playerName || "jugador").normalize("NFD").replace(/[^\w]+/g, "-").toLowerCase()}-${hoy()}.png`;
    const archivo = typeof File === "function" ? new File([blob], nombre, { type: "image/png" }) : null;
    // En la tableta, el menú de compartir del sistema (WhatsApp, etc.);
    // si no lo hay, se descarga la imagen.
    if (archivo && navigator.canShare?.({ files: [archivo] })) {
        try {
            await navigator.share({ files: [archivo], title: "Mi puntaje en La Aventura", text: `¡Llevo ${puntajeAventura()} puntos en La Aventura de Lumi y las tablas!` });
            aviso.textContent = "¡Listo para compartir!";
            return;
        } catch (e) {
            if (e?.name === "AbortError") { aviso.textContent = ""; return; }
        }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = nombre;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    aviso.textContent = `Se descargó la imagen ${nombre}. Compártela con quien quieras.`;
}

// Los mensajes de la victoria, por importancia. A los 8 años, nueve recuadros son
// mucho: se ve uno (el primero que haya) y los demás quedan en «Más de esta partida».
const PRIORIDAD_VICTORIA = ["victoria-rebelde", "victoria-estatus", "victoria-lumi", "victoria-mision",
    "victoria-aprendido", "victoria-contigo", "victoria-tiempo", "victoria-repaso", "victoria-estrellas"];

function ordenarVictoria() {
    const principal = document.getElementById("victoria-principal");
    const lista = document.getElementById("victoria-mas-lista");
    const mas = document.getElementById("victoria-mas");
    const hay = (e) => !e.classList.contains("hidden") && e.textContent.trim() !== "";
    // En Pro lo que se busca es la marca propia: el tiempo va primero.
    const orden = document.body.dataset.tono === "pro" ? ["victoria-tiempo", ...PRIORIDAD_VICTORIA.filter((id) => id !== "victoria-tiempo")] : PRIORIDAD_VICTORIA;
    const mensajes = orden.map((id) => document.getElementById(id));
    const [primero, ...resto] = mensajes.filter(hay);
    if (primero) principal.replaceChildren(primero);
    else principal.replaceChildren();
    lista.replaceChildren(...resto, ...mensajes.filter((e) => !hay(e)));
    mas.open = false;
    mas.classList.toggle("hidden", resto.length === 0);
    mas.querySelector("summary").textContent = `Más de esta partida (${resto.length})`;
}
