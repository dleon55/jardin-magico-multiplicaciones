// DATOS: mundos, personajes, trucos por tabla y colores del menú.
//
// Separado de index.html para que el archivo principal no crezca sin fin.
// Es un script clásico (no un módulo): lo que declara es global, como
// cuando vivía dentro de index.html, y se carga antes del script principal.
// Lo que aquí se usa del principal se usa solo dentro de funciones, cuando
// ya está cargado todo.

// --- COLORES Y EMOJIS DE LAS TABLAS EN EL MENÚ ---
const emojisTablas = ["🌱", "🍓", "🍊", "🍋", "🍏", "🍇", "🍒", "🍀", "🌻"];
const coloresTablas = [
    "from-red-300 to-pink-300 hover:from-red-400 hover:to-pink-400",
    "from-orange-300 to-yellow-300 hover:from-orange-400 hover:to-yellow-400",
    "from-yellow-300 to-green-300 hover:from-yellow-400 hover:to-green-400",
    "from-green-300 to-emerald-300 hover:from-green-400 hover:to-emerald-400",
    "from-teal-300 to-cyan-300 hover:from-teal-400 hover:to-cyan-400",
    "from-blue-300 to-indigo-300 hover:from-blue-400 hover:to-indigo-400",
    "from-purple-300 to-fuchsia-300 hover:from-purple-400 hover:to-fuchsia-400",
    "from-pink-300 to-rose-300 hover:from-pink-400 hover:to-rose-400",
    "from-rose-300 to-amber-300 hover:from-rose-400 hover:to-amber-400"
];

// --- LAS PALABRAS DE CADA MUNDO ---
// Qué se dice, en cada mundo, al saber una multiplicación (ya, sera), al olvidarla
// (olvida, vuelve, olvidado, y su marca en el mapa), al repasarla (cuidar, cuidalo) y sin jugar (nuevo).
// La tabla completa está en docs/ESTILO.md.
const PALABRAS_MUNDO = {
    huerto: { marca: "🥀", un: "una", ya: "ya dio cosecha", yaPl: "ya dieron cosecha", sera: "dará cosecha", seran: "darán cosecha", olvida: "se seca", olvidan: "se secan", vuelve: "revivirá", vuelven: "revivirán", olvidado: "seca", cuidalo: "riégala repasándola", cuidar: "Regar", cuidaste: "Regaste", nuevo: "por sembrar" },
    bosque: { marca: "🥀", un: "un", ya: "ya es un árbol", yaPl: "ya son árboles", sera: "será un árbol", seran: "serán árboles", olvida: "se seca", olvidan: "se secan", vuelve: "revivirá", vuelven: "revivirán", olvidado: "seco", cuidalo: "riégalo repasándolo", cuidar: "Regar", cuidaste: "Regaste", nuevo: "por sembrar" },
    dinos: { marca: "💤", un: "un", ya: "ya es un dinosaurio", yaPl: "ya son dinosaurios", sera: "será un dinosaurio", seran: "serán dinosaurios", olvida: "se duerme", olvidan: "se duermen", vuelve: "despertará", vuelven: "despertarán", olvidado: "dormido", cuidalo: "despiértalo repasándolo", cuidar: "Despertar", cuidaste: "Despertaste", nuevo: "por encontrar" },
    espacio: { marca: "🌑", un: "un", ya: "ya es un planeta", yaPl: "ya son planetas", sera: "será un planeta", seran: "serán planetas", olvida: "se apaga", olvidan: "se apagan", vuelve: "volverá a brillar", vuelven: "volverán a brillar", olvidado: "apagado", cuidalo: "enciéndelo repasándolo", cuidar: "Encender", cuidaste: "Encendiste", nuevo: "por descubrir" },
    mar: { marca: "🌊", un: "un", ya: "ya es un pez", yaPl: "ya son peces", sera: "será un pez", seran: "serán peces", olvida: "se esconde", olvidan: "se esconden", vuelve: "saldrá", vuelven: "saldrán", olvidado: "escondido", cuidalo: "búscalo repasándolo", cuidar: "Explorar", cuidaste: "Encontraste", nuevo: "por encontrar" },
    granja: { marca: "🍽️", un: "un", ya: "ya llegó a la granja", yaPl: "ya llegaron a la granja", sera: "llegará a la granja", seran: "llegarán a la granja", olvida: "tiene hambre", olvidan: "tienen hambre", vuelve: "comerá", vuelven: "comerán", olvidado: "con hambre", cuidalo: "aliméntalo repasándolo", cuidar: "Alimentar", cuidaste: "Alimentaste", nuevo: "por llegar" },
    desierto: { marca: "🥀", un: "un", ya: "ya es un cactus", yaPl: "ya son cactus", sera: "será un cactus", seran: "serán cactus", olvida: "se seca", olvidan: "se secan", vuelve: "revivirá", vuelven: "revivirán", olvidado: "seco", cuidalo: "riégalo repasándolo", cuidar: "Regar", cuidaste: "Regaste", nuevo: "por sembrar" },
    flores: { marca: "🥀", un: "una", ya: "floreció", yaPl: "florecieron", sera: "florecerá", seran: "florecerán", olvida: "se marchita", olvidan: "se marchitan", vuelve: "revivirá", vuelven: "revivirán", olvidado: "marchita", cuidalo: "riégala repasándola", cuidar: "Regar", cuidaste: "Regaste", nuevo: "por sembrar" },
};
const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// Cómo crece una TABLA entera en cada mundo, en cuatro pasos: empezada, te la sabes,
// toda de memoria, y de memoria y repasada. Cada nombre va con su artículo.
const PLANTA_CRECE = ["una semilla", "un arbolito", "un árbol", "un árbol con frutos"];
const ESCALERAS = {
    dinos: ["una huella", "una cría", "un dinosaurio grande", "un dinosaurio con corona"],
    espacio: ["una chispa", "una estrella", "un sol", "un sol con planetas"],
    mar: ["una burbuja", "un pececito", "un delfín", "una ballena"],
    granja: ["un huevo", "un pollito", "una gallina", "una gallina con pollitos"],
};

