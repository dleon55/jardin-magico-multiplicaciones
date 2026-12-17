// El grupo en un solo aparato (Hito 8.7), la parte que toca la página:
//   en el aparato de quien juega    «Mostrar mi avance»: su código en un QR.
//   en el aparato de la docente     al abrir ese enlace, el avance se suma a
//                                   «Mi grupo», en «Para las personas adultas».
// El código y el enlace están en js/grupo.js.
//
// Es un script clásico que solo declara: lo que lee o guarda vive dentro de
// funciones, que se llaman cuando el principal ya cargó.

const GRUPO_MAXIMO = 60;
// El avance que llegó en el enlace (#avance=…), hasta que se suma al grupo.
let avancePendiente = null;

/** El resumen de un jardín, como lo lleva su código. */
function avanceDePerfil(id) {
    const h = intentosDePerfil(id);
    const dias = diasDePractica(h, otrosDePerfil(id), diasDeActividad(id));
    return conIntentos(h, () => ({
        // «A medias»: la mitad o más de la tabla le sale. (Haberla tocado no dice nada: casi todas comparten multiplicaciones con la del 2.)
        tablas: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (tablaSabida(n) ? 2 : MULTIPLICADORES - faltanEnTabla(n) >= MULTIPLICADORES / 2 ? 1 : 0)),
        flores: cuentaPorEstado().florecida,
        dias: Array.from({ length: 14 }, (_, i) => fechaMenos(hoy(), i)).filter((d) => dias.has(d)).length,
        cuesta: loQueCuesta(h).slice(0, 2).map(({ a, b }) => [a, b]),
        fecha: hoy(), marca: perfiles.find((p) => p.id === id)?.marca,
    }));
}

/** El QR del avance de un jardín, en grande, para que la docente lo abra con su cámara. */
function abrirQRDeAvance(id = perfilActual) {
    const perfil = perfiles.find((p) => p.id === id);
    if (!perfil) return;
    const codigo = codigoDeAvance(avanceDePerfil(id));
    const dibujo = document.getElementById("qr-dibujo");
    dibujo.innerHTML = svgQR(enlaceDeAvance(codigo, nombreDe(perfil), location.href, medicionParaEnlace(id)));
    dibujo.setAttribute("aria-label", `Código QR con el avance de ${nombreDe(perfil)}`);
    document.getElementById("qr-titulo").textContent = `El avance de ${nombreDe(perfil)}`;
    document.getElementById("qr-detalle").textContent = "Tu docente apunta su cámara a este código y te suma a su grupo. Lleva tu nombre y un resumen de cómo vas; pasa de un aparato a otro, sin internet de por medio.";
    document.getElementById("qr-codigo").textContent = avanceALaVista(codigo);
    document.getElementById("qr-escribe").classList.remove("hidden");
    qrVuelveA = document.activeElement;
    document.getElementById("qr-fondo").classList.remove("hidden");
    qrAbierto = true;
    document.getElementById("qr-titulo").focus({ preventScroll: true });
}

// Varios grupos y el cambio entre dos fechas (Hito 9.4). Cada entrada lleva el
// grupo al que pertenece («3.º A»; vacío, el grupo sin nombre) y, si la persona
// ya había mostrado un avance otro día, ese avance anterior. El grupo en uso es
// un ajuste del aparato: a él se suman los avances que llegan.
const GRUPOS_TOTAL = 300;
const textoLimpio = (t) => String(t ?? "").replace(/\s+/g, " ").trim().slice(0, 20);   // un nombre o un grupo, como se guarda
const grupoEnUso = () => textoLimpio(ajustes.grupo);
const mismaPersona = (x, nombre, grupo) => x.grupo === grupo && x.nombre.toLowerCase() === String(nombre).toLowerCase();
const marcaDe = (x) => leerCodigoDeAvance(x.codigo)?.marca;
const fechaDe = (codigo) => leerCodigoDeAvance(codigo)?.fecha ?? "";

