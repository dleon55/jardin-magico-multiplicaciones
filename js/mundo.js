// EL MUNDO VIVO (Hito 4): el inicio ya no es una lista de botones, es un
// mundo que se recorre. Cada lugar reúne unos temas, de lo más fácil a lo
// más avanzado, y despierta cuando se saben las tablas que necesita. Lo
// aprendido se ve: el camino florece y Lumi está junto al último lugar
// despierto.
//
// La lista de siempre sigue en Ajustes («Menú en lista»): es la vista para
// lectores de pantalla y para las personas adultas, y ahí nada duerme.
//
// Es un script clásico que solo declara (ver pruebas/archivos.spec.mjs).

// `corto`: el nombre de una palabra, para el tono Brote.
// `pide`: las tablas que hay que saberse. `rastro`: si ya hay respuestas
// guardadas de esos temas, el lugar no se vuelve a dormir aunque una tabla
// se marchite (quien ya jugaba a los porcentajes los conserva).
// LOS CINCO MÓDULOS (diciembre de 2026). Cada lugar del mundo es un módulo de aprendizaje y
// tiene todas sus actividades: cada actividad vive en un solo módulo. Están siempre abiertos;
// «pide» son las tablas que conviene saber antes (se sugiere, no se exige) y con ellas el
// lugar despierta en el mundo. Cada actividad: [icono, nombre, detalle, destino, id del botón,
// prefijo de lo guardado] (sin prefijo, el juego no guarda registro propio de ella).
const LUGARES = [
    { id: "huerto", lumi: "¡Aquí empecé yo! Cada tabla que te sabes me hace crecer.", nombre: "Huerto de las tablas", corto: "Tablas", emoji: "✖️", pide: [], rastro: [], cx: 115, cy: 190, borde: "#34d399", tinta: "#065f46",
        sub: "El centro del juego: las tablas del 1 al 9. Descúbrelas, practícalas y recuérdalas.",
        juegos: [["semillero", "Antes de multiplicar", "Contar de 2 en 2, grupos iguales y dobles", "semillero", "btn-semillero"],
            ["falta", "Practicar lo que me falta", "Lo que se te olvida o te cuesta", "falta", "btn-falta-modulo"],
            ["desafio", "Desafío del Arcoíris", "Todas las tablas, mezcladas", "mix", "btn-desafio"],
            ["ensenar", "Enséñale a Lumi", "Lumi se equivoca: dile cuál es la buena", "ensenar", "btn-ensenar"]] },
    { id: "bosque", lumi: "¡Me encanta repartir! Dividir es multiplicar al revés.", nombre: "Bosque de dividir", corto: "Dividir", emoji: "➗", pide: [2, 5], rastro: ["residuo:"], cx: 255, cy: 410, borde: "#38bdf8", tinta: "#075985",
        sub: "Repartir en partes iguales, lo que sobra y problemas cortos.",
        juegos: [["dividir", "Dividir", "Repartir en partes iguales", "div", "btn-dividir"], ["residuo", "Dividir con lo que sobra", "17 entre 5: 3, y sobran 2", "residuo", "btn-residuo", "residuo:"],
            ["problemas", "Problemas cortos", "¿Se multiplica o se divide?", "problemas", "btn-problemas"]] },
    { id: "rio", lumi: "Los números esconden secretos. ¿Los buscamos juntos?", nombre: "Río de los números", corto: "Números", emoji: "🔢", pide: [2, 5, 3, 4], rastro: ["multiplos:", "logica:"], cx: 120, cy: 635, borde: "#f59e0b", tinta: "#92400e",
        sub: "Múltiplos, divisores y retos para pensar con las tablas.",
        juegos: [["multiplos", "Múltiplos y divisores", "¿Está en la tabla del 6?", "multiplos", "btn-multiplos", "multiplos:"], ["logica", "Retos de lógica", "Pensar con las tablas", "logica", "btn-logica", "logica:"]] },
    { id: "partes", lumi: "Una fracción es como una pizza: en cuántas partes, y cuántas te tocan.", nombre: "Jardín de las partes", corto: "Fracciones", emoji: "🍕", pide: [2, 5, 3, 4, 9, 6], rastro: ["fraccion:", "decimales:", "porcentaje:"], cx: 250, cy: 860, borde: "#fb7185", tinta: "#9f1239",
        sub: "Fracciones, decimales y porcentajes: el entero en partes.",
        juegos: [["fracciones", "Fracciones", "De un número, iguales, comparar y sumar", "fracciones", "btn-fracciones", "fraccion:"], ["decimales", "Fracciones decimales", "Décimos, centésimos y el punto", "decimales", "btn-decimales", "decimales:"],
            ["porcentajes", "Porcentajes", "La mitad, la cuarta parte y los descuentos", "porcentajes", "btn-porcentajes", "porcentaje:"]] },
    { id: "mercado", lumi: "Aquí se mide todo: el dinero, el tiempo y hasta el piso del salón.", nombre: "Mercado y reloj", corto: "Medir", emoji: "📏", pide: [2, 5, 3, 4, 9, 6, 7], rastro: ["dinero:", "tiempo:", "calendario:", "area:"], cx: 125, cy: 1080, borde: "#a78bfa", tinta: "#5b21b6",
        sub: "Medir: el dinero, el tiempo, el calendario y el área.",
        juegos: [["dinero", "Decimales y dinero", "Pesos, centavos y el cambio", "dinero", "btn-dinero", "dinero:"], ["tiempo", "Medidas de tiempo", "El reloj, cuánto dura y horas a minutos", "tiempo", "btn-tiempo", "tiempo:"],
            ["calendario", "El calendario", "Días, semanas y meses", "calendario", "btn-calendario", "calendario:"], ["area", "Perímetro y área", "La orilla y los cuadritos de adentro", "area", "btn-area", "area:"]] },
];

