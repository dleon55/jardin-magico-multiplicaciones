// EL GRUPO EN UN SOLO APARATO (Hito 8.7), sin servidor ni cuentas.
//
// Cada jardín puede mostrar su «código de avance»: un resumen en 13 signos
// (qué tablas sabe, cuáles lleva a medias, cuántas flores, cuántos días practicó, lo
// que más le cuesta y la fecha) y su marca. Va dentro de un enlace con el nombre, dibujado
// como código QR: la docente lo abre con la cámara de su aparato y el juego,
// allí, lo suma a la tabla de su grupo. El enlace lleva los datos después de
// «#», la parte de una dirección que no viaja al servidor.
//
// Aquí solo está el código y el enlace. Es un script clásico que solo declara.

const AVANCE_VERSION = "A";
const AVANCE_SIGNOS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";   // sin 0, 1, I ni O, que se confunden
const AVANCE_LARGO = 12;                                     // más el signo de versión
const AVANCE_INICIO = "2026-01-01";
// Cada dato con su base: 9 tablas (0 le falta, 1 a medias, 2 sabida), flores,
// días de los últimos 14, cuántas le cuestan (0 a 2), dos multiplicaciones
// (a, b; 0 si no hay), días desde AVANCE_INICIO y la suma que delata un error.
const AVANCE_BASES = [3, 3, 3, 3, 3, 3, 3, 3, 3, 55, 15, 3, 10, 11, 10, 11, 4000, 31];

// La marca: 3 signos al azar de cada jardín (no la «marca» de los retos); distingue a dos con el mismo nombre.
// Con personas adultas se llama «distintivo» (columna del CSV): ver «Las palabras» en docs/ESTILO.md.
const MARCA = /^[2-9A-HJ-NP-Z]{3}$/;
const marcaNueva = () => [1, 2, 3].map(() => AVANCE_SIGNOS[Math.random() * 32 | 0]).join("");

const diasEntreFechas = (desde, hasta) => Math.round((Date.parse(`${hasta}T00:00:00Z`) - Date.parse(`${desde}T00:00:00Z`)) / 86400000);

/** Los datos de un avance, en el orden de AVANCE_BASES (sin la suma); null si alguno no cabe. */
function camposDeAvance(av) {
    const cuesta = (av?.cuesta ?? []).slice(0, 2);
    if (!Array.isArray(av?.tablas) || av.tablas.length !== 9) return null;
    const campos = [...av.tablas, av.flores, av.dias, cuesta.length,
        cuesta[0]?.[0] ?? 0, cuesta[0]?.[1] ?? 0, cuesta[1]?.[0] ?? 0, cuesta[1]?.[1] ?? 0,
        diasEntreFechas(AVANCE_INICIO, String(av.fecha))];
    return campos.every((v, i) => Number.isInteger(v) && v >= 0 && v < AVANCE_BASES[i]) ? campos : null;
}

const sumaDeAvance = (campos) => campos.reduce((s, v, i) => s + v * (i + 3), 7) % 31;

/** El código de un avance, o "" si los datos no caben. */
function codigoDeAvance(av) {
    const campos = camposDeAvance(av);
    if (!campos) return "";
    let valor = 0n;
    [...campos, sumaDeAvance(campos)].forEach((v, i) => { valor = valor * BigInt(AVANCE_BASES[i]) + BigInt(v); });
    let codigo = "";
    for (let i = 0; i < AVANCE_LARGO; i++) {
        codigo = AVANCE_SIGNOS[Number(valor % 32n)] + codigo;
        valor /= 32n;
    }
    return AVANCE_VERSION + codigo + (MARCA.test(av.marca) ? av.marca : "");
}