// --- MUNDOS Y PERSONAJES ---
//
// El juego empezó como un jardín de flores rosa, y a muchos niños eso
// les dice «no es para ti». Ahora cada quien elige su mundo y su
// personaje. La mecánica es la misma en todos: lo que se aprende
// crece. Cambia qué crece, el ambiente y las palabras (PALABRAS_MUNDO).
// En el código, «florecida» sigue siendo el estado de saberla de memoria.
//   flora: lo que crece al florecer, una por tabla (del 1 al 9)
//   capullo: lo «casi»; crecen: lo que brota en cada partida
// Solo emojis de Unicode 13 o anteriores: en tabletas viejas, los más
// nuevos salen como cuadros vacíos.
// nombreFlores: lo que se cuenta en el jardín de ese mundo («3 de 54 dinosaurios»).
// Lo que acompaña al mundo fuera de su jardín, para que nada quede «de huerto» en otro mundo:
//   sinHuerto: un mundo donde las plantas no son lo suyo (espacio, mar, dinosaurios): ahí Lumi no se
//     describe como planta y los mundos de La Aventura se nombran por sus enemigos, no por «el huerto»
//   amigos: cómo se ven ahí los amigos de la Tienda, por id: [emoji, nombre, artículo]
//   brote: lo que apenas empieza («practicando»): un brote, una chispa, una huella, una gota, un huevo
//   cuida: el dibujo junto al personaje en la partida (regar, encender, alimentar…)
//   camina y meta: quién avanza en la barra de la partida y hacia dónde
//   crecio: el verbo de «lo que … en esta partida»
//   personaje: el personaje de serie de ese mundo (quien elige otro, lo conserva)
//   lugares: cómo se llaman ahí los cinco lugares del mapa (null: los de serie, en js/mundo.js)
const MUNDOS = {
    huerto: {
        brote: "🌱", cuida: "💧", camina: "🐛", meta: "🍓", crecio: "creció", personaje: "🧑‍🌾", lugares: null,
        nombre: "Huerto", dice: PALABRAS_MUNDO.huerto, crece: PLANTA_CRECE, lugar: "huerto", emoji: "🥕", flor: "🍅", nombreFlor: "cosecha", nombreFlores: "cosechas", capullo: "🌿", nombreCapullo: "mata, casi",
        flora: ["🥕", "🍅", "🌽", "🥦", "🍆", "🥔", "🥬", "🍓", "🎃"],
        crecen: ["🥕", "🍅", "🌽", "🥦", "🍆", "🥔", "🥬", "🍓", "🎃", "🌱"],
    },
    bosque: {
        brote: "🌱", cuida: "💧", camina: "🐿️", meta: "🌰", crecio: "creció", personaje: "🦊", lugares: ["Claro de las tablas", "Bosque de dividir", "Río de los números", "Prado de las partes", "Cabaña de medir"],
        nombre: "Bosque", dice: PALABRAS_MUNDO.bosque, crece: PLANTA_CRECE, lugar: "bosque", emoji: "🌲", flor: "🌳", nombreFlor: "árbol", nombreFlores: "árboles", capullo: "🌿", nombreCapullo: "arbolito, casi",
        flora: ["🌲", "🌳", "🍄", "🌰", "🍁", "🍂", "🦔", "🦉", "🦌"],
        crecen: ["🌲", "🌳", "🍄", "🌰", "🍁", "🍂", "🦔", "🦉", "🦌", "🐿️"],
    },
    dinos: {
        sinHuerto: true, amigos: { abeja: ["🦎", "Lagartija", "la"], hongos: ["🌿", "Helecho", "el"], pajarito: ["🦜", "Loro", "el"], buho: ["🐊", "Cocodrilo", "el"], fuente: ["🌴", "Palmera", "la"], conejo: ["🥚", "Nido", "el"], tractor: ["🦴", "Hueso gigante", "el"], casita: ["🏕️", "Campamento", "el"], dinosaurio: ["🦕", "Cuellilargo", "el"], cohete: ["🌋", "Volcán", "el"], unicornio: ["🦖", "Rex", "el"] },
        brote: "🐾", cuida: "🌿", camina: "🦎", meta: "🌴", crecio: "llegó", personaje: "🦖", lugares: ["Nido de las tablas", "Selva de dividir", "Río de los números", "Valle de las partes", "Volcán de medir"],
        nombre: "Selva de dinosaurios", dice: PALABRAS_MUNDO.dinos, crece: ESCALERAS.dinos, lugar: "selva", emoji: "🦖", flor: "🦕", nombreFlor: "dinosaurio", nombreFlores: "dinosaurios", capullo: "🥚", nombreCapullo: "huevo, casi",
        flora: ["🦕", "🦖", "🐊", "🦎", "🐢", "🌴", "🌋", "🐉", "🦕"],
        crecen: ["🦕", "🦖", "🌴", "🐊", "🦎", "🐢", "🌋", "🥚", "🌿", "🐉"],
    },
    espacio: {
        sinHuerto: true, amigos: { mariposa: ["🛰️", "Satélite", "el"], catarina: ["☄️", "Cometa", "el"], abeja: ["🌠", "Estrella fugaz", "la"], caracol: ["🌙", "Luna", "la"], hongos: ["🔭", "Telescopio", "el"], tortuga: ["🤖", "Robot", "el"], pajarito: ["🛸", "Platillo", "el"], rana: ["👽", "Marcianito", "el"], buho: ["🧑‍🚀", "Astronauta", "el"], fuente: ["🌌", "Galaxia", "la"], conejo: ["🪐", "Planeta con anillos", "el"], tractor: ["🚙", "Explorador lunar", "el"], casita: ["🏠", "Base lunar", "la"], dinosaurio: ["👾", "Monstruito", "el"], arcoiris: ["🌈", "Aurora", "la"], cohete: ["🚀", "Cohete", "el"], unicornio: ["🌟", "Superestrella", "la"], dragon: ["🐉", "Dragón de estrellas", "el"] },
        brote: "✨", cuida: "✨", camina: "🚀", meta: "🪐", crecio: "apareció", personaje: "🚀", lugares: ["Base de las tablas", "Luna de dividir", "Cinturón de los números", "Planeta de las partes", "Estación de medir"],
        nombre: "Espacio", dice: PALABRAS_MUNDO.espacio, crece: ESCALERAS.espacio, lugar: "cielo", emoji: "🚀", flor: "🌍", nombreFlor: "planeta", nombreFlores: "planetas", capullo: "🌙", nombreCapullo: "luna, casi",
        flora: ["🌍", "🌙", "⭐", "☄️", "🛸", "🌌", "🛰️", "🌠", "🚀"],
        crecen: ["⭐", "🌟", "🌙", "☄️", "🛸", "🛰️", "🌠", "🌍", "🌌", "✨"],
    },
    mar: {
        sinHuerto: true, amigos: { mariposa: ["🐠", "Pez payaso", "el"], catarina: ["🦐", "Camarón", "el"], abeja: ["🦀", "Cangrejo", "el"], caracol: ["🐚", "Caracola", "la"], hongos: ["🌿", "Alga", "el"], tortuga: ["🐢", "Tortuga marina", "la"], pajarito: ["🐡", "Pez globo", "el"], rana: ["🦑", "Calamar", "el"], buho: ["🐙", "Pulpo", "el"], fuente: ["⚓", "Ancla", "el"], conejo: ["🦭", "Foca", "la"], tractor: ["🚤", "Lancha", "la"], casita: ["🏝️", "Isla", "la"], dinosaurio: ["🦈", "Tiburón", "el"], arcoiris: ["🌈", "Arcoíris", "el"], cohete: ["🚢", "Barco", "el"], unicornio: ["🐬", "Delfín", "el"], dragon: ["🐳", "Ballena", "la"] },
        brote: "💧", cuida: "🔍", camina: "🐠", meta: "🐚", crecio: "llegó", personaje: "🐙", lugares: ["Arrecife de las tablas", "Cueva de dividir", "Corriente de los números", "Concha de las partes", "Tesoro de medir"],
        nombre: "Fondo del mar", dice: PALABRAS_MUNDO.mar, crece: ESCALERAS.mar, lugar: "mar", emoji: "🐠", flor: "🐠", nombreFlor: "pez", nombreFlores: "peces", capullo: "🐚", nombreCapullo: "concha, casi",
        flora: ["🐟", "🐠", "🐡", "🐙", "🦀", "🐢", "🐬", "🐳", "🦈"],
        crecen: ["🐟", "🐠", "🐡", "🐙", "🦀", "🐢", "🐬", "🐳", "🐚", "🦐"],
    },
    granja: {
        brote: "🥚", cuida: "🌾", camina: "🐥", meta: "🏡", crecio: "llegó", personaje: "🧑‍🌾", lugares: ["Granja de las tablas", "Bosque de dividir", "Río de los números", "Huerta de las partes", "Mercado y reloj"],
        nombre: "Granja", dice: PALABRAS_MUNDO.granja, crece: ESCALERAS.granja, lugar: "granja", emoji: "🐄", flor: "🐔", nombreFlor: "animal de la granja", nombreFlores: "animales", capullo: "🐣", nombreCapullo: "pollito, casi",
        flora: ["🐔", "🐄", "🐖", "🐑", "🐐", "🐴", "🦆", "🐇", "🐓"],
        crecen: ["🐔", "🐄", "🐖", "🐑", "🐐", "🐴", "🦆", "🐇", "🌾", "🚜"],
    },
    desierto: {
        brote: "🌱", cuida: "💧", camina: "🐪", meta: "🌴", crecio: "creció", personaje: "🐢", lugares: ["Oasis de las tablas", "Palmar de dividir", "Río de los números", "Duna de las partes", "Mercado y reloj"],
        nombre: "Desierto", dice: PALABRAS_MUNDO.desierto, crece: PLANTA_CRECE, lugar: "desierto", emoji: "🌵", flor: "🌵", nombreFlor: "cactus", nombreFlores: "cactus", capullo: "🌾", nombreCapullo: "brote de cactus, casi",
        flora: ["🌵", "🌴", "🦎", "🦂", "🐪", "🌞", "🏜️", "🐫", "🦅"],
        crecen: ["🌵", "🌴", "🦎", "🦂", "🐪", "🌞", "🏜️", "🐫", "🦅", "🌾"],
    },
    flores: {
        brote: "🌱", cuida: "💧", camina: "🐝", meta: "🌸", crecio: "creció", personaje: "🐝", lugares: ["Jardín de las tablas", "Bosque de dividir", "Río de los números", "Jardín de las partes", "Mercado y reloj"],
        nombre: "Jardín de flores", dice: PALABRAS_MUNDO.flores, crece: PLANTA_CRECE, lugar: "jardín", emoji: "🌸", flor: "🌸", nombreFlor: "flor", nombreFlores: "flores", capullo: "🌷", nombreCapullo: "capullo, casi",
        flora: ["🌼", "🌸", "🌺", "🌻", "🌹", "💐", "🏵️", "💮", "🌼"],
        crecen: ["🌸", "🌹", "🌺", "🌻", "🌼", "🌷", "🌱", "🍀", "🏵️", "💮"],
    },
};
// Quien no elige empieza en el huerto: un jardín, sin inclinarse por
// nadie. Lo guardado antes de los mundos sigue siendo de flores.
const MUNDO_INICIAL = "huerto";
// LOS TRES TONOS (Hito 4.3): el mismo juego para distintas edades. Lo elige
// quien juega, y no lleva la edad escrita: nadie tiene que sentirse «de
// kínder». Brote: grande y con pocas palabras (6 a 8 años, de orientación).
// Explora: el de siempre (8 a 10). Pro: sobrio, de noche y con tiempos (11+).
const TONOS = {
    brote: { nombre: "Brote", detalle: "Grande y con pocas palabras", dibujo: "🌱" },
    explora: { nombre: "Explora", detalle: "Con todo, como siempre", dibujo: "🧭" },
    pro: { nombre: "Pro", detalle: "Sobrio, con tiempos y marcas", dibujo: "⚡" },
};
const TONO_INICIAL = "explora";
const FELICITACIONES_PRO = ["Correcto.", "Bien.", "Exacto."];
const PERSONAJES = ["🦊", "🐸", "🦖", "🐢", "🦉", "🐝", "🚀", "🦁", "🐼", "🐙", "🦄", "🐱"];
const PERSONAJE_INICIAL = "🧑‍🌾";
// Los emojis de flor que se asignaban solos antes de elegir personaje.
const EMOJIS_PERFIL = ["🌻", "🌷", "🌼", "🌹", "🌺", "🌸", "💐", "🏵️"];
const personajeValido = (e) => e === PERSONAJE_INICIAL || PERSONAJES.includes(e) || EMOJIS_PERFIL.includes(e);
/** El personaje de serie de un mundo. */
const personajeDeMundo = (m) => MUNDOS[m]?.personaje ?? PERSONAJE_INICIAL;
// --- TRUCOS POR TABLA ---
//
// El botón prometía "ver truco" y solo mostraba el conteo. Estos sí
// ahorran trabajo: convierten la tabla dificil en una fácil que ya se
// sabe. Dan los pasos con los números de la pregunta, pero el último lo
// hace quien juega: la ayuda no debe ser la respuesta.
//
// Se elige el factor con el truco más útil (el orden de abajo), y como
// el orden de los factores no importa, sirve igual para 9 × 3 que para
// 3 × 9.
const ORDEN_TRUCOS = [1, 10, 2, 5, 9, 4, 3, 6, 8, 7];

