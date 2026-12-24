# Lumi y las tablas

Sitio web para practicar las tablas de multiplicar, pensado para niñas y niños
que están aprendiéndolas.

Sitio publicado en GitHub Pages: https://dleon55.github.io/jardin-magico-multiplicaciones/

Hacia dónde va: el [plan de evolución](docs/PLAN.md) (tres hitos con sus
issues) y la [guía de estilo visual](docs/ESTILO.md) que sigue el arte nuevo.

## Cómo se juega

**Lo que Lumi recuerda** (`js/juego-recuerdos.js`): al ganar, Lumi dice una
frase sobre lo que pasó (lo que antes se resistía, los días seguidos); si se
respondió más rápido que la primera vez, «Tú contra ti» lo dice; y las 10
multiplicaciones más difíciles, «las rebeldes», se atrapan en un álbum.

Se elige una tabla y se responden preguntas en rondas cortas, de 5 aciertos; «Otra ronda» sigue donde quedó la anterior, así que entre dos sale la tabla entera. Los demás temas van en partidas de 10.

**Cómo está organizada.** Una sola pantalla de inicio, igual con el mundo y
con la lista, en este orden:

1. **Hoy:** la Expedición de hoy (lo que el juego recomienda) y la meta del día.
2. **Tres atajos:** La Aventura, Tablas y Duelo (la competencia por equipos).
3. **Más temas** (plegado): cinco módulos, uno por tema, siempre abiertos. Con el
   mundo a la vista son sus cinco lugares; con la lista, cinco tarjetas en el mismo orden.
4. **Más juegos** (plegado): En equipo y Retos con código.
5. **Mi avance** (plegado): Mi progreso, mi camino, mi lugar (las 54), el mapa de
   tablas y la Tienda de Lumi.
6. **Para las personas adultas**, al final.

Las tres secciones plegadas se abren con un toque y cada aparato recuerda cuáles
dejó abiertas. Así, al llegar se ven un botón grande y tres opciones, no 18 botones:
en el teléfono el inicio pasó de tres pantallas y media a menos de una y media, y los
tres atajos se ven sin deslizar desde 360 × 640.

| Módulo | Lugar en el mundo | Actividades | Te ayuda saber antes |
|--------|-------------------|-------------|----------------------|
| Tablas | Huerto de las tablas | Las 9 tablas, Antes de multiplicar, Practicar lo que me falta, Desafío del Arcoíris, Enséñale a Lumi | — |
| Dividir | Bosque de dividir | Dividir, dividir con lo que sobra, problemas cortos | La del 2 y la del 5 |
| Números | Río de los números | Múltiplos y divisores, retos de lógica | Además, la del 3 y la del 4 |
| Fracciones | Jardín de las partes | Fracciones, fracciones decimales, porcentajes | Además, la del 9 y la del 6 |
| Medir | Mercado y reloj | Dinero, tiempo, calendario, perímetro y área | Además, la del 7 |

- Cada módulo abre su propia pantalla: dice dónde se está («Inicio ›
  Fracciones»), qué se aprende, sus actividades (las ya jugadas, marcadas) y,
  si aún duerme, qué tablas ayudan a hacerlo, como sugerencia, no como candado.
- Cada actividad vive en un solo módulo. Al terminarla se vuelve a su módulo, y
  el botón de volver lo dice («‹ Fracciones»); desde un módulo, «Inicio» o Esc.
- En el mundo, un lugar duerme bajo la niebla hasta saberse sus tablas («saberse»
  una tabla es tenerla en arbolito o más), o hasta haber jugado uno de sus temas.
  El camino florece con lo aprendido, y Lumi está junto al último lugar despierto.
- **Lumi crece contigo:** es semilla al empezar, y con 2, 4, 6 y 8 tablas
  sabidas (del 2 al 9) pasa a brote, plantita, arbolito y árbol en flor.
  Cada etapa le suma hojas, frutos o una flor, y lo anuncia al volver al
  inicio. Nunca encoge, aunque una tabla se marchite.
- El mundo se mueve despacio (el sol, la niebla, las flores, los
  banderines), abrir un lugar suena, y con tres días seguidos de meta sale
  un arcoíris. «Menos movimiento» lo deja quieto.

**Enséñale a Lumi.** Lumi da su respuesta a una pregunta («Yo digo que es
3:70. ¿Está bien?») y quien juega decide. Si Lumi se equivocó, se le enseña
cuál es la buena, y Lumi lo entiende con la explicación de ese error.
- Sus errores son los típicos de cada tema, los mismos que el juego usa como
  opciones falsas. Una de cada cuatro veces acierta.
- También repite los errores que quien juega ha tenido en las tablas (sin
  decir de quién eran): corregirla practica lo que más falta.
- Las preguntas salen de las tablas ya empezadas y de los temas de los
  lugares despiertos.
- **Mi grupo**: cada jardín muestra su avance en un código QR («Mi progreso»,
  «Mostrar mi avance a mi docente») y el aparato de la docente lo suma, con la
  cámara, a una lista del grupo que se imprime. Sin servidor ni cuentas. Admite
  varios grupos y, cuando alguien vuelve a mostrar su avance otro día, dice
  cuántas multiplicaciones aprendió desde el anterior. Un distintivo de 3 signos
  al azar separa a dos personas con el mismo nombre («Juntar los dos renglones»
  si resultan ser la misma); la copia de seguridad lo lleva, y «Descargar la
  tabla del grupo» lo baja en CSV, con una columna por dato.
- Lo que florece **cambia de planta en planta**: ocho flores en el jardín de
  flores y seis cosechas en el huerto.
- Para colegios: `docs/programa-sep.html`, lo que el juego practica del
  programa de la SEP (fases 3 y 4).
- **En clase** (en «Para las personas adultas»): **la tabla de la clase**, por
  la que empiezan «Seguir» y la Expedición en todos los jardines del aparato,
  y la **sesión con tiempo** (10, 15 o 20 minutos), que deja terminar la
  partida en curso y se despide con un resumen. Con varios aparatos,
  **«Mostrar el código de la clase»** dibuja un QR que pone lo mismo en cada
  aparato que lo abre.
- De cada jardín se imprimen también una **hoja de práctica** (veinte
  multiplicaciones elegidas según lo jugado, con respuestas al pie) y una
  **nota para la familia** en lenguaje llano.
- **Diploma** imprimible por jardín, cuando ya se sabe al menos una tabla.
- Para docentes: `docs/guia-docente.html`, una **guía de cuatro semanas** (con la competencia por equipos para el salón), con un piloto de dos semanas y la medición de entrada y salida.
- Para presentar el piloto: `docs/ficha-piloto.html`, una hoja carta (se genera con `node herramientas/ficha-piloto.cjs`).
- Para hacer el piloto por escrito: `docs/kit-piloto.html`, el **kit en papel** (permisos, guion, asistencia, bitácora, observación, cuestionario y cómo entregar los resultados sin nombres; se genera con `node herramientas/kit-piloto.cjs`).
- Para compartirlo: `docs/comparte.html`, con mensajes listos para WhatsApp y una imagen para estados (se generan con `node herramientas/comparte.cjs`).
- Para compartir: `presentacion.html`, una **página de presentación** con un
  video de un minuto (`medios/`). Hay también un video horizontal y uno de veinte
  segundos. Se vuelven a hacer con `herramientas/grabar-video.cjs`; las
  capturas, con `herramientas/promocion.cjs`; y la carta para colegios, con
  `herramientas/para-escuelas.cjs`.
- En Ajustes: **letra grande** y **alto contraste**.
- **Aviso de privacidad** en `privacidad.html`.
- Al pie de «Para las personas adultas», la **versión del juego** (el sello de `sw.js`), para comprobar que cada aparato está al día.
- En «Para las personas adultas» hay **ayuda** (seis preguntas que se abren
  al tocarlas) y un botón **«Ver un ejemplo ya avanzado»**, que crea un jardín
  ya avanzado para conocer el juego sin tocar el de nadie.
- La vista de adultos y el informe cuentan también «Antes de multiplicar» y
  el repaso de la semana.
- Para presentar el juego a una escuela: `docs/para-escuelas.html` (carta y
  hoja para docentes con el código QR, para imprimir).
- La vista para las personas adultas y el informe dicen cuántas rondas
  lleva y cuántos errores de Lumi notó; también los días de expedición y
  cómo le fue en los retos con código.
- Son rondas de cinco dudas. Cada duda resuelta a la primera da una estrella
  y cuenta para la meta del día. No cambia el jardín ni el mapa.

**Expedición de hoy.** Un recorrido corto en dos paradas, arriba del inicio
(con el mundo a la vista ocupa el lugar de «Seguir»): primero lo que toca aprender (una partida de tablas) y después una
ronda de «Enséñale a Lumi».
- Al completarla se planta un banderín en el mundo: uno por día, con 5
  estrellas la primera vez del día.
- Se puede repetir, y dejarla a medias no quita nada.

**Retos con código.** Diez multiplicaciones para mandarle a alguien, con un
código de seis signos («NKW K4S») o un enlace.
- No hay cuentas ni servidor: el código mismo dice las tablas, las preguntas
  y la marca a vencer. No lleva nombres ni datos de quien lo creó.
- Quien lo recibe juega las mismas diez preguntas, una oportunidad cada una,
  y al terminar tiene su propio código para la revancha.
