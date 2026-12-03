// Dos hojas para imprimir desde «Para las personas adultas» (Hito 8):
//   la hoja de práctica   veinte multiplicaciones elegidas para quien juega:
//                         lo que falló, lo que aún no florece, lo que se
//                         marchita y lo que sigue. Con las respuestas al pie.
//   la nota para la familia   cómo va, en lenguaje llano, y cómo ayudar en casa.
// Usan el recuadro del informe (#informe) y sus estilos.
//
// Es un script clásico que solo declara: lo que lee vive dentro de funciones,
// que se llaman cuando el principal ya cargó (ver pruebas/archivos.spec.mjs).

const HOJA_PRACTICA_PREGUNTAS = 20;
// Si no queda nada por aprender, las que más se olvidan.
const HOJA_DIFICILES = [[6, 7], [6, 8], [6, 9], [7, 7], [7, 8], [7, 9], [8, 8], [8, 9], [9, 9], [4, 7], [4, 8], [4, 9], [3, 7], [3, 8], [3, 9], [6, 6], [4, 6], [5, 7], [5, 9], [4, 4]];

/**
 * Las multiplicaciones de la hoja, en orden de importancia y sin repetir
 * (6 × 8 y 8 × 6 son la misma): lo que falló, lo que está a medias, lo que se
 * marchita, lo que falta de las tablas siguientes y, si sobra sitio, las difíciles.
 */
function preguntasDeHojaDePractica(h) {
    return conIntentos(h, () => {
        const vistas = new Set();
        const lista = [];
        const mete = (a, b) => {
            const clave = `${Math.min(a, b)}x${Math.max(a, b)}`;
            if (lista.length < HOJA_PRACTICA_PREGUNTAS && !vistas.has(clave)) { vistas.add(clave); lista.push({ a, b }); }
        };
        loQueCuesta(h).forEach(({ a, b }) => mete(a, b));
        plantas().filter(({ a, b }) => ["casi", "practica"].includes(estadoHecho(a, b))).forEach(({ a, b }) => mete(a, b));
        plantas().filter(({ a, b }) => estaMarchita(a, b)).forEach(({ a, b }) => mete(a, b));
        for (const n of ORDEN_TABLAS) {
            for (let b = 2; b <= MULTIPLICADORES; b++) if (estadoHecho(n, b) !== "florecida") mete(n, b);
        }
        HOJA_DIFICILES.forEach(([a, b]) => mete(a, b));
        return lista;
    });
}

function piezaDeHoja(tag, texto, clase) {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
}

