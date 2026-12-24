// Los jardines de un aparato: elegirlos, el jardín de ejemplo y lo que la vista de adultos dice de los otros juegos.
//
// Salió de index.html (Hito 7.7, segunda parte) tal cual, sin cambiar lo que hace. Es un
// script clásico que solo declara: lo que lee o guarda vive dentro de funciones, que
// se llaman cuando el principal ya cargó (ver pruebas/archivos.spec.mjs).

// --- PERFILES ---
function perfilEnUso() {
    return perfiles.find((p) => p.id === perfilActual);
}

/** Lee del almacén todo lo del perfil en uso. */
function cargarPerfilActual() {
    playerName = perfilEnUso().nombre;
    globalStars = Math.max(0, parseInt(almacen.leer("estrellas") || "0", 10) || 0);
    cargarHechos();
    cargarCompras();
    cargarMisiones();
    cargarDescubiertas();
    otros = limpiarOtros(almacen.leer("otros"));
    cargarAventura();
    cargarLetra();
    actualizarEstrellas();
    aplicarMundo();
    document.getElementById("display-name").innerText =
        playerName ? `El mundo de ${playerName}` : "Tu mundo";
}

/** Fondo, personaje y leyendas del mundo en uso. */
function aplicarMundo() {
    const m = mundo();
    // En la bienvenida aún no se sabe quién juega: fondo neutro.
    if (pantallaActual === "screen-welcome") delete document.body.dataset.mundo;
    else document.body.dataset.mundo = perfilEnUso().mundo;
    pintarFondo(pantallaActual === "screen-welcome" ? null : perfilEnUso().mundo);
    document.getElementById("display-personaje").innerHTML = svgPersonaje(perfilEnUso().emoji);
    // El tono de quien juega; en la bienvenida, ninguno.
    if (pantallaActual === "screen-welcome") delete document.body.dataset.tono;
    else document.body.dataset.tono = tonoActual();
    // Lumi, con lo que ha crecido quien juega; en la bienvenida, semilla.
    ponerEtapaLumi(pantallaActual === "screen-welcome" ? 0 : etapaGuardadaLumi());
    // Quien riega el bancal de la partida es el personaje de quien juega.
    document.getElementById("watering-can").innerHTML = svgPersonaje(perfilEnUso().emoji);
    // La barra de avance y «lo que creció» también son del mundo: en el espacio, un cohete rumbo a un planeta.
    const clave = perfilEnUso().mundo;
    document.getElementById("progress-bug").innerHTML = svgAndante(clave);
    document.getElementById("progress-meta").innerHTML = svgPlanta("florecida", clave, 5, 5);
    document.getElementById("partida-crecio").textContent = `Lo que ${m.crecio} en esta partida:`;
    // La leyenda del mapa de tablas, con los mismos dibujos que el mapa.
    document.querySelectorAll("[data-sim]").forEach((e) => { e.innerHTML = svgPlanta(e.dataset.sim, clave, 3, 3); });
    // El dibujo del mundo (lo que crece ahí), donde antes iba su emoji.
    document.querySelectorAll(".sim-mundo").forEach((e) => { e.innerHTML = svgPlanta("florecida", perfilEnUso().mundo, 5, 5); });
    // Cada tabla lleva el dibujo de lo que da en este mundo (en el espacio, un planeta; no una fresa).
    document.querySelectorAll(".emoji-tabla").forEach((e, k) => { e.innerHTML = svgPlanta("florecida", clave, k + 1, k + 1); });
    elegirMusica();   // al cambiar de mundo, cambia la música
}

// --- JARDÍN DE EJEMPLO (Hito 7) ---
// Para que una docente o una familia vea el juego ya avanzado sin tocar el
// jardín de nadie: un perfil más, con nombre fijo, que se borra como cualquiera.
const NOMBRE_EJEMPLO = "Ejemplo";

/** Lo sembrado: tres tablas sabidas, una a medias, dos tropiezos y cuatro días de práctica. */
function sembrarJardinDeEjemplo() {
    const dia = (k) => fechaMenos(hoy(), k);
    const bien = (d) => ({ d, m: "e", ok: 1, ms: 2500 });
    for (const a of [2, 5, 3]) for (let b = 1; b <= 10; b++) hechos[claveHecho(a, b)] = [bien(dia(3)), bien(dia(1))];
    for (let b = 1; b <= 5; b++) hechos[claveHecho(4, b)] = [bien(dia(1))];
    registrarIntento(6, 8, false, { dada: 42 });
    registrarIntento(6, 8, false, { dada: 42 });   // guarda también lo sembrado arriba
    ganarEstrellas(40);
    almacen.guardar("diagnostico", "saltado");
    almacen.guardar("expediciones", JSON.stringify([dia(3), dia(2), dia(1)]));
}

/** Entra al jardín de ejemplo; si no existe, lo crea y lo siembra. */
function abrirJardinDeEjemplo() {
    let perfil = perfiles.find((p) => p.iniciado && p.nombre === NOMBRE_EJEMPLO);
    const nuevo = !perfil;
    if (nuevo) perfil = nuevoPerfil(NOMBRE_EJEMPLO, true);
    usarPerfil(perfil.id);
    if (nuevo) { sembrarJardinDeEjemplo(); cargarPerfilActual(); }
    entrarAlJardin();
}