- «Mostrar código QR» abre en grande el QR del enlace, para proyectarlo en
  el salón. Lo dibuja el propio juego, sin bibliotecas ni internet.
- «Imprimir la hoja» da una hoja carta con el QR, el código y las diez
  preguntas con su renglón, para quien no tiene aparato.
- Cada acierto da una estrella y cuenta para la meta del día. No cambia el
  jardín ni el mapa.

**Mi progreso.** Con el mundo a la vista, el inicio tiene una sola tarjeta
de progreso. Abre una pantalla con cuatro resúmenes: el camino, el jardín,
el mapa de tablas y la tienda.
- Cada tarjeta abre su pantalla completa, y «Menú» vuelve a Mi progreso.
- Con el «Menú en lista» siguen los cuatro botones de siempre.

**Repaso de la semana.** Con las ocho tablas sabidas, una vez por semana el
inicio propone diez preguntas de todas mezcladas. Al ganarlas, el sol del
mundo brilla con rayos hasta el lunes siguiente y hay 5 estrellas.

**Tres tonos.** El mismo juego para distintas edades. Lo elige quien juega,
al crear otro mundo o en «Mi mundo y mi personaje», y cada jardín tiene el suyo.

| Tono | Para quién (orientación) | Qué cambia |
|------|--------------------------|------------|
| Brote | 6 a 8 años | Rótulos de una palabra, más grandes y sin letra chica; Lumi más grande. Dice en voz lo que toca hoy y el progreso; partidas de 5 aciertos y rondas de Lumi de 3 dudas; sin retos con código; en su lugar, «Antes de multiplicar» (contar a saltos, grupos iguales y dobles). Sin voz en español, una flecha señala el botón que toca |
| Explora | 8 a 10 años | El de siempre; es el que queda si no se elige |
| Pro | 11 años o más | El mundo de noche, letra sobria, «Correcto.» sin emojis, precisión y tiempos |

- En la pantalla no se escribe la edad: nadie tiene que sentirse «de kínder».
- **Pro mide el tiempo** de cada partida y lo compara con la mejor marca
  propia en ese juego, nunca con otras personas. Con «Sin prisa» o en equipo
  no se mide.
- La enseñanza es la misma en los tres: preguntas, pistas y repaso.
- Para entrar a «Para las personas adultas» hay que mantener presionado un
  momento (con teclado o lector de pantalla, activarlo dos veces). Se puede
  quitar desde dentro.
- En la pantalla «Para las personas adultas», **«Menú en lista»** cambia a
  la lista de siempre, donde nada duerme: es la vista para lectores de
  pantalla y para las personas adultas. Se recuerda en el dispositivo.

**Seguir.** En el menú, un botón grande con Lumi propone lo que toca, para que
el niño no tenga que decidir:
1. regar lo que se marchita;
2. el mundo de la Aventura que lo aprendido acaba de abrir (ver «Mi camino»),
   hasta jugarlo una vez, para que un jefe difícil no detenga lo demás;
3. terminar la tabla empezada, hasta que cada multiplicación haya salido bien
   la última vez («Te faltan 4 por aprender»);
4. descubrir la siguiente tabla, de la más fácil a la más difícil: 2, 5, 3, 4,
   9, 6, 7, 8 y 1;
5. repasar lo que está casi, para que florezca;
6. con todo florecido, la Aventura o un reto de lógica.

**Mi camino.** Un solo camino une el jardín y la Aventura, en 15 tramos:
la del 2 y la del 5, el mundo de los brócolis, la del 3, 4, 9 y 6, el de los
monstruos, la del 7 y 8, el de los fantasmas, la del 1 y los mundos de todas
las tablas, de dividir y de fracciones.
- Una tabla queda hecha cuando se la sabe (arbolito o más).
- Cada mundo se abre al saberse sus tablas y, como siempre, al vencer al jefe
  del anterior. El primero está abierto desde el primer día. Dividir y
  fracciones piden las ocho tablas.
- Un mundo cerrado dice qué falta («Se abre cuando sepas la del 4 y la del
  6»), en el camino y en la Aventura.
- Lo ya jugado de un mundo nunca se cierra: nadie pierde su avance.
- El menú dice cuántos tramos van y cuál toca, y tocar un tramo abierto lleva
  a su tabla o a la Aventura.

En un jardín nuevo, «Seguir» propone primero **¿Qué tablas ya sabes?**, un
diagnóstico corto y opcional:
- pregunta dos multiplicaciones por tabla (entre ×3 y ×9), de la más fácil a la
  más difícil, con cuatro opciones y «No la sé»;
- no dice si cada una estuvo bien: es para saber, no un examen;
- se para al fallar dos tablas seguidas y nunca pasa de 16 preguntas.

Lo que ya sabe se siembra como «casi», no como florecido: florecer sigue
pidiendo escribirla rápido otro día. «Seguir» empieza entonces por la primera
tabla que falta («¡Ya sabes la del 2, la del 3 y la del 5!»). Lo que no sabe
queda nuevo, para descubrirlo desde el principio. Se puede saltar, y no se
vuelve a proponer.

Todo lo demás sigue abajo, en «Juego libre: elige tú».

**La primera vez**, Lumi guía a quien juega, una cosa por pantalla:
1. se presenta y le pide su nombre (si quiere);
2. le pide que elija mundo;
3. lo lleva a jugar: el primer nivel de La Aventura, eligiendo entre cuatro
   respuestas. El enemigo espera quieto hasta el primer acierto y qué hacer queda
   escrito y dicho.

Eran siete pasos y, después, diez preguntas seguidas de la tabla del 2: una
niña de 8 años lo dejó a los pocos minutos por aburrido. El personaje y el tono
salen con los de siempre y se cambian en «Mi mundo y mi personaje». Al volver
al inicio, «Seguir» propone «¿Qué tablas ya sabes?», para no empezar por lo que
ya se sabe.

Lumi dice cada paso en voz alta. La guía se puede saltar, y en un dispositivo
que ya la vio, o que ya tiene jardines, no vuelve a salir. Cabe sin
desplazarse en el teléfono, en vertical y acostado.

**Las plantas de «Mi jardín» están dibujadas.** El estado se distingue por la
forma, no solo por el color:
- por sembrar: tierra con una semilla;
- brote: dos hojitas;
- casi: un capullo cerrado;
- florecida: lo que crece en el mundo, con brillo (tomate, árbol, dinosaurio
  saliendo del huevo, estrella, pez, pollito, cactus en flor o flor), con un
  color distinto para cada tabla;
- marchita: tallo caído.

Al abrir el jardín, lo que cambió desde la última vez se anima: crece, se
marchita o revive. En la partida, cada acierto deja un capullo del color de la
tabla.

**Cada mundo del jardín tiene su paisaje** dibujado por capas (cielo, colinas
lejos y cerca):
- zanahorias y maíz en el huerto;
- pinos y hongos en el bosque;
- un volcán y helechos entre los dinosaurios;
- planetas, estrellas y un cohete en el espacio;
- algas, coral y burbujas en el mar;
- un granero y una cerca en la granja;
- dunas y cactus en el desierto;
- flores de colores en el jardín de flores.

Los adornos quedan a los lados, alrededor de la tarjeta. Las nubes se
mueven, las estrellas titilan y las burbujas suben; con «Menos movimiento»,
todo queda quieto.

**Sonidos por capas.** Cada momento tiene su efecto:
- entrar al jardín;
- acertar;
- equivocarse (suave, y sube un poquito, como una pregunta: no suena a
  castigo);
- una racha;
- florecer;
- vencer a un enemigo;
- el último golpe al jefe;
- superar un nivel;
- comprar en la tienda;
- un toque suave en los botones del menú (los de responder no lo llevan).

Cada nota se arma con tres capas: un ataque breve, el cuerpo y un brillo. Todas
son de la escala pentatónica de do, como la música, así que nunca desafinan
con ella. Están igualadas de volumen, medido sin conexión, y se apagan en
Ajustes («Sonidos»).

**Lumi**, una semilla mágica que acaba de brotar, acompaña al niño. Es la
mascota del juego, un dibujo original, y cambia de cara según lo que pasa:
- en la bienvenida saluda, y se duerme si nadie toca nada en 20 s;
- en la partida, junto a las estrellas:
  - celebra cada acierto;
  - se sorprende cuando una multiplicación florece;
  - tras un fallo anima («¡casi!»), nunca se pone triste;
  - piensa mientras la ayuda está abierta;
- en la victoria, celebra.

En los ocho temas nuevos, Lumi lleva en la mano un objeto del tema, dibujado
como ella: el reloj, el calendario, una moneda, el «%», una tarjeta con
«0.1», un rectángulo en cuadritos, filas de puntos o puntos con uno aparte.
Al empezar la partida presenta el tema con una frase («¡Una hora, 60
minutos!») y, si se fallan dos seguidas, da un truco corto («Cuenta de 5 en
5 en el reloj»). Las dos frases van en su globo y también escritas, para el
lector de pantalla.

**Celebraciones.** Cada logro tiene su momento, de 600 ms o menos y sin
retrasar la siguiente pregunta:
- el botón acertado salta y las estrellas de la partida brincan;
- con 3, 5 y 8 aciertos seguidos, Lumi lo dice en un globo («¡Tres
  seguidas! 🔥»);
- al florecer, la flor nace más grande y con brillo, y el bono sale de las
  estrellas;
