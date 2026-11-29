// Dividir, los problemas cortos y los retos de lógica.
//
// Salió de index.html (Hito 7.7, segunda parte) tal cual, sin cambiar lo que hace. Es un
// script clásico que solo declara: lo que lee o guarda vive dentro de funciones, que
// se llaman cuando el principal ya cargó (ver pruebas/archivos.spec.mjs).

// --- DIVIDIR Y PROBLEMAS CORTOS ---
//
// Dividir es multiplicar al revés: quien sabe 8 × 7 = 56 ya sabe
// 56 ÷ 8 = 7. Por eso las divisiones salen de las multiplicaciones que
// ya se saben («casi» o florecidas) y, mientras sean pocas, de las
// tablas del 2 al 5, que son las primeras que se aprenden.
//
// Los problemas cortos piden lo que una tabla sola no pide: decidir QUÉ
// operación hace falta. Por eso mezclan multiplicar y dividir, con los
// mismos números de siempre (factores del 2 al 9).
//
// Ninguno de los dos cuenta para el mapa ni el jardín. Esos dicen si la
// multiplicación se sabe de memoria, escrita en 6 segundos; una
// división hecha con el truco, o un problema que primero hay que leer,
// tardan más por naturaleza y no deben marchitar ni florecer nada.
const MIN_CONOCIDAS = 6;

function parejasConocidas() {
    return plantas().filter(({ a, b }) => ["florecida", "casi"].includes(estadoHecho(a, b)));
}

/** Divisiones como { a: divisor, b: cociente }: se pregunta a·b ÷ a. */
function bolsaDeDivisiones() {
    const conocidas = parejasConocidas();
    const lista = [];
    if (conocidas.length >= MIN_CONOCIDAS) {
        // Cada pareja da dos divisiones: 56 ÷ 8 y 56 ÷ 7. Se divide
        // entre 2 y 9: entre 1 no hay nada que pensar, y entre 10 es
        // quitar el cero.
        conocidas.forEach(({ a, b }) => {
            if (a >= 2) lista.push({ a, b });
            if (b !== a && b >= 2 && b <= TABLAS) lista.push({ a: b, b: a });
        });
    } else {
        for (let d = 2; d <= 5; d++) {
            for (let c = 1; c <= MULTIPLICADORES; c++) lista.push({ a: d, b: c });
        }
    }
    return barajar(lista);
}

// Historias del jardín. En las de multiplicar hay `a` grupos de `b`; en
// las de dividir, a·b se reparte en `a` partes (o en grupos de `a`) y
// la respuesta es `b`. Sin personajes: así nadie queda fuera.
const PROBLEMAS = {
    "×": [
        (a, b) => ({ texto: `En el jardín hay ${a} macetas, y en cada una crecen ${b} flores. ¿Cuántas flores hay en total?`, solucion: `Son ${a * b} flores.` }),
        (a, b) => ({ texto: `Cada paquete trae ${b} semillas. Si abres ${a} paquetes, ¿cuántas semillas tienes?`, solucion: `Tienes ${a * b} semillas.` }),
        (a, b) => ({ texto: `En el huerto hay ${a} filas de lechugas, con ${b} lechugas en cada fila. ¿Cuántas lechugas hay?`, solucion: `Hay ${a * b} lechugas.` }),
        (a, b) => ({ texto: `En una rama hay ${a} catarinas, y cada una tiene ${b} puntitos. ¿Cuántos puntitos hay en total?`, solucion: `Son ${a * b} puntitos.` }),
    ],
    "÷": [
        (a, b) => ({ texto: `Tienes ${a * b} semillas y las repartes en ${a} macetas, las mismas en cada una. ¿Cuántas semillas van en cada maceta?`, solucion: `Van ${b} semillas en cada maceta.` }),
        (a, b) => ({ texto: `Recoges ${a * b} fresas y las pones en canastas de ${a}. ¿Cuántas canastas se llenan?`, solucion: `Llenas ${b} canastas.` }),
        (a, b) => ({ texto: `Hay ${a * b} tulipanes plantados en ${a} filas iguales. ¿Cuántos tulipanes hay en cada fila?`, solucion: `Hay ${b} tulipanes en cada fila.` }),
        (a, b) => ({ texto: `${a * b} abejas se reparten en ${a} panales, las mismas en cada uno. ¿Cuántas abejas hay en cada panal?`, solucion: `Hay ${b} abejas en cada panal.` }),
    ],
};