function trucoPara(a, b) {
    const t = ORDEN_TRUCOS.find((x) => x === a || x === b);
    const n = t === a ? b : a;
    const textos = {
        1: `Truco del 1: por 1, el número se queda igual.`,
        10: `Truco del 10: por 10, se le pone un cero al final.`,
        2: `Truco del 2: por 2 es el doble. Suma ${n} + ${n}.`,
        5: `Truco del 5: es la mitad de por 10. ${n} × 10 = ${n * 10}, y busca la mitad.`,
        9: `Truco del 9: es por 10 y una vez menos. ${n} × 10 = ${n * 10}, y quítale ${n}.`,
        4: `Truco del 4: es el doble del doble. ${n} + ${n} = ${n * 2}, y ahora el doble de ${n * 2}.`,
        3: `Truco del 3: es el doble y una vez más. ${n} + ${n} = ${n * 2}, y súmale ${n}.`,
        6: `Truco del 6: es por 5 y una vez más. ${n} × 5 = ${n * 5}, y súmale ${n}.`,
        8: `Truco del 8: es el doble del doble del doble. ${n} → ${n * 2} → ${n * 4} → ¿?`,
        7: `Truco del 7: es por 5 más por 2. ${n} × 5 = ${n * 5}, y súmale ${n} × 2 = ${n * 2}.`,
    };
    const texto = textos[t];
    return { texto, voz: textoParaVoz(texto) };
}