- en la victoria, las estrellas del diploma salen una a una y cae confeti de
  hojas, estrellas y semillas.

Respira y parpadea; con «Menos movimiento» se queda quieta y solo cambia de
cara. Las celebraciones tampoco se mueven, pero el texto dice lo mismo, y el
lector de pantalla oye cada logro una sola vez. Es decorativa para el lector de pantalla, porque el texto ya dice lo
mismo.

- **🐾 La Aventura.** Un animalito con su varita (gatito, perrito, conejito,
  zorrito, panda, ranita, tigrito o koala) contra enemigos que entran por los
  bordes de la pantalla y avanzan hacia él, cada uno con una operación. Al
  dar la respuesta —tecleándola (también con el teclado físico), eligiendo
  entre cuatro para el enemigo más cercano o escribiéndola con el dedo—, la
  varita lo vence. Si uno llega,
  se pierde un corazón (hay 3), se ve la respuesta y esa operación vuelve tras
  dos enemigos más. Nunca hay dos enemigos en pantalla con la misma
  respuesta.

  Héroes y enemigos están dibujados para el juego, en SVG según la
  [guía de estilo](docs/ESTILO.md), no con emojis, así que se ven igual en
  cualquier teléfono:
  - el héroe respira, alza la varita al acertar y pone cara de golpe cuando
    un enemigo llega;
  - cada mundo tiene su enemigo (brócoli, monstruo de un ojo, fantasma,
    zombi, alien y pulpito), que camina balanceándose;
  - el jefe es el mismo enemigo, más grande, con corona y cejas fruncidas;
  - al vencer a un enemigo sale un «pof» de estrellas.

  Una operación larga entra lo justo para leerse entera.

  Cada mundo tiene su arena dibujada:
  - el huerto de día, con surcos;
  - el bosque de pinos;
  - el castillo al atardecer, con luna y murciélagos;
  - la noche, con árboles secos;
  - el espacio, con planetas;
  - el fondo del mar, con algas, coral y rayos de luz.

  **🐢 Sin prisa** (en el mapa, por jugador): para quien se frustra o
  necesita pensar. Los enemigos van a la mitad de velocidad, salen de dos en
  dos como mucho y se paran antes de llegar al héroe, en fila, esperando la
  respuesta: no se pierden corazones por tardar. El avance y las estrellas
  cuentan igual; solo no hay premio por responder rápido, así que los récords
  se hacen con prisa. La vista para adultos dice si juega sin prisa.

  **✍️ Con el dedo:** se escribe la respuesta en un recuadro y, al levantar
  el dedo un momento, el juego reconoce las cifras y las muestra en grande.
  Solo se lanza al tocar «✨ ¡Lanzar!», así que una mala lectura nunca cuesta
  un corazón: se borra y se escribe otra vez. El reconocedor es propio y
  funciona sin internet: compara cada cifra, como nube de puntos, con varios
  modelos de cómo se suele escribir (el 1 con y sin gancho, el 4 abierto y
  cerrado, el 7 con y sin raya), así que no importa por dónde se empiece ni
  en cuántos trazos.

  **Aprende la letra de cada niño.** Si lee mal, «🤔 ¿Leí mal? Enséñame»
  pide tocar con teclas el número que se escribió. Cada cifra corregida se
  guarda como modelo de ese jugador (las 3 más recientes por cifra) y desde
  entonces se lee bien: en las pruebas, letras muy deformadas pasan de leerse
  bien menos de la mitad de las veces a casi siempre tras una sola
  corrección, sin estropear las demás cifras. Solo aprende de lo que el niño
  corrige, nunca a ciegas. La vista para adultos dice qué cifras aprendió y
  permite olvidarlas. Va en la copia de seguridad.

  | Mundo | Enemigos | Retos |
  | --- | --- | --- |
  | 1. El huerto | 🥦 brócolis | tablas del 2, 5 y 10 |
  | 2. El bosque | 👾 monstruos | tablas del 3, 4 y 6 |
  | 3. El castillo | 👻 fantasmas | tablas del 7, 8 y 9 |
  | 4. La noche | 🧟 zombis | todas, más rápido |
  | 5. El espacio | 👽 aliens | dividir |
  | 6. El mar | 🐙 criaturas | fracciones de un número |

  Cada mundo tiene 3 niveles (más enemigos, más a la vez y más rápidos) y un
  **jefe** con 6 de vida: cada respuesta le cambia la operación y lo hace
  retroceder. Vencerlo abre el mundo siguiente. **Puntos:** 10 por enemigo
  (20 por golpe al jefe), hasta 10 más si estaba lejos y 5 más con racha de
  3. **Estrellas** por nivel según los corazones que quedan, que también
  suman a la tienda. Se guarda por jugador el héroe, hasta dónde llegó, las
  estrellas y el mejor puntaje de cada nivel (el puntaje total es la suma), y
  la vista para adultos lo muestra. **«📤 Compartir mi puntaje»** crea una
  imagen con el héroe, el nombre, el puntaje y el mundo: en la tableta abre
  el menú de compartir del sistema; si no lo hay, se descarga. No cuenta para
  el mapa ni el jardín: se responde con prisa, y eso no mide la memoria.

- **Cada quien elige su mundo y su personaje.** El juego empezó como un
  jardín de flores rosa y a muchos niños eso les decía «no es para ti».
  Ahora la portada es neutra (verde, cielo y tierra) y, al entrar, se elige
  entre ocho mundos y doce personajes (🦊 🐸 🦖 🐢 🦉 🐝 🚀 🦁 🐼 🐙 🦄 🐱):
  cada mundo trae su personaje de serie, sus palabras, su barra de avance (en el espacio,
  un cohete rumbo a un planeta), los nombres de sus cinco lugares y su propio mapa: el
  lugar de las tablas, los árboles, lo que brota en el camino, el suelo y el cielo.

  | Mundo | Lo que crece al saberla (una cosa por tabla) | «Casi» |
  | --- | --- | --- |
  | 🥕 Huerto | 🥕 🍅 🌽 🥦 🍆 🥔 🥬 🍓 🎃 | 🌿 |
  | 🌲 Bosque | 🌲 🌳 🍄 🌰 🍁 🍂 🦔 🦉 🦌 | 🌿 |
  | 🦖 Selva de dinosaurios | 🦕 🦖 🐊 🦎 🐢 🌴 🌋 🐉 🦕 | 🥚 |
  | 🚀 Espacio | 🌍 🌙 ⭐ ☄️ 🛸 🌌 🛰️ 🌠 🚀 | 🌙 |
  | 🐠 Fondo del mar | 🐟 🐠 🐡 🐙 🦀 🐢 🐬 🐳 🦈 | 🐚 |
  | 🐄 Granja | 🐔 🐄 🐖 🐑 🐐 🐴 🦆 🐇 🐓 | 🐣 |
  | 🌵 Desierto | 🌵 🌴 🦎 🦂 🐪 🌞 🏜️ 🐫 🦅 | 🌾 |
  | 🌸 Jardín de flores | 🌼 🌸 🌺 🌻 🌹 💐 🏵️ 💮 🌼 | 🌷 |

  Cambian el fondo, lo que brota en cada partida, el jardín, el mapa y sus
  leyendas. La mecánica es la misma en todos, y «florecer» sigue siendo el
  nombre de saberla de memoria. Quien no elige empieza en el huerto; los
  jardines de antes de los mundos siguen siendo de flores. Desde el menú,
  «🎨 Mi mundo y mi personaje» lo cambia sin borrar nada. Solo se usan emojis
  que existen en tabletas viejas (Unicode 13 o anterior). La tienda suma
  premios variados: tortuga, búho, tractor, dinosaurio, cohete y dragón.

- **Presentación.** Cada mundo tiene su paisaje de fondo: colinas de su
  color y adornos que flotan despacio alrededor de la tarjeta (en el espacio,
  la luna y los planetas; en el mar, peces y pulpos). Cada pantalla entra con
  un fundido corto y las tablas del menú aparecen una tras otra. Los botones
  tienen relieve, se hunden al tocarlos y dejan una onda en el punto del
  toque. Con «menos movimiento» nada se mueve, pero todo se ve igual.

- **Cada partida va en otro orden.** Dentro de una tabla no se repite ninguna
  multiplicación hasta haber salido todas.
- **Lo que se falla vuelve.** Una multiplicación que salió mal se pregunta otra
  vez a los 2 turnos y de nuevo a los 5.
- **Equivocarse no resta.** Sale el resultado correcto, se explica y se sigue.
- **Primero se elige, después se escribe.** Lo nuevo y lo recién fallado se
  responden eligiendo entre cuatro opciones. Lo que ya salió bien se responde
  **escribiendo** en un teclado de números grande: recordarlo sin opciones
  delante es saberlo, y elegirlo entre cuatro solo es reconocerlo. En lugar
  del teclado se puede **escribir con el dedo** («✍️ Mejor con el dedo»),
  con el mismo reconocedor de la Aventura: lo leído se ve en la caja y solo
  cuenta al tocar «Listo», así que una mala lectura no es un error. Cada
  jugador elige y se recuerda.
- **Las opciones se parecen a la respuesta.** Son errores típicos, como el
  resultado de la fila de al lado, así que no basta con adivinar.