/** El módulo donde vive una actividad, por el id de su botón (o null). */
const moduloDeActividad = (idBoton) => LUGARES.find((l) => l.juegos.some((j) => j[4] === idBoton))?.id ?? (idBoton === "grid-tablas-container" ? "huerto" : null);
const MUNDO_ANCHO = 370;
const MUNDO_ALTO = 1240;
// Dónde brotan las flores del camino, en orden: se ven tantas como lo florecido.
const FLORES_MUNDO = [[190, 150], [230, 215], [285, 265], [300, 330], [180, 300], [170, 420], [110, 470], [75, 540], [200, 520], [210, 600], [270, 650], [310, 720], [170, 720], [165, 800], [330, 820], [120, 900], [80, 960], [220, 960], [230, 1040], [280, 1100], [60, 1150], [200, 1160], [320, 560], [50, 330]];
// Dónde se plantan los banderines de la Expedición de hoy (uno por día
// completado): a un lado del sendero, lejos de los lugares y de las flores.
const BANDERINES_MUNDO = [[325, 150], [335, 235], [28, 395], [60, 445], [345, 725], [345, 775], [40, 820], [50, 895], [330, 1040], [335, 1160]];
const RACHA_ARCOIRIS = 3;   // días seguidos con la meta para que salga el arcoíris
const COLORES_FLOR_MUNDO = ["#fb7185", "#facc15", "#a78bfa", "#fb923c", "#38bdf8"];
const TRAZO_MUNDO = 'stroke="var(--contorno)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