/** Todo lo guardado en este aparato (o en una copia): [{ nombre, codigo, grupo, antes? }], limpio y sin repetir persona dentro de un grupo. */
function leerGrupo(lista) {
    try {
        lista ??= JSON.parse(almacen.leer("grupo") || "[]");
        if (!Array.isArray(lista)) return [];
        const vistos = new Set();
        return lista.filter((x) => x && typeof x.nombre === "string" && x.nombre.trim() && leerCodigoDeAvance(x.codigo))
            .map((x) => ({ nombre: x.nombre.slice(0, 20), codigo: String(x.codigo), grupo: textoLimpio(x.grupo), ...(leerCodigoDeAvance(x.antes) ? { antes: String(x.antes) } : {}), ...(leerMedicionDeEnlace(x.med) ? { med: String(x.med) } : {}) }))
            .filter((x) => { const clave = `${x.grupo}\n${x.nombre.toLowerCase()}\n${marcaDe(x)}`; return !vistos.has(clave) && vistos.add(clave); })
            .slice(0, GRUPOS_TOTAL);
    } catch (e) { return []; }
}

/** Las personas del grupo en uso. */
const delGrupo = (grupo = grupoEnUso()) => leerGrupo().filter((x) => x.grupo === grupo);
/** Los grupos de una lista, con cuántas personas tiene cada uno, por nombre: [["3.º A", 25], …]. */
function contarGrupos(lista) {
    const cuenta = new Map();
    for (const x of lista) cuenta.set(x.grupo, (cuenta.get(x.grupo) ?? 0) + 1);
    return [...cuenta].sort(([a], [b]) => a.localeCompare(b, "es"));
}
/** Los otros grupos guardados en este aparato. */
const otrosGrupos = () => contarGrupos(leerGrupo()).filter(([g]) => g !== grupoEnUso());

const guardarGrupo = (lista) => almacen.guardar("grupo", JSON.stringify(lista));

/** Cambia el grupo en uso (vacío: el grupo sin nombre). */
function usarGrupo(nombre) {
    ajustes.grupo = textoLimpio(nombre);
    almacen.guardar("ajustes", JSON.stringify(ajustes));
    pintarGrupo();
}

/**
 * Suma o pone al día a alguien en el grupo en uso. Si ya estaba y el avance es de un día
 * posterior, el que tenía queda como «antes», para decir cuánto cambió. Al recuperar una
 * copia, cada renglón (`x`, con su grupo y su «antes») se junta en `lista`, sin guardar.
 * Devuelve "nuevo", "doble" (otra persona con su nombre), "actualizado", "viejo" (no se cambió: ya había uno más reciente), "lleno" o "" si el código o el nombre no sirven.
 */
function agregarAlGrupo(nombre, codigo, med = "", lista, { grupo = grupoEnUso(), antes } = {}) {
    const limpio = textoLimpio(nombre);
    const avance = leerCodigoDeAvance(codigo);
    if (!limpio || !avance) return "";
    const todo = lista || leerGrupo();
    // La misma persona: mismo nombre y misma marca, o a uno le falta (los códigos de antes no la traen).
    const tocayos = todo.filter((x) => mismaPersona(x, limpio, grupo));
    const i = todo.indexOf(tocayos.find((x) => marcaDe(x) === avance.marca) || tocayos.find((x) => !avance.marca || !marcaDe(x)));
    if (i < 0 && (todo.filter((x) => x.grupo === grupo).length >= GRUPO_MAXIMO || todo.length >= GRUPOS_TOTAL)) return "lleno";
    let entrada = { nombre: limpio, codigo: codigoDeAvance(avance), grupo, ...(antes && { antes }), ...(leerMedicionDeEnlace(med) && { med }) };
    if (i >= 0) {
        const aqui = todo[i], f = fechaDe(aqui.codigo);
        // Un enlace o QR más viejo que lo guardado no lo pisa (antes bajaba a alguien de 30 a 3).
        if (!lista && avance.fecha < f) return "viejo";
        // Gana el más nuevo; del mismo día, el del enlace o, si es de una copia, el de aquí. El nombre, como se escribió la primera vez.
        entrada = juntarRenglones(...(lista && avance.fecha <= f ? [aqui, entrada] : [entrada, aqui]), aqui.nombre);
    }
    if (i < 0) todo.push(entrada); else todo[i] = entrada;
    if (!lista) guardarGrupo(todo);
    return i >= 0 ? "actualizado" : tocayos[0] ? "doble" : "nuevo";
}