- **La ayuda dibuja la multiplicación como un rectángulo** de filas × columnas,
  con huecos cada 5 para contar de 5 en 5. Al girarlo se ve que 9 × 7 y 7 × 9
  son los mismos puntos.
- **El rectángulo de la ayuda se toca**, como el material de clase. Al
  multiplicar se pueden poner y quitar filas, y tocar una fila parte el
  rectángulo ahí: 7 × 8 se ve como 5 × 8 + 2 × 8, cada parte de un color.
  El total se escribe y se dice al momento, salvo el de la pregunta misma,
  que sale como «?» para que no regale la respuesta. Partido, da cada parte
  y quien juega las suma. Con teclado, sobre el rectángulo: las flechas
  arriba y abajo quitan y ponen filas, y las de los lados mueven el corte.
- **La ayuda parte de lo que ya sabes.** Si quien juega domina una vecina
  (florecida o «casi») de la que le preguntan, la ayuda empieza por ahí:
  «Desde lo que ya sabes: 7 × 7 = 49. Entonces 7 × 8 es 7 × 7 y una vez más
  7: 49 + 7». Sirven un factor una vez más o una vez menos, o la mitad de un
  factor par («4 × 8 es el doble de 4 × 4»); nunca el ×1, que sería contar.
  Va primero lo florecido y sumar antes que restar. No da la respuesta; el
  truco de la tabla sigue debajo como «otro camino». Al fallar, el mismo
  puente se dice con el resultado («…: 49 + 7 = 56»), para unirla a lo que ya
  se sabe. Deducir lo nuevo de lo sabido es de lo que mejor funciona con las
  tablas difíciles.
- **Las confusiones típicas se reconocen.** Un fallo casi nunca es al azar. Al
  fallar, el juego dice cuál de estas cuatro confusiones fue, con cariño:
  - la de al lado: «Diste 42, que es 6 × 7: la de al lado»;
  - sumar en lugar de multiplicar: «Sumaste: 6 + 8 = 14»;
  - las cifras al revés;
  - otra de la misma tabla.

  Si la misma confusión se repite, pregunta enseguida la que se cruza y
  luego otra vez la original, para compararlas. Si lo que se repite es sumar,
  recuerda que «×» es «veces». La vista para adultos dice qué se le cruza más,
  solo si pasó más de una vez.
- **Cada tabla tiene su truco** (el del 9 es «por 10 y una vez menos»), con los
  números de la pregunta, y la voz lo lee. El último paso lo da quien juega: la
  ayuda no da la respuesta.
- **🔍 Antes de practicar una tabla, se descubre.** La primera vez que se
  elige una tabla en el menú, se arma fila a fila: cada toque de «Otra fila»
  añade una fila de N puntos y dice la multiplicación («3 × 7 = 21: 3 filas
  de 7»), mientras se cuenta de N en N (7, 14, 21…). En todo el juego,
  a × b son **a filas de b**, igual que en la ayuda de la partida. Con las 10 filas
  aparecen el truco de la tabla, con un ejemplo, y cuáles de sus
  multiplicaciones son nuevas: las de antes ya se vieron del otro lado
  (7 × 3 es 3 × 7), así que de la del 7 solo son nuevas 7 × 7, 7 × 8, 7 × 9 y
  7 × 10. Se puede saltar en cualquier momento; no sale si la tabla ya se
  jugó, y desde «Mi jardín» («🔍 Ver la tabla del N») se vuelve a ver.
- **Tablas del 1 al 9**, cada una del ×1 al ×10, y un desafío que mezcla las
  del 2 al 9. Las del 10, 11 y 12 se quitaron: la del 10 no exige memoria (se
  añade un cero) y la 11 y la 12 dispersaban la práctica.
- **7 × 8 y 8 × 7 son la misma planta.** Lo que se responde en un orden cuenta
  para el otro, así que del 1 al 9 (cada una hasta ×10) hay **54 plantas**, no
  90: la del 1 trae 10 nuevas, la del 2 nueve, y así hasta la del 9, que solo
  trae dos (9 × 9 y 9 × 10). Al repasar, cada pareja sale en un orden al azar,
  y el Desafío del Arcoíris pregunta una vez cada pareja del 2 al 9 (36).
- **«Mi mapa de tablas»** muestra las 90 multiplicaciones (las dos casillas de
  una pareja dicen lo mismo) en estos estados:

  | Estado | Cuándo |
  | --- | --- |
  | 🌸 Florecida (o lo de su mundo) | Desde el último fallo, **escrita en 6 segundos o menos en dos días distintos**. Es saberla de memoria |
  | 🥀 Marchita | Florecida, pero sin repasar en 14 días o más. Pide riego |
  | 🌷 Casi (o lo de su mundo) | Desde el último fallo, escrita rápido una vez, o acertada dos veces, sin abrir la ayuda |
  | 🌱 Practicando | Jugada, sin llegar a «casi» |
  | (gris) | Sin jugar |

  Dos días, porque lo que se recuerda al día siguiente ya no es memoria de
  corto plazo. Lo acertado en una pregunta en la que se abrió la ayuda no cuenta
  para «casi», florecer ni regar (el dibujo deja contar los puntos), y el juego lo
  dice al acertar, en voz y por escrito. Un acierto lento no
  quita lo ganado; solo un fallo reinicia la cuenta. Tocar una tabla en el
  mapa la abre para practicar.
- **«🌻 Mi jardín»** dibuja las 54 plantas en nueve bancales en escalera, uno
  por tabla, y cada una crece según se domina: 🟫 por sembrar, 🌱 brote,
  🌷 capullo, la flor de su tabla cuando florece y 🥀 si se marchita. Cada
  planta lo dice también con texto («7 por 8 y 8 por 7: flor, te la sabes»).
  Arriba están la cuenta de flores, una barra de progreso y un consejo de qué
  hacer ahora; tocar un bancal abre esa tabla. El menú dice cuántas flores hay
  y la pantalla de victoria lleva al jardín.
- **Cada tabla crece por soltura**, siempre contra uno mismo, nunca contra
  otros. Su estatus se ve junto al número en el mapa y en cada bancal del
  jardín, con un dibujo distinto para cada uno:

  | Estatus | Cuándo (en sus diez multiplicaciones) |
  | --- | --- |
  | Semilla | Se jugó alguna |
  | Arbolito | Todas al menos en «casi»: se la sabe |
  | Árbol | Todas escritas con soltura en 2 días distintos desde su último fallo: la tabla entera florecida |
  | Árbol con frutos | Todas en 3 días distintos, y ninguna lleva 14 días sin repasarse |

  Soltura es escribir bien en 6 segundos o menos. **Con «Sin prisa»** (el
  ajuste de la Aventura) no cuenta el tiempo: basta con escribir bien,
  aunque elegir entre opciones no alcanza. Al subir a un estatus que la
  tabla nunca había tenido, la victoria lo celebra y lo dice («¡Tu tabla del
  7 ya es un árbol!»). Bajar por un fallo y volver a subir no se celebra dos
  veces. Se llama «arbolito» y no «brote» porque en el jardín «brote» es la
  planta que se está practicando.
- **Regar: lo que no se repasa se marchita.** Una flor que lleva 14 días o más
  sin salir se marchita. No se pierde (sigue contando como florecida), pero
  entra en «lo que me falta» para repasarla, y al acertarla revive. Repasar
  espaciado es lo que fija la memoria a largo plazo.
- **«Practicar lo que me falta»** arma una partida con lo que está en
  «practicando» o «casi» y lo marchito: primero lo fallado la última vez, luego
  lo que se practica, luego lo «casi» de otro día (que hoy puede florecer) y
  las flores marchitas. Así el repaso sigue entre días, no solo dentro de una
  partida. El botón solo aparece si hay algo pendiente.
- **Al ganar, el juego dice lo aprendido**: qué multiplicaciones florecieron
  en esa partida, cuántas flores se regaron, cuántas quedan «casi» (y qué
  falta: escribirlas rápido otro día) o cuántas van en camino. También dice
  cuántas estrellas se ganaron y cuántas faltan para lo siguiente de la tienda.
- **Las estrellas se gastan en el «🛍️ Tienda de Lumi».** Hay 18 amigos y
  adornos, de la mariposa (10 ⭐, alcanza con la primera partida) al dragón y
  el unicornio (180 ⭐). Lo comprado vive para siempre en el mundo de quien juega y acompaña cada
  partida. Las estrellas premian sobre todo aprender: 1 por acierto, **5 cuando
  una multiplicación florece**, 10 por la meta de hoy y de 1 a 3 por cada
  nivel de la Aventura. Es **la única moneda** del juego: la estrella solo se
  usa para ella. Los aciertos de la partida llevan el icono de «listo» y los
  puntos de la Aventura, el de la chispa. El menú dice cuántas faltan para lo
  siguiente.
- **La meta de hoy.** Siempre la misma: acertar 10 respuestas en el día, en lo
  que se quiera (tablas, retos, fracciones o venciendo en la Aventura), con 10
  estrellas de premio.
  - Antes era una misión distinta cada día, con su propia regla que había que
    leer.
  - El menú dice cuánto se lleva («3 de 10») y muestra los últimos 7 días y los
    días seguidos.
  - Al cumplirla, Lumi lo dice y la victoria lo recuerda.
  - **Faltar un día no quita nada**: las estrellas, los amigos y los días
    cumplidos se quedan; solo la racha vuelve a empezar.
