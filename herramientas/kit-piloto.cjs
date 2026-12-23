// Arma docs/kit-piloto.html: las hojas en papel del piloto de dos semanas (7 al 20 de enero
// de 2027), listas para imprimir en carta. Cada hoja cabe en una página (la asistencia, en dos)
// y lo comprueba pruebas/kit-piloto.spec.mjs.
//
// Decisión del kit: Lion Systems no recibe nombres ni copias del juego. La docente entrega por
// escrito la bitácora (con sus hojas de observación), el cuestionario y una tabla sin nombres,
// con el número de lista, solo de quienes tienen el permiso de su familia y dijeron que sí.
//
// Lo amarillo se escribe en la pantalla antes de imprimir (no se guarda al cerrar la página);
// lo que se cambia deja de verse amarillo en el papel. No pide nada a otros sitios.
//
//   node herramientas/kit-piloto.cjs
const fs = require("fs"), path = require("path");
const RAIZ = path.join(__dirname, "..");

// --- Piezas ---

const slug = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** Un hueco amarillo que se llena en la pantalla. Los que comparten «campo» se llenan juntos. */
const h = (texto, { etiqueta = texto, campo = slug(etiqueta) } = {}) =>
  `<span class="hueco" contenteditable="true" role="textbox" spellcheck="false" data-campo="${campo}" aria-label="Por llenar: ${etiqueta}">${texto}</span>`;
const GRUPO = h("grado y grupo, por ejemplo 3.º A", { campo: "grupo" });
const CORREO = h("correo de contacto de Lion Systems", { campo: "correo" });
const ESCUELA = h("Nombre de la escuela", { campo: "escuela" });
const DOCENTE = h("Nombre de la docente", { campo: "docente" });
const BORRADO_LION = h("fecha de borrado en Lion Systems", { campo: "borrado-lion" });
const BORRADO_SALON = h("fecha de borrado en el salón, por ejemplo al terminar el curso", { etiqueta: "fecha de borrado en el salón", campo: "borrado-salon" });
const ENTREGA = h("fecha límite de entrega", { campo: "fecha-entrega" });
const VERSION = h("versión del 3 de enero", { etiqueta: "versión del juego para el piloto", campo: "version" });

const PIE = `<p class="pie">Lumi y las tablas · Kit del piloto · Lion Systems · sin costo y sin fines de lucro</p>`;
const borrador = (texto) => `<p class="borrador">BORRADOR · ${texto}</p>`;
const hoja = (id, clase, titulo, cuerpo) =>
  `<section class="hoja ${clase}" id="${id}" aria-labelledby="t-${id}">\n${cuerpo.replace("<h2", `<h2 id="t-${id}"`)}\n${clase.includes("varias") ? "" : PIE}\n</section>`;