/**
 * Dos renglones de la misma persona en uno: el avance de `gana` (con la marca de `otro` si no trae),
 * como «antes» el más reciente de otro día y la medición más completa. Así no se pierde la
 * medición de entrada, sea cual sea el orden en que llegan.
 */
function juntarRenglones(gana, otro, nombre) {
    const f = fechaDe(gana.codigo), completa = (m) => (m ? 1 + m.includes("-") : 0);
    const antes = [gana.antes, otro.codigo, otro.antes].reduce((a, k) => (fechaDe(k) < f && fechaDe(k) > fechaDe(a) ? k : a), "");
    // A igual, la del renglón más viejo: si cambió de jardín, cuenta su primera entrada.
    const med = completa(otro.med) >= completa(gana.med) ? otro.med : gana.med;
    return { nombre, codigo: codigoDeAvance({ marca: marcaDe(otro), ...leerCodigoDeAvance(gana.codigo) }), grupo: gana.grupo, ...(antes && { antes }), ...(med && { med }) };
}

/** «Juntar los dos renglones de Sofía»: es la misma persona con otro jardín (otra marca). Gana el avance más nuevo. */
function juntarTocayos(nombre) {
    const todo = leerGrupo(), [a, b] = todo.filter((x) => mismaPersona(x, nombre, grupoEnUso()));
    todo[todo.indexOf(a)] = juntarRenglones(...(fechaDe(b.codigo) < fechaDe(a.codigo) ? [a, b] : [b, a]), a.nombre);
    guardarGrupo(todo.filter((x) => x !== b));
    pintarGrupo(`Se juntaron los dos renglones de ${a.nombre}.`);
}

/** Con su código, solo ese renglón: puede haber dos con el mismo nombre. */
function quitarDelGrupo(nombre, codigo) {
    guardarGrupo(leerGrupo().filter((x) => !mismaPersona(x, nombre, grupoEnUso()) || (codigo && x.codigo !== codigo)));
    pintarGrupo();
}

/** «+6 desde el 26 de noviembre», «igual desde…», «−2 desde…»; sin avance anterior, «—». */
function cambioDeAvance(ahora, antes) {
    if (!antes) return "—";
    const d = ahora.flores - antes.flores;
    return `${d > 0 ? `+${d}` : d === 0 ? "igual" : `−${-d}`} desde el ${fechaLarga(antes.fecha)}`;
}

/** El grupo, por nombre, con lo que dice cada código en palabras; dos con el mismo nombre, con su marca. */
function filasDeGrupo() {
    const lista = delGrupo();
    return lista.sort((x, y) => x.nombre.localeCompare(y.nombre, "es")).map((x) => {
        const av = leerCodigoDeAvance(x.codigo);
        const cuales = (estado) => av.tablas.map((e, i) => (e === estado ? i + 1 : 0)).filter(Boolean).join(", ") || "—";
        return { x, nombre: av.marca && lista.filter((y) => mismaPersona(y, x.nombre, x.grupo))[1] ? `${x.nombre} (${av.marca})` : x.nombre,
            sabe: cuales(2), aprende: cuales(1), cuesta: av.cuesta.map(([a, b]) => `${a} × ${b}`).join(", ") || "—",
            flores: `${av.flores} de 54`, dias: `${av.dias} de 14`, fecha: fechaLarga(av.fecha), cambio: cambioDeAvance(av, leerCodigoDeAvance(x.antes)), medicion: medicionEnGrupo(x.med) };
    });
}

