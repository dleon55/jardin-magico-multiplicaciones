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
        fecha: hoy(),
    }));
}

/** El QR del avance de un jardín, en grande, para que la docente lo abra con su cámara. */
function abrirQRDeAvance(id = perfilActual) {
    const perfil = perfiles.find((p) => p.id === id);
    if (!perfil) return;
    const codigo = codigoDeAvance(avanceDePerfil(id));
    const dibujo = document.getElementById("qr-dibujo");
    dibujo.innerHTML = svgQR(enlaceDeAvance(codigo, nombreDe(perfil)));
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

/** El grupo guardado en este aparato: [{ nombre, codigo }], limpio. */
function leerGrupo() {
    try {
        const lista = JSON.parse(almacen.leer("grupo") || "[]");
        if (!Array.isArray(lista)) return [];
        const vistos = new Set();
        return lista.filter((x) => x && typeof x.nombre === "string" && x.nombre.trim() && leerCodigoDeAvance(x.codigo)
            && !vistos.has(x.nombre.toLowerCase()) && vistos.add(x.nombre.toLowerCase()))
            .map((x) => ({ nombre: x.nombre.slice(0, 20), codigo: String(x.codigo) })).slice(0, GRUPO_MAXIMO);
    } catch (e) { return []; }
}

const guardarGrupo = (lista) => almacen.guardar("grupo", JSON.stringify(lista));

/** Suma o pone al día a alguien. Devuelve "nuevo", "actualizado", "lleno" o "" si el código o el nombre no sirven. */
function agregarAlGrupo(nombre, codigo) {
    const limpio = String(nombre ?? "").replace(/\s+/g, " ").trim().slice(0, 20);
    const avance = leerCodigoDeAvance(codigo);
    if (!limpio || !avance) return "";
    const grupo = leerGrupo();
    const i = grupo.findIndex((x) => x.nombre.toLowerCase() === limpio.toLowerCase());
    if (i < 0 && grupo.length >= GRUPO_MAXIMO) return "lleno";
    const entrada = { nombre: limpio, codigo: codigoDeAvance(avance) };
    if (i < 0) grupo.push(entrada); else grupo[i] = entrada;
    guardarGrupo(grupo);
    return i < 0 ? "nuevo" : "actualizado";
}

function quitarDelGrupo(nombre) {
    guardarGrupo(leerGrupo().filter((x) => x.nombre.toLowerCase() !== String(nombre).toLowerCase()));
    pintarGrupo();
}

/** El grupo, por nombre, con lo que dice cada código en palabras. */
function filasDeGrupo() {
    return leerGrupo().sort((x, y) => x.nombre.localeCompare(y.nombre, "es")).map(({ nombre, codigo }) => {
        const av = leerCodigoDeAvance(codigo);
        const cuales = (estado) => av.tablas.map((e, i) => (e === estado ? i + 1 : 0)).filter(Boolean).join(", ") || "—";
        return { nombre, sabe: cuales(2), aprende: cuales(1), cuesta: av.cuesta.map(([a, b]) => `${a} × ${b}`).join(", ") || "—",
            flores: `${av.flores} de 54`, dias: `${av.dias} de 14`, fecha: fechaLarga(av.fecha) };
    });
}

const COLUMNAS_GRUPO = [["nombre", "Nombre"], ["sabe", "Tablas que sabe"], ["aprende", "A medias"], ["cuesta", "Le cuestan"], ["flores", "Aprendidas"], ["dias", "Días de práctica"], ["fecha", "Al día"]];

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
            b.onclick = () => quitarDelGrupo(fila.nombre);
            tr.insertCell().append(b);
        }
    }
    return tabla;
}

function pintarGrupo(aviso = "") {
    const n = leerGrupo().length;
    document.getElementById("grupo-vacio").classList.toggle("hidden", n > 0);
    document.getElementById("grupo-lista").replaceChildren(...(n ? [tablaDeGrupo(true)] : []));
    document.getElementById("grupo-acciones").classList.toggle("hidden", n === 0);
    document.getElementById("grupo-aviso").textContent = aviso;
    const vaciar = document.getElementById("btn-vaciar-grupo");
    vaciar.textContent = "Vaciar el grupo";
    vaciar.dataset.seguro = "0";
}

const AVISOS_GRUPO = { nuevo: (n) => `Se sumó a ${n} al grupo.`, actualizado: (n) => `Se puso al día a ${n}.`, lleno: () => `El grupo ya tiene ${GRUPO_MAXIMO}: quita a alguien para sumar a otra persona.` };

/** «Agregar» a mano: el nombre y el código que se ve bajo el QR. */
function agregarAlGrupoAMano(evento) {
    evento.preventDefault();
    const [nombre, codigo] = [document.getElementById("grupo-nombre"), document.getElementById("grupo-codigo")];
    const que = agregarAlGrupo(nombre.value, codigo.value);
    if (!que) { pintarGrupo("Revisa el nombre y el código: son 13 letras y números, como se ven bajo el código QR."); return; }
    if (que !== "lleno") { nombre.value = ""; codigo.value = ""; }
    pintarGrupo(AVISOS_GRUPO[que](nombre.value || leerGrupo().at(-1)?.nombre));
}

/** Pide confirmar con un segundo toque: no se puede deshacer. */
function vaciarGrupo() {
    const boton = document.getElementById("btn-vaciar-grupo");
    if (boton.dataset.seguro !== "1") {
        boton.dataset.seguro = "1";
        boton.textContent = "¿Seguro? Tócalo otra vez para vaciarlo";
        return;
    }
    guardarGrupo([]);
    pintarGrupo("El grupo quedó vacío.");
}

function imprimirGrupo() {
    const el = piezaDeHoja;
    const cabecera = el("header");
    cabecera.append(el("h1", "Mi grupo en el Jardín Mágico"), el("p", `${leerGrupo().length === 1 ? "1 estudiante" : `${leerGrupo().length} estudiantes`} · ${fechaDeHoja()}`, "informe-quien"));
    document.getElementById("informe").replaceChildren(cabecera, tablaDeGrupo(false),
        el("footer", "«Al día» es la fecha en que cada quien mostró su avance. «Aprendidas» son las multiplicaciones escritas bien y rápido en dos días distintos, de 54. Los días de práctica son de los 14 anteriores a esa fecha."));
    document.body.classList.add("imprimiendo");
    window.print();
}

/** El avance que llegó en el enlace: se suma al grupo y se muestra la pantalla de adultos. */
function recibirAvancePendiente() {
    if (!avancePendiente) return;
    const { nombre, codigo } = avancePendiente;
    avancePendiente = null;
    const que = agregarAlGrupo(nombre, codigo);
    mostrarAdultos();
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