/** Caritas dibujadas (se imprimen igual en blanco y negro, sin depender de los emojis del aparato). */
const BOCAS = { contenta: "M7.5 14q4.5 4 9 0", regular: "M7.5 15.5h9", triste: "M7.5 17q4.5-4 9 0" };
const NOMBRES = { contenta: "contenta", regular: "ni contenta ni triste", triste: "triste" };
const carita = (tipo, conNombre = true) =>
  `<svg class="carita" viewBox="0 0 24 24" ${conNombre ? `role="img" aria-label="carita ${NOMBRES[tipo]}"` : `aria-hidden="true"`} focusable="false"><circle cx="12" cy="12" r="10.4" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="8.6" cy="9.4" r="1.35" fill="currentColor"/><circle cx="15.4" cy="9.4" r="1.35" fill="currentColor"/><path d="${BOCAS[tipo]}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;
const TRES = ["contenta", "regular", "triste"];

const DIAS = [["1", "jue 7"], ["2", "vie 8"], ["3", "lun 11"], ["4", "mar 12"], ["5", "mié 13"], ["6", "jue 14"], ["7", "vie 15"], ["8", "lun 18"], ["9", "mar 19"], ["10", "mié 20"]];

// --- 1. Oficio a la dirección ---

const oficio = hoja("oficio", "texto", "Oficio a la dirección", `
${borrador("Para Lion Systems: llenar lo amarillo, revisar y firmar. Va primero: los avisos a las familias se reparten solo cuando la dirección ya respondió que sí.")}
<p class="derecha">${h("Lugar")}, a ${h("fecha del oficio")}</p>
<p>${h("Nombre de quien dirige la escuela")}, ${h("cargo", { etiqueta: "cargo de quien dirige" })}<br>${ESCUELA} · Presente</p>
<h2 class="asunto">Asunto: autorización para un piloto de «Lumi y las tablas» con el grupo ${GRUPO}</h2>
<p>Lion Systems, empresa mexicana de software, hace «Lumi y las tablas», un juego web gratuito y sin fines de lucro para aprender las tablas del 1 al 9 en primaria. Le solicitamos su autorización para probarlo dos semanas con ese grupo y su docente, ${DOCENTE}, para saber si ayuda y qué debemos mejorar.</p>
<h3>Fechas y quién hace qué</h3>
<p>Del jueves 7 al miércoles 20 de enero de 2027, 10 sesiones de 10 a 15 minutos, una por día de clase. El primer y el último día, cada estudiante contesta en el juego 16 multiplicaciones (unos 3 minutos; quien falte el último día, el 21 de enero). Entre los días 6 y 8 hay una competencia por equipos. La medición no es examen ni se usa para calificar. Si la escuela lo desea, se repite hacia el 10 de febrero.</p>
<ul>
<li><strong>La docente</strong> dedica de 10 a 15 minutos de clase al día; los días 1 y 10 pueden tomar más si los aparatos se comparten (unos 3 minutos de medición por estudiante). Fuera de clase: preparar los aparatos antes del día 1, repartir y juntar los talones, juntar el avance del grupo los días 5 y 10, armar la tabla sin nombres y contestar un cuestionario final. Calculamos ${h("horas", { etiqueta: "horas de trabajo de la docente" })} en total; la bitácora anota los minutos reales.</li>
<li><strong>La persona observadora</strong> que usted designe acompaña las sesiones que pueda (sobre todo los días 1, 5, 10 y el de la competencia) y anota en la bitácora, sin nombres, minutos, fallas y participación. Si no la hay, la docente la llena sola.</li>
</ul>
<h3>Datos de niñas y niños</h3>
<p>El juego no tiene cuentas: el avance de cada estudiante queda en su aparato, y la lista del grupo, con nombres, en el de la docente y en las copias que ella guarde. Al terminar, la docente borra los avances de los aparatos del salón. Lion Systems no recibe nombres ni copias del juego. Si usted lo autoriza, la docente nos entrega la bitácora (con sus hojas de observación), el cuestionario y una tabla de resultados con el número de lista en lugar del nombre, solo de quienes tengan el permiso escrito de su familia y hayan aceptado medir; quien no lo tenga juega igual. Ese permiso se pide con un aviso a las familias en cuanto usted autorice el piloto. Usamos esos datos solo para evaluar y mejorar el juego, los borramos a más tardar el ${BORRADO_LION} y, si publicamos algo, irá en conjunto, sin el nombre de la escuela ni de nadie. Antes de medir, la docente lee al grupo un guion: cualquiera puede decir que no o parar, sin dar razones y sin consecuencias. No se toman fotos, video ni audio.</p>
<p><strong>Sin costo y por escrito.</strong> No tiene costo para la escuela ni para las familias: se usan los aparatos con navegador del grupo y, si lo hay, un proyector. Las hojas del piloto (avisos para las familias, guion, asistencia, bitácora y cuestionario) ${h("las entrega impresas Lion Systems", { etiqueta: "quién imprime las hojas", campo: "imprime" })}. Toda la comunicación es por escrito, al correo ${CORREO}. A más tardar dos semanas después de recibir la bitácora, el cuestionario y la tabla, entregaremos a la dirección y a la docente un informe breve por escrito con los resultados del grupo en conjunto, sin nombres ni números de lista. Si se hace la medición de febrero, sus resultados irán en una hoja aparte.</p>
<p>Atentamente,</p>
<p class="firma">${h("Nombre de quien firma")}, ${h("cargo", { etiqueta: "cargo de quien firma" })}, Lion Systems</p>
<div class="caja respuesta">
<p><strong>Respuesta de la dirección</strong> (marque una casilla en cada renglón)</p>
<ul class="casillas">
<li>El piloto con el grupo: ☐ Sí lo autorizo · ☐ No lo autorizo</li>
<li>Que la docente entregue a Lion Systems la bitácora (con sus hojas de observación), el cuestionario y la tabla sin nombres: ☐ Sí · ☐ No</li>
<li>Medición de febrero, hacia el 10 de febrero: ☐ Sí · ☐ No</li>
<li>Persona observadora: ☐ Sí, la designa la dirección · ☐ No habrá</li>
</ul>
<p class="firma">Nombre, firma y sello de quien dirige · Fecha</p>
</div>`);

// --- 2. Aviso a las familias, con talón ---

const aviso = hoja("aviso-familias", "texto", "Aviso a las familias", `
${borrador("Se reparte solo cuando la dirección ya respondió que sí en el oficio. Una hoja por familia: el aviso se queda en casa y el talón regresa a la escuela. Si se reparte al volver del receso, la fecha límite del talón es, como mínimo, el día siguiente, y la medición de entrada pasa al día 2. Si la dirección no autorizó la entrega de resultados, quite «Qué recibe Lion Systems», el talón y la frase «En este piloto, Lion Systems solo recibe…»; en el guion no lea «Si tu familia dio permiso…» y no use «Cómo entregar los resultados».")}
<h2>«Lumi y las tablas» en el salón de su hija o hijo</h2>
<p class="sub">Aviso para las familias · ${ESCUELA} · Grupo ${GRUPO}</p>
<p>Estimada familia: con autorización de la dirección, del jueves 7 al miércoles 20 de enero de 2027 el grupo usará «Lumi y las tablas» en 10 sesiones de clase de 10 a 15 minutos, una por día. Es un juego web gratuito y sin publicidad para aprender las tablas del 1 al 9. Lo hace sin fines de lucro Lion Systems, empresa mexicana de software, que quiere saber si ayuda y qué mejorar.</p>
<ul>
<li><strong>Qué se mide.</strong> El primer y el último día (y quizá otra vez hacia el 10 de febrero, para ver qué se recuerda), cada quien contesta en el juego 16 multiplicaciones (unos 3 minutos). No es examen ni cuenta para la calificación, y quien contesta no ve su resultado. Quien no quiera hacerlo, o quiera parar, lo dice sin dar razones, juega igual y no pasa nada.</li>
<li><strong>Los datos.</strong> El juego no pide cuentas ni correos. El avance de cada quien se guarda en el aparato donde juega. La docente junta el del grupo, con nombres, en el suyo y en las copias que guarde, y nada de eso se envía a Lion Systems. En algunos navegadores, la voz que lee en voz alta viene de un servicio en línea que recibe el texto, como el nombre. Al terminar, la docente borra los avances de los aparatos del salón a más tardar el ${BORRADO_SALON}.</li>
<li><strong>Qué recibe Lion Systems.</strong> Solo si usted lo autoriza, la docente le entrega por escrito las mediciones y el avance de su hija o hijo, sin nombre y con su número de lista. Lion Systems los usa solo para saber si el juego ayuda y mejorarlo; si publica algo, va en conjunto, sin el nombre de la escuela, del grupo ni de nadie, y los borra a más tardar el ${BORRADO_LION}. Si después cambia de opinión, avísele por escrito a la docente: sus resultados no se incluyen y, si ya se entregaron, Lion Systems los borra. Las notas de cada sesión tampoco llevan nombres. No se toman fotos, video ni audio de niñas y niños.</li>
<li><strong>En casa, si quieren:</strong> ${h("enlace o código QR del juego")}. Se abre en el navegador, sin instalar nada. Si es otro aparato, lo jugado en casa se queda en él, aparte de lo del salón. El día 10, la docente preguntará al grupo, sin anotar nombres, cuántas niñas y niños jugaron en casa.</li>
</ul>
<p>Dudas sobre la clase: en un recado a la docente. Dudas sobre los datos: al correo ${CORREO}. El aviso de privacidad del juego (${h("enlace del aviso de privacidad")}) explica que el juego no envía nada a Lion Systems. En este piloto, Lion Systems solo recibe lo que usted autorice en el talón, y se lo entrega la docente por escrito.</p>
<p>${DOCENTE}, docente del grupo</p>
<div class="talon">
<p class="recorte">Recorte por la línea punteada y devuelva solo esta parte. La de arriba es para usted.</p>
<h3>Talón · devuélvalo a la docente</h3>
<p><strong>A más tardar el ${h("fecha límite del talón")}.</strong> Piloto del 7 al 20 de enero de 2027 y, si se hace, la medición de febrero. Este talón se queda en la escuela; no se envía a Lion Systems. Sin talón firmado, los resultados no se incluyen. Si después cambia de opinión, avise por escrito a la docente y sus resultados se quitan.</p>
<p class="renglon">Nombre de la niña o el niño: _________________________________________________</p>
<p class="renglon">Grupo: ______________ Número de lista (si no lo sabe, lo anota la docente): ________</p>
<p>Marque una sola casilla:</p>
<ul class="casillas">
<li>☐ <strong>Sí autorizo</strong> que las mediciones y el avance en el juego de mi hija o hijo se incluyan, sin su nombre y con su número de lista, en los resultados que la docente entrega por escrito a Lion Systems.</li>
<li>☐ <strong>No autorizo</strong> que se incluyan. Mi hija o hijo juega igual en clase y sus resultados no se incluyen.</li>
</ul>
<p class="firma">Nombre y firma de la madre, el padre, la tutora o el tutor · Fecha</p>
</div>`);

// --- 3. Guion de asentimiento ---

const asentimiento = hoja("asentimiento", "texto", "Guion para el grupo", `
${borrador("Para la docente. Se lee en voz alta, con calma, a todo el grupo, también a quien no tiene el permiso de su familia.")}
<h2>Antes de medir: lo que se le dice al grupo</h2>
<p class="sub">Día 1, al empezar la sesión y antes de abrir el juego · unos 2 minutos · a todo el grupo, también a quien no tiene el permiso de su familia. A quien faltó ese día, se le lee antes de su medición.</p>
<div class="caja guion">
<p>Hoy empezamos algo nuevo: durante dos semanas, un ratito cada día, vamos a jugar «Lumi y las tablas», un juego para aprender las tablas de multiplicar.</p>
<p>Primero, cada quien escribe en el juego solo su nombre, sin apellidos, elige su mundo y juega un primer nivel. Después, contesta 16 multiplicaciones: tarda como 3 minutos. En dos semanas las contestamos otra vez, para ver si el juego te ayudó. Si tu familia dio permiso, se lo contamos, sin tu nombre, a quienes hicieron el juego, para que lo mejoren. Si algo no se entiende, la culpa es del juego, no tuya.</p>
<p>No es un examen y no cuenta para la calificación. Al terminar, el juego no te dice cuántas te salieron, y el grupo tampoco lo va a saber. Yo sí lo voy a ver, para saber cómo ayudarte. Si no sabes una, toca «No la sé» y sigue. Está bien no saberla: para eso vamos a jugar.</p>
<p>No tienes que hacerlo si no quieres. Puedes decir que no, o parar cuando quieras: levanta la mano o toca «Salir». No tienes que decir por qué, nadie se va a enojar y vas a jugar igual. Si dices que no, lo tuyo no se le cuenta a nadie fuera del salón.</p>
<p>Nadie les va a tomar fotos ni video, ni grabar su voz. <em>(Solo si hay persona observadora:)</em> Algunos días nos va a acompañar ${h("nombre de la persona observadora")}; viene a ver cómo funciona el juego, no a calificar a nadie.</p>
<p>¿Quién tiene una pregunta? Pueden preguntarme ahora o cualquier otro día.</p>
</div>
<h3>Si alguien no quiere o para</h3>
<ul>
<li>No se le insiste ni se le pregunta por qué: juega en su mundo, como el resto del grupo.</li>
<li><strong>Quien dice que no, o empieza y para, no entra en la tabla para Lion Systems</strong>, aunque su familia haya dado permiso. En «Asistencia y mediciones», en su número de lista, escriba NQ (no quiso) o P (empezó y paró) en «Entrada», y N en «Asentimiento». No anote el motivo.</li>
<li>Con «Salir» no se guarda nada y su tarjeta sigue diciendo «Hacer la medición de entrada». Si otro día la pide, que la haga antes de jugar ese día: anote la fecha en «Entrada» y cambie a S. Si ya jugó dos días o más, su entrada ya no es el punto de partida: la fecha lo dice y se informa aparte.</li>
<li><strong>La tarjeta muestra resultados.</strong> En «Para las personas adultas», arriba del botón se ve el resultado de la entrada; en un aparato compartido, también el de las demás personas. Primero, sin abrir esa pantalla, pregúntele en voz baja: «¿Quieres hacerla ahora?». Si dice que no o duda, no insista y anote NQ. Si dice que sí, abra usted esa pantalla sin que nadie mire, toque el botón y entréguele el aparato ya en la primera pregunta.</li>
<li>No se le dice al grupo quién tiene el permiso de su familia: todas y todos hacen lo mismo.</li>
</ul>
<h3>Días 10 y 11 (y febrero, si se mide otra vez), antes de la medición de salida</h3>
<div class="caja guion">
<p>Hoy contestamos otra vez las 16 multiplicaciones, como el primer día. Tampoco es examen ni cuenta para la calificación. Si no quieres hacerlo, o quieres parar, levanta la mano o toca «Salir». No tienes que decir por qué, nadie se va a enojar y vas a jugar igual.</p>
</div>
<p class="nota-pie">Días 10 y 11: quien diga que no o pare, NQ o P en «Salida» y, si no la pide después, N en «Asentimiento». En febrero: NQ o P en la columna «Febrero»; lo de enero no cambia. En febrero, si ya tenía salida, el juego pide confirmar y muestra la salida anterior: toque «Sí, empezar» sin que nadie mire; si no tenía, empieza al primer toque y se anota en «Febrero», no como salida. La tarjeta de quien no tiene medición de entrada ofrece «Hacer la medición de entrada», no la de salida: ese día no se hace; en «Salida» escriba «sin entrada».</p>`);

// --- 4. Lista del día 0 ---

const dia0 = hoja("dia-0", "registro", "Lista del día 0", `
${borrador("Para la docente y quien le ayude. Después del 3 de enero (cuando la versión del juego ya no cambia) y antes del día 1.")}
<h2>Lista del día 0</h2>
<p class="sub">Preparar los aparatos antes del jueves 7 de enero · Juego: ${h("dirección del juego")} · Versión para el piloto: ${VERSION} (la escribe Lion Systems; cópiela en la bitácora)</p>
<h3>En cada aparato, también el de la docente</h3>
<ul class="casillas">
<li>☐ Cargado la noche anterior, con su cargador a la mano y una etiqueta con su número (Aparato 1, 2, 3…) para la bitácora y la asistencia.</li>
<li>☐ Con buena red, abrir el juego y esperar a que desaparezca «Preparando a Lumi…» y salga Lumi con «¡Hola! Soy Lumi». Dejarlo abierto un minuto. En los de estudiantes, no tocar «Saltar» ni «Seguir»: la bienvenida es para cada quien, el día 1.</li>
<li>☐ Apagar el wifi, cerrar el juego y volver a abrirlo: si abre, ya funciona sin internet.</li>
<li>☐ Al pie de «Para las personas adultas», «Versión del juego» igual a la de arriba. Si no, volver al inicio y revisar otra vez; si sigue distinta, avisar por escrito.</li>
<li>☐ Todavía sin wifi y con volumen alto: «Ajustes» › «Probar la voz» debe decir «¡Hola! Soy Lumi.». Si no se oye, el juego funciona igual, sin voz. Si solo se oye con wifi, es una voz en línea del navegador, que recibe lo que lee (como el saludo con el nombre); si no se quiere, apague «Voz» en «Ajustes». Aparatos sin voz: ____________</li>
<li>☐ «Ajustes» › «Música» hasta que diga «No». No mover «Volumen de la música»: subirlo la vuelve a encender. Audífonos, si hay; si no, volumen bajo.</li>
</ul>
<h3>iPad o iPhone</h3>
<ul class="casillas">
<li>☐ En todos, también el de la docente: el juego siempre en Safari, sin instalarlo (sin «Agregar a Inicio»), aunque «Cuidar el progreso» diga «En iPad o iPhone, instala el juego», y con Safari como navegador predeterminado. La cámara abre ahí el código de la clase y los de «Mi grupo»; otro navegador, o un juego instalado, guarda en otro lugar y pediría el nombre otra vez.</li>
<li>☐ En Ajustes › Apps › Safari (en versiones anteriores, Ajustes › Safari) › «Descargas»: elegir «En mi iPad» (o «En mi iPhone»), no «iCloud Drive». Así la tabla y las copias, que llevan nombres, no suben a la nube.</li>
<li>☐ Si habrá medición en febrero y el juego se usa en Safari sin instalar: del 21 de enero a esa fecha, abrirlo en cada aparato al menos una vez por semana (Safari borra lo guardado si el sitio pasa 7 días sin abrirse). Si aun así se borró: «Para las personas adultas» › «Cuidar el progreso» › «Recuperar una copia», con la copia del día 10.</li>
</ul>
<h3>Quién juega</h3>
<ul class="casillas">
<li>☐ Un aparato por estudiante, siempre el mismo. Si se comparte, cada quien con su nombre en «¿Quién juega?» y en el mismo aparato todos los días: las dos mediciones, en el mismo aparato y con el mismo nombre.</li>
<li>☐ Cada quien escribe solo su nombre de pila o un apodo que la docente reconozca, sin apellidos: el nombre viaja en el código QR, en la copia y en la tabla. Si se repite en el grupo, con inicial: «Sofía M.», «Sofía R.».</li>
</ul>
<h3>La docente y la clase</h3>
<ul class="casillas">
<li>☐ Talones: pase S, N o NV a «Asistencia y mediciones». Si los avisos se repartieron al volver del receso, la medición de entrada es el día 2.</li>
<li>☐ En su aparato (en este sí se puede tocar «Saltar»): «Para las personas adultas» (mantener presionado) › «Mi grupo» › «Grupo en uso»: escribir el grupo, por ejemplo 3.º A.</li>
<li>☐ Cada día, al empezar: en su aparato, «En clase» › la tabla de la clase (se queda puesta; tabla: ______) y después «10 min» o «15 min» (el tiempo no se guarda de un día a otro). Luego, «Mostrar el código de la clase»: cada aparato lo abre con la cámara y queda con esa tabla y ese tiempo, que empieza a contar al abrirlo. Si en un aparato el código no deja la clase puesta, póngala a mano en su «En clase», o elija «Sin límite» y lleve el tiempo con un reloj. Si proyecta desde su aparato, quite la imagen antes de entrar a «Para las personas adultas» y no la vuelva a poner hasta salir de ahí: aun con el código en grande, detrás y al cerrarlo se ven nombres y mediciones. Esos días, los aparatos leen el código directo de su pantalla.</li>
<li>☐ Días 5, 10 y 11 (si hay salidas pendientes), mientras junta avances: «Para las personas adultas» › «Ayuda y ajustes» › «Cómo se ve el inicio» › «Pedir mantener presionado» en «No», para que cada avance entre directo a «Mi grupo». Al terminar, otra vez en «Sí».</li>
<li>☐ «Cuidar el progreso» › «Guardar una copia»: en cada aparato de estudiantes, los días 1, 5 y 10; en el de la docente, los días 5, 10 y 11. Lleva nombres: se queda en la escuela.</li>
</ul>
<p class="nota-pie">Si entre el 7 y el 20 de enero Lion Systems publica un arreglo, lo avisa por escrito a ${h("medio de aviso acordado con la escuela")}, con la versión nueva: ese día, abra el juego con red en cada aparato y vuelva al inicio para que se ponga al día. Dudas, por escrito, a ${CORREO}.</p>`);

// --- 5. Asistencia y mediciones (dos páginas) ---

const RENGLONES = [[1, 19], [20, 44]];
const cabezaAsistencia = `<colgroup><col class="c-num"><col class="c-ap"><col class="c-per"><col class="c-asen">${DIAS.map(() => `<col class="c-dia">`).join("")}<col class="c-med"><col class="c-med"><col class="c-feb"><col class="c-apoyo"></colgroup>
<thead><tr><th scope="col">N.º</th><th scope="col">Apa&shy;rato</th><th scope="col">Per&shy;miso</th><th scope="col">Asenti&shy;miento</th>${DIAS.map(([n, d]) => `<th scope="col" class="dia">${n}<br>${d}</th>`).join("")}<th scope="col">Entrada</th><th scope="col">Salida</th><th scope="col">Febrero: fecha y bien de 16</th><th scope="col">Apoyo que usa</th></tr></thead>`;
const tablaAsistencia = ([desde, hasta]) => `<div class="tabla" tabindex="0" role="region" aria-label="Asistencia y mediciones, renglones ${desde} a ${hasta} (se desliza de lado)">
<table class="tabla-registro asistencia">${cabezaAsistencia}
<tbody>${Array.from({ length: hasta - desde + 1 }, (_, i) => `<tr><th scope="row">${desde + i}</th>${"<td></td>".repeat(17)}</tr>`).join("\n")}</tbody>
</table></div>`;

const asistencia = hoja("asistencia", "registro varias", "Asistencia y mediciones", `
<div class="parte">
${borrador("Para la docente. Sin nombres: solo el número de lista. Esta hoja se queda en la escuela. Son dos páginas.")}
<h2>Asistencia y mediciones</h2>
<p class="sub">Grupo ${GRUPO} · Del 7 al 20 de enero de 2027 · Renglones ${RENGLONES[0][0]} a ${RENGLONES[0][1]} (del ${RENGLONES[1][0]} al ${RENGLONES[1][1]}, en la página siguiente)</p>
<div class="claves">
<p><strong>Permiso de la familia:</strong> S (sí), N (no) o NV (el talón no volvió). Si llega después, escriba lo que diga y la fecha. Si una familia retira el permiso, cambie a N: sus resultados ya no se incluyen (si ya se mandaron, vea «Cómo entregar…»).</p>
<p><strong>Asentimiento:</strong> S si hizo la medición de entrada porque quiso, después de oír el guion. N si dijo que no a una medición, o paró, y no la pidió después. Nadie tiene que dar razones.</p>
<p><strong>Días:</strong> ✓ vino y jugó · F faltó · — vino y no jugó (el porqué, en la bitácora, sin decir quién: por ejemplo, «2 sin aparato»).</p>
<p><strong>Entrada y Salida:</strong> la fecha, o NQ (no quiso), P (empezó y paró) o «sin entrada» (no hizo la de entrada: no se le hace la de salida). Entrada, el día 1 (o el 2, si los talones tardan); quien falte, el primer día que regrese, antes de jugar. Salida, el día 10 (o el 11, si faltó). Si al tocarla el juego pide confirmar, la entrada fue hace menos de 7 días: anótelo junto a la fecha. Si su avance se sumó a «Mi grupo» sin cámara, escriba también cuántas de 16 salieron bien (de su tarjeta): sin cámara, la medición no llega a la tabla.</p>
<p><strong>Febrero</strong> (opcional, hacia el 10 de febrero): con «Repetir la medición de salida». No llega a «Mi grupo»: copie de su tarjeta la fecha y cuántas de 16 («La de salida se repitió…»). Si no tenía salida, su tarjeta dirá «Medición de salida (fecha)…»: anótela aquí, no como salida.</p>
<p><strong>Apoyo que usa</strong> (letras; sin diagnósticos): LG «Letra grande» · AC «Alto contraste» · MM «Menos movimiento» · VD «Velocidad» (de la voz) en «Despacio» (estos cuatro, de «Ajustes», valen para todo el aparato) · SP «Sin prisa» (en La Aventura) · BR Brote · DE escribe con el dedo (el botón dice «Mejor con teclas») · OV toca la bocina junto a la pregunta para oírla otra vez.</p>
</div>
${tablaAsistencia(RENGLONES[0])}
${PIE}
</div>
<div class="parte salto">
<h3>Asistencia y mediciones (continuación)</h3>
<p class="sub">Grupo ${GRUPO} · Renglones ${RENGLONES[1][0]} a ${RENGLONES[1][1]} (si hacen falta más, siga en otra hoja igual). Las claves están en la página anterior.</p>
${tablaAsistencia(RENGLONES[1])}
<p class="nota-pie">Para la tabla de resultados que se entrega por escrito solo pasan los números de lista con S en «Permiso de la familia» y en «Asentimiento». De esta hoja se copian a esa tabla, por número de lista, las fechas de entrada y salida, lo de febrero y las de 16 de quien se sumó sin cámara. Esta hoja no se entrega: se queda en la escuela.</p>
${PIE}
</div>`);

// --- 6. Bitácora ---

const bitacora = hoja("bitacora", "registro", "Bitácora del piloto", `
${borrador("La llena la persona observadora o, si no hay, la docente: un renglón por día, al terminar la sesión. Esta hoja se entrega: sin nombres, números de lista ni nada que permita saber de qué niña o niño se habla.")}
<h2>Bitácora del piloto</h2>
<p class="sub">Grupo ${GRUPO} · Estudiantes en la lista: ______ · Con permiso de su familia: ______ · De esas niñas y niños, con N en asentimiento: ______ · La llena: ☐ la persona observadora ☐ la docente<br><strong>Se entrega a Lion Systems: sin nombres ni números de lista.</strong> Para hablar de alguien: «una persona», «2 sin aparato».</p>
<div class="caja">
<p><strong>Versión del juego:</strong> ${VERSION} · <strong>Arreglos publicados</strong> (si le avisan de uno): fecha ________ versión ______________ · fecha ________ versión ______________</p>
<p><strong>Lista del día 0</strong> (fecha ________): aparatos listos ____ de ____ · no abrieron sin internet (número): ________ · sin voz (número): ________ · minutos que tomó: ______</p>
</div>
<p><strong>Qué se hizo</strong> (letras): E Expedición de hoy · T tabla de la clase, con su número (T7) · C competencia por equipos · M medición · G avances a «Mi grupo» · L lo que cada quien quiera. <strong>Minutos de juego:</strong> desde que empiezan a jugar hasta que terminan, sin contar la medición ni juntar avances. <strong>Minutos extra de la docente:</strong> todo lo que no es jugar, en clase o fuera de ella: preparar, medir, juntar avances, copias y la tabla. <strong>Voz:</strong> S se oyó · EP en parte · N no.</p>
<div class="tabla" tabindex="0" role="region" aria-label="Bitácora, un renglón por día (se desliza de lado)">
<table class="tabla-registro bitacora">
<colgroup><col class="b-dia"><col class="b-min"><col class="b-jug"><col class="b-ap"><col class="b-voz"><col class="b-que"><col class="b-min"><col></colgroup>
<thead><tr><th scope="col">Día y fecha</th><th scope="col">Minutos de juego</th><th scope="col">Jugaron, de presentes</th><th scope="col">Aparatos que fallaron (número) y qué pasó</th><th scope="col">Voz</th><th scope="col">Qué se hizo</th><th scope="col">Minutos extra de la docente</th><th scope="col">Observaciones</th></tr></thead>
<tbody>${DIAS.map(([n, d]) => `<tr><th scope="row">${n} · ${d} ene</th><td></td><td class="de">___ de ___</td><td></td><td></td><td></td><td></td><td></td></tr>`).join("\n")}</tbody>
</table></div>
<p>Día 11 (jue 21 ene), salidas pendientes: ¿cuántas? ______ ¿minutos? ______ · Día 10: ¿cuántas niñas y niños dicen que jugaron en casa? ____ de ____ · Si una fecha cambia, táchela y escriba la real; si no cabe, siga al reverso con el número de día.</p>
<p><strong>Apoyos en el grupo</strong> (cuántas personas, de «Asistencia y mediciones»): LG ____ AC ____ MM ____ VD ____ SP ____ BR ____ DE ____ OV ____</p>
<h3>Criterios del piloto, escritos antes de empezar</h3>
<p class="sub">Acordados el ____________, antes del día 1. Dicen si el piloto se puede hacer así en un salón.</p>
<ul class="criterios">
<li><strong>Mediciones:</strong> 90 % o más de quienes tienen permiso de su familia hacen la de entrada y la de salida.</li>
<li><strong>Tiempo:</strong> los minutos de juego quedan entre 10 y 15 por sesión; se informa cuántas sesiones quedaron fuera.</li>
<li><strong>Aparatos:</strong> todos pasan la Lista del día 0; se informa cuántos fallaron, qué días y cuántas sesiones se perdieron por eso.</li>
<li><strong>Tiempo extra de la docente:</strong> se suman los minutos de la columna; juntar «Mi grupo» toma menos de 10 minutos los días 5 y 10.</li>
<li><strong>Antes y después:</strong> se informa de forma descriptiva: cuántas de 16 salieron bien al empezar y al terminar, y cuántos días practicó cada quien. Se responde eligiendo entre 4 opciones (o «No la sé»): al azar saldrían unas 4 de 16. La salida y la de febrero llevan las mismas 16, volteadas y en otro orden. No prueba que el juego cause el cambio: no hay otro grupo para comparar, y en esas semanas también cuentan las clases y la práctica en casa.</li>
</ul>
<p class="nota-pie">Se entrega con sus dos hojas de observación, que llevan arriba sus propias metas.</p>`);

// --- 7. Observación de la competencia ---

const preguntas = Array.from({ length: 8 }, (_, i) => `<tr><th scope="row">${i + 1}</th><td></td><td></td><th scope="row">${i + 9}</th><td></td><td></td></tr>`).join("\n");
const competencia = hoja("observacion-competencia", "registro", "Observación de la competencia", `
${borrador("Para la persona observadora o la docente. Un día entre el 6 y el 8. Sin nombres, fotos, video ni audio. Esta hoja es parte de la bitácora: se entrega con ella.")}
<h2>Observación de la competencia por equipos</h2>
<p class="sub">Es parte de la bitácora y se entrega con ella: sin nombres ni números de lista. Sin fotos, video ni audio.</p>
<div class="caja"><p><strong>La regla de las pizarras.</strong> Antes de que conteste el equipo en turno, todas y todos escriben la respuesta en su cuaderno o pizarrita y la levantan. Después, el equipo en turno dice su respuesta en voz alta y quien proyecta la toca.</p>
<p><strong>Metas, escritas antes de empezar:</strong> pizarras en alto (T) en 90 % o más de las preguntas · 3 de 3 lecturas bien desde la última fila · 80 % o más de caritas contentas en «¿Fue justo?» y en «¿Otra vez?» de los equipos que no ganaron · 15 minutos o menos, de armar a «Ver quién ganó».</p></div>
<p>Fecha: __________ Día: ☐ 6 ☐ 7 ☐ 8 · Presentes: ______ · Equipos: ______ · Preguntas por equipo: ______<br>Minutos para armar (hasta tocar «¡A competir!»): ______ · para jugar (hasta «Ver quién ganó»): ______ · Pantalla final: «Entre todos: ____ de ____ bien.»</p>
<h3>Pregunta por pregunta: pizarras en alto</h3>
<p class="sub">Cuéntelas antes de que conteste el equipo. Si no alcanza: T (todas, o faltan 3 o menos), M (más o menos la mitad), P (pocas). Más de 16 preguntas, al reverso.</p>
<div class="tabla" tabindex="0" role="region" aria-label="Pizarras en alto, pregunta por pregunta">
<table class="tabla-registro preguntas">
<thead><tr><th scope="col">Pregunta</th><th scope="col">Equipo en turno</th><th scope="col">Pizarras en alto</th><th scope="col">Pregunta</th><th scope="col">Equipo en turno</th><th scope="col">Pizarras en alto</th></tr></thead>
<tbody>${preguntas}</tbody>
</table></div>
<h3>Por equipo</h3>
<p class="sub">Una rayita por cada persona del equipo que dice la respuesta por primera vez. Cada equipo, por su nombre de equipo (sin nombres de estudiantes). Caritas: los papelitos se reparten a todo el grupo y aquí se cuentan solo los de los equipos que no ganaron (por el nombre del equipo). En «¿Ganó?», un empate cuenta como «sí».</p>
<div class="tabla" tabindex="0" role="region" aria-label="Participación y caritas por equipo (se desliza de lado)">
<table class="tabla-registro equipos">
<thead><tr><th scope="col" rowspan="2">Equipo</th><th scope="col" rowspan="2">Cuántos integrantes</th><th scope="col" rowspan="2">Personas distintas que respondieron</th><th scope="col" rowspan="2">¿Ganó?</th><th scope="colgroup" colspan="3">¿Fue justo?</th><th scope="colgroup" colspan="3">¿Otra vez?</th></tr>
<tr>${[0, 1].map(() => TRES.map((t) => `<th scope="col" class="cara">${carita(t, false)}<span class="sr">${NOMBRES[t]}</span></th>`).join("")).join("")}</tr></thead>
<tbody>${Array.from({ length: 4 }, () => `<tr><td></td><td></td><td></td><td>sí · no</td>${"<td></td>".repeat(6)}</tr>`).join("\n")}</tbody>
</table></div>
<h3>¿Se lee desde la última fila?</h3>
<p>Tres veces, a alguien de la última fila que quiera hacerlo (cada vez otra persona; si dice que no, pregunte a otra, sin insistir): «¿Me lees en voz alta lo que dice la pantalla?». Marque lo que leyó bien. Si algo no pudo leerlo, anote si fue por el tamaño o por otra razón: es para saber si la pantalla se ve, no para evaluar la lectura.<br>1 · al empezar: ☐ marcador ☐ turno ☐ multiplicación · 2 · a la mitad: ☐ marcador ☐ turno ☐ multiplicación · 3 · al final: ☐ marcador ☐ turno ☐ multiplicación · Por qué no se leyó: ______________</p>
<p><strong>Al cierre</strong>, cuando sale quién ganó: quejas ☐ no ☐ sí, ¿cuántas? ____ · llanto ☐ no ☐ sí, ¿cuántas personas? ____ · Toques equivocados de quien proyecta: ____ ¿Cambiaron quién ganó? ☐ no ☐ sí<br>Qué pasó, sin nombres: __________________________________________________________________</p>`);

// --- 8. Papelitos de caritas ---

const papelito = `<div class="papelito"><p class="papel-equipo">Equipo: ____________</p><p class="papel-pregunta">¿Fue justo?</p><p class="caritas">${TRES.map((t) => carita(t)).join("")}</p><p class="papel-pregunta">¿Quieres jugar otra vez?</p><p class="caritas">${TRES.map((t) => carita(t)).join("")}</p></div>`;
const papelitos = hoja("papelitos", "registro", "Papelitos de caritas", `
${borrador("Para la competencia (días 6 a 8). Recorte y fotocopie los que hagan falta.")}
<h2>Papelitos: ¿fue justo?</h2>
<p class="sub">Uno por estudiante, a todo el grupo, para que nadie se sienta señalado. Sin nombre. Quien quiera, encierra una carita en cada pregunta, dobla su papelito y lo entrega; quien no quiera, lo entrega en blanco. En la tabla «Por equipo» de la observación se cuentan solo los de los equipos que no ganaron; los papelitos se quedan en la escuela.</p>
<div class="papelitos">${papelito.repeat(9)}</div>`);

// --- 9. Juntar «Mi grupo» ---

const fila = (que, d5, d10 = d5, d11 = d10) => `<tr><th scope="row">${que}</th><td>${d5}</td><td>${d10}</td><td>${d11}</td></tr>`;
const recoleccion = hoja("recoleccion-grupo", "registro", "Juntar «Mi grupo»", `
${borrador("Para la persona observadora o, si no hay, la docente. Días 5 y 10 (y 11, si hubo salidas pendientes), con cronómetro. Sin nombres. Esta hoja es parte de la bitácora: se entrega con ella.")}
<h2>Juntar «Mi grupo»: días 5 y 10</h2>
<p class="sub">El cronómetro corre desde que la primera persona toca «Mostrar mi avance a mi docente» hasta que se suma la última. Metas, escritas antes: menos de 10 minutos y 0 personas perdidas o repetidas. Es parte de la bitácora y se entrega con ella: sin nombres ni números de lista.</p>
<div class="caja">
<p><strong>Sin cámara, no llega la medición.</strong> Si el aparato de la docente no tiene cámara, el avance se suma en «Sumar a alguien sin cámara», con el nombre y el código que se ve bajo el código QR, pero así no llega la medición. Ese día, copie de la tarjeta de cada quien («Para las personas adultas») cuántas de 16 salieron bien en la entrada y en la salida a «Asistencia y mediciones», junto a la fecha.</p>
<p><strong>Día 11.</strong> Quien hizo la salida pendiente muestra su avance otra vez; la docente lo suma y vuelve a tocar «Descargar la tabla del grupo» y «Guardar una copia».</p>
</div>
<div class="tabla" tabindex="0" role="region" aria-label="Lo que se anota al juntar Mi grupo">
<table class="tabla-registro recoleccion">
<colgroup><col class="r-que"><col><col><col></colgroup>
<thead><tr><th scope="col">Qué se anota</th><th scope="col">Día 5 · fecha: ________</th><th scope="col">Día 10 · fecha: ________</th><th scope="col">Día 11, si hubo salidas pendientes</th></tr></thead>
<tbody>
${fila("Minutos que tomó juntar a todo el grupo", "")}
${fila("Renglones en «Mi grupo» al terminar, de presentes ese día", "____ de ____")}
${fila("Personas perdidas: vinieron y no quedaron en la lista (compárela con «Asistencia y mediciones»)", "")}
${fila("Personas repetidas: dos renglones de la misma persona. ¿Se tocó «Juntar los dos renglones de…»?", "____ · sí · no")}
${fila("Personas que se sumaron sin cámara", "")}
${fila("¿Se tocó «Descargar la tabla del grupo»?", "sí · no")}
${fila("¿Se tocó «Guardar una copia» en el aparato de la docente?", "sí · no")}
${fila("¿Se quitó «Pedir mantener presionado» antes de juntar?", "sí · no")}
${fila("¿Se volvió a poner en «Sí» al terminar?", "sí · no")}
${fila("¿La docente usó la lista de «Mi grupo» (columnas «A medias» y «Le cuestan») para decidir la tabla de la clase?", "☐ sí, y siguió con la del ____<br>☐ sí, y cambió a la del ____<br>☐ no la usó", "(no se anota)", "(no se anota)")}
</tbody>
</table></div>
<p class="nota-pie">La tabla descargada y la copia llevan nombres: se quedan en la escuela. La tabla sin nombres para el informe se arma con la hoja «Cómo entregar los resultados sin nombres».</p>`);

// --- 10. Cuestionario para la docente ---

const AFIRMACIONES = [
  "En general, fue fácil que el grupo empezara a jugar.",
  "El trabajo extra del piloto (preparar, medir, juntar avances) fue razonable para el tiempo que tengo.",
  "El juego mantuvo la atención del grupo durante las sesiones.",
  "El juego ayudó a avanzar a quienes más les cuestan las tablas.",
  "La lista de «Mi grupo» me ayudó a decidir qué trabajar en clase.",
  "En la competencia por equipos participó todo el grupo.",
  "Me quedó claro cómo hacer la medición de entrada y la de salida.",
  "Volvería a usar el juego con mis grupos.",
];
const abierta = (n, texto, renglones) => `<p class="abierta"><strong>${n}. ${texto}</strong></p><div class="renglones" aria-hidden="true">${"<span></span>".repeat(renglones)}</div>`;
const cuestionario = hoja("cuestionario", "texto", "Cuestionario para la docente", `
${borrador("Para la docente, al terminar el piloto (día 10 u 11). Voluntario.")}
<h2>Cuestionario para la docente</h2>
<p class="sub">Lumi y las tablas · piloto del 7 al 20 de enero de 2027 · Grupo ${GRUPO} · Fecha: ____________</p>
<p>Gracias por estas dos semanas. Sus respuestas sirven para saber qué funcionó y qué no, y mejorar el juego. En el informe para la dirección van resumidas, sin citar sus palabras, y no sirven para evaluar su trabajo. Conteste pensando en las 10 sesiones: lo que falló es justo lo que más sirve saber. Si se refiere a una niña o un niño, no escriba su nombre ni diagnósticos, datos de salud o de su familia. Use su número de lista solo si tiene S y S en «Asistencia y mediciones»; si no, escriba «una persona del grupo».</p>
<p><strong>Encierre un número en cada renglón.</strong> Si no lo hicieron, marque «No aplica».</p>
<div class="tabla" tabindex="0" role="region" aria-label="Ocho afirmaciones, del 1 al 5 (se desliza de lado)">
<table class="escala">
<thead><tr><th scope="col">Afirmación</th><th scope="col">1<br>Nada de acuerdo</th><th scope="col">2</th><th scope="col">3</th><th scope="col">4</th><th scope="col">5<br>Totalmente de acuerdo</th><th scope="col">No aplica</th></tr></thead>
<tbody>${AFIRMACIONES.map((a, i) => `<tr><th scope="row">${i + 1}. ${a}</th><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>☐</td></tr>`).join("\n")}</tbody>
</table></div>
<p><strong>¿Recomendaría el juego a sus colegas?</strong> ☐ Sí ☐ No ☐ Todavía no sé</p>
<p><strong>Aparte del juego, en estas dos semanas, ¿trabajó las tablas en clase o de tarea?</strong> ☐ No ☐ Sí, unos ______ minutos a la semana</p>
<p><strong>¿Animó al grupo a jugar también en casa?</strong> ☐ No ☐ Sí</p>
${abierta(9, "¿Qué fue lo que más ayudó, al grupo o a usted?", 2)}
${abierta(10, "¿Qué estorbó o falló? Si lo recuerda, anote el día y el número de aparato.", 3)}
${abierta(11, "¿Qué cambiaría del juego o de la forma de hacer el piloto?", 2)}
<p class="nota-pie"><strong>Cómo entregarlo:</strong> por escrito, a más tardar el ${ENTREGA}, al correo ${CORREO}; una foto o un escaneo sirve, si sale solo la hoja. Va junto con la bitácora, sus dos hojas de observación y la tabla de resultados sin nombres (vea «Cómo entregar los resultados sin nombres»). Contestarlo es voluntario: puede dejar en blanco lo que prefiera. Si no le alcanza el espacio, siga al reverso con el número de la pregunta.</p>`);

// --- 11. Cómo entregar los resultados sin nombres ---

const entrega = hoja("entrega", "texto", "Cómo entregar los resultados", `
${borrador("Para la docente, el día 10, o el 11 si alguien hará ese día la salida. A la mano: su aparato, «Asistencia y mediciones» y la lista de la escuela.")}
<h2>Cómo entregar los resultados sin nombres</h2>
<p class="sub">Lion Systems no recibe nombres ni copias del juego: recibe una tabla con el número de lista. La usa solo para el informe del piloto y para mejorar el juego, no la comparte y la borra a más tardar el ${BORRADO_LION}.</p>
<div class="caja">
<p><strong>Se manda,</strong> por escrito y con la autorización que dio la dirección en el oficio: la bitácora con sus dos hojas de observación («Observación de la competencia por equipos» y «Juntar “Mi grupo”»), el cuestionario y la tabla sin nombres.</p>
<p><strong>No se manda:</strong> la tabla con nombres, la hoja de «Imprimir el grupo», la copia del juego («Guardar una copia»), «Asistencia y mediciones», los talones ni los papelitos de caritas. Tampoco fotos, video ni audio de niñas y niños.</p>
</div>
<h3>Paso a paso</h3>
<ol class="pasos">
<li><strong>Todo el grupo, al día.</strong> Después de la medición de salida, cada quien muestra su avance («Mi avance» › «Mi progreso» › «Mostrar mi avance a mi docente») y usted lo suma a «Mi grupo», con el grupo del piloto en «Grupo en uso». Si aparece «Juntar los dos renglones de…» y es la misma persona, tóquelo. Si alguien hará la salida el día 11, haga todo este paso a paso ese día, después de sumar su avance.</li>
<li><strong>Descargue la tabla:</strong> «Para las personas adultas» › «Mi clase» › «Mi grupo» › «Descargar la tabla del grupo». Baja un archivo «jardin-magico-grupo-» con la fecha.</li>
<li><strong>Pásela a una computadora de la escuela</strong> con cable o memoria USB; no la mande por correo ni por chat, ni la suba a la nube. Ábrala en la hoja de cálculo y, antes de cambiar nada, guárdela con otro nombre («Guardar como»), por ejemplo «resultados sin nombres», en una carpeta de esa computadora que no se sincronice con la nube. Trabaje solo en la nueva.</li>
<li><strong>Escriba el número de lista y las fechas.</strong> Agregue a la izquierda de «Nombre» tres columnas: «N.º de lista», «Fecha de entrada» y «Fecha de salida», y llénelas con la lista de la escuela y con «Asistencia y mediciones» (de ahí copie también las de 16 de quien se sumó sin cámara). Hágalo antes de borrar nombres: es lo único que los une.</li>
<li><strong>Deje solo los renglones con permiso.</strong> Deje los números con S en «Permiso de la familia» y en «Asentimiento»; borre el renglón entero de los demás. Si alguien con S y S no aparece, agregue un renglón con su número de lista y lo demás vacío.</li>
<li><strong>Borre las columnas «Nombre» y «Distintivo»</strong>, enteras. En «Grupo» deje solo grado y grupo (por ejemplo, 3.º A). Ordene por «N.º de lista» y guarde.</li>
<li><strong>Revise:</strong> ningún nombre en la tabla, en el nombre del archivo ni en el correo; un renglón por cada número con S y S, ni uno más ni uno menos.</li>
<li><strong>Mándela</strong> a más tardar el ${ENTREGA} al correo ${CORREO}, con la bitácora, sus dos hojas de observación y el cuestionario. Una foto o un escaneo de esas hojas sirve, si sale solo la hoja.</li>
</ol>
<h3>Lo que lleva nombres no se manda</h3>
<ul>
<li>La tabla con nombres, los archivos de «Guardar una copia» y la hoja de «Imprimir el grupo» se guardan donde indique la dirección (una computadora o memoria USB de la escuela que use solo el personal). Si quedaron en un aparato personal, bórrelos de ahí en cuanto los pase.</li>
<li><strong>Si una familia retira su permiso</strong> después de mandar la tabla: escriba al correo solo el número de lista. Lion Systems borra todo lo que lleve ese número (tabla, lista de febrero y cuestionario) y lo confirma por escrito.</li>
<li><strong>La medición de febrero</strong> (si se hace): no llega a «Mi grupo». Cópiela de la tarjeta de cada quien («La de salida se repitió (fecha): … de 16 bien») a «Asistencia y mediciones» y mande en otro correo una lista solo con quienes tienen S y S: número de lista, fecha y cuántas de 16 salieron bien.</li>
<li><strong>Al terminar</strong> (a más tardar el ${BORRADO_SALON}): «Mi grupo» › «Vaciar el grupo», y tóquelo otra vez cuando diga «¿Seguro? Tócalo otra vez para vaciarlo». En aparatos del salón, en la tarjeta de cada quien: «Borrar este avance» › «Sí, borrarlo». Borre también la tabla con nombres y las copias.</li>
</ul>
<p class="nota-pie">Dudas, por escrito, a ${CORREO}.</p>`);

// --- El índice (solo en pantalla) ---

const HOJAS = [
  ["oficio", "Oficio a la dirección", "1", "pedir que autorice el piloto y la entrega de resultados sin nombres.", "lo firma Lion Systems; la dirección responde en el recuadro.", "primero, antes de repartir los avisos."],
  ["aviso-familias", "Aviso a las familias, con talón", "2", "contar a cada familia qué se hace y pedir su permiso por escrito.", "la docente lo entrega; el aviso se queda en casa y el talón regresa.", "en cuanto la dirección autorice (hacia el 18 de diciembre o al volver del receso). Una copia por estudiante."],
  ["asentimiento", "Guion para el grupo", "3", "que cada niña y cada niño sepa que puede decir que no o parar.", "la docente lo lee en voz alta a todo el grupo.", "día 1, antes de abrir el juego; días 10 y 11 (y febrero), antes de la salida."],
  ["dia-0", "Lista del día 0", "4", "dejar listos los aparatos: sin internet, voz, música, «Mi grupo» y la clase.", "la docente y quien le ayude.", "después del 3 de enero y antes del día 1."],
  ["asistencia", "Asistencia y mediciones", "5 y 6", "quién vino, permisos, asentimiento, fechas de las mediciones y apoyos.", "la docente, por número de lista. Se queda en la escuela.", "todos los días, y en febrero si se mide otra vez."],
  ["bitacora", "Bitácora del piloto", "7", "minutos, fallas y lo que se hizo cada día, con los criterios del piloto.", "la persona observadora o, si no hay, la docente. Se entrega.", "cada día, al terminar la sesión; los criterios, antes del día 1."],
  ["observacion-competencia", "Observación de la competencia", "8", "contar pizarras en alto, quién participa y si se lee la pantalla.", "la persona observadora o la docente. Se entrega con la bitácora.", "el día de la competencia (entre el 6 y el 8)."],
  ["papelitos", "Papelitos de caritas", "9", "que el grupo diga si fue justo y si quiere otra vez; se cuentan los de los equipos que no ganaron.", "todo el grupo, sin nombre. Se quedan en la escuela.", "al terminar la competencia."],
  ["recoleccion-grupo", "Juntar «Mi grupo»", "10", "cronometrar y revisar cómo se juntan los avances del grupo.", "la persona observadora o la docente. Se entrega con la bitácora.", "días 5 y 10 (y 11, si hubo salidas pendientes)."],
  ["cuestionario", "Cuestionario para la docente", "11", "saber qué funcionó y qué no, en su opinión.", "la docente; es voluntario. Se entrega.", "al terminar: día 10 u 11."],
  ["entrega", "Cómo entregar los resultados sin nombres", "12", "armar la tabla sin nombres y saber qué se manda y qué no.", "la docente, en su aparato y en una computadora de la escuela.", "día 10, o el 11 si hubo salidas pendientes; en febrero, si se mide otra vez."],
];
const indice = `<header class="indice" aria-labelledby="titulo-kit">
<p class="borrador">BORRADOR PARA REVISIÓN · lo amarillo se llena antes de imprimir</p>
<h1 id="titulo-kit">Kit del piloto para imprimir</h1>
<p class="sub">Lumi y las tablas · piloto de dos semanas, del 7 al 20 de enero de 2027 · un grupo de 3.º de primaria</p>
<p>Once hojas en papel para hacer el piloto por escrito, sin llamadas: permisos, guion, preparación de los aparatos, asistencia, bitácora, observación y cuestionario. Lion Systems no recibe nombres ni copias del juego: con el permiso de la escuela, la docente entrega la bitácora (con sus dos hojas de observación), el cuestionario y una tabla de resultados sin nombres, con el número de lista, solo de quienes tienen el permiso de su familia y dijeron que sí.</p>
<ul class="como">
<li><strong>Lo amarillo</strong> se puede escribir aquí antes de imprimir (lo que es igual en varias hojas, como el grupo o el correo, se llena junto). Lo que escriba no se guarda al cerrar la página. Lo que se cambia sale sin amarillo en el papel.</li>
<li><strong>Para imprimir:</strong> tamaño carta, a una cara. Todo junto son 12 páginas; cada hoja ocupa una (la asistencia, dos). Este índice y las etiquetas de borrador no se imprimen.</li>
<li><strong>Qué se entrega:</strong> la bitácora, la observación de la competencia, «Juntar “Mi grupo”», el cuestionario y la tabla sin nombres. <strong>Qué se queda en la escuela:</strong> los talones, la asistencia, los papelitos y todo lo que lleva nombres.</li>
</ul>
<nav aria-label="Hojas del kit">
<ol class="lista-hojas">
${HOJAS.map(([id, titulo, pag, para, quien, cuando]) => `<li><div><a href="#${id}">${titulo}</a> <span class="pagina">${pag.includes("y") ? "páginas" : "página"} ${pag}</span><br><span class="detalle"><strong>Para</strong> ${para} <strong>Quién:</strong> ${quien} <strong>Cuándo:</strong> ${cuando}</span></div><button type="button" class="imprimir" data-hoja="${id}" aria-label="Imprimir esta hoja: ${titulo}">Imprimir esta hoja</button></li>`).join("\n")}
</ol>
</nav>
<p>El plan día por día está en la <a href="guia-docente.html#dos-semanas">guía docente</a> y en la <a href="ficha-piloto.html">ficha del piloto</a>.</p>
</header>`;

// --- La página ---

const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Kit del piloto · Lumi y las tablas</title>
<meta name="description" content="Las hojas en papel del piloto de dos semanas: permisos, guion, asistencia, bitácora, observación y cuestionario.">
<link rel="icon" href="../iconos/icono.svg" type="image/svg+xml">
<style>
:root{--tinta:#1f2937;--verde:#14532d;--suave:#f0fdf4;--borde:#bbf7d0;--nota:#fef3c7;--amarillo:#fde68a;--gris:#4b5563;--linea:#6b7280}
*{box-sizing:border-box}
body{margin:0;background:#e5e7eb;color:var(--tinta);font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
.indice,.hoja{background:#fff;max-width:816px;margin:16px auto;padding:32px 44px;box-shadow:0 1px 6px rgba(0,0,0,.15);overflow-wrap:break-word}
h1{font-size:28px;line-height:1.15;color:var(--verde);margin:0 0 4px}
h2{font-size:22px;line-height:1.2;color:var(--verde);margin:4px 0}
h2.asunto{font-size:17px;color:var(--tinta);margin:12px 0 6px}
h3{font-size:16.5px;line-height:1.25;color:var(--verde);margin:14px 0 4px}
p{margin:6px 0}
ul,ol{margin:6px 0;padding-left:22px} li{margin:3px 0}
a{color:#075985;font-weight:700}
a:focus-visible,button:focus-visible{outline:3px solid #0369a1;outline-offset:2px}
.sub{color:var(--gris);font-weight:600;margin:2px 0 8px}
.derecha{text-align:right}
.borrador{font-size:13.5px;font-weight:700;color:#92400e;background:var(--nota);border:1px dashed #d97706;border-radius:6px;padding:4px 8px;margin:0 0 12px}
.hueco{background:var(--amarillo);border-bottom:1px dashed #92400e;border-radius:3px;padding:0 3px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.hueco:focus{outline:3px solid #0369a1;outline-offset:1px}
.hueco:empty{display:inline-block;min-width:4em;vertical-align:bottom}
.hueco[data-lleno]{background:#fef9c3}
.caja{background:var(--suave);border:2px solid var(--borde);border-radius:10px;padding:6px 14px;margin:10px 0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.guion{font-size:1.08em}
.casillas{list-style:none;padding-left:0}
.casillas li{padding-left:1.35em;text-indent:-1.35em}
.firma{margin-top:34px;border-top:1px solid var(--tinta);padding-top:2px;font-size:.9em;max-width:70%}
.talon{border-top:2px dashed var(--linea);margin-top:22px;padding-top:4px;position:relative}
.talon::before{content:"✂" / "";position:absolute;top:-.72em;left:-2px;background:#fff;padding-right:4px;font-size:20px;line-height:1;color:#374151}
.talon h3{margin-top:2px}
.recorte{font-size:.85em;color:var(--gris);margin:0 0 0 1.7em}
.renglon{margin:10px 0}
.nota-pie{font-size:.88em;color:var(--gris)}
.pie{margin:18px 0 0;border-top:1px solid #d1d5db;padding-top:4px;font-size:12.5px;color:var(--gris)}
.tabla{overflow-x:auto;margin:6px 0;position:relative}
table{border-collapse:collapse;width:100%;font-size:14px}
th,td{border:1px solid var(--linea);padding:4px 6px;text-align:left;vertical-align:top}
thead th{background:var(--suave);color:var(--verde);-webkit-print-color-adjust:exact;print-color-adjust:exact}
tbody th{font-weight:700}
.tabla-registro tbody th,.tabla-registro tbody td{height:34px}
.asistencia{min-width:760px} .asistencia th,.asistencia td{padding:3px 4px}
.asistencia thead th{font-size:12.5px;line-height:1.2;vertical-align:bottom}
.bitacora,.equipos{min-width:640px}
.de{white-space:nowrap;vertical-align:bottom}
.cara{text-align:center}
.carita{width:1.4em;height:1.4em;vertical-align:middle;color:var(--tinta)}
.escala{min-width:560px}
.escala td{text-align:center;vertical-align:middle;font-weight:700}
.escala thead th{text-align:center;font-size:12.5px;line-height:1.2}
.escala thead th:first-child{text-align:left}
.escala tbody th{font-weight:400}
.abierta{margin:10px 0 0}
.renglones span{display:block;height:30px;border-bottom:1px solid var(--linea)}
.papelitos{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:0;border:1px dashed var(--linea);margin-top:10px}
.papelito{border:1px dashed var(--linea);padding:10px 8px;text-align:center}
.papelito p{margin:4px 0}
.papel-equipo{text-align:left;font-size:.9em}
.papel-pregunta{font-weight:700;font-size:1.1em}
.caritas{display:flex;justify-content:center;gap:14px}
.caritas .carita{width:44px;height:44px}
.sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.como li{margin:6px 0}
.lista-hojas{padding-left:0;list-style:none;counter-reset:hoja}
.lista-hojas li{counter-increment:hoja;display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;border-top:1px solid #e5e7eb;padding:8px 0}
.lista-hojas li>div{flex:1 1 300px}
.lista-hojas a::before{content:counter(hoja) ". "}
.pagina{color:var(--gris);font-size:.9em}
.detalle{font-size:.95em}
.imprimir{min-height:44px;padding:8px 14px;border:2px solid var(--borde);border-radius:10px;background:#fff;color:var(--verde);font:inherit;font-weight:700;cursor:pointer}
.imprimir:hover{background:var(--suave)}
@media (max-width:600px){.indice,.hoja{padding:20px 16px;margin:0 0 12px}h1{font-size:24px}h2{font-size:20px}}
@page{size:letter;margin:1.2cm 1.4cm}
@media print{
  body{background:#fff;font-size:12px;line-height:1.36}
  .indice,.borrador{display:none}
  .hoja{box-shadow:none;margin:0;max-width:none;padding:0;page-break-after:always;break-after:page;min-height:25.2cm;display:flex;flex-direction:column}
  .hoja:last-child{page-break-after:auto;break-after:auto}
  .hoja.varias{display:block;min-height:0}
  .parte{min-height:25.2cm;display:flex;flex-direction:column}
  .salto{page-break-before:always;break-before:page}
  .pie{margin-top:auto;padding-top:2px;font-size:9.5px}
  body[data-solo] .hoja:not(.solo){display:none}
  body[data-solo] .hoja{page-break-after:auto;break-after:auto}
  h2{font-size:18px;margin:0 0 2px} h2.asunto{font-size:13px;margin:8px 0 4px}
  h3{font-size:13.5px;margin:8px 0 2px}
  p{margin:4px 0} ul,ol{margin:3px 0;padding-left:18px} li{margin:2px 0}
  .sub{margin:0 0 5px}
  .caja{padding:3px 10px;margin:6px 0;border-radius:6px}
  .firma{margin-top:24px}
  .tabla{overflow:visible;margin:4px 0;padding:0 1px}
  table{font-size:11px}
  th,td{padding:2px 4px}
  thead{display:table-header-group}
  tr{break-inside:avoid;page-break-inside:avoid}
  .tabla-registro tbody th,.tabla-registro tbody td{height:.78cm}
  .asistencia,.bitacora,.equipos,.escala{min-width:0}
  .asistencia{table-layout:fixed}
  .asistencia thead th{font-size:9.5px;padding:2px 2px}
  .asistencia tbody th{text-align:center}
  .c-num{width:.75cm}.c-ap{width:1.15cm}.c-per{width:1.25cm}.c-asen{width:1.45cm}.c-dia{width:.74cm}.c-med{width:1.55cm}.c-feb{width:1.65cm}.c-apoyo{width:1.95cm}
  .asistencia tbody td,.asistencia tbody th{height:.72cm}
  .bitacora{table-layout:fixed}
  .b-dia{width:2.1cm}.b-min{width:1.5cm}.b-jug{width:1.9cm}.b-ap{width:3.4cm}.b-voz{width:1cm}.b-que{width:1.6cm}
  .bitacora thead th{font-size:10px}
  .bitacora tbody td,.bitacora tbody th{height:.8cm}
  .preguntas tbody td,.preguntas tbody th{height:.66cm}
  .equipos tbody td{height:.8cm}
  .recoleccion{table-layout:fixed} .r-que{width:7.2cm}
  .recoleccion tbody td,.recoleccion tbody th{height:1.05cm}
  .escala thead th{font-size:9.5px}
  .escala tbody th{font-size:11px}
  .escala td{width:1.25cm}
  .renglones span{height:.82cm}
  .papelitos{grid-template-columns:repeat(3,1fr)}
  .papelito{height:7.05cm;padding:10px 8px}
  .papelito p{margin:5px 0}
  .caritas .carita{width:1.25cm;height:1.25cm}
  #aviso-familias{font-size:12.5px;line-height:1.38}
  #oficio{font-size:12px;line-height:1.34}
  #asentimiento .guion{font-size:14.5px;line-height:1.4}
  .registro{font-size:11px;line-height:1.32}
  .registro .claves p{margin:2px 0}
  #entrega,#cuestionario{font-size:12px;line-height:1.36}
  #asentimiento{font-size:12.5px;line-height:1.38}
  #recoleccion-grupo{font-size:12px;line-height:1.36}
  #dia-0{font-size:11.5px;line-height:1.34}
  #observacion-competencia{font-size:11.5px}
  .hueco{border-bottom:none}
  .hueco[data-lleno]{background:none;padding:0}
  a{color:inherit;text-decoration:none;font-weight:inherit}
}
</style></head><body>
${indice}
<main>
${oficio}
${aviso}
${asentimiento}
${dia0}
${asistencia}
${bitacora}
${competencia}
${papelitos}
${recoleccion}
${cuestionario}
${entrega}
</main>
<script>
// Lo amarillo se llena aquí. Lo que comparte «campo» (el grupo, el correo…) se llena junto,
// y lo que ya se cambió sale sin amarillo en el papel.
const huecos = [...document.querySelectorAll(".hueco")];
for (const hueco of huecos) {
  hueco.dataset.original = hueco.textContent;
  hueco.addEventListener("keydown", (e) => { if (e.key === "Enter") e.preventDefault(); });
  hueco.addEventListener("paste", (e) => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain").replace(/\\s+/g, " ")); });
  hueco.addEventListener("input", () => {
    for (const otro of huecos) {
      if (otro.dataset.campo !== hueco.dataset.campo) continue;
      if (otro !== hueco) otro.textContent = hueco.textContent;
      otro.toggleAttribute("data-lleno", otro.textContent.trim() !== "" && otro.textContent !== otro.dataset.original);
    }
  });
}
// «Imprimir esta hoja»: solo esa sale en el papel.
function soloHoja(id) {
  for (const h of document.querySelectorAll(".hoja")) h.classList.toggle("solo", h.id === id);
  if (id) document.body.dataset.solo = id; else delete document.body.dataset.solo;
}
for (const boton of document.querySelectorAll(".imprimir")) boton.addEventListener("click", () => { soloHoja(boton.dataset.hoja); print(); });
addEventListener("afterprint", () => soloHoja(""));
</script>
</body></html>
`;
fs.writeFileSync(path.join(RAIZ, "docs/kit-piloto.html"), html);
console.log("docs/kit-piloto.html", html.length);
