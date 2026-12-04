// Parte del juego: lo que Lumi recuerda de quien juega (diciembre de 2026).
//   El diario de Lumi: al ganar, una frase sobre lo que pasó de verdad.
//   Tú contra ti: cuánto más rápido responde que la primera vez, nunca contra otros.
//   Las rebeldes: las diez multiplicaciones más difíciles, para atraparlas en un álbum.
// Todo sale de los intentos guardados (hechos): no hay nada nuevo que guardar.

/** Las diez que más cuestan en primaria (y las que más se confunden entre sí). */
const REBELDES = [[6, 7], [6, 8], [6, 9], [7, 7], [7, 8], [7, 9], [8, 8], [8, 9], [9, 9], [4, 7]];

const rebeldeAtrapada = ([a, b]) => estadoHecho(a, b) === "florecida";
const rebeldesAtrapadas = () => REBELDES.filter(rebeldeAtrapada);

/** Las rebeldes que se atraparon en esta partida. */
function rebeldesDeLaPartida() {
    return REBELDES.filter(([a, b]) => hechosDeLaPartida.has(claveHecho(a, b)) && !florecidasAlEmpezar.has(claveHecho(a, b)) && rebeldeAtrapada([a, b]));
}

/** Días seguidos jugando (con algún intento), contando hasta hoy. */
function diasSeguidosJugando() {
    const dias = new Set(Object.values(hechos).flat().map((i) => i.d).filter(Boolean));
    let dia = hoy(), n = 0;
    while (dias.has(dia)) { n++; dia = fechaMenos(dia, 1); }
    return n;
}

/** Los intentos de esta partida y los de antes, de una multiplicación. */
function partirIntentos(clave) {
    const todos = hechos[clave] || [];
    // Sin hora (intentos de versiones viejas) cuenta como de antes.
    return { antes: todos.filter((i) => !(i.t >= inicioPartida)), ahora: todos.filter((i) => i.t >= inicioPartida) };
}

/** Lo que Lumi dice al ganar: una sola frase, de lo más especial a lo más común. */
function fraseDelDiario() {
    const claves = [...hechosDeLaPartida];
    // Como la ve quien juega: en la tabla del 7, «7 × 2», aunque se guarde como 2 × 7.
    const bonita = (k) => { const [a, b] = k.split("x"); return Number(b) === currentTable ? `${b} × ${a}` : `${a} × ${b}`; };
    // 1. Algo que antes se le resistía y hoy salió.
    const vencida = claves.find((k) => {
        const { antes, ahora } = partirIntentos(k);
        return antes.filter((i) => !i.ok).length >= 1 && antes.some((i) => i.d !== hoy() && !i.ok) && ahora.length && ahora.at(-1).ok;
    });
    if (vencida) return `Hoy por fin te salió ${bonita(vencida)}. Antes se te resistía, y no te rendiste.`;
    // 2. Días seguidos.
    const seguidos = diasSeguidosJugando();
    if (seguidos >= 2) return `Llevas ${seguidos} días seguidos jugando conmigo. Así es como crezco.`;
    // 3. Hoy costó, pero la terminó.
    const costo = claves.find((k) => { const { ahora } = partirIntentos(k); return ahora.some((i) => !i.ok) && ahora.at(-1)?.ok; });
    if (costo) return `${mayuscula(bonita(costo))} te costó hoy, pero la terminaste bien. Eso cuenta mucho.`;
    // 4. Lo que le falta a Lumi para crecer.
    return `Gracias por jugar conmigo. ${textoEtapaLumi()}`;
}

const segundos = (ms) => {
    const s = ms / 1000;
    return `${s < 10 ? s.toFixed(1).replace(".", ",").replace(",0", "") : Math.round(s)} ${s === 1 ? "segundo" : "segundos"}`;
};

/**
 * Tú contra ti: de las multiplicaciones de esta partida escritas bien, cuánto tardaba la
 * primera vez que las escribió bien (otro día) y cuánto hoy. Solo si mejoró al menos medio
 * segundo y hay tres o más para comparar: un mal día no se anuncia.
 */
function comparacionContigo() {
    const pares = [...hechosDeLaPartida].map((k) => {
        const { antes, ahora } = partirIntentos(k);
        const vez = antes.find((i) => i.ok && i.m === "e" && typeof i.ms === "number" && i.d !== hoy());
        const hoyBien = ahora.filter((i) => i.ok && i.m === "e" && typeof i.ms === "number");
        return vez && hoyBien.length ? [vez.ms, hoyBien.at(-1).ms] : null;
    }).filter(Boolean);
    if (pares.length < 3) return null;
    const media = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;
    const antes = media(pares.map((p) => p[0])), ahora = media(pares.map((p) => p[1]));
    if (antes - ahora < 500) return null;
    return { antes, ahora, cuantas: pares.length };
}

function textoComparacion(c) {
    const que = typeof currentTable === "number" ? `en la tabla del ${currentTable}` : "en estas multiplicaciones";
    return `Tú contra ti: ${que} tardabas ${segundos(c.antes)} por respuesta la primera vez; hoy, ${segundos(c.ahora)}.`;
}

/** Lo de esta parte en la victoria. Solo al multiplicar, y no en equipo. */
function pintarRecuerdosVictoria() {
    const multiplica = typeof currentTable === "number" || currentTable === "mix" || currentTable === "falta";
    const activo = multiplica && !equipo;
    const diario = document.getElementById("victoria-lumi");
    const contigo = document.getElementById("victoria-contigo");
    const rebelde = document.getElementById("victoria-rebelde");
    diario.classList.toggle("hidden", !activo);
    diario.querySelector("span:last-child").textContent = activo ? fraseDelDiario() : "";
    const c = activo ? comparacionContigo() : null;
    contigo.classList.toggle("hidden", !c);
    contigo.textContent = c ? `⚡ ${textoComparacion(c)}` : "";
    const nuevas = activo ? rebeldesDeLaPartida() : [];
    rebelde.classList.toggle("hidden", nuevas.length === 0);
    rebelde.textContent = nuevas.length === 0 ? ""
        : `🏆 ¡Atrapaste ${nuevas.length === 1 ? "una rebelde" : `${nuevas.length} rebeldes`}: ${enumerar(nuevas.map(([a, b]) => `${a} × ${b}`))}! Llevas ${rebeldesAtrapadas().length} de ${REBELDES.length}.`;
    return nuevas.length > 0;
}

/** Una rebelde en el álbum: atrapada, con el dibujo de su mundo en dorado; si no, su silueta. */
function cartaRebelde([a, b]) {
    const atrapada = rebeldeAtrapada([a, b]);
    const dibujo = atrapada ? svgPlanta("florecida", perfilEnUso().mundo, 3, variedadDePlanta(a, b)) : "";
    return `<li class="rebelde${atrapada ? " atrapada" : ""}" data-rebelde="${a}x${b}">` +
        `<span class="rebelde-dibujo" aria-hidden="true">${atrapada ? dibujo : "?"}</span>` +
        `<span class="rebelde-nombre">${a} × ${b}</span>` +
        `<span class="sr-only">${atrapada ? ": atrapada" : ": por atrapar"}</span></li>`;
}

function pintarAlbumRebeldes() {
    const n = rebeldesAtrapadas().length;
    document.getElementById("rebeldes-cuenta").textContent = n === REBELDES.length ? "¡Las atrapaste a todas!" : `Llevas ${n} de ${REBELDES.length}.`;
    document.getElementById("rebeldes-album").innerHTML = REBELDES.map(cartaRebelde).join("");
}
