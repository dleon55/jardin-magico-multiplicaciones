// Arma docs/para-escuelas.html: la carta para un colegio y la hoja para docentes, con el
// código QR del juego (dibujado con js/qr.js) y tres capturas (medios/captura-*.jpg, que
// hace herramientas/promocion.cjs). Lo amarillo de la carta se llena a mano antes de enviarla.
//
//   node herramientas/para-escuelas.cjs
const fs = require("fs"), vm = require("vm"), path = require("path");
const RAIZ = path.join(__dirname, "..");
const ctx = { TextEncoder }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(RAIZ, "js/qr.js"), "utf8") + "\nthis.svgQR = svgQR;", ctx);
const URL_ = "https://dleon55.github.io/jardin-magico-multiplicaciones/";
const qr = ctx.svgQR(URL_);
const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Lumi y las tablas · carta y hoja para docentes (borrador)</title>
<style>
:root{--tinta:#1f2937;--verde:#166534;--suave:#f0fdf4;--borde:#bbf7d0;--nota:#fef3c7}
body{margin:0;background:#e5e7eb;color:var(--tinta);font:16px/1.55 Georgia,"Times New Roman",serif}
.hoja{background:#fff;max-width:720px;margin:16px auto;padding:40px 48px;box-shadow:0 1px 6px rgba(0,0,0,.15)}
h1{font:700 26px/1.2 system-ui,sans-serif;color:var(--verde);margin:0 0 4px}
h2{font:700 17px/1.3 system-ui,sans-serif;color:var(--verde);margin:22px 0 6px}
.sub{font:15px system-ui,sans-serif;color:#4b5563;margin:0 0 18px}
.hueco{background:var(--nota);padding:0 4px;border-radius:3px;font-family:system-ui,sans-serif;font-size:.9em}
.borrador{font:700 12px system-ui,sans-serif;letter-spacing:.08em;color:#92400e;background:var(--nota);display:inline-block;padding:3px 8px;border-radius:4px;margin-bottom:14px}
ul,ol{margin:6px 0;padding-left:22px} li{margin:3px 0}
.caja{background:var(--suave);border:2px solid var(--borde);border-radius:12px;padding:14px 16px;margin:14px 0}
.qr{display:flex;gap:20px;align-items:center;flex-wrap:wrap}
.qr svg{width:170px;height:170px;flex:none}
.capturas{display:flex;gap:14px;justify-content:center;margin:14px 0 4px}
.capturas figure{margin:0;flex:1;max-width:215px;text-align:center}
.capturas img{width:100%;height:auto;border:1px solid #d1d5db;border-radius:10px;display:block}
.capturas figcaption{font:13px/1.3 system-ui,sans-serif;color:#4b5563;margin-top:4px}
.url{font:700 15px ui-monospace,monospace;word-break:break-all}
table{border-collapse:collapse;width:100%;font:14px/1.4 system-ui,sans-serif;margin:8px 0}
td,th{border:1px solid #d1d5db;padding:6px 8px;text-align:left;vertical-align:top} th{background:var(--suave)}
@media (max-width:600px){.hoja{padding:24px 16px;margin:0 0 12px}}
@page{size:letter;margin:1.4cm 1.6cm}
@media print{body{background:#fff;font-size:12.5px;line-height:1.42}.hoja{box-shadow:none;margin:0;max-width:none;padding:0;page-break-after:always}.hoja:last-child{page-break-after:auto}.borrador{display:none}h1{font-size:20px}h2{font-size:14.5px;margin:12px 0 4px}table{font-size:12px}.caja{padding:8px 12px;margin:8px 0}li{margin:1px 0}.qr svg{width:130px;height:130px}}
</style></head><body>

<section class="hoja">
<span class="borrador">BORRADOR PARA REVISIÓN · lo amarillo se llena antes de enviar</span>
<p><span class="hueco">Lugar, a __ de ________ de 2026</span></p>
<p><span class="hueco">Nombre de la persona (coordinación de primaria / dirección)</span><br>
<span class="hueco">Nombre del colegio y campus</span></p>
<p><strong>Asunto: propuesta de piloto gratuito de un juego para aprender las tablas de multiplicar</strong></p>
<p>Estimada <span class="hueco">maestra / maestro ________</span>:</p>
<p>Le escribo para poner a disposición del colegio <strong>Lumi y las tablas</strong>, un juego educativo en español para que niñas y niños de primaria aprendan las tablas del 1 al 9 con soltura. Es gratuito, no tiene publicidad y se abre desde un enlace, sin instalar nada.</p>
<p>Lo que creo que puede interesarle:</p>
<ul>
<li><strong>Enseña, no solo pregunta.</strong> Cada tabla se descubre con dibujos antes de practicarla; cuando alguien se equivoca, el juego explica por qué y vuelve a preguntar justo eso más adelante.</li>
<li><strong>Se ajusta a cada quien.</strong> Tiene tres niveles de acompañamiento, desde quien todavía está aprendiendo a contar en grupos hasta quien ya busca mejorar su tiempo.</li>
<li><strong>Cuida los datos.</strong> No pide cuentas, correos ni contraseñas. Lo que cada estudiante avanza se queda en el aparato donde juega; nada se envía a un servidor. El aviso de privacidad completo está en ${URL_}privacidad.html</li>
<li><strong>Sirve en el salón.</strong> La docente pone la tabla de la clase en todos los aparatos con un código QR, proyecta una competencia por equipos y ve en «Mi grupo» lo que cada estudiante ya domina y lo que le cuesta.</li>
<li><strong>Funciona en lo que ya tienen.</strong> Teléfono, tableta o computadora, y sigue funcionando sin internet después de la primera visita.</li>
</ul>
<p>Con la misma franqueza: el juego está terminado y revisado técnicamente, pero <strong>todavía no se ha probado de forma ordenada con niñas y niños</strong>. Por eso no le propongo adoptarlo, sino un piloto pequeño:</p>
<div class="caja">
<strong>Propuesta de piloto</strong>
<ul>
<li>Un grupo de 3.º de primaria, con su docente.</li>
<li>Diez sesiones de 10 a 15 minutos, una por día de clase, en dos semanas.</li>
<li>Al empezar y al terminar, 16 multiplicaciones (unos 3 minutos por estudiante) para comparar; no es examen.</li>
<li>Sin costo y sin compromiso. Lion Systems no recibe nombres: los resultados se comparten sin nombres y solo con permiso de las familias.</li>
<li>Al final, unas preguntas breves, por escrito, a la docente sobre qué funcionó y qué no.</li>
</ul>
</div>
<p>Si le parece, le envío por escrito el plan día por día y las hojas del piloto (permisos, asistencia, bitácora y cuestionario). Puede probarlo desde ahora en:</p>
<p class="url">${URL_}</p>
<p>Hay una presentación con un video de un minuto en:</p>
<p class="url">${URL_}presentacion.html</p>
<p>Lion Systems es una empresa mexicana de software. Este juego lo ofrecemos sin costo y sin fines de lucro.</p>
<p>Agradezco su tiempo y quedo a sus órdenes.</p>
<p>Atentamente,<br><br>
<span class="hueco">Nombre y apellidos</span><br>
<span class="hueco">Correo de contacto</span><br>
<span class="hueco">Relación con el colegio, si la hay (por ejemplo: madre/padre de familia)</span></p>
</section>

<section class="hoja">
<span class="borrador">BORRADOR PARA REVISIÓN</span>
<h1>Lumi y las tablas</h1>
<p class="sub">Hoja para docentes · las tablas del 1 al 9, paso a paso</p>
<div class="caja qr">${qr}
<div><strong>Para abrirlo</strong><br>Apunte la cámara al código o escriba la dirección:<br><span class="url">${URL_}</span><br>No se instala nada ni se crea cuenta.</div></div>

<h2>La primera vez (2 minutos)</h2>
<ol>
<li>Cada estudiante escribe su nombre de pila y elige un mundo.</li>
<li>Juega su primer nivel de La Aventura: los enemigos esperan hasta su primer acierto.</li>
<li>Al volver al inicio, «Seguir» le propone unas preguntas cortas que averiguan qué tablas ya sabe, para no empezar por ahí. El personaje y cómo quiere que le acompañen (<strong>Brote</strong>, <strong>Explora</strong> o <strong>Pro</strong>) se cambian en «Mi mundo y mi personaje».</li>
</ol>

<h2>Una sesión del piloto (10 a 15 minutos)</h2>
<table>
<tr><th>Momento</th><th>Qué se hace</th></tr>
<tr><td>Al empezar</td><td>La docente elige en «En clase» la tabla de la clase y el tiempo, y proyecta «Mostrar el código de la clase»: cada quien lo abre con la cámara.</td></tr>
<tr><td>10 a 12 min</td><td><strong>Expedición de hoy</strong>: dos paradas cortas que el juego elige para cada quien, empezando por la tabla de la clase. Quien termina sigue en el módulo Tablas.</td></tr>
<tr><td>Al cumplirse el tiempo</td><td>El juego deja terminar la partida y se despide solo.</td></tr>
</table>
<p>Los días 1 y 10, la medición de entrada y la de salida. El día 5, cada quien muestra su avance a «Mi grupo». Un día entre el 6 y el 8, una <strong>competencia por equipos</strong> proyectada: antes de que conteste el equipo, todas y todos escriben la respuesta en su cuaderno o pizarrita y la levantan.</p>

<h2>Para la docente</h2>
<ul>
<li><strong>«Para las personas adultas»</strong> (se mantiene presionado el botón un momento): muestra por estudiante qué tablas domina, cuáles le cuestan y cuáles confunde, y permite imprimir un informe.</li>
<li><strong>Varios estudiantes en un mismo aparato:</strong> cada quien tiene su mundo y su avance; se cambia con «¿Quién juega?».</li>
<li><strong>Guardar una copia:</strong> el avance vive en el aparato. Desde la misma pantalla se guarda una copia en un archivo y se recupera después.</li>
<li><strong>«En clase»</strong> (en esa misma pantalla): elija <strong>la tabla de la clase</strong> para que todo el grupo empiece por ella, y ponga una <strong>sesión de 10, 15 o 20 minutos</strong>; al cumplirse, el juego deja terminar la partida y se despide. Con varios aparatos, <strong>«Mostrar el código de la clase»</strong> lo pone en todos: usted proyecta el código QR y cada estudiante lo abre con la cámara.</li>
<li><strong>«Mi grupo»:</strong> para ver a todo el grupo en su aparato, cada estudiante abre «Mi avance», «Mi progreso» y «Mostrar mi avance a mi docente»; usted apunta su cámara al código QR y se suma a su lista, que se imprime. Sin internet ni cuentas.</li>
<li><strong>Para llevar a casa:</strong> de cada estudiante se imprime una hoja de práctica con las multiplicaciones que más le conviene repasar, una nota para la familia en lenguaje llano y, cuando ya se sabe una tabla, su diploma.</li>
<li><strong>Para conocerlo antes de la clase:</strong> en esa misma pantalla hay una ayuda breve y el botón «Ver un ejemplo ya avanzado», que abre un jardín ya avanzado sin tocar el de nadie.</li>
<li><strong>Para ver y oír mejor:</strong> en «Ajustes» hay letra grande y alto contraste, y se apagan la voz, los sonidos y las animaciones.</li>
</ul>

<h2>Lo que conviene saber</h2>
<ul>
<li>El avance completo <strong>no pasa de un aparato a otro</strong> (solo el resumen de «Mi grupo»): conviene que cada estudiante use siempre el mismo.</li>
<li>Si se borran los datos del navegador, se pierde el avance que no tenga copia.</li>
<li>La voz depende de cada aparato: pruébela antes, sin internet, en «Ajustes», «Probar la voz». Si no tiene voz en español, el juego funciona igual, en silencio.</li>
<li>Es un piloto: todavía no se ha probado de forma ordenada con niñas y niños. Sus observaciones son justo lo que se busca.</li>
</ul>

<h2>Qué nos ayudaría que observara</h2>
<ul>
<li>¿Dónde se atoran o preguntan «¿y ahora qué hago?»</li>
<li>¿Qué texto no entienden o no leen?</li>
<li>¿Quieren seguir cuando se acaba el tiempo?</li>
</ul>
<p>Guía docente, con el piloto de dos semanas al final: <span class="url">${URL_}docs/guia-docente.html</span></p>
<p>El juego y el programa de la SEP: <span class="url">${URL_}docs/programa-sep.html</span></p>
<p>Aviso de privacidad: <span class="url">${URL_}privacidad.html</span></p>
<p>Contacto, por escrito: <span class="hueco">nombre · correo de contacto</span></p>
</section>

<section class="hoja">
<span class="borrador">BORRADOR PARA REVISIÓN</span>
<h1>El juego en imágenes</h1>
<p class="sub">Tres pantallas del juego, en un teléfono. Hay un video de un minuto en ${URL_}presentacion.html</p>
<div class="capturas">
<figure><img src="../medios/captura-mundo.jpg" alt="El inicio del juego: un mundo con lugares que despiertan y la Expedición de hoy" width="390" height="780"><figcaption>El mundo, que despierta con cada tabla</figcaption></figure>
<figure><img src="../medios/captura-partida.jpg" alt="Una partida: tras un error, el juego explica por qué" width="390" height="780"><figcaption>Un error, explicado</figcaption></figure>
<figure><img src="../medios/captura-docente.jpg" alt="La pantalla para docentes: la tabla de la clase, la sesión con tiempo y la lista del grupo" width="390" height="780"><figcaption>La pantalla para docentes</figcaption></figure>
</div>
<p>Los nombres que aparecen en las imágenes son inventados.</p>
</section>
</body></html>`;
fs.writeFileSync(path.join(RAIZ, "docs/para-escuelas.html"), html);
console.log(html.length, qr.length);