const COLUMNAS_GRUPO = [["nombre", "Nombre"], ["sabe", "Tablas que sabe"], ["aprende", "A medias"], ["cuesta", "Le cuestan"], ["flores", "Aprendidas"], ["dias", "Días de práctica"], ["fecha", "Al día"], ["cambio", "Cambio en aprendidas"], ["medicion", "Medición: entrada → salida"]];

function tablaDeGrupo(conQuitar) {
    const tabla = document.createElement("table");
    tabla.className = "tabla-grupo";
    const cab = tabla.createTHead().insertRow();
    for (const [, titulo] of COLUMNAS_GRUPO) { const th = document.createElement("th"); th.scope = "col"; th.textContent = titulo; cab.append(th); }
    if (conQuitar) { const th = document.createElement("th"); th.scope = "col"; th.innerHTML = '<span class="sr-only">Quitar</span>'; cab.append(th); }
    const cuerpo = tabla.createTBody();
    for (const fila of filasDeGrupo()) {
        const tr = cuerpo.insertRow();
        COLUMNAS_GRUPO.forEach(([campo], i) => {
            const celda = i === 0 ? document.createElement("th") : document.createElement("td");
            if (i === 0) celda.scope = "row";
            celda.textContent = fila[campo];
            tr.append(celda);
        });
        if (conQuitar) {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "btn-quitar-grupo min-w-11 min-h-11 rounded-lg border-2 border-gray-300 bg-white font-bold text-red-800";
            b.textContent = "×";
            b.setAttribute("aria-label", `Quitar a ${fila.nombre} del grupo`);
            b.onclick = () => quitarDelGrupo(fila.x.nombre, fila.x.codigo);
            tr.insertCell().append(b);
        }
    }
    return tabla;
}

function botonDeGrupo(clase, texto, accion) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `${clase} min-h-11 px-3 rounded-xl border-2 border-gray-300 bg-white font-bold text-gray-900`;
    b.textContent = texto;
    b.onclick = accion;
    return b;
}

function pintarGrupo(aviso = "") {
    const lista = delGrupo(), n = lista.length;
    const campo = document.getElementById("grupo-en-uso");
    if (document.activeElement !== campo) campo.value = grupoEnUso();
    // Los otros grupos de este aparato, a un toque.
    const otros = document.getElementById("grupo-otros");
    otros.replaceChildren(...otrosGrupos().map(([nombre, cuantos]) => botonDeGrupo("btn-otro-grupo", `${nombre || "Sin nombre"} (${cuantos})`, () => usarGrupo(nombre))));
    document.getElementById("grupo-otros-caja").classList.toggle("hidden", otros.childElementCount === 0);
    // Dos con el mismo nombre y otra marca: si es la misma persona, un toque los junta.
    document.getElementById("grupo-juntar").replaceChildren(...lista.filter((x) => { const t = lista.filter((y) => mismaPersona(y, x.nombre, x.grupo)); return t.length === 2 && t[1] === x; })
        .map((x) => botonDeGrupo("btn-juntar-grupo", `Juntar los dos renglones de ${x.nombre}`, () => juntarTocayos(x.nombre))));
    document.getElementById("grupo-vacio").textContent = grupoEnUso() ? `Todavía no hay nadie en el grupo «${grupoEnUso()}».` : "Todavía no hay nadie en el grupo.";
    document.getElementById("grupo-vacio").classList.toggle("hidden", n > 0);
    document.getElementById("grupo-lista").replaceChildren(...(n ? [tablaDeGrupo(true)] : []));
    document.getElementById("grupo-acciones").classList.toggle("hidden", n === 0);
    document.getElementById("grupo-aviso").textContent = aviso;
    const vaciar = document.getElementById("btn-vaciar-grupo");
    vaciar.textContent = "Vaciar el grupo";
    vaciar.dataset.seguro = "0";
}