const fechaDeHoja = () => new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${hoy()}T00:00:00Z`));

function armarHojaDePractica(perfil) {
    const el = piezaDeHoja;
    const preguntas = preguntasDeHojaDePractica(intentosDePerfil(perfil.id));
    const cabecera = el("header");
    cabecera.append(el("h1", "Hoja de práctica de Lumi y las tablas"),
        el("p", `${nombreDe(perfil)} · ${fechaDeHoja()}`, "informe-quien"));
    const papel = el("section");
    const lista = el("ol", undefined, "hoja-preguntas");
    for (const { a, b } of preguntas) lista.append(el("li", `${a} × ${b} = ______`));
    papel.append(el("h2", "Las que más conviene practicar ahora"),
        el("p", "Elegidas según lo que ha jugado: primero lo que falló, luego lo que está a medias y lo que sigue. Sin prisa: lo que importa es acertar."),
        lista);
    const respuestas = el("section", undefined, "hoja-respuestas");
    respuestas.append(el("h2", "Respuestas, para quien acompaña"),
        el("p", preguntas.map(({ a, b }, i) => `${i + 1}) ${a * b}`).join("   ")));
    return [cabecera, papel, respuestas,
        el("footer", "Hecha con lo que el juego tiene guardado en este aparato. Para practicar en pantalla lo mismo: «Practicar lo que me falta».")];
}

/** Lo que dice la nota, en frases: sirve igual para imprimir que para probar. */
function frasesDeNotaParaFamilia(perfil) {
    const h = intentosDePerfil(perfil.id);
    const dias = diasDePractica(h, otrosDePerfil(perfil.id), diasDeActividad(perfil.id));
    const practicados = Array.from({ length: DIAS_VISTOS }, (_, i) => fechaMenos(hoy(), i)).filter((d) => dias.has(d)).length;   // como el informe
    return conIntentos(h, () => {
        const sabidas = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => tablaSabida(n));
        const enCurso = ORDEN_TABLAS.find((n) => tablaYaJugada(n) && faltanEnTabla(n) > 0);
        const cuesta = loQueCuesta(h).slice(0, 3).map(({ a, b }) => `${a} × ${b}`);
        const flores = cuentaPorEstado().florecida;
        const de = (ts) => ts.length === 1 ? `la tabla del ${ts[0]}` : `las tablas del ${ts.slice(0, -1).join(", ")} y ${ts.at(-1)}`;
        return [
            Object.keys(h).length === 0 ? "Todavía no ha jugado a multiplicar."
                : sabidas.length === 9 ? "Ya se sabe de memoria todas las tablas, del 1 al 9."
                : sabidas.length > 0 ? `Ya se sabe de memoria ${de(sabidas)}.`
                : "Todavía no se sabe de memoria una tabla completa. Es normal al empezar.",
            enCurso ? `Está aprendiendo la tabla del ${enCurso}: le ${faltanEnTabla(enCurso) === 1 ? "falta 1 multiplicación" : `faltan ${faltanEnTabla(enCurso)} multiplicaciones`}.` : "",
            cuesta.length ? `Las que más le cuestan ahora: ${cuesta.join(", ")}.` : "",
            `En total lleva ${flores === 1 ? "1 multiplicación aprendida" : `${flores} multiplicaciones aprendidas`} de ${plantas().length}.`,
            `Practicó ${practicados === 1 ? "1 día" : `${practicados} días`} de los últimos ${DIAS_VISTOS}.`,
        ].filter(Boolean);
    });
}

function armarNotaParaFamilia(perfil) {
    const el = piezaDeHoja;
    const cabecera = el("header");
    cabecera.append(el("h1", `Así va ${nombreDe(perfil)} con las multiplicaciones`),
        el("p", `Lumi y las tablas · ${fechaDeHoja()}`, "informe-quien"));
    const como = el("section", undefined, "nota-familia");
    como.append(el("h2", "Cómo va"));
    for (const frase of frasesDeNotaParaFamilia(perfil)) como.append(el("p", frase));
    const ayuda = el("section", undefined, "nota-familia");
    const lista = el("ul");
    for (const consejo of [
        "Cinco minutos al día valen más que una hora el domingo.",
        "Pregúntele las que más le cuestan, salteadas y sin prisa, en el camino o en la mesa.",
        "Si no le sale una, no se la diga de inmediato: que la arme con otra que sí sabe («6 × 8 es 6 × 4, dos veces»).",
        "Celebre el esfuerzo, no solo el acierto. Equivocarse es parte de aprender.",
    ]) lista.append(el("li", consejo));
    ayuda.append(el("h2", "Cómo ayudar en casa"), lista);
    return [cabecera, como, ayuda,
        el("footer", "«Aprendida» quiere decir escrita bien y rápido en dos días distintos. Esta nota se arma con lo que el juego tiene guardado en este aparato; no se envía a ningún lado.")];
}

/** Las tablas que un jardín se sabe de memoria, del 1 al 9. */
function tablasSabidasDe(id) {
    return conIntentos(intentosDePerfil(id), () => [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => tablaSabida(n)));
}

/** «la tabla del 2», «las tablas del 2, 3 y 5», «todas las tablas, del 1 al 9». */
function tablasEnPalabras(tablas) {
    if (tablas.length === 9) return "todas las tablas, del 1 al 9";
    return tablas.length === 1 ? `la tabla del ${tablas[0]}` : `las tablas del ${tablas.slice(0, -1).join(", ")} y ${tablas.at(-1)}`;
}

/** El diploma (Hito 9.2): una hoja para celebrar las tablas que ya se sabe, con lo que crece en su mundo, uno por tabla. */
function armarDiploma(perfil) {
    const el = piezaDeHoja;
    const tablas = tablasSabidasDe(perfil.id);
    const hoja = el("section", undefined, "diploma");
    const flores = el("div", undefined, "diploma-flores");
    flores.setAttribute("aria-hidden", "true");
    flores.innerHTML = tablas.map((n) => svgPlanta("florecida", perfil.mundo, n, n)).join("");   // lo que crece en el mundo de quien lo recibe
    hoja.append(el("p", "Lumi y las tablas", "diploma-de"),
        el("h1", "Diploma"),
        el("p", "Se otorga a", "diploma-chico"),
        el("p", nombreDe(perfil), "diploma-nombre"),
        el("p", `por saberse de memoria ${tablasEnPalabras(tablas)}.`, "diploma-por"),
        flores,
        el("p", "Contestó bien cada multiplicación de esas tablas. ¡Eso se celebra!", "diploma-chico"),
        el("p", fechaDeHoja(), "diploma-fecha"),
        el("p", "______________________________", "diploma-firma"),
        el("p", "Firma de quien acompaña", "diploma-chico"));
    return [hoja];
}

/** Pone una hoja en el recuadro de imprimir y abre el diálogo de impresión. */
function imprimirHoja(id, armar) {
    const perfil = perfiles.find((p) => p.id === id);
    if (!perfil) return;
    document.getElementById("informe").replaceChildren(...armar(perfil));
    document.body.classList.add("imprimiendo");
    window.print();
}