// Los dibujos de los temas que Lumi no lleva en la mano (los demás están en
// ACCESORIOS_LUMI), en el mismo espacio y con el mismo contorno.
const ICONOS_TEMA = {
    semillero: `<g fill="#16a34a" ${CONTORNO_ACCESORIO}><circle cx="76" cy="72" r="3.6"/><circle cx="84" cy="72" r="3.6"/><circle cx="76" cy="82" r="3.6"/><circle cx="84" cy="82" r="3.6"/><circle cx="94" cy="77" r="3.6" fill="#facc15"/></g>`,
    falta: `<circle cx="85" cy="77" r="12" fill="#fff" ${CONTORNO_ACCESORIO}/><circle cx="85" cy="77" r="7.5" fill="#fca5a5" ${CONTORNO_ACCESORIO}/><circle cx="85" cy="77" r="3" fill="#dc2626"/>`,
    ensenar: `<path d="M71 68h28v16H82l-6 6v-6h-5z" fill="#fef9c3" ${CONTORNO_ACCESORIO}/><path d="M78 76l4 4 8-8" fill="none" stroke="#15803d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
    descubrir: `<circle cx="82" cy="74" r="9" fill="#e0f2fe" ${CONTORNO_ACCESORIO}/><path d="M89 81l8 8" ${CONTORNO_ACCESORIO}/>
        <g fill="#0369a1"><circle cx="79" cy="72" r="1.6"/><circle cx="84" cy="72" r="1.6"/><circle cx="79" cy="77" r="1.6"/><circle cx="84" cy="77" r="1.6"/></g>`,
    desafio: `<path d="M71 88a15 15 0 0 1 30 0" fill="none" stroke="var(--contorno)" stroke-width="9" stroke-linecap="round"/><path d="M71 88a15 15 0 0 1 30 0" fill="none" stroke="#f472b6" stroke-width="5"/>
        <path d="M75.5 88a10.5 10.5 0 0 1 21 0" fill="none" stroke="#facc15" stroke-width="4"/><path d="M80 88a6 6 0 0 1 12 0" fill="none" stroke="#38bdf8" stroke-width="3.5"/>`,
    dividir: `<rect x="72" y="65" width="27" height="25" rx="5" fill="#e0f2fe" ${CONTORNO_ACCESORIO}/><circle cx="85.5" cy="71.5" r="2.3" fill="#0369a1"/><circle cx="85.5" cy="83.5" r="2.3" fill="#0369a1"/>
        <path d="M78 77.5h15" stroke="#0369a1" stroke-width="2.8" stroke-linecap="round"/>`,
    problemas: `<path d="M71 70q7-3 14 0v19q-7-3-14 0z" fill="#fef3c7" ${CONTORNO_ACCESORIO}/><path d="M85 70q7-3 14 0v19q-7-3-14 0z" fill="#fde68a" ${CONTORNO_ACCESORIO}/>
        <path d="M74 75h8M74 79h8M88 75h8M88 79h8" stroke="#a16207" stroke-width="1.5" stroke-linecap="round"/>`,
    logica: `<path d="M73 69h9a4 4 0 1 1 6 0h9v9a4 4 0 1 0 0 6v6H73z" fill="#ddd6fe" ${CONTORNO_ACCESORIO}/>
        <text x="83" y="82" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="800" fill="#5b21b6">?</text>`,
    fracciones: `<circle cx="86" cy="77" r="11.5" fill="#fef3c7" ${CONTORNO_ACCESORIO}/><path d="M86 77V65.5A11.5 11.5 0 0 1 97.5 77z" fill="#fb923c" ${CONTORNO_ACCESORIO}/>`,
};

/** El dibujo de un tema, para las tarjetas de un lugar. */
function iconoTema(tema) {
    return `<svg class="icono-tema" viewBox="68 61 34 32" aria-hidden="true" focusable="false">${ACCESORIOS_LUMI[tema] || ICONOS_TEMA[tema] || ""}</svg>`;
}

/** Las tablas que le faltan a un lugar para despertar (vacío si ya despertó). */
function faltanParaLugar(lugar) {
    if (lugar.rastro.some((prefijo) => Object.keys(otros).some((k) => k.startsWith(prefijo) && otros[k].length > 0))) return [];
    return lugar.pide.filter((n) => !tablaSabida(n));
}

/** El mundo de quien juega (su clave en MUNDOS); sin nadie, el de serie. */
const claveMundo = () => (typeof perfilEnUso === "function" && perfilEnUso()?.mundo) || MUNDO_INICIAL;

/** Cómo se llama un lugar en el mundo de quien juega: en el espacio, el huerto es una base. */
function nombreLugar(lugar) {
    return MUNDOS[claveMundo()]?.lugares?.[LUGARES.indexOf(lugar)] ?? lugar.nombre;
}

/** El reloj de «Medir», el mismo en todos los mundos. */
const relojLugar = (x, y) => `<circle cx="${x}" cy="${y}" r="20" fill="#fff" ${TRAZO_MUNDO}/><path d="M${x} ${y}v-11M${x} ${y}l8 4" stroke="var(--contorno)" stroke-width="3" stroke-linecap="round"/>`;
/** Tres piedras (o asteroides) con múltiplos de 6. */
const piedrasLugar = (x, y, relleno) => [[-58, -4, 6], [0, 4, 12], [58, -6, 18]].map(([dx, dy, n]) =>
    `<ellipse cx="${x + dx}" cy="${y + dy}" rx="24" ry="17" fill="${relleno}" ${TRAZO_MUNDO}/>` +
    `<text x="${x + dx}" y="${y + dy + 1}" text-anchor="middle" dominant-baseline="central" font-size="17" font-weight="800" fill="#92400e">${n}</text>`).join("");
/** Un entero en cuatro partes, tres de color. */
function partesLugar(x, y, R, fondo) {
    const punto = (g) => [x + R * Math.sin((g * Math.PI) / 180), y - R * Math.cos((g * Math.PI) / 180)].map((v) => v.toFixed(1));
    const gajo = (g0, g1, color) => `<path d="M${x} ${y}L${punto(g0)}A${R} ${R} 0 0 1 ${punto(g1)}Z" fill="${color}" ${TRAZO_MUNDO}/>`;
    return `<circle cx="${x}" cy="${y}" r="${R}" fill="${fondo}" ${TRAZO_MUNDO}/>` + gajo(0, 90, "#fb7185") + gajo(90, 180, "#fdba74") + gajo(180, 270, "#fde68a") +
        `<circle cx="${x}" cy="${y}" r="9" fill="#facc15" ${TRAZO_MUNDO}/>`;
}

// Los lugares del ESPACIO: una base con su cohete, la Luna, un cinturón de asteroides,
// un planeta con anillo y una estación. Antes, en el espacio salían el huerto y el mercado.
function escenaEspacio(lugar) {
    const { cx: x, cy: y } = lugar;
    const T = TRAZO_MUNDO;
    if (lugar.id === "huerto") {
        return `<ellipse cx="${x}" cy="${y + 22}" rx="92" ry="36" fill="#8286c4" ${T}/>` +
            [[-60, 30, 12, 5], [-8, 42, 16, 6], [58, 34, 10, 4]].map(([dx, dy, rx, ry]) => `<ellipse cx="${x + dx}" cy="${y + dy}" rx="${rx}" ry="${ry}" fill="#6366a8"/>`).join("") +
            `<path d="M${x - 70} ${y + 18}a32 32 0 0 1 64 0z" fill="#bfdbfe" ${T}/><path d="M${x - 46} ${y + 18}v-12a8 8 0 0 1 16 0v12z" fill="#1e3a8a" ${T}/>` +
            `<path d="M${x + 22} ${y + 6}l-14 18h14zM${x + 50} ${y + 6}l14 18h-14z" fill="#fb7185" ${T}/><path d="M${x + 28} ${y + 14}h16l-8 18z" fill="#facc15" ${T}/>` +
            `<path d="M${x + 36} ${y - 54}q20 26 12 68h-24q-8-42 12-68z" fill="#f8fafc" ${T}/><circle cx="${x + 36}" cy="${y - 18}" r="7" fill="#38bdf8" ${T}/>`;
    }
    if (lugar.id === "bosque") {
        // La Luna, partida en dos mitades: dividir.
        return `<circle cx="${x}" cy="${y}" r="50" fill="#f1f5f9" ${T}/><path d="M${x} ${y - 50}a50 50 0 0 1 0 100z" fill="#cbd5e1" ${T}/>` +
            [[-22, -16, 9], [-12, 20, 6], [22, -8, 8], [16, 24, 5]].map(([dx, dy, r]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r}" fill="#94a3b8" opacity=".7"/>`).join("");
    }
    if (lugar.id === "rio") return piedrasLugar(x, y, "#cbd5e1");
    if (lugar.id === "partes") {
        const anillo = (d, ancho, color) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round"/>`;
        const atras = `M${x - 78} ${y + 6}a78 20 0 0 1 156 0`, frente = `M${x - 78} ${y + 6}a78 20 0 0 0 156 0`;
        return anillo(atras, 11, "var(--contorno)") + anillo(atras, 6, "#fde68a") + partesLugar(x, y, 46, "#e0e7ff") + anillo(frente, 11, "var(--contorno)") + anillo(frente, 6, "#fde68a");
    }
    return [-1, 1].map((s) => `<rect x="${x + (s < 0 ? -84 : 30)}" y="${y - 8}" width="54" height="30" rx="4" fill="#60a5fa" ${T}/>` +
            `<path d="M${x + s * 57 - 9} ${y - 8}v30M${x + s * 57 + 9} ${y - 8}v30" stroke="var(--contorno)" stroke-width="2"/>`).join("") +
        `<rect x="${x - 32}" y="${y - 22}" width="64" height="58" rx="14" fill="#e2e8f0" ${T}/><circle cx="${x - 12}" cy="${y + 16}" r="7" fill="#38bdf8" ${T}/><circle cx="${x + 12}" cy="${y + 16}" r="7" fill="#38bdf8" ${T}/>` +
        relojLugar(x, y - 40);
}