const AVISOS_GRUPO = { nuevo: (n) => `Se sumó a ${n} al grupo.`, actualizado: (n) => `Se puso al día a ${n}.`, viejo: (n) => `Ese avance de ${n} es más viejo que el que ya está en el grupo: no se cambió.`, lleno: () => `El grupo ya tiene ${GRUPO_MAXIMO}: quita a alguien para sumar a otra persona.`,
    doble: (n) => `Ya había alguien con el nombre ${n}${grupoEnUso() ? ` en ${grupoEnUso()}` : ""}: quedaron en dos renglones. Si es la misma persona, toca «Juntar los dos renglones de ${n}»: no se pierde su medición.` };

/** «Agregar» a mano: el nombre y el código que se ve bajo el QR. */
function agregarAlGrupoAMano(evento) {
    evento.preventDefault();
    const [nombre, codigo] = [document.getElementById("grupo-nombre"), document.getElementById("grupo-codigo")];
    const que = agregarAlGrupo(nombre.value, codigo.value);
    // El nombre, antes de borrarlo (con el campo vacío, el aviso nombraba a otra persona).
    pintarGrupo(que ? AVISOS_GRUPO[que](textoLimpio(nombre.value)) : "Revisa el nombre y el código: letras y números, como se ven bajo el código QR.");
    if (que && que !== "lleno") nombre.value = codigo.value = "";
}

/** Pide confirmar con un segundo toque: no se puede deshacer. */
function vaciarGrupo() {
    const boton = document.getElementById("btn-vaciar-grupo");
    if (boton.dataset.seguro !== "1") {
        boton.dataset.seguro = "1";
        boton.textContent = "¿Seguro? Tócalo otra vez para vaciarlo";
        return;
    }
    guardarGrupo(leerGrupo().filter((x) => x.grupo !== grupoEnUso()));   // solo el grupo en uso
    pintarGrupo("El grupo quedó vacío.");
}

/** «Descargar la tabla del grupo»: CSV con una columna por dato y BOM (por los acentos); lo que empieza
 *  con =, +, - o @ lleva un apóstrofo delante, para que la hoja de cálculo no lo tome por fórmula. */