- **➗ Dividir: la multiplicación al revés.** Pregunta «56 ÷ 8». Las divisiones
  salen de las multiplicaciones que ya se saben («casi» o florecidas), en los
  dos sentidos (56 ÷ 8 y 56 ÷ 7). Mientras se sepan menos de 6, se divide entre
  2, 3, 4 y 5. Las opciones falsas son errores de verdad: un grupo de más, uno
  de menos y el divisor. La ayuda reparte los puntos en filas y da el camino
  («8 × ? = 56, cuenta de 8 en 8»), no la respuesta. Al contestar se explica
  con la multiplicación: «56 ÷ 8 = 7, porque 8 × 7 = 56».
- **📖 Problemas cortos.** Historias del jardín de una o dos frases, la mitad de
  multiplicar («4 macetas con 6 flores cada una») y la mitad de dividir
  («24 semillas en 4 macetas»), con factores del 2 al 9. Lo que enseñan es
  decidir qué operación hace falta: la pista y la explicación la nombran
  («Es una división: 24 ÷ 4 = 6»). El problema se escribe encima del girasol y
  la voz lo lee. Uno fallado vuelve con la misma historia.
- **🧺 Dividir con lo que sobra** (el primer tema nuevo de la Fase 3, #71).
  Pregunta «17 ÷ 5» y se elige entre cuatro respuestas como «3, sobran 2».
  - **Las falsas son los errores típicos:**
    - una fila de menos («2, sobran 7»: en 7 cabe otro 5);
    - las dos partes al revés («2, sobran 3»);
    - olvidar lo que sobra («3, sobran 0»);
    - contar mal lo que sobra.
  - **Al fallar se explica el error elegido**, y después la cuenta («porque
    5 × 3 = 15 y de 15 a 17 faltan 2»).
  - **La ayuda** dibuja los puntos en filas del divisor. Las filas completas
    son el cociente, y lo que sobra va aparte, en naranja.
  - Diez divisiones distintas por partida, siempre con algo que sobra.
    Con pocas tablas sabidas, el divisor va del 2 al 5.
  - Lo fallado vuelve. No cuenta para el mapa ni el jardín, pero queda en la
    vista para adultos y en el informe.
- **🔢 Múltiplos y divisores** (Fase 3, #71). Diez preguntas por partida, de
  tres clases: «¿Cuál es múltiplo de 6?» (4), «¿Cuál es divisor de 24?» (3)
  y «¿Qué número está en la tabla del 4 y en la del 6?» (3, la respuesta es
  el más pequeño común).
  - **Las falsas son errores típicos, cada uno explicado al fallar:**
    - un divisor por múltiplo («2 es divisor de 6, no múltiplo»);
    - un número a uno de la tabla;
    - uno de otra tabla («27 está en la tabla del 3, pero no en la del 6»);
    - un múltiplo por divisor («48 es múltiplo de 24, no divisor»);
    - los que no dan exacto;
    - uno de una sola tabla;
    - la suma.
  - **La ayuda** muestra las tablas como filas de números, sin marcar la
    respuesta: la tabla pedida, las dos tablas, o una fila por opción
    contando hasta llegar al número.
  - Siempre se elige. Lo fallado vuelve, y con pocas tablas sabidas los
    números van del 2 al 5.
  - Queda en la vista para adultos y en el informe. Vive en `js/multiplos.js`.
- **📐 Perímetro y área** (Fase 3, #71). Diez preguntas por partida con
  huertos, corrales y patios, en metros:
  - 4 de **área:** «Un huerto mide 7 m de largo y 4 m de ancho. ¿Cuál es su
    área?»;
  - 3 de **perímetro:** «¿Cuánto mide su orilla?»;
  - 3 de **un lado desde el área:** «Tiene 28 m² y un lado de 7 m. ¿Cuánto
    mide el otro?».

  Las falsas son los errores típicos, cada uno explicado al fallar:
  - confundir área y perímetro;
  - sumar los lados en lugar de multiplicar;
  - sumar solo dos lados, u olvidar uno;
  - contar una fila de más;
  - restar en lugar de dividir.

  **La ayuda** dibuja el rectángulo en cuadritos de un metro, el mismo
  rectángulo de la ayuda de las tablas, con la medida de cada lado. En el
  perímetro, la orilla va en naranja; en «un lado», el que falta lleva «?».
  Se evitan los rectángulos en que área y perímetro dan lo mismo (4 × 4 y
  3 × 6), para que la confusión se note. Vive en `js/area.js`.
- **🪙 Decimales y dinero** (Fase 3, #71). Diez preguntas por partida, con
  pesos y centavos:
  - 3 de **sumar precios:** «Una paleta de $12.50 y un jugo de $8.75: ¿cuánto
    pagas?». Los centavos siempre pasan de un peso.
  - 3 de **el cambio:** «Pagas con $50 algo de $37.40». Nunca con 50
    centavos, porque ahí pedir prestado o no daría lo mismo.
  - 2 de **varias cosas iguales:** «3 cuadernos de $12.50».
  - 2 de **comparar decimales:** «¿Cuál es el número más grande?», con 0.5,
    0.45, 0.4 y 0.09.

  Las falsas son los errores típicos, cada uno explicado al fallar:
  - no llevar el peso de los centavos;
  - copiar los centavos en el cambio, o no pedir el peso prestado;
  - multiplicar solo los pesos;
  - creer que más cifras es más grande.

  **La ayuda**, sin dar la respuesta:
  - la cuenta en columnas de pesos y centavos;
  - contar el cambio hacia arriba, por saltos, como en la tienda;
  - el precio repetido una vez por cosa;
  - una tira por número decimal.

  Todo se cuenta en centavos enteros, para que no haya errores de redondeo.
  Vive en `js/dinero.js`.
- **💯 Porcentajes** (Fase 3, #71). Solo los amables: 10, 20, 25, 50 y 75 %.
  Diez preguntas por partida:
  - 4 de **el tanto por ciento de un número:** «¿Cuánto es el 25% de 40?»;
  - 3 de **descuentos:** «Un juguete cuesta $80 y tiene 25% de descuento.
    ¿Cuánto pagas?»;
  - 3 de **fracción y porcentaje:** «¿Qué porcentaje es la cuarta parte?».

  Las falsas son los errores típicos, cada uno explicado al fallar:
  - tomar el porcentaje como la respuesta;
  - restar el número en lugar de sacar el porcentaje;
  - confundir la mitad con la cuarta parte;
  - pagar el descuento en lugar del precio, o sumarlo;
  - «la cuarta parte es el 4 %».

  **La ayuda** pinta 100 cuadritos: el porcentaje coloreado, o el 100
  partido en sus partes iguales, sin pintar la respuesta. Los números dan
  siempre exacto, y los descuentos nunca dejan centavos. Con pocas tablas
  sabidas, solo la mitad, la cuarta y la décima parte. Vive en
  `js/porcentajes.js`.
- **🔟 Fracciones decimales** (Fase 3, #102). Une las fracciones con el
  punto decimal: décimos y centésimos. Diez preguntas por partida:
  - 3 de **fracción a decimal:** «¿Cómo se escribe 3/10 con punto decimal?»;
  - 3 de **decimal a fracción:** «¿Qué fracción es 0.25?»;
  - 2 de **comparar:** «¿Cuál es el número más grande?», con decimales y
    fracciones mezclados (0.7, 0.65, 6/10, 69/100);
  - 2 de **sumar décimos** que pasan del entero: «¿Cuánto es 0.6 + 0.5?».

  Las falsas son los errores típicos, cada uno explicado al fallar:
  - décimos por centésimos (3/10 = 0.03) o al revés (25/100 = 2.5);
  - el número de abajo equivocado (0.25 = 25/10) o la fracción al revés
    (1/25);
  - «más cifras es más grande» (0.65 > 0.7);
  - sumar las cifras sin llevar al entero (0.6 + 0.5 = 0.11), u olvidar el
    entero (0.1).

  **La ayuda** es una tira de 10 partes para los décimos y 100 cuadritos
  para los centésimos; al comparar, una tira por opción, llena según lo que
  vale; al sumar, las dos tiras juntas. Con pocas tablas sabidas, solo
  décimos. Ninguna falsa vale lo mismo que la buena (3/10 y 30/100 no
  salen juntas). Todo se cuenta en milésimos enteros. Vive en
  `js/decimales.js`.
- **🕒 Medidas de tiempo** (Fase 3, #105). Una hora tiene 60 minutos, no
  100, y cada número del reloj son 5 minutos (la tabla del 5). Diez
  preguntas por partida:
  - 3 de **leer el reloj** de manecillas (un reloj dibujado, al lado de la
    pregunta);
  - 3 de **qué hora será:** «Son las 3:50. ¿Qué hora será en 20 minutos?»;
  - 2 de **cuánto dura:** «Sale a las 3:40 y llega a las 4:15. ¿Cuántos
    minutos tardó?»;
  - 2 de **horas a minutos:** «¿Cuántos minutos son 2 horas y 15 minutos?»
    o «¿… un cuarto de hora?».

  Las falsas son los errores típicos, cada uno explicado al fallar:
  - leer el número y no los minutos (la larga en el 10 como «10 minutos»);
  - cambiar las manecillas, o tomar la hora a la que la corta ya casi llega;
  - contar la hora como de 100 minutos: «3:70», «415 − 340 = 75», «215»;
  - no pasar a la hora siguiente (3:50 + 20 = «3:10»).

  **La ayuda:** al leer, el reloj grande con los minutos junto a cada
  número; al sumar y en cuánto dura, bloques de 5 minutos partidos por la
  raya de la hora en punto; al convertir, cada hora en 12 bloques de 5.
  Para el lector de pantalla, el reloj se describe por dónde están las
  manecillas, sin decir la hora. Siempre se pasa a la hora siguiente, sin
  a. m. ni p. m. Con pocas tablas sabidas, solo en punto, y cuarto, y media
  y menos cuarto. Vive en `js/tiempo.js`.
- **📅 El calendario** (Fase 3, #108). La semana tiene 7 días (la tabla del
  7) y los meses 28, 30 o 31; se une con la división con residuo: 10 días
  son 1 semana y 3 días. Diez preguntas por partida:
  - 3 de **días y semanas:** «¿Cuántos días son 2 semanas y 3 días?»;
  - 3 de **qué día será:** «Hoy es martes. ¿Qué día será en 10 días?», o
    con un mes dibujado en el que solo la primera semana tiene números:
    «El 1 de marzo es jueves. ¿Qué día de la semana es el 15?»;
  - 2 de **los meses:** «¿Cuántos días tiene abril?», «¿Qué mes es 5 meses
    después de septiembre?»;
  - 2 de **días entre dos fechas:** «Del 25 de mayo al 3 de junio, ¿cuántos
    días pasan?».

  Las falsas son los errores típicos, cada uno explicado al fallar:
  - semanas de 10 días o de 5 (los de escuela), o sumar 2 + 7;
  - contar el día de hoy, o contar las semanas y no los días que sobran;
  - no dar la vuelta al año (quedarse en diciembre);
  - «todos los meses tienen 30 días»;
  - restar las fechas sin mirar el mes (25 − 3 = 22), o contar los dos días.

  **La ayuda:** una fila de 7 cuadritos por semana; los 7 días con hoy
  marcado; la columna del 1 en el calendario (1, 8, 15, 22, 29); los meses
  en los nudillos de los dos puños; los 12 meses en fila; el camino de una
  fecha a otra, un cuadrito por día. No usa la fecha del aparato, y febrero
  tiene 28 días (los años bisiestos quedan fuera). Con pocas tablas sabidas:
  semanas enteras, hasta 7 días y sin cruzar de mes. Vive en
  `js/calendario.js`.
- **👫 En equipo** (Fase 3, #70, sin servidor). Dos o tres niños se turnan
  en el mismo aparato.
  - Se marcan quiénes juegan, o se añade a quien falta: si ya tiene jardín
    se marca, y si no, se le crea.
  - Empieza quien abrió el modo. Antes de cada pregunta, la banda y la voz
    dicen de quién es el turno, y se carga **su** jardín: lo que contesta
    crece en él, con sus estrellas y su meta de hoy.
  - La meta es común: 10 aciertos entre todos. La victoria es del equipo
    («Entre todos acertaron 10») y no compara quién acertó más.
  - No hay mensajes entre niños: el único campo es el nombre de quien falta.
  - Al terminar o al salir, vuelve el jardín de quien abrió el modo.
- **🧩 Retos de lógica.** Las mismas tablas, pidiendo pensar y no solo
  recordar. Cada partida trae 10 retos, dos de cada clase:

  | Reto | Ejemplo |
  | --- | --- |
  | ¿Cuál da más? | 6 × 7, 5 × 8, 4 × 9 o 7 × 5 |
  | El número misterioso | «Soy el más pequeño que está en la tabla del 4 y en la del 6» (12) |
  | ¿Qué número falta? | 7, 14, 21, __ (también con el hueco en medio) |
  | Partir una multiplicación | 7 × 8 = 7 × 5 + 7 × __ |
  | El intruso | ¿Cuál no está en la tabla del 4? 12, 20, 26, 32 |

  Se responden eligiendo. Las opciones falsas son errores de verdad (un
  número común que no es el más pequeño, uno de la serie más, el factor
  entero en vez del resto…). La ayuda da el camino, no la respuesta; en
  «partir» dibuja el rectángulo con su hueco después de 5 columnas. Un reto
  fallado vuelve igual. Mientras se sepan menos de 6 multiplicaciones, los
  retos usan las tablas del 2 al 5.
- **🍕 Fracciones** (para 4.º a 6.º de primaria). Al tocarlo se elige qué
  practicar: **🎲 todo mezclado** o **una sola clase**, con 10 preguntas de
  esa clase (de un número: 4 de una parte y 6 de varias; comparar: las tres
  variantes; sumar y restar: 5 y 5; distinto denominador: 5 con múltiplo y
  5 sin). La victoria dice qué clase fue. Con todo mezclado, la partida trae
  10 preguntas de cinco clases:
  - **De un número** (3): «¿Cuánto es 3/4 de 24?» es dividir y multiplicar con
    lo que ya se sabe: un cuarto de 24 es 24 ÷ 4 = 6, y tres cuartos,
    3 × 6 = 18. Una de una parte (1/4 de 24) y dos de varias (3/4 de 24),
    con partes del 2 al 9 (del 2 al 5 mientras se sepan menos de 6
    multiplicaciones).
  - **Equivalentes** (2): «¿Cuál fracción es igual a 1/2?». La buena
    multiplica arriba y abajo por lo mismo (2/4); las falsas son los errores
    de siempre: sumar lo mismo arriba y abajo (3/4) o multiplicar solo uno
    (1/4).
  - **Comparar** (1): «¿Cuál es la más grande?» entre cuatro, en una de estas
    variantes: con el mismo
    número de abajo, con el mismo de arriba (1/3 > 1/5: el error clásico es
    creer que gana el 5) y con distintos, pasándolas a uno común («Con 12
    abajo: 3/4 = 9/12…»).

  - **Sumar y restar con el mismo número de abajo** (2, una suma y una
    resta): «¿Cuánto es 2/7 + 3/7?» y «¿Cuánto es 5/8 − 2/8?». Se suman o
    restan solo las partes: el número de abajo dice su tamaño y no cambia.
    Las opciones falsas son sumar también los de abajo (5/14, el error más
    común), hacer la otra operación y una parte de más o de menos. La ayuda:
    al sumar, dos tiras para juntar lo verde; al restar, una para quitar
    partes.

  - **Sumar con distinto número de abajo** (2): «¿Cuánto es 1/2 + 1/4?» (un
    número de abajo es múltiplo del otro) y «1/2 + 1/3» (no lo es), con el
    común hasta 12. Primero se pasan al mismo número de abajo: «Con 6 abajo,
    1/2 = 3/6 y 1/3 = 2/6; 3 + 2 = 5». Las opciones falsas son sumar arriba y
    abajo (2/5, el error clásico), sumar arriba y dejar el número de abajo
    más grande y una parte de más o de menos. La ayuda dibuja las dos tiras y
    una vacía partida en el común («?/6») para contar.

  Al ganar se dice la idea de la última pregunta (por ejemplo: «Con el mismo
  número de abajo, se suman o se restan solo los de arriba»).

  En equivalentes, comparar y las sumas, la ayuda dibuja tiras del mismo largo, partidas
  en partes iguales y con lo tomado en verde: la de la pregunta y una por
  opción, en el orden de los botones (se compara, no se regala). Esas se
  eligen siempre.

  En «de un número», las opciones falsas son los errores típicos: quedarse con una sola parte (6),
  calcular lo que sobra y dividir entre el número de arriba (24 ÷ 3 = 8). La
  ayuda reparte el rectángulo en filas iguales (cada fila, una parte) y pinta
  de verde las que se toman. La voz dice «tres cuartos». Se escribe solo si
  la multiplicación de debajo (4 × 6) ya floreció.
- **Dividir, los problemas, los retos de lógica y las fracciones no cuentan para el mapa ni el jardín.** Esos miden
  si la multiplicación se sabe de memoria, escrita en 6 segundos; una división
  hecha con el truco o un problema que primero hay que leer tardan más y no
  deben marchitar ni florecer nada. Sí dan estrellas y sus aciertos cuentan para
  la meta de hoy. Se responde escribiendo solo si la multiplicación de
  debajo ya floreció; si no, eligiendo.

- **Varios niños en el mismo dispositivo.** Cada quien tiene su mundo:
  intentos, flores, estrellas, amigos de la tienda, misiones y tablas
  descubiertas. Al abrir el juego, «¿Quién juega?» muestra un botón por
  jardín con su cuenta de flores; quien es nuevo escribe su nombre. Escribir
  un nombre que ya tiene jardín sigue con ese, sin duplicarlo; sin nombre,
  cada quien tiene su propio jardín.
  «👥 ¿Quién juega?» (en el menú y al ganar) ya no borra nada: antes
  «Salir / Otro nombre» borraba todo, y otro niño que lo tocara se llevaba
  semanas de práctica. Los ajustes (voz, sonidos, movimiento) son del
  dispositivo. Lo que había antes de los perfiles pasa al primero.
- **«👪 Para las personas adultas»** (en la bienvenida y en el menú): por
  cada jardín, las flores, los capullos, los brotes y las marchitas; lo que
  más falla (de sus últimos 5 intentos, lo que aún no florece); y qué días
  practicó de las últimas dos semanas (también los días de solo fracciones o
  retos). De **fracciones y retos de lógica**, cuántas de sus últimas
  respuestas acertó en cada clase, cuál le cuesta más (con al menos 4
  respuestas y menos de 6 de cada 10 bien) y, si es de fracciones, qué botón
  la practica sola. Se guarda solo el día y si estuvo bien, las últimas 30
  por clase; va en la copia de seguridad y se borra con el jardín. Si hay algo que repasar, dice que
  «Practicar lo que me falta» empieza justo por ahí. Desde ahí se borra un
  jardín, con confirmación, y solo ese. Todo sale de lo que el juego ya
  guarda y no se envía a ningún lado.
- **Informe para imprimir** (en la vista para adultos, un botón por jardín).
  «Imprimir o guardar el informe» arma una hoja carta para madres, padres y
  docentes y abre el diálogo de imprimir del navegador, que también la guarda
  como PDF. La hoja trae:
  - cómo va cada tabla (estatus y cuántas sabe de memoria) y cuáles domina;
  - lo que más le cuesta y lo que se le cruza;
  - qué días practicó de las últimas dos semanas y cuántas veces cumplió la
    meta del día;
  - fracciones, retos y Aventura, si jugó;
  - **una sola idea concreta para casa**, según lo que más ayudaría ahora
    (decir juntas en voz alta las dos que se le cruzan, la que más le
    cuesta, practicar poco cada día…).

  Sale solo de lo guardado en el aparato, sin servidor. En pantalla no se
  ve, e imprimir cualquier otra pantalla sigue igual.
- **🛟 Cuidar el progreso** (en la vista para adultos). Lo guardado vive solo
  en el navegador del dispositivo, así que:
  - «💾 Guardar una copia» descarga un archivo con todos los jardines, y
    «📂 Recuperar una copia» los restaura aquí o en otro dispositivo (pide
    confirmar: reemplaza los jardines que haya). Sin servidor ni cuentas. Si
    el dispositivo no deja guardarla entera (sin espacio), no cambia nada.
    Lo de la copia se vuelve a validar al cargarlo: fechas que no existen,
    estrellas negativas o datos de otro tipo no rompen el juego.
  - En iPad o iPhone sin instalar, avisa que hay que instalarlo: Safari borra
    lo de un sitio que pasa 7 días sin abrirse si no está en la pantalla de
    inicio.
  - Al abrir esta vista, el juego pide al navegador que conserve los datos
    (en algunos navegadores lo pregunta con un aviso, por eso lo ve un adulto
    y no el niño al entrar) y dice si aceptó y cuándo se descargó la última
    copia.

Con teclado (en una tableta estos atajos no se muestran):

| Tecla | Qué hace |
| --- | --- |
| `1`–`9` | Elegir tabla en el menú |
| `1`–`4` | Elegir respuesta, cuando hay opciones |
| `0`–`9`, `Retroceso`, `Enter` | Escribir la respuesta, borrar y mandarla, cuando se escribe |
| `H` | Abrir o cerrar la ayuda |
| `↑` `↓` | Quitar o poner una fila, con el foco en el rectángulo de la ayuda |
| `←` `→` | Mover el corte del rectángulo de la ayuda |
| `Enter` o `Espacio` | Seguir a la siguiente pregunta |
| `Espacio` | Otra fila, al descubrir una tabla |
| `Esc` | Volver al menú, desde el juego, el mapa, el jardín, la tienda o al descubrir una tabla; desde la vista para adultos, volver a donde se estaba |

En **Ajustes** se pueden apagar por separado la voz, los sonidos y la música, ajustar el volumen de la música (de 0 a 10; se oye al momento), elegir la
velocidad de la voz (despacio, normal o rápida), «Probar la voz» y activar «menos movimiento».
Este último se enciende solo si el dispositivo ya lo pide, y apaga los
fundidos de entrada, la onda de los botones y los adornos que flotan.

**La voz.** En cada variante de español (primero la de México, luego la de Estados
Unidos, la latinoamericana y la de España) el juego prefiere la voz del aparato a la
de red, que se calla sin internet. Si una voz de red no empieza en 2,5 s o falla, se
pasa a una del aparato o avisa. Junto a la pregunta, 🔊 «Oír otra vez» la vuelve a
leer, y en Ajustes, «Probar la voz» la prueba.

**Música de fondo.** Compuesta para el juego y tocada con el sintetizador del
navegador, sin archivos ni internet: una pieza para cada mundo del jardín, más
tranquilas (campirana en el huerto, suave y en menor en el bosque, con pasos
grandes entre dinosaurios, flotante en el espacio, como olas en el mar, de
rancho en la granja, con sabor árabe en el desierto y dulce entre flores; en la
bienvenida, una neutra), y una distinta para cada mundo de la Aventura (alegre en el huerto, saltarina con
los monstruos, misteriosa y en menor con los fantasmas, menor y apurada con los
zombis, «espacial» en escala lidia con los aliens y lenta, como olas, en el
mar). Cada pieza tiene forma de canción (tema, respuesta una tercera arriba, el tema más agudo y un respiro) y tarda de uno a casi dos minutos en repetirse. Va bajita, baja más
mientras habla la voz y se calla al cambiar de app. Empieza con el primer
toque, porque los navegadores no dejan sonar antes.

**En el teléfono, tocar no mueve la pantalla.** Los teclados (con la
distribución de un teléfono: 1 2 3 / 4 5 6 / 7 8 9 / ⌫ 0 ✓), las opciones y la
arena no desplazan la página aunque el dedo se deslice, y dos toques rápidos ya
no hacen zoom. El zoom con dos dedos sigue disponible. Todo lo que se toca mide al menos 44 × 44 px (lo que piden
Apple y la WCAG para dedos), y en un teléfono, hasta uno pequeño de 360 × 640,
la pregunta y sus respuestas, el teclado de escribir y el nivel entero de la
Aventura se ven sin desplazarse. **Con el teléfono acostado** se usa el ancho: en la partida, la
pregunta a la izquierda y las respuestas o el teclado a la derecha; en la
Aventura, la arena a la izquierda (tan alta como quepa) y el teclado a la
derecha; en el menú, quién juega y la misión lado a lado, y las tablas de cinco
en cinco. «Ajustes» queda como un icono en la esquina.

### Velocidad de la voz

En **Ajustes**, el botón «Velocidad» cambia de posición con cada toque
(Despacio → Normal → Rápida → Despacio). La voz anuncia el cambio ya a la
velocidad nueva, para que se oiga la diferencia.

| Posición | Velocidad | Para quién |
| --- | --- | --- |
| Despacio | 0,8 | Quien aún está aprendiendo a leer o a oír los números |
| Normal | 0,95 | La de serie |
| Rápida | 1,2 | Quien ya domina la tabla y no quiere esperar a que termine la frase |

La velocidad elegida se recuerda en el dispositivo. Quien tenía activado «Voz
despacio» en la versión anterior sigue en Despacio.

No se sube de 1,2: a partir de ahí, en español, los números se atropellan
(«siete por ocho, cincuenta y seis»). Además, cada voz del sistema acelera
distinto: en iPad la misma velocidad suena más rápida que en Android.

## Instalarlo y usarlo sin internet

Basta con abrir el sitio una vez con conexión. A partir de ahí carga y se juega
sin internet, y en una tableta o un teléfono se puede añadir a la pantalla de
inicio («Añadir a pantalla de inicio» o «Instalar»).

**En iPad o iPhone, instálalo.** Safari borra lo que guardó un sitio que pasa 7
días sin abrirse, salvo que esté en la pantalla de inicio: Compartir → «Añadir
a pantalla de inicio», y abrirlo desde ese ícono. Y de vez en cuando, una copia
desde «Para las personas adultas».

Cuando se publica una versión nueva, el dispositivo la descarga en segundo plano
y la usa **la siguiente vez que se abre el juego**, nunca a mitad de una partida.

## Desarrollo

El sitio no necesita ninguna dependencia para funcionar: es `index.html` más
archivos estáticos. Node.js solo hace falta para construirlo y probarlo.

`index.html` tiene la estructura y el script principal. El arte, el sonido,
los datos y los estilos propios van aparte, como scripts clásicos (no
módulos), para que lo que declaran siga siendo global:

| Archivo | Qué lleva |
| --- | --- |
| `js/datos.js` | Mundos y personajes, héroes y mundos de la Aventura, trucos por tabla, colores del menú |
| `js/arte.js` | Paisajes, Lumi, plantas y el arte de la Aventura, en SVG |
| `js/sonido.js` | Música de fondo, audio sintético y sonidos por capas |
| `js/multiplos.js` | El tema de múltiplos y divisores |
| `js/area.js` | El tema de perímetro y área |
| `js/dinero.js` | El tema de decimales y dinero |
| `js/porcentajes.js` | El tema de porcentajes |
| `js/decimales.js` | El tema de fracciones decimales |
| `js/tiempo.js` | El tema de medidas de tiempo |
| `js/calendario.js` | El tema del calendario |
| `js/mundo.js` | El mundo vivo: los lugares, sus dibujos y cuándo despiertan |
| `js/ensenar.js` | «Enséñale a Lumi»: cómo se arman las dudas de Lumi |
| `js/retos.js` | Retos con código: el código, sus preguntas y el enlace |
| `js/qr.js` | El código QR del enlace de un reto, dibujado sin bibliotecas |
| `js/semillero.js` | «Antes de multiplicar»: contar a saltos, grupos iguales y dobles |
| `js/grupo.js` | El código de avance y su enlace, para «Mi grupo» |
| `js/juego-mision.js` | Parte del juego: las estrellas, la tienda y la misión del día |
| `js/juego-fracciones.js` | Parte del juego: dividir con lo que sobra y fracciones de un número |
| `js/juego-ayuda.js` | Parte del juego: la ayuda que se toca (el rectángulo de filas y columnas) |
| `js/juego-adultos.js` | Parte del juego: las copias de seguridad y la actividad que ve la persona adulta |
| `js/juego-retos.js` | Parte del juego: la pantalla de los retos con código |
| `js/juego-lumi.js` | Parte del juego: Lumi crece contigo |
| `js/juego-aventura.js` | Parte del juego: el camino y las operaciones de cada mundo de la Aventura |
| `js/juego-trazos.js` | Parte del juego: reconocer las cifras escritas con el dedo |
| `js/juego-hojas.js` | Parte del juego: la hoja de práctica y la nota para la familia |
| `js/juego-grupo.js` | Parte del juego: mostrar el avance en un QR y la lista «Mi grupo» |
| `js/juego-jardin.js` | Parte del juego: qué se sabe de cada multiplicación, el riego, el estatus de cada tabla y «Mi jardín» |
| `js/juego-preguntas.js` | Parte del juego: la partida, sus preguntas y opciones, las pistas y qué pasa al responder |
| `js/juego-temas.js` | Parte del juego: dividir, problemas cortos y retos de lógica |
| `js/juego-camino.js` | Parte del juego: «Seguir», el repaso de la semana, la Expedición de hoy, el diagnóstico y «Mi progreso» |
| `js/juego-modos.js` | Parte del juego: «Antes de multiplicar», «Enséñale a Lumi», lo propio de Pro y jugar en equipo |
| `js/juego-victoria.js` | Parte del juego: la victoria, las celebraciones, las esperas y compartir el puntaje |
| `js/juego-niveles.js` | Parte del juego: la Aventura por dentro y el fin de cada nivel |
| `js/juego-perfiles.js` | Parte del juego: los jardines de un aparato y el jardín de ejemplo |
| `js/juego-recuerdos.js` | Parte del juego: el diario de Lumi, «tú contra ti» y las 10 rebeldes |
| `juego.css` | Estilos propios (los de Tailwind están en `estilos.css`) |

Los `js/juego-*.js` salieron de `index.html` tal cual (Hito 7.7). También solo
declaran, pero sus funciones sí leen y guardan cuando el principal las llama.

Se cargan antes del script principal, en ese orden. Solo declaran: no leen
ni guardan nada y no hacen nada al cargar, y lo que usan del principal lo
usan solo dentro de funciones. La carga de los perfiles y el estado de la
Aventura se quedan en `index.html`. Si se añade un archivo, hay que ponerlo
también en la lista `ARCHIVOS` de `sw.js`, para que se guarde y funcione sin
internet. `pruebas/archivos.spec.mjs` lo comprueba, igual que el orden y que
nada se defina dos veces.

```sh
npm ci
npm run construir   # obligatorio después de tocar index.html, js/ o juego.css
npm test            # pruebas en Chromium, escritorio y tablet
npm run servir      # http://localhost:4173/jardin-magico-multiplicaciones/
npm run comprobar   # compuerta antes de fusionar: construcción al día + pruebas
node herramientas/medir-carga.mjs   # cuánto tarda en cargar con el procesador frenado y red lenta
```

`npm run construir` hace dos cosas:

1. Compila `estilos.css` con Tailwind, con solo las clases que usan `index.html`
   y `js/`.
2. Sella en `sw.js` una versión calculada a partir del contenido de los
   archivos del sitio. Así cada cambio publicado llega a los dispositivos que ya
   tienen el juego guardado.

**La compuerta es local:** `npm run comprobar` construye, falla si
`estilos.css` o `sw.js` no estaban al día y corre todas las pruebas. Hay que
pasarla antes de fusionar. Desde el 31 de octubre de 2026 no hay presupuesto
para GitHub Actions: el flujo `.github/workflows/pruebas.yml` solo se lanza a
mano.

Las pruebas (`pruebas/`) cubren el aprendizaje (orden, repasos y opciones), la
respuesta escrita (teclado, tiempo, ayuda y florecer), la didáctica
(rectángulo de ayuda y cada gesto para tocarlo, trucos, pistas desde lo que ya se sabe, tablas del 1 al 9, estados del mapa y lo
guardado por la versión anterior), la aventura (retos por mundo, vencer, corazones, operación que vuelve, jefe, sin prisa (velocidad, esperan en fila, sin perder corazones, sin premio por rapidez, lo que se recuerda),
niveles que se abren, elegir, escribir con el dedo y cuánto acierta el reconocedor, compartir la imagen, lo guardado), escribir con el dedo
también en el juego (leer, «Listo», borrar, tope de dos cifras, lo que se recuerda), aprender la letra (cuánto mejora
tras una corrección, corregir, cancelar, de cada jugador, lo guardado dañado, olvidarla desde la vista para adultos), descubrir una tabla (fila a fila, truco,
plantas nuevas, cuándo sale y cuándo no), la copia de seguridad (guardar y
recuperar en otro dispositivo, confirmar, archivos dañados o de otra versión,
aviso en iPad), los mundos (elegir, cambiar sin
borrar, lo que crece en cada uno, lo guardado de antes, contraste en cada
fondo), el teléfono acostado (lado a lado en 667 × 375 y 640 × 360, sin nada fuera de la pantalla), lo táctil (44 × 44 px en cada pantalla, la partida y el nivel sin desplazarse en 360 × 640, el texto dentro del girasol), el teléfono y la música (teclado de teléfono, tocar sin desplazar ni hacer zoom, música por pantalla, apagarla, bajar con la voz, callar en segundo plano), la usabilidad (nada tapa a nada, la respuesta junto a las opciones, el nivel de la aventura cabe en el teléfono, textos que no se contradicen), la presentación (paisaje de cada mundo, fundidos, relieve y onda, y que
«menos movimiento» lo apague), los perfiles y la vista para
adultos (cada quien lo suyo, cambiar sin borrar, borrar solo uno, lo que
más falla, días de práctica, lo de antes de los perfiles), el jardín (parejas, bancales y riego), las
estrellas y la meta de hoy (tienda, bono por florecer, meta de 10 aciertos que
premia una sola vez, días seguidos), dividir y los problemas
cortos (de dónde salen, opciones, ayuda, repaso y que no tocan el mapa), los
retos de lógica (cada clase, cien retos al azar bien calculados, repaso,
ayuda, victoria), las fracciones (errores típicos como opciones, nombres en
la voz, rectángulo repartido, repaso, cuándo se escribe), el uso con teclado y en tableta, la accesibilidad (axe, WCAG 2.1 AA), el modo sin
internet y la voz. Si Chromium está instalado fuera de la caché de Playwright,
su ruta se indica con `CHROMIUM_RUTA`.

Lo que cuenta como «rápido» para florecer es la constante `RAPIDO_MS` de
`index.html` (6000 ms, medidos desde que aparece la pregunta: incluye leerla o
oírla y teclear la respuesta). Las pruebas de `pruebas/didactica.spec.mjs`
fijan las reglas de cada estado.

Los días sin repasar que marchitan una flor son la constante `RIEGO_DIAS` de
`index.html` (14). Las pruebas de `pruebas/jardin.spec.mjs` fijan ese límite.

Las velocidades de la voz se definen en la constante `VELOCIDADES` de
`index.html`; es el único sitio que hay que tocar para ajustarlas. Las pruebas
de `pruebas/audio.spec.mjs` comprueban esos valores, así que hay que cambiarlas
a la vez.

## Archivos

| Archivo | Qué es |
| --- | --- |
| `index.html` | El juego: estructura y script principal |
| `js/datos.js`, `js/arte.js`, `js/sonido.js`, `js/multiplos.js`, `js/area.js`, `js/dinero.js`, `js/porcentajes.js`, `js/decimales.js`, `js/tiempo.js`, `js/calendario.js`, `js/mundo.js`, `js/ensenar.js`, `js/retos.js`, `js/qr.js`, `js/semillero.js` | Datos, arte, sonido y temas (ver «Desarrollo») |
| `juego.css` | Estilos propios del juego |
| `estilos.css` | Hoja de estilos generada; no se edita a mano |
| `estilos/entrada.css` | Entrada de Tailwind |
| `sw.js` | Service worker que guarda el juego para usarlo sin internet |
| `manifest.webmanifest`, `iconos/` | Para instalarlo en la pantalla de inicio |
| `fuentes/` | Fredoka One y Quicksand |
| `herramientas/construir.mjs` | Construcción |
| `pruebas/` | Pruebas automatizadas |
| `CHANGELOG.md` | Historial de cambios, con el PR de cada uno |

## Estado y pendientes

El estado del proyecto, lo que falta y quién lo tiene están en el
[issue de estado](https://github.com/dleon55/jardin-magico-multiplicaciones/issues/20).
Lo que cambió y cuándo está en [`CHANGELOG.md`](CHANGELOG.md).

## Licencias de las fuentes

Fredoka One y Quicksand se distribuyen bajo la SIL Open Font License 1.1. El
texto de cada licencia está en `fuentes/`.