// Los lugares del FONDO DEL MAR: un arrecife, una cueva, conchas numeradas, una concha en partes y un tesoro.
function escenaMar(lugar) {
    const { cx: x, cy: y } = lugar;
    const T = TRAZO_MUNDO;
    if (lugar.id === "huerto") {
        const coral = (cx, cy, color, k) => [["var(--contorno)", 13], [color, 8]].map(([c, w]) =>
            `<path d="M${cx} ${cy}v${-34 * k}M${cx} ${cy - 12 * k}l${-13 * k} ${-14 * k}M${cx} ${cy - 20 * k}l${13 * k} ${-14 * k}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
        return `<ellipse cx="${x}" cy="${y + 22}" rx="92" ry="34" fill="#f5d79b" ${T}/>` + coral(x - 52, y + 22, "#fb7185", 1) + coral(x - 8, y + 30, "#fb923c", 1.25) + coral(x + 40, y + 24, "#c084fc", 1) +
            `<path d="M${x + 66} ${y + 26}q-10-16 0-30q10-14 0-28" fill="none" stroke="#16a34a" stroke-width="6" stroke-linecap="round"/>` +
            `<path d="M${x + 4} ${y - 44}q14-12 28 0q-14 12-28 0zM${x + 4} ${y - 44}l-10-8v16z" fill="#facc15" ${T}/><circle cx="${x + 24}" cy="${y - 46}" r="2" fill="var(--contorno)"/>`;
    }
    if (lugar.id === "bosque") {
        return `<path d="M${x - 78} ${y + 42}q-4-88 78-90t78 90z" fill="#94a3b8" ${T}/><path d="M${x - 32} ${y + 42}q0-52 32-52t32 52z" fill="#0c4a6e" ${T}/>` +
            [[-50, -4, 7], [52, 6, 5], [40, -22, 4]].map(([dx, dy, r]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r}" fill="#cbd5e1" opacity=".8"/>`).join("") +
            [[-6, 16, 5], [8, 2, 4], [-2, -8, 3]].map(([dx, dy, r]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r}" fill="none" stroke="#bae6fd" stroke-width="2"/>`).join("");
    }
    if (lugar.id === "rio") return piedrasLugar(x, y, "#fef3c7");
    if (lugar.id === "partes") return partesLugar(x, y, 50, "#fff1f2");
    return `<rect x="${x - 50}" y="${y - 2}" width="100" height="44" rx="6" fill="#b45309" ${T}/><path d="M${x - 50} ${y + 2}q0-34 50-34t50 34z" fill="#d97706" ${T}/>` +
        `<rect x="${x - 9}" y="${y - 30}" width="18" height="72" fill="#facc15" ${T}/><circle cx="${x}" cy="${y + 12}" r="7" fill="#fef9c3" ${T}/>` +
        [[-66, 40], [-78, 30], [68, 38]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="8" fill="#facc15" ${T}/>`).join("") + relojLugar(x, y - 54);
}

// Los mundos de tierra comparten el río, el entero en partes y el mercado; cambian el lugar de
// las tablas y los árboles de dividir. Antes los seis mundos tenían el mismo mapa con otro color.
/** Un árbol de «Dividir»: redondo, pino, cactus o palma, según el mundo. */
function arbolLugar(x, y, r, forma, copa) {
    const T = TRAZO_MUNDO;
    const tronco = `<rect x="${x - 5}" y="${y + r - 8}" width="10" height="26" rx="3" fill="#92400e" ${T}/>`;
    if (forma === "pino") return tronco + `<path d="M${x} ${y - r - 8}l${r} ${r * 1.9}h${-2 * r}z" fill="${copa}" ${T}/><path d="M${x} ${y - r - 8}l${r * 0.6} ${r}h${-r * 1.2}z" fill="var(--brillo)"/>`;
    if (forma === "cactus") return `<path d="M${x - r * 0.6} ${y + 4}v-${r * 0.4}M${x + r * 0.6} ${y}v-${r * 0.5}M${x - r * 0.6} ${y + 4}h${r * 1.2}" fill="none" stroke="var(--contorno)" stroke-width="${r * 0.55 + 6}" stroke-linecap="round"/>` +
        `<rect x="${x - r * 0.32}" y="${y - r}" width="${r * 0.64}" height="${r * 2 + 18}" rx="${r * 0.32}" fill="${copa}" ${T}/>` +
        `<path d="M${x - r * 0.6} ${y + 4}v-${r * 0.4}M${x + r * 0.6} ${y}v-${r * 0.5}M${x - r * 0.6} ${y + 4}h${r * 1.2}" fill="none" stroke="${copa}" stroke-width="${r * 0.55}" stroke-linecap="round"/>`;
    if (forma === "palma") return `<path d="M${x} ${y + r + 18}q-6-${r} 0-${r * 1.6}" fill="none" stroke="var(--contorno)" stroke-width="13" stroke-linecap="round"/><path d="M${x} ${y + r + 18}q-6-${r} 0-${r * 1.6}" fill="none" stroke="#b45309" stroke-width="7" stroke-linecap="round"/>` +
        [-1, 1].map((s) => `<path d="M${x} ${y - r * 0.6}q${s * r * 0.9}-${r * 0.9} ${s * r * 1.3} ${r * 0.1}q${-s * r * 0.7}-${r * 0.3} ${-s * r * 1.3}-${r * 0.1}z" fill="${copa}" ${T}/>`).join("") +
        `<path d="M${x} ${y - r * 0.6}q-${r * 0.2}-${r} ${r * 0.1}-${r * 1.1}q${r * 0.3} ${r * 0.5}-${r * 0.1} ${r * 1.1}z" fill="${copa}" ${T}/>`;
    return tronco + `<circle cx="${x}" cy="${y}" r="${r}" fill="${copa}" ${T}/><circle cx="${x - r / 3}" cy="${y - r / 3}" r="${r / 4}" fill="var(--brillo)"/>`;
}
// Por mundo: [forma del árbol, color de la copa].
const ARBOLES_MUNDO = { bosque: ["pino", "#15803d"], dinos: ["palma", "#16a34a"], desierto: ["cactus", "#4ade80"], flores: ["redondo", "#f9a8d4"], granja: ["redondo", "#84cc16"] };

/** El lugar de las tablas en cada mundo de tierra (el del huerto es el bancal de siempre). */
function tablasDeMundo(x, y) {
    const T = TRAZO_MUNDO, clave = claveMundo();
    const base = (color) => `<ellipse cx="${x}" cy="${y + 4}" rx="92" ry="54" fill="${color}" ${T}/>`;
    if (clave === "bosque") {
        // Un claro con tocones y hongos.
        return base("#86efac") + [[-48, 6], [44, 14]].map(([dx, dy]) => `<rect x="${x + dx - 13}" y="${y + dy - 8}" width="26" height="22" rx="4" fill="#a16207" ${T}/><ellipse cx="${x + dx}" cy="${y + dy - 8}" rx="13" ry="6" fill="#fde68a" ${T}/>`).join("") +
            [[-4, 0, 15], [-22, 30, 9], [20, 34, 8]].map(([dx, dy, r]) => `<rect x="${x + dx - r * 0.3}" y="${y + dy}" width="${r * 0.6}" height="${r}" rx="2" fill="#fff7ed" ${T}/><path d="M${x + dx - r} ${y + dy + 1}a${r} ${r} 0 0 1 ${2 * r} 0z" fill="#ef4444" ${T}/><circle cx="${x + dx - r * 0.35}" cy="${y + dy - r * 0.45}" r="${r * 0.18}" fill="#fff"/><circle cx="${x + dx + r * 0.4}" cy="${y + dy - r * 0.3}" r="${r * 0.15}" fill="#fff"/>`).join("");
    }
    if (clave === "dinos") {
        // Un nido con huevos.
        return `<ellipse cx="${x}" cy="${y + 14}" rx="88" ry="40" fill="#a16207" ${T}/><ellipse cx="${x}" cy="${y + 6}" rx="70" ry="26" fill="#713f12" ${T}/>` +
            [[-38, 0, "#fef9c3"], [0, -8, "#d9f99d"], [38, 0, "#fde68a"]].map(([dx, dy, c]) => `<ellipse cx="${x + dx}" cy="${y + dy}" rx="17" ry="23" fill="${c}" ${T}/><circle cx="${x + dx - 5}" cy="${y + dy - 6}" r="3" fill="#84cc16"/><circle cx="${x + dx + 6}" cy="${y + dy + 4}" r="2.5" fill="#84cc16"/>`).join("") +
            `<path d="M${x - 86} ${y + 18}q86 44 172 0" fill="none" stroke="#ca8a04" stroke-width="7" stroke-linecap="round"/>`;
    }
    if (clave === "granja") {
        // El granero, con su cerca.
        return base("#bef264") + `<rect x="${x - 40}" y="${y - 18}" width="80" height="52" fill="#dc2626" ${T}/><path d="M${x - 48} ${y - 16}l48-36l48 36z" fill="#991b1b" ${T}/>` +
            `<rect x="${x - 14}" y="${y + 2}" width="28" height="32" fill="#fef3c7" ${T}/><path d="M${x - 14} ${y + 2}l28 32M${x + 14} ${y + 2}l-28 32" stroke="var(--contorno)" stroke-width="2.5"/><circle cx="${x}" cy="${y - 24}" r="7" fill="#fef3c7" ${T}/>` +
            [-78, -62, 62, 78].map((dx) => `<rect x="${x + dx - 4}" y="${y + 14}" width="8" height="26" rx="2" fill="#fef3c7" ${T}/>`).join("") + `<path d="M${x - 82} ${y + 26}h24M${x + 58} ${y + 26}h24" stroke="var(--contorno)" stroke-width="3"/>`;
    }
    if (clave === "desierto") {
        // Un oasis: agua y palmas.
        return base("#fcd34d") + `<ellipse cx="${x - 6}" cy="${y + 14}" rx="54" ry="24" fill="#38bdf8" ${T}/><path d="M${x - 36} ${y + 12}h22M${x + 2} ${y + 20}h18" stroke="var(--brillo)" stroke-width="4" stroke-linecap="round"/>` +
            arbolLugar(x + 58, y - 28, 22, "palma", "#16a34a") + arbolLugar(x - 66, y - 20, 16, "palma", "#22c55e");
    }
    // El jardín de flores: el bancal, con flores en vez de brotes.
    return `<ellipse cx="${x}" cy="${y}" rx="92" ry="58" fill="#d9f99d" ${T}/>` + [-26, -2, 22].map((dy, f) =>
        `<rect x="${x - 62}" y="${y + dy - 7}" width="124" height="14" rx="7" fill="#65a30d"/>` + [-44, -15, 15, 44].map((dx, c) =>
            `<path d="M${x + dx} ${y + dy - 4}v-9" stroke="#15803d" stroke-width="3" stroke-linecap="round"/><circle cx="${x + dx}" cy="${y + dy - 17}" r="7" fill="${COLORES_FLOR_MUNDO[(f + c) % COLORES_FLOR_MUNDO.length]}" stroke="var(--contorno)" stroke-width="1.8"/><circle cx="${x + dx}" cy="${y + dy - 17}" r="2.5" fill="#fff7d1"/>`).join("")).join("");
}

/** El dibujo de cada lugar, con pocas formas y el contorno del juego. */
function escenaLugar(lugar) {
    if (claveMundo() === "espacio") return escenaEspacio(lugar);
    if (claveMundo() === "mar") return escenaMar(lugar);
    const { cx: x, cy: y } = lugar;
    const T = TRAZO_MUNDO;
    if (lugar.id === "huerto" && claveMundo() !== "huerto") return tablasDeMundo(x, y);
    if (lugar.id === "bosque" && ARBOLES_MUNDO[claveMundo()]) return [[-52, 8, 26], [0, -10, 34], [50, 10, 27]].map(([dx, dy, r]) => arbolLugar(x + dx, y + dy, r, ...ARBOLES_MUNDO[claveMundo()])).join("");
    if (lugar.id === "mercado" && claveMundo() === "dinos") {
        // El volcán, con su reloj.
        return `<path d="M${x - 84} ${y + 42}l52-84h64l52 84z" fill="#a16207" ${T}/><path d="M${x - 32} ${y - 42}h64l-12 22l-10-10l-10 14l-10-12l-10 10z" fill="#f97316" ${T}/>` + relojLugar(x, y + 12);
    }
    if (lugar.id === "huerto") {
        return `<ellipse cx="${x}" cy="${y}" rx="92" ry="58" fill="#e0a868" ${T}/>` + [-26, -2, 22].map((dy) =>
            `<rect x="${x - 62}" y="${y + dy - 7}" width="124" height="14" rx="7" fill="#9a5b2b"/>` + [-44, -15, 15, 44].map((dx) =>
                `<path d="M${x + dx} ${y + dy - 6}v-9" stroke="#15803d" stroke-width="3" stroke-linecap="round"/>` +
                `<circle cx="${x + dx - 4}" cy="${y + dy - 17}" r="4.5" fill="#4ade80" stroke="var(--contorno)" stroke-width="1.8"/><circle cx="${x + dx + 4}" cy="${y + dy - 17}" r="4.5" fill="#4ade80" stroke="var(--contorno)" stroke-width="1.8"/>`).join("")).join("");
    }
    if (lugar.id === "bosque") {
        return [[-52, 8, 26], [0, -10, 34], [50, 10, 27]].map(([dx, dy, r]) =>
            `<rect x="${x + dx - 5}" y="${y + dy + r - 8}" width="10" height="26" rx="3" fill="#92400e" ${T}/><circle cx="${x + dx}" cy="${y + dy}" r="${r}" fill="#22c55e" ${T}/>` +
            `<circle cx="${x + dx - r / 3}" cy="${y + dy - r / 3}" r="${r / 4}" fill="var(--brillo)"/>`).join("");
    }
    if (lugar.id === "rio") {
        // Piedras para cruzar, con múltiplos de 6.
        return [[-58, -4, 6], [0, 4, 12], [58, -6, 18]].map(([dx, dy, n]) =>
            `<ellipse cx="${x + dx}" cy="${y + dy}" rx="24" ry="17" fill="#f1f5f9" ${T}/>` +
            `<text x="${x + dx}" y="${y + dy + 1}" text-anchor="middle" dominant-baseline="central" font-size="17" font-weight="800" fill="#92400e">${n}</text>`).join("");
    }
    if (lugar.id === "partes") {
        const R = 50;
        const punto = (g) => [x + R * Math.sin((g * Math.PI) / 180), y - R * Math.cos((g * Math.PI) / 180)].map((v) => v.toFixed(1));
        const gajo = (g0, g1, color) => `<path d="M${x} ${y}L${punto(g0)}A${R} ${R} 0 0 1 ${punto(g1)}Z" fill="${color}" ${T}/>`;
        return `<circle cx="${x}" cy="${y}" r="${R}" fill="#fff1f2" ${T}/>` + gajo(0, 90, "#fb7185") + gajo(90, 180, "#fdba74") + gajo(180, 270, "#fde68a") +
            `<circle cx="${x}" cy="${y}" r="9" fill="#facc15" ${T}/>`;
    }
    return `<rect x="${x - 58}" y="${y - 8}" width="116" height="50" rx="6" fill="#fef3c7" ${T}/>` +
        [0, 1, 2, 3, 4, 5].map((i) => `<path d="M${x - 66 + i * 22} ${y - 34}h22v22a11 11 0 0 1-22 0z" fill="${i % 2 ? "#fff" : "#a78bfa"}" ${T}/>`).join("") +
        `<circle cx="${x}" cy="${y - 52}" r="20" fill="#fff" ${T}/><path d="M${x} ${y - 52}v-11M${x} ${y - 52}l8 4" stroke="var(--contorno)" stroke-width="3" stroke-linecap="round"/>` +
        `<circle cx="${x - 30}" cy="${y + 18}" r="10" fill="#facc15" ${T}/><rect x="${x + 12}" y="${y + 6}" width="30" height="24" rx="4" fill="#fff" ${T}/><path d="M${x + 12} ${y + 14}h30" stroke="#ef4444" stroke-width="5"/>`;
}

/** Una estrella de cinco puntas (en el espacio, del cielo; en el mar, de mar). */
function estrellaDelMundo(x, y, R, color) {
    const puntas = Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? R * 0.45 : R, g = (k * 36 * Math.PI) / 180; return `${(x + r * Math.sin(g)).toFixed(1)} ${(y - r * Math.cos(g)).toFixed(1)}`; });
    return `<path d="M${puntas.join("L")}Z" fill="${color}" stroke="var(--contorno)" stroke-width="1.8" stroke-linejoin="round"/>`;
}

