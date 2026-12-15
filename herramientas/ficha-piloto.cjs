// Arma docs/ficha-piloto.html: una sola hoja carta que resume el piloto de dos semanas,
// para adjuntarla a la carta a un colegio. Lleva el código QR del juego (js/qr.js) y
// dos capturas de la presentación (medios/pres-*.jpg).
//
//   node herramientas/ficha-piloto.cjs
const fs = require("fs"), vm = require("vm"), path = require("path");
const RAIZ = path.join(__dirname, "..");
const ctx = { TextEncoder }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(RAIZ, "js/qr.js"), "utf8") + "\nthis.svgQR = svgQR;", ctx);
const URL_ = "https://dleon55.github.io/jardin-magico-multiplicaciones/";
const qr = ctx.svgQR(URL_);
const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Lumi y las tablas · ficha del piloto de dos semanas</title>
<link rel="icon" href="../iconos/icono.svg" type="image/svg+xml">
<style>
:root{--tinta:#1f2937;--verde:#14532d;--verde2:#166534;--suave:#f0fdf4;--borde:#bbf7d0;--gris:#4b5563}
*{box-sizing:border-box}
body{margin:0;background:#e5e7eb;color:var(--tinta);font:14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
.hoja{background:#fff;max-width:816px;margin:16px auto;padding:36px 44px;box-shadow:0 1px 6px rgba(0,0,0,.15)}
.cabeza{display:flex;justify-content:space-between;gap:20px;align-items:center;border-bottom:3px solid var(--borde);padding-bottom:14px}
h1{font-size:28px;line-height:1.1;color:var(--verde);margin:0}
.lema{margin:4px 0 0;font-size:15px;font-weight:700;color:var(--verde2)}
.qr{text-align:center;flex:none}
.qr svg{width:104px;height:104px;display:block}
.qr span{display:block;font-size:11px;color:var(--gris);max-width:120px}
h2{font-size:16px;color:var(--verde);margin:16px 0 6px;text-transform:uppercase;letter-spacing:.04em}
p{margin:4px 0}
.columnas{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:22px}
.pasos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:6px 0 0;padding:0;list-style:none}
.pasos li{background:var(--suave);border:2px solid var(--borde);border-radius:10px;padding:8px 10px}
.pasos b{display:block;color:var(--verde)}
table{border-collapse:collapse;width:100%;margin:4px 0}
td,th{border:1px solid #d1d5db;padding:5px 7px;text-align:left;vertical-align:top}
th{background:var(--suave);width:22%;color:var(--verde)}
.capturas{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.capturas img{width:100%;aspect-ratio:390/560;object-fit:cover;object-position:top;border:1px solid #d1d5db;border-radius:8px;display:block}
.capturas figure{margin:0}
.capturas figcaption{font-size:11.5px;color:var(--gris);text-align:center}
.resultado{background:var(--verde);color:#fff;border-radius:10px;padding:10px 14px;margin-top:12px}
.resultado b{display:block;font-size:15px}
.sellos{display:flex;flex-wrap:wrap;gap:6px;list-style:none;padding:0;margin:8px 0 0}
.sellos li{border:1px solid var(--borde);background:var(--suave);border-radius:999px;padding:1px 9px;font-weight:700;font-size:12.5px}
.pie{margin-top:12px;border-top:1px solid #e5e7eb;padding-top:8px;font-size:12px;color:var(--gris)}
.url{font-family:ui-monospace,monospace;font-weight:700;word-break:break-all}
@media (max-width:640px){.hoja{padding:20px 16px;margin:0}.columnas,.pasos{grid-template-columns:minmax(0,1fr)}.cabeza{flex-direction:column;align-items:flex-start}}
@page{size:letter;margin:1.1cm 1.3cm}
@media print{body{background:#fff}.hoja{box-shadow:none;margin:0;max-width:none;padding:0}}
</style></head><body>
<main class="hoja">
<div class="cabeza">
  <div>
    <h1>Lumi y las tablas</h1>
    <p class="lema">Un piloto de dos semanas para 3.º de primaria, con medición de antes y después.</p>
    <ul class="sellos"><li>Gratis</li><li>Sin publicidad</li><li>Sin cuentas</li><li>Funciona sin internet</li><li>En español</li></ul>
  </div>
  <div class="qr">${qr}<span>Apunte la cámara para abrir el juego</span></div>
</div>

<div class="columnas">
<div>
  <h2>Qué es</h2>
  <p>Un juego para que niñas y niños se sepan las tablas de multiplicar de memoria. Se abre en el navegador de cualquier teléfono, tableta o computadora; no se instala nada y los datos se quedan en el aparato.</p>

  <h2>Cómo aprende</h2>
  <ul class="pasos">
    <li><b>1 · Descubrir</b>Cada tabla se entiende con dibujos antes de practicarla.</li>
    <li><b>2 · Practicar</b>Partidas cortas; al fallar, explica por qué y lo vuelve a preguntar.</li>
    <li><b>3 · Recordar</b>Cuenta como aprendida solo si se recuerda rápido en dos días distintos, sin la ayuda abierta.</li>
  </ul>

  <h2>El piloto, día por día</h2>
  <table>
    <tr><th>Día 1</th><td>Medición de entrada: 16 multiplicaciones, unos 3 minutos por estudiante.</td></tr>
    <tr><th>Días 2 a 4</th><td>Expedición diaria de 10 a 15 minutos, con la tabla de la clase.</td></tr>
    <tr><th>Día 5</th><td>Cada estudiante muestra su avance con un código QR: la lista del grupo.</td></tr>
    <tr><th>Días 6 a 8</th><td>Competencia por equipos, proyectada, cada equipo con su tabla.</td></tr>
    <tr><th>Día 9</th><td>Expedición y práctica libre.</td></tr>
    <tr><th>Día 10</th><td>Medición de salida: las mismas 16, volteadas y en otro orden. Si se repite, cuenta la primera.</td></tr>
  </table>
</div>
<div>
  <h2>Así se ve</h2>
  <div class="capturas">
    <figure><img src="../medios/pres-descubrir.jpg" alt="Descubrir la tabla del 7 con filas de puntos."><figcaption>Descubrir</figcaption></figure>
    <figure><img src="../medios/pres-huerto.jpg" alt="Mi huerto con los pasos de cada tabla."><figcaption>Recordar</figcaption></figure>
  </div>
  <div class="resultado"><b>Lo que se lleva la escuela</b>Una tabla imprimible del grupo con lo que cada estudiante respondía bien al empezar y al terminar, y en cuántos segundos.</div>
  <h2>Qué se necesita</h2>
  <p>Aparatos con navegador (uno por estudiante o compartidos), 10 a 15 minutos diarios y, si hay, un proyector. Cada estudiante, siempre con su mismo jardín en el mismo aparato. Antes del día 1, probar la voz sin internet. La guía docente trae el plan completo.</p>
</div>
</div>

<p class="pie">Juego: <span class="url">${URL_}</span> · Guía docente y presentación en la misma dirección. Un proyecto de Lion Systems.</p>
</main>
</body></html>
`;
fs.writeFileSync(path.join(RAIZ, "docs/ficha-piloto.html"), html);
console.log("docs/ficha-piloto.html");