/**
 * La pista de la pregunta en curso. Al multiplicar, el truco de la
 * tabla. Al dividir, la multiplicación al revés y contar de tanto en
 * tanto. En un problema, qué operación pide la historia. Ninguna da
 * la respuesta.
 */
function pistaPara() {
    if (["logica", "fraccion", "residuo", "multiplos", "area", "dinero", "porcentaje", "decimales", "tiempo", "calendario"].includes(pregunta?.tipo)) return { texto: pregunta.pista, voz: textoParaVoz(pregunta.pista) };
    if (!pregunta || pregunta.tipo === "mult") {
        const truco = trucoPara(numA, numB);
        const puente = puenteDesdeLoSabido(numA, numB);
        if (!puente) return truco;
        return { texto: `${puente.texto} Otro camino: ${truco.texto}`, voz: textoParaVoz(puente.texto) };
    }
    const total = numA * numB;
    const saltos = [1, 2, 3].map((k) => numA * k).join(", ");
    const alReves = `piensa en la multiplicación: ${numA} × ? = ${total}. Cuenta de ${numA} en ${numA} (${saltos}…) hasta llegar a ${total}.`;
    let texto;
    if (pregunta.tipo === "div") {
        texto = `Dividir es multiplicar al revés: ${alReves}`;
    } else if (pregunta.op === "×") {
        texto = `Pista: hay ${numA} grupos iguales, y en cada uno hay ${numB}. Para juntar grupos iguales, se multiplica.`;
    } else {
        texto = `Pista: hay que repartir ${total} en partes iguales. Para repartir, se divide: ${alReves}`;
    }
    return { texto, voz: textoParaVoz(texto) };
}

