// LAS PESTAÑAS DE «MI AVANCE»: progreso, camino, mundo, mapa y tienda muestran lo
// aprendido de cinco maneras. Antes, para pasar de una a otra había que volver al
// inicio; ahora cada una lleva arriba la misma barra, con la que está abierta marcada.
//
// Es un script clásico que solo declara.

const PESTANAS_AVANCE = [
    ["screen-progreso", "avance", "Progreso", () => mostrarProgreso()],
    ["screen-jardin", "jardin", "Mi mundo", () => mostrarJardin()],
    ["screen-mapa", "mapa", "Mapa", () => mostrarMapa()],
    ["screen-camino", "camino", "Camino", () => mostrarCamino()],
    ["screen-vivero", "tienda", "Tienda", () => mostrarVivero()],
];

/** Pone (o pone al día) la barra de pestañas en la pantalla de «Mi avance» que se abre. */
function pintarPestanasAvance(id) {
    if (!PESTANAS_AVANCE.some(([p]) => p === id)) return;
    const pantalla = document.getElementById(id);
    let barra = pantalla.querySelector(".pestanas-avance");
    if (!barra) {
        barra = document.createElement("nav");
        barra.className = "pestanas-avance";
        barra.setAttribute("aria-label", "Mi avance");
        pantalla.firstElementChild.after(barra);
    }
    barra.replaceChildren(...PESTANAS_AVANCE.map(([p, icono, nombre, abrir]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "pestana-avance";
        b.dataset.pantalla = p;
        // El mundo se llama como el de quien juega: Mi huerto, Mi selva…
        const texto = p === "screen-jardin" ? `Mi ${document.querySelector(".nombre-lugar")?.textContent || "mundo"}` : nombre;
        // El icono es un dibujo de la lámina; el del mundo, lo que crece ahí.
        b.innerHTML = `${p === "screen-jardin" ? svgPlanta("florecida", perfilEnUso().mundo, 5, 5) : `<svg class="icono" aria-hidden="true" focusable="false"><use href="#i-${icono}"/></svg>`} ${texto}`;
        if (p === id) b.setAttribute("aria-current", "page");
        b.onclick = () => { if (p !== id) abrir(); };
        return b;
    }));
}