/** Problemas como { a, b, op, t }: la mitad de multiplicar y la mitad de dividir. */
function bolsaDeProblemas() {
    const sinUnos = ({ a, b }) => a >= 2 && b <= TABLAS;
    const conocidas = parejasConocidas().filter(sinUnos);
    const parejas = conocidas.length >= MIN_CONOCIDAS ? conocidas
        : plantas().filter((p) => sinUnos(p) && p.a <= 5);
    return barajar(parejas).map(({ a, b }, i) => {
        const [x, y] = Math.random() < 0.5 ? [a, b] : [b, a];
        const op = i % 2 ? "÷" : "×";
        return { a: x, b: y, op, t: Math.floor(Math.random() * PROBLEMAS[op].length) };
    });
}

// --- RETOS DE LÓGICA ---
//
// Las mismas tablas, pero pidiendo pensar y no solo recordar: comparar,
// buscar un número con pistas, seguir una serie, partir una
// multiplicación dificil en dos fáciles y encontrar al que no
// pertenece. Pensar con un hecho lo afianza. Como dividir y los
// problemas, no cuentan para el mapa ni el jardín (esos miden la
// memoria), sí dan estrellas y cuentan para la misión.
//
// Cada reto guarda sus números ({ clase, ... }): si se falla, vuelve
// el mismo reto, como vuelve la misma historia en los problemas.
// Las opciones se calculan siempre igual a partir de esos números; solo
// cambia su orden.
const CLASES_RETO = ["mayor", "misterio", "sigue", "partir", "intruso"];
const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];
const entre = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const mcd = (x, y) => (y ? mcd(y, x % y) : x);
const comas = (l) => (l.length === 1 ? l[0] : `${l.slice(0, -1).join(", ")} y ${l.at(-1)}`);

/** Un reto nuevo de la clase pedida, con tablas entre `lo` y `hi`. */
function crearReto(clase, lo, hi) {
    if (clase === "mayor") {
        // Cuatro multiplicaciones de resultados cercanos y distintos.
        const pares = [];
        for (let x = lo; x <= hi; x++) for (let y = 2; y <= 9; y++) pares.push([x, y]);
        const base = azar(pares);
        for (let ancho = 8; ; ancho += 6) {
            const usados = new Set();
            const cerca = barajar(pares.filter(([x, y]) => Math.abs(x * y - base[0] * base[1]) <= ancho))
                .filter(([x, y]) => !usados.has(x * y) && usados.add(x * y));
            if (cerca.length >= 4) return { clase, pares: cerca.slice(0, 4) };
        }
    }
    if (clase === "misterio") {
        // Dos tablas que no se contienen (el 3 y el 6 sí: saldría el 6).
        const opciones = [];
        for (let m = lo; m <= hi; m++) for (let n = 2; n <= 9; n++) if (m < n && n % m !== 0) opciones.push([m, n]);
        const [m, n] = azar(opciones.length ? opciones : [[2, 3]]);
        return { clase, m, n };
    }
    if (clase === "sigue") {
        const n = entre(Math.max(2, lo), hi);
        return { clase, n, k: entre(1, 6), hueco: entre(1, 3) };
    }
    if (clase === "partir") return { clase, a: entre(Math.max(3, lo), hi), b: entre(6, 9) };
    // intruso: tres de la tabla y uno que se le parece.
    const n = entre(Math.max(3, lo), hi);
    const ks = barajar([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
    const dentro = ks.map((k) => n * k);
    const casi = barajar([2, 3, 4, 5, 6, 7, 8, 9].flatMap((k) => [n * k + 1, n * k - 1, n * k + 2, n * k - 2]))
        .find((x) => x > 1 && x % n !== 0 && !dentro.includes(x));
    return { clase, n, dentro, intruso: casi };
}