/** Lo que brota en el camino con lo aprendido: flores; en el espacio, estrellas; en el mar, estrellas de mar. */
function florDelMundo([x, y], i) {
    const color = COLORES_FLOR_MUNDO[i % COLORES_FLOR_MUNDO.length];
    if (claveMundo() === "espacio") return `<g class="flor-mundo">${estrellaDelMundo(x, y, 11, i % 3 ? "#fde047" : "#fff7d1")}</g>`;
    if (claveMundo() === "mar") return `<g class="flor-mundo">${estrellaDelMundo(x, y + 4, 11, i % 2 ? "#fb923c" : "#fb7185")}</g>`;
    // En el bosque, hongos; en la selva, huellas; en el desierto, cactus chicos.
    if (claveMundo() === "bosque") return `<g class="flor-mundo"><rect x="${x - 2.5}" y="${y + 2}" width="5" height="9" rx="2" fill="#fff7ed" stroke="var(--contorno)" stroke-width="1.5"/><path d="M${x - 9} ${y + 3}a9 9 0 0 1 18 0z" fill="${i % 2 ? "#ef4444" : "#f59e0b"}" stroke="var(--contorno)" stroke-width="1.8" stroke-linejoin="round"/></g>`;
    if (claveMundo() === "dinos") return `<g class="flor-mundo" fill="#3f6212"><ellipse cx="${x}" cy="${y + 5}" rx="6" ry="7"/><ellipse cx="${x - 7}" cy="${y - 5}" rx="2.6" ry="4.5"/><ellipse cx="${x}" cy="${y - 8}" rx="2.6" ry="4.5"/><ellipse cx="${x + 7}" cy="${y - 5}" rx="2.6" ry="4.5"/></g>`;
    if (claveMundo() === "desierto") return `<g class="flor-mundo"><path d="M${x} ${y + 11}v-18M${x - 6} ${y + 3}v-5M${x + 6} ${y}v-5M${x - 6} ${y + 3}h12" fill="none" stroke="var(--contorno)" stroke-width="8" stroke-linecap="round"/><path d="M${x} ${y + 11}v-18M${x - 6} ${y + 3}v-5M${x + 6} ${y}v-5M${x - 6} ${y + 3}h12" fill="none" stroke="#4ade80" stroke-width="4.5" stroke-linecap="round"/><circle cx="${x}" cy="${y - 9}" r="2.6" fill="${color}"/></g>`;
    const petalos = [0, 72, 144, 216, 288].map((g) =>
        `<circle cx="${(x + 6 * Math.sin((g * Math.PI) / 180)).toFixed(1)}" cy="${(y - 6 * Math.cos((g * Math.PI) / 180)).toFixed(1)}" r="4.6" fill="${color}" stroke="var(--contorno)" stroke-width="1.5"/>`).join("");
    return `<g class="flor-mundo"><path d="M${x} ${y}v12" stroke="#15803d" stroke-width="3" stroke-linecap="round"/>${petalos}<circle cx="${x}" cy="${y}" r="3.4" fill="#fff7d1" stroke="var(--contorno)" stroke-width="1.5"/></g>`;
}

