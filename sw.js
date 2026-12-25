// Service worker de Lumi y las tablas: hace que el juego funcione SIN INTERNET.
//
// Para qué: en un aula con wifi flojo, o sin conexión, el sitio no se podía
// usar. No solo se veía sin estilos: sin la hoja de Tailwind, el lienzo de
// partículas quedaba encima de los botones y se tragaba todos los clics.
//
// ESTRATEGIA: todo desde la caché de ESTA versión, y la versión nueva entra
// entera o no entra.
//
// El error clásico de un service worker es servir el HTML fresco de la red y
// los estilos de una caché vieja: HTML nuevo con CSS antiguo, y botones que
// dependen de clases que todavía no existen. Aquí cada versión precachea sus
// archivos juntos y los sirve juntos. Una versión nueva se descarga en segundo
// plano. Antes tomaba el relevo solo al cerrar TODAS las pestañas, y una tableta de
// aula que nunca cierra el juego se quedaba en la versión vieja. Ahora la página le
// pide relevarse (mensaje «activar») cuando quien juega está en el inicio, nunca a
// mitad de una partida, y recarga.
//
// VERSION no se escribe a mano: la calcula `npm run construir` con el hash del
// contenido de los archivos de abajo, y «npm run comprobar» falla si no está al día.
// La CI es local desde octubre de 2026: nada lo impone si se publica sin correrlo. Si se
// olvidara cambiarla, quien ya tuviera el juego instalado se quedaría para
// siempre en la versión vieja, porque todo se sirve desde la caché.

const VERSION = "bd5fdf5ce84a";
const CACHE = `jardin-${VERSION}`;

const ARCHIVOS = [
  "./",
  "index.html",
  "estilos.css",
  "juego.css",
  "privacidad.html",
  "js/datos.js",
  "js/arte.js",
  "js/sonido.js",
  "js/multiplos.js",
  "js/area.js",
  "js/dinero.js",
  "js/porcentajes.js",
  "js/decimales.js",
  "js/tiempo.js",
  "js/calendario.js",
  "js/mundo.js",
  "js/ensenar.js",
  "js/retos.js",
  "js/qr.js",
  "js/semillero.js",
  "js/grupo.js",
  "js/juego-medicion.js",
  "js/juego-competencia.js",
  "js/juego-pestanas.js",
  "js/juego-mision.js",
  "js/juego-fracciones.js",
  "js/juego-ayuda.js",
  "js/juego-adultos.js",
  "js/juego-retos.js",
  "js/juego-lumi.js",
  "js/juego-aventura.js",
  "js/juego-trazos.js",
  "js/juego-hojas.js",
  "js/juego-grupo.js",
  "js/juego-jardin.js",
  "js/juego-preguntas.js",
  "js/juego-temas.js",
  "js/juego-camino.js",
  "js/juego-modos.js",
  "js/juego-victoria.js",
  "js/juego-niveles.js",
  "js/juego-perfiles.js",
  "js/juego-recuerdos.js",
  "manifest.webmanifest",
  "fuentes/fredoka-one-latin.woff2",
  "fuentes/quicksand-latin.woff2",
  "iconos/icono.svg",
  "iconos/icono-192.png",
  "iconos/icono-512.png",
  "iconos/apple-touch-icon.png",
];

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches.open(CACHE).then((cache) =>
      // cache: "reload" salta la caché HTTP del navegador. GitHub Pages
      // responde con max-age=600: sin esto, una versión recién publicada
      // podría precachear archivos de la anterior.
      cache.addAll(ARCHIVOS.map((url) => new Request(url, { cache: "reload" })))
    )
  );
});

// La página avisa cuando es buen momento (en el inicio) para estrenar la versión nueva.
self.addEventListener("message", (evento) => {
  if (evento.data === "activar") self.skipWaiting();
  // «Para las personas adultas» muestra la versión que corre, para compararla con la
  // anotada en el kit del piloto (la página no puede llevarla escrita: el sello es el
  // hash de su propio contenido).
  else if (evento.data === "version") evento.ports[0]?.postMessage(VERSION);
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys().then((nombres) =>
      Promise.all(
        nombres
          // Solo las cachés de este juego (jardin- y un sello de 12 cifras): la dirección
          // github.io la comparten otros proyectos, y sus cachés no son nuestras.
          .filter((n) => /^jardin-[0-9a-f]{12}$/.test(n) && n !== CACHE)
          .map((n) => caches.delete(n))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (evento) => {
  const peticion = evento.request;
  if (peticion.method !== "GET" || new URL(peticion.url).origin !== self.location.origin) {
    return;   // nada de fuera: el juego ya no depende de ningún otro dominio
  }

  evento.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const guardada = await cache.match(peticion, { ignoreSearch: true });
      if (guardada) {
        return guardada;
      }
      // Navegar a cualquier ruta del sitio sin conexión devuelve el juego. Las páginas
      // aparte (presentación, guías) se guardan al visitarlas con internet, para poder
      // abrirlas después sin él; la primera vez sin conexión, el juego.
      if (peticion.mode === "navigate") {
        const portada = await cache.match("./");
        if (portada) {
          return fetch(peticion).then((r) => {
            if (r.ok && /\.html$/.test(new URL(peticion.url).pathname)) cache.put(peticion, r.clone());
            return r;
          }).catch(() => portada);
        }
      }
      return fetch(peticion);
    })
  );
});