// --- HÉROES Y MUNDOS DE LA AVENTURA ---
const HEROES = [
    { emoji: "🐱", nombre: "gatito" }, { emoji: "🐶", nombre: "perrito" }, { emoji: "🐰", nombre: "conejito" },
    { emoji: "🦊", nombre: "zorrito" }, { emoji: "🐼", nombre: "panda" }, { emoji: "🐸", nombre: "ranita" },
    { emoji: "🐯", nombre: "tigrito" }, { emoji: "🐨", nombre: "koala" },
];
const AVENTURA_MUNDOS = [
    { nombre: "El huerto de los brócolis", corto: "Los brócolis", enemigo: "🥦", plural: "brócolis", retos: "Tablas del 2 y del 5", cruce: 16, tablas: [2, 5] },
    { nombre: "El bosque de los monstruos", corto: "Los monstruos", enemigo: "👾", plural: "monstruos", retos: "Tablas del 3, del 4 y del 6", cruce: 15, tablas: [3, 4, 6] },
    { nombre: "El castillo de los fantasmas", corto: "Los fantasmas", enemigo: "👻", plural: "fantasmas", retos: "Tablas del 7, del 8 y del 9", cruce: 15, tablas: [7, 8, 9] },
    { nombre: "La noche de los zombis", corto: "Los zombis", enemigo: "🧟", plural: "zombis", retos: "Todas las tablas, más rápido", cruce: 12, tablas: [2, 3, 4, 5, 6, 7, 8, 9] },
    { nombre: "El espacio de los aliens", corto: "Los aliens", enemigo: "👽", plural: "aliens", retos: "Dividir", cruce: 15, tipo: "div" },
    { nombre: "El mar de las criaturas", corto: "Las criaturas", enemigo: "🐙", plural: "criaturas", retos: "Fracciones de un número", cruce: 17, tipo: "fraccion" },
];
/** Cómo se llama el mundo `mi` de La Aventura para quien juega: por su lugar («El huerto de los brócolis») o, donde el huerto no es lo suyo, por sus enemigos («Los brócolis»). */
const nombreAventura = (mi) => (typeof mundo === "function" && mundo().sinHuerto ? AVENTURA_MUNDOS[mi].corto : AVENTURA_MUNDOS[mi].nombre);

// Lo que dice Lumi en los temas nuevos: una frase al empezar la partida y
// un truco corto si se fallan dos seguidas. Cortas, porque el globo es de
// una línea; lo mismo va también en el texto, para el lector de pantalla.
const LUMI_TEMAS = {
    residuo: { hola: "¡Lo que sobra es menos!", truco: "Sobra menos que el divisor." },
    multiplos: { hola: "¡Busca en las tablas!", truco: "Un múltiplo está en su tabla." },
    area: { hola: "¡A contar cuadritos!", truco: "Área: adentro. Perímetro: orilla." },
    dinero: { hola: "¡100 centavos, un peso!", truco: "Cada 100 centavos, un peso." },
    porcentajes: { hola: "¡Tantos de cada 100!", truco: "El 50% es la mitad." },
    decimales: { hola: "¡Décimos y centésimos!", truco: "Décimos: 1 cifra tras el punto." },
    tiempo: { hola: "¡Una hora, 60 minutos!", truco: "Cuenta de 5 en 5 en el reloj." },
    calendario: { hola: "¡La semana tiene 7 días!", truco: "Cada 7 días, el mismo día." },
};