/**
 * El mundo entero, en SVG: el suelo, el río, el sendero, las flores de lo
 * aprendido, los lugares y la niebla sobre los que duermen. Decorativo: los
 * botones de cada lugar van encima, en HTML.
 */
function svgMundo(dormidos, flores, banderines = 0, racha = 0, solConRayos = false) {
    const rio = "M-20 610 C70 560 150 700 250 640 S340 600 400 650";
    let s = `<svg class="mundo-arte" viewBox="0 0 ${MUNDO_ANCHO} ${MUNDO_ALTO}" aria-hidden="true" focusable="false">`;
    // Con tres días seguidos cumpliendo la meta, sale el arcoíris (detrás del pasto).
    if (racha >= RACHA_ARCOIRIS) {
        s += `<g class="arcoiris-mundo" fill="none" stroke-width="7" stroke-linecap="round">` +
            [["#fb7185", 62], ["#facc15", 54], ["#38bdf8", 46]].map(([color, r]) => `<path d="M${105 - r} 100a${r} ${r} 0 0 1 ${2 * r} 0" stroke="${color}"/>`).join("") + `</g>`;
    }
    s += `<path d="M0 90 Q90 50 185 80 T370 70 V${MUNDO_ALTO} H0Z" fill="var(--mundo-pasto)"/>`;
    s += [[60, 280, 70], [300, 520, 80], [70, 800, 75], [310, 1000, 70], [200, 1200, 90]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.55}" fill="var(--mundo-pasto-2)"/>`).join("");
    // Con el repaso de la semana hecho, el sol brilla con rayos.
    if (solConRayos) {
        s += `<g class="rayos-sol" stroke="var(--sol)" stroke-width="5" stroke-linecap="round">` + [0, 45, 90, 135, 180, 225, 270, 315].map((g) => {
            const [c, n] = [Math.cos((g * Math.PI) / 180), Math.sin((g * Math.PI) / 180)];
            return `<path d="M${(318 + 29 * c).toFixed(1)} ${(46 + 29 * n).toFixed(1)}L${(318 + 38 * c).toFixed(1)} ${(46 + 38 * n).toFixed(1)}"/>`;
        }).join("") + `</g>`;
    }
    // El ambiente: en el espacio, estrellas lejanas; en el mar, burbujas.
    if (claveMundo() === "espacio" || claveMundo() === "mar") {
        const mar = claveMundo() === "mar";
        s += `<g class="ambiente-mundo">` + Array.from({ length: 46 }, (_, k) => {
            const [x, y, r] = [(k * 97 + 31) % MUNDO_ANCHO, 20 + ((k * 211 + 57) % (MUNDO_ALTO - 40)), mar ? 3 + (k % 3) * 1.5 : 1.2 + (k % 3) * 0.7];
            return mar ? `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#e0f2fe" stroke-width="1.5" opacity=".6"/>` : `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${0.5 + (k % 4) * 0.12}"/>`;
        }).join("") + `</g>`;
    }
    s += `<circle class="mundo-sol" cx="318" cy="46" r="22" fill="var(--sol)" stroke="var(--contorno)" stroke-width="3"/>`;
    s += `<path d="${rio}" fill="none" stroke="var(--contorno)" stroke-width="62" stroke-linecap="round"/><path d="${rio}" fill="none" stroke="var(--mundo-agua)" stroke-width="56" stroke-linecap="round"/>`;
    s += `<path d="M-20 600 C70 550 150 690 250 630 S340 590 400 640" fill="none" stroke="var(--brillo)" stroke-width="6" stroke-dasharray="18 26" stroke-linecap="round"/>`;
    s += `<path d="M115 190 C300 230 330 340 255 410 S50 520 120 635 S340 740 250 860 S50 970 125 1080" fill="none" stroke="var(--mundo-sendero)" stroke-width="16" stroke-linecap="round" stroke-dasharray="2 24"/>`;
    s += FLORES_MUNDO.slice(0, flores).map(florDelMundo).join("");
    s += BANDERINES_MUNDO.slice(0, banderines).map(banderinDelMundo).join("");
    for (const lugar of LUGARES) {
        const duerme = dormidos.has(lugar.id);
        s += `<g class="escena-lugar${duerme ? " escena-dormida" : ""}" data-lugar="${lugar.id}">${escenaLugar(lugar)}</g>`;
        if (duerme) {
            s += `<g class="niebla-lugar" data-lugar="${lugar.id}">` + [[-60, -20, 62, 34], [10, -38, 74, 38], [62, -4, 58, 32], [-10, 22, 86, 34]].map(([dx, dy, rx, ry]) =>
                `<ellipse cx="${lugar.cx + dx}" cy="${lugar.cy + dy}" rx="${rx}" ry="${ry}" fill="var(--mundo-niebla)" opacity=".8"/>`).join("") +
                `<text x="${lugar.cx + 46}" y="${lugar.cy - 52}" font-size="20" font-weight="800" fill="var(--mundo-zzz)">z z z</text></g>`;
        }
    }
    return `${s}</svg>`;
}

/** Un banderín plantado: un día con la Expedición completa. */
function banderinDelMundo([x, y], i) {
    return `<g class="banderin-mundo"><ellipse cx="${x}" cy="${y}" rx="11" ry="4" fill="var(--mundo-pasto-2)" ${TRAZO_MUNDO}/>` +
        `<path d="M${x} ${y}V${y - 38}" fill="none" ${TRAZO_MUNDO}/>` +
        `<path d="M${x} ${y - 38}l22 8l-22 8z" fill="${COLORES_FLOR_MUNDO[i % COLORES_FLOR_MUNDO.length]}" ${TRAZO_MUNDO}/></g>`;
}

/** Una Lumi suelta (fuera de las .lumi-caja que pinta ponerLumis). */
function lumiSuelta(expresion) {
    const svg = document.getElementById("plantilla-lumi").content.firstElementChild.cloneNode(true);
    const id = `lumi-recorte-${++lumisCreados}`;
    svg.querySelector("[data-recorte]").id = id;
    svg.querySelector("[data-recortado]").setAttribute("clip-path", `url(#${id})`);
    svg.dataset.expresion = expresion;
    svg.dataset.etapa = String(etapaLumi);
    return svg;
}