const nombreDe = (p) => p.nombre || "Sin nombre";

/** Los intentos guardados de un perfil, sin cargarlo. */
function intentosDePerfil(id) {
    if (id === perfilActual) return hechos;
    const h = {};
    try {
        const g = JSON.parse(almacen.leerDe(id, "intentos") || "{}") || {};
        for (const [clave, lista] of Object.entries(g)) {
            if (claveValida(clave) && Array.isArray(lista)) {
                const [a, b] = clave.split("x").map(Number);
                const k = claveHecho(a, b);
                h[k] = juntarIntentos(h[k] || [], lista);
            }
        }
    } catch (e) { /* dañado: como si no hubiera jugado */ }
    return h;
}

// --- PARA LAS PERSONAS ADULTAS ---
let adultosDesde = "screen-welcome";
const DIAS_VISTOS = 14;

// --- FRACCIONES Y RETOS EN LA VISTA PARA ADULTOS ---
//
// No cuentan para el mapa ni el jardín (miden otra cosa), pero a quien
// acompaña le sirve saber cuál le cuesta. Se guarda solo el día y si
// estuvo bien, por clase, las últimas 30 de cada una: "otros" del
// perfil, que la copia de seguridad incluye y borrar el jardín borra.
const CLASES_OTROS = {
    "fraccion:de": "de un número", "fraccion:equivalente": "equivalentes", "fraccion:comparar": "comparar",
    "fraccion:sumar": "sumar y restar", "fraccion:sumarDistinto": "sumar con distinto número de abajo",
    "logica:mayor": "¿cuál da más?", "logica:misterio": "el número misterioso", "logica:sigue": "¿qué número falta?",
    "logica:partir": "partir una multiplicación", "logica:intruso": "el intruso",
    "residuo:dividir": "dividir con lo que sobra",
    "multiplos:multiplo": "múltiplos de un número", "multiplos:divisor": "divisores", "multiplos:comun": "en dos tablas a la vez",
    "area:area": "área", "area:perimetro": "perímetro", "area:lado": "un lado desde el área",
    "dinero:sumar": "sumar precios", "dinero:cambio": "el cambio", "dinero:por": "varias cosas iguales", "dinero:decimal": "comparar decimales",
    "porcentaje:de": "el tanto por ciento de un número", "porcentaje:descuento": "descuentos", "porcentaje:fraccion": "fracción y porcentaje",
    "decimales:aDecimal": "de fracción a decimal", "decimales:aFraccion": "de decimal a fracción", "decimales:comparar": "comparar", "decimales:sumar": "sumar décimos",
    "tiempo:leer": "leer el reloj", "tiempo:sumar": "qué hora será", "tiempo:duracion": "cuánto dura", "tiempo:convertir": "horas a minutos",
    "calendario:semanas": "días y semanas", "calendario:diaSemana": "qué día será", "calendario:meses": "los meses", "calendario:cuantosDias": "días entre dos fechas",
};
// El botón de «🍕 Fracciones» que practica esa clase sola.
const BOTON_CLASE_FRACCION = { "fraccion:de": "De un número", "fraccion:equivalente": "Equivalentes",
    "fraccion:comparar": "Comparar", "fraccion:sumar": "Sumar y restar", "fraccion:sumarDistinto": "Sumar con distinto número de abajo" };
const MAX_OTROS = 30;
let otros = {};

/** Lo guardado de fracciones y retos, validado: claves conocidas y { d, ok }. */
function limpiarOtros(texto) {
    let g;
    try { g = JSON.parse(texto || "{}"); } catch (e) { return {}; }
    const limpio = {};
    if (!g || typeof g !== "object") return limpio;
    for (const clave of Object.keys(CLASES_OTROS)) {
        if (!Array.isArray(g[clave])) continue;
        limpio[clave] = g[clave]
            .filter((i) => i && typeof i === "object")
            .map((i) => ({ d: typeof i.d === "string" && fechaValida(i.d) ? i.d : "", ok: i.ok === 1 || i.ok === true ? 1 : 0 }))
            .slice(-MAX_OTROS);
    }
    return limpio;
}

function registrarOtro(clave, acierto) {
    if (!CLASES_OTROS[clave]) return;
    otros[clave] = [...(otros[clave] || []), { d: hoy(), ok: acierto ? 1 : 0 }].slice(-MAX_OTROS);
    almacen.guardar("otros", JSON.stringify(otros));
}

/** La clase de la pregunta en curso, si es de fracciones o un reto. */
function claseOtro(p) {
    if (p?.tipo === "fraccion") return `fraccion:${p.clase || p.reto?.clase || "de"}`;
    if (p?.tipo === "residuo") return "residuo:dividir";
    if (p?.tipo === "multiplos") return `multiplos:${p.clase}`;
    if (p?.tipo === "area") return `area:${p.clase}`;
    if (p?.tipo === "dinero") return `dinero:${p.clase}`;
    if (p?.tipo === "porcentaje") return `porcentaje:${p.clase}`;
    if (p?.tipo === "decimales") return `decimales:${p.clase}`;
    if (p?.tipo === "tiempo") return `tiempo:${p.clase}`;
    if (p?.tipo === "calendario") return `calendario:${p.clase}`;
    if (p?.tipo === "logica") return `logica:${p.clase}`;
    return null;
}