function descargarTablaGrupo() {
    const filas = filasDeGrupo().map(({ x, sabe, aprende, cuesta }) => {
        const av = leerCodigoDeAvance(x.codigo), an = leerCodigoDeAvance(x.antes), m = leerMedicionDeEnlace(x.med);
        return [x.grupo, x.nombre, av.marca, sabe, aprende, cuesta, av.flores, av.dias, av.fecha, m?.entrada.bien, m?.entrada.seg, m?.salida?.bien, m?.salida?.seg, an?.flores, an?.fecha];
    });
    const texto = [["Grupo", "Nombre", "Distintivo", "Tablas que sabe", "A medias", "Le cuestan", "Aprendidas (de 54)", "Días de práctica (de 14)", "Fecha del avance",
        "Entrada: bien (de 16)", "Entrada: segundos por respuesta", "Salida: bien (de 16)", "Salida: segundos por respuesta", "Aprendidas antes", "Fecha de antes"], ...filas]
        .map((f) => f.map((v) => String(v ?? "").replace(/^[=+\-@\t\r]/, "'$&").replace(/.*[",\n\r].*/s, (t) => `"${t.replace(/"/g, '""')}"`)).join(",")).join("\r\n");
    pintarGrupo(`Se descargó ${descargar(`\uFEFF${texto}`, "text/csv", `jardin-magico-grupo-${hoy()}.csv`)}.`);
}

function imprimirGrupo() {
    const el = piezaDeHoja;
    const cabecera = el("header");
    cabecera.append(el("h1", grupoEnUso() ? `Grupo ${grupoEnUso()} en Lumi y las tablas` : "Mi grupo en Lumi y las tablas"), el("p", `${delGrupo().length === 1 ? "1 estudiante" : `${delGrupo().length} estudiantes`} · ${fechaDeHoja()}`, "informe-quien"));
    document.getElementById("informe").replaceChildren(cabecera, tablaDeGrupo(false),
        el("footer", "«Al día» es la fecha en que cada quien mostró su avance. «Aprendidas» son las multiplicaciones escritas bien y rápido en dos días distintos, de 54. Los días de práctica son de los 14 anteriores a esa fecha. «Cambio» compara las aprendidas con las del avance anterior de cada quien."));
    document.body.classList.add("imprimiendo");
    window.print();
}

/** El avance que llegó en el enlace: se suma al grupo y se muestra la pantalla de adultos. */
/**
 * Un avance llegó por enlace. Con el candado puesto no se abre la pantalla de adultos
 * (un niño podía entrar así abriendo un enlace reenviado): se avisa y se suma cuando
 * una persona adulta entra. Sin candado, se entra directo, como antes.
 */
function recibirAvancePendiente() {
    if (!avancePendiente) return;
    if (ajustes.candado && pantallaActual !== "screen-adultos") {
        const aviso = document.getElementById("aviso-clase");
        aviso.textContent = `Llegó el avance de ${avancePendiente.nombre}. Para sumarlo a tu grupo, entra a «Para las personas adultas».`;
        aviso.classList.remove("hidden");
        return;
    }
    mostrarAdultos();   // suma el avance al entrar
}

function sumarAvancePendiente() {
    if (!avancePendiente) return;
    const { nombre, codigo, med } = avancePendiente;
    avancePendiente = null;
    const que = agregarAlGrupo(nombre, codigo, med);
    pintarGrupo(que ? AVISOS_GRUPO[que](nombre) : "");
    document.getElementById("grupo-adultos").scrollIntoView({ block: "start" });
}

// --- El código de la clase (js/grupo.js) ---

// La clase que llegó en el enlace (#clase=…), hasta que se aplica.
let clasePendiente = null;

/** El QR de la clase, en grande, para proyectarlo: lleva la tabla elegida y los minutos de la última sesión puesta. */
function abrirQRDeClase() {
    const [tabla, minutos] = [ajustes.tablaClase, ajustes.sesionMin];
    const dibujo = document.getElementById("qr-dibujo");
    dibujo.innerHTML = svgQR(enlaceDeClase(tabla, minutos));
    dibujo.setAttribute("aria-label", `Código QR de la clase: ${textoDeClase(tabla, minutos)}`);
    document.getElementById("qr-titulo").textContent = "El código de la clase";
    document.getElementById("qr-detalle").textContent = `Cada quien apunta la cámara de su aparato a este código y queda con ${textoDeClase(tabla, minutos)}. El tiempo empieza a contar en cada aparato al abrirlo.`;
    document.getElementById("qr-escribe").classList.add("hidden");
    qrVuelveA = document.getElementById("btn-codigo-clase");
    document.getElementById("qr-fondo").classList.remove("hidden");
    qrAbierto = true;
    document.getElementById("qr-titulo").focus({ preventScroll: true });
}

/** La clase que llegó en el enlace: se pone la tabla, empieza el tiempo y se avisa. */
function recibirClasePendiente() {
    if (!clasePendiente) return;
    const { tabla, minutos } = clasePendiente;
    clasePendiente = null;
    elegirTablaDeClase(tabla);
    empezarSesion(minutos);
    const aviso = document.getElementById("aviso-clase");
    aviso.textContent = `Clase lista en este aparato: ${textoDeClase(tabla, minutos)}.`;
    aviso.classList.remove("hidden");
    if (pantallaActual === "screen-selector") mostrarPantalla("screen-selector");
}