/** Lo que dice un código; null si está mal copiado, es de otra versión o no tiene sentido. */
function leerCodigoDeAvance(texto) {
    const limpio = String(texto ?? "").toUpperCase().replace(/[^0-9A-Z]/g, "");
    const marca = limpio.slice(AVANCE_LARGO + 1);
    if (limpio.length <= AVANCE_LARGO || limpio[0] !== AVANCE_VERSION || (marca && !MARCA.test(marca))) return null;
    let valor = 0n;
    for (const signo of limpio.slice(1, AVANCE_LARGO + 1)) {
        const i = AVANCE_SIGNOS.indexOf(signo);
        if (i < 0) return null;
        valor = valor * 32n + BigInt(i);
    }
    const campos = [];
    for (let i = AVANCE_BASES.length - 1; i >= 0; i--) {
        campos[i] = Number(valor % BigInt(AVANCE_BASES[i]));
        valor /= BigInt(AVANCE_BASES[i]);
    }
    const suma = campos.pop();
    if (valor !== 0n || suma !== sumaDeAvance(campos)) return null;
    const [n, a1, b1, a2, b2, dias] = campos.slice(11);
    const pares = [[a1, b1], [a2, b2]];
    // Las que cuestan: las `n` primeras, completas; el resto, vacías.
    if (pares.some(([a, b], i) => (i < n ? a < 1 || b < 1 : a !== 0 || b !== 0))) return null;
    if (campos[9] > 54 || campos[10] > 14) return null;
    return {
        tablas: campos.slice(0, 9), flores: campos[9], dias: campos[10], cuesta: pares.slice(0, n),
        fecha: new Date(Date.parse(`${AVANCE_INICIO}T00:00:00Z`) + dias * 86400000).toISOString().slice(0, 10), ...(marca && { marca }),
    };
}

/** Como se escribe para leerlo: «A7KM 2QXB 9HTRC K7M». */
function avanceALaVista(codigo) {
    return `${codigo.slice(0, 4)} ${codigo.slice(4, 8)} ${codigo.slice(8, 13)} ${codigo.slice(13)}`.trim();
}

/** El enlace de un avance: esta página con #avance=CÓDIGO&de=NOMBRE (lo de después de # no viaja al servidor). */
function enlaceDeAvance(codigo, nombre, base = location.href, med = "") {
    const url = new URL(base);
    url.search = "";
    // «med» (opcional) es la medición de entrada y salida: no cambia el código, que sigue siendo de la versión A.
    url.hash = `avance=${codigo}&de=${encodeURIComponent(String(nombre ?? "").slice(0, 20))}${med ? `&med=${med}` : ""}`;
    return url.href;
}

/** Lo que trae un enlace de avance en su «#…»: { codigo, nombre, avance }, o null. */
function leerEnlaceDeAvance(hash) {
    try {
        const datos = new URLSearchParams(String(hash ?? "").replace(/^#/, ""));
        const codigo = (datos.get("avance") ?? "").slice(0, 40);
        const avance = leerCodigoDeAvance(codigo);
        const nombre = (datos.get("de") ?? "").replace(/\s+/g, " ").trim().slice(0, 20);
        const med = datos.get("med") ?? "";
        return avance && nombre ? { codigo: codigoDeAvance(avance), nombre, avance, ...(leerMedicionDeEnlace(med) ? { med } : {}) } : null;
    } catch (e) { return null; }
}

// EL CÓDIGO DE LA CLASE (Hito 9.1). La tabla de la clase y la sesión con tiempo
// se ponían aparato por aparato; con 25 tabletas nadie lo haría. La docente
// proyecta un código QR con «#clase=TABLA.MINUTOS» y cada aparato que lo abre
// queda con esa tabla y ese tiempo.
const CLASE_TABLAS = [0, 2, 3, 4, 5, 6, 7, 8, 9];   // 0: sin tabla fija
const CLASE_MINUTOS = [0, 10, 15, 20];              // 0: sin límite

function enlaceDeClase(tabla, minutos, base = location.href) {
    const url = new URL(base);
    url.search = "";
    url.hash = `clase=${CLASE_TABLAS.includes(tabla) ? tabla : 0}.${CLASE_MINUTOS.includes(minutos) ? minutos : 0}`;
    return url.href;
}

/** Lo que trae un enlace de clase en su «#…»: { tabla, minutos }, o null. */
function leerEnlaceDeClase(hash) {
    const m = /^#?clase=(\d{1,2})\.(\d{1,2})$/.exec(String(hash ?? ""));
    if (!m) return null;
    const [tabla, minutos] = [Number(m[1]), Number(m[2])];
    return CLASE_TABLAS.includes(tabla) && CLASE_MINUTOS.includes(minutos) ? { tabla, minutos } : null;
}

/** «la tabla del 6 y 15 minutos», «la tabla del 6, sin límite de tiempo»… */
function textoDeClase(tabla, minutos) {
    if (tabla && minutos) return `la tabla del ${tabla} y ${minutos} minutos`;
    if (tabla) return `la tabla del ${tabla}, sin límite de tiempo`;
    if (minutos) return `sin tabla fija y ${minutos} minutos`;
    return "sin tabla fija ni límite de tiempo";
}
