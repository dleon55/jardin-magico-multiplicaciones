# Guía de estilo visual

Reglas para que todo el arte del juego (la mascota, héroes, enemigos, plantas,
paisajes e iconos) se vea del **mismo juego**. Es la tarea F1.1 del
[plan](PLAN.md) ([#48](https://github.com/dleon55/jardin-magico-multiplicaciones/issues/48)).
Cada regla es medible, para poder revisar un dibujo nuevo contra ella.

## La identidad

- **Nombre:** «Lumi y las tablas». En el aparato, bajo el icono, solo «Lumi».
- **Lema:** «Aprende las tablas, crece tu mundo».
- **Objetivo, dicho a quien juega al entrar:** «Sábete las tablas del 1 al 9.
  Diez minutos al día.»
- **Concepto:** Lumi es una semilla. Cada tabla que te sabes la hace crecer a
  ella y despierta un lugar de tu mundo. El jardín, el espacio, el mar o los
  dinosaurios son escenarios de esa misma idea; ninguno es «el» juego.
- **Método:** descubrir (ver por qué 3 × 4 es 12), practicar (a tu paso, con
  pistas) y recordar (el repaso vuelve antes de que se olvide). Cada tabla
  muestra en cuál de los tres pasos va (`pasosDeTabla`, en `js/juego-jardin.js`);
  donde no caben las palabras, tres puntos: lleno = hecho, aro = el que toca
  (`puntosDePasos`).
- **Colores de la marca:** verde mar `#0f766e` (nombre, barra del navegador,
  fondo del icono), naranja `#c2410c` (el botón de entrar y el lema), sol
  `#facc15` y papel `#fef3c7`. Sin rosa ni pastel como base: es para niñas y
  niños por igual.
- **Icono:** Lumi contenta sobre un disco de papel, con fondo verde mar
  (`iconos/icono.svg`; los PNG salen de él, en paleta de 48 colores).
- La dirección del sitio y el nombre del repositorio conservan
  «jardin-magico-multiplicaciones» para no romper los enlaces ya repartidos.

## Lumi, su carácter

Lumi es una semilla que crece con lo que aprende quien juega. Todo lo que dice
sigue estos rasgos:

- **Curiosa:** pregunta antes que afirmar («¿Los buscamos juntos?»).
- **Se emociona con los números:** cuenta trucos y datos curiosos («7 × 8 = 56: 5, 6, 7, 8, en orden»).
- **Recuerda:** habla de lo que pasó de verdad (días seguidos, lo que antes se resistía).
- **Se equivoca y lo admite:** en «Enséñale a Lumi» falla a propósito y agradece que la corrijan.
- **Nunca regaña ni compara:** no dice «mal» ni «más lento»; un mal día no se anuncia.
- **Habla corto:** una idea por frase, en tú, con signos de exclamación con medida.

Dónde habla: el saludo del inicio (`saludoDeLumi`: la hora, lo que recuerda o un
truco del día), una frase en cada módulo (`LUGARES[…].lumi`), su diario al ganar
(`fraseDelDiario`) y la guía de la primera vez.

## La organización

Una sola pantalla de inicio, con las mismas secciones en el mismo orden en el
mundo y en la lista: **Hoy** (Expedición y meta del día), **tres atajos** (La
Aventura, Tablas, Duelo), y plegadas, **Más temas** (los cinco módulos), **Más
juegos** (En equipo, Retos con código) y **Mi avance**; al final, **Para las
personas adultas**. Reglas:

- Cada actividad vive en un solo módulo (`LUGARES[…].juegos`, en `js/mundo.js`);
  la prueba `plataforma.spec` lo vigila y recorre las dieciséis.
- Los módulos están siempre abiertos; lo que conviene saber antes se sugiere.
- Cada pantalla dice dónde se está: «Inicio › Fracciones» en el módulo, y el
  botón de volver dice a dónde vuelve («‹ Fracciones» o «‹ Inicio»).
- Lo que se empieza en un módulo vuelve a su módulo; lo que se empieza en el
  inicio vuelve al inicio.
- En el mapa, cada lugar se rotula con el nombre de su módulo; el nombre del
  lugar («Jardín de las partes») va dentro, como «En tu mundo: …».

## El sistema visual del inicio

Desde diciembre de 2026 todo lo que se abre desde el inicio usa la misma pieza. Lo
comprueba `pruebas/inicio-ordenado.spec.mjs`.

- **Hoy es una sola tarjeta** (`#hoy`): lo que sigue o la expedición, el aviso de
  Lumi como globo y la meta del día. Nada de tarjetas sueltas una tras otra.
- **Atajos** (`.atajos`): los tres mosaicos del inicio (La Aventura, Tablas, Duelo), en una
  fila de tres, con el título a la vista y el detalle solo para el lector de pantalla.
- **Secciones plegadas** (`details.plegado`): «Más temas», «Más juegos» y «Mi avance».
  Cerradas al empezar; cada aparato recuerda cuáles dejó abiertas (`ajustes.secciones`).
- **Mosaicos** (`.mosaico`) para los atajos, «Más juegos» y «Mi avance»: fondo blanco, borde de 2 px,
  esquinas de 1.1 rem, un icono en un círculo de color claro, el título y una línea
  corta. Cada uno lleva su acento (`.m-aventura`, `.m-huerto`…) con tres valores: el
  fondo del icono, el borde y la tinta del título; la tinta siempre oscura (AA).
  El que resume una sección ocupa el renglón entero (`.mosaico-ancho`).
- **Subtítulos de una idea**, de unas cinco palabras: el detalle va dentro.
- **Pestañas de «Mi avance»** (`.pestanas-avance`): Progreso, el mundo, Mapa, Camino y
  Tienda llevan arriba la misma barra; la abierta va rellena y con `aria-current`.
- **La tarjeta de cada estudiante:** tres datos a la vista (tablas que sabe, lo que le
  cuesta, días practicados), la medición y las hojas; el resto en «Ver el detalle».
- **Para las personas adultas**, tres partes en este orden y un índice arriba: Cada
  estudiante, Mi clase, Ayuda y ajustes. El índice desplaza la pantalla y no toca la
  dirección (ahí viajan los avances y la clase).
- **Un número principal:** las tablas que sabe. Las cosechas (o dinosaurios…) son el
  dibujo del mundo, las estrellas son la moneda y los tramos y banderines viven en su
  pantalla. No sumar otro número al inicio.
- **Un mensaje a la vez:** la victoria enseña uno (el más importante); lo demás va
  plegado. Tras un error, el tiempo alcanza para leer la explicación.
- Lo nuevo que se abra desde el inicio entra como mosaico, no como botón con su propio
  degradado.
- **Mientras carga**, nada se puede tocar a medias: la bienvenida, la guía y Ajustes
  esperan apagados (`aria-busy`) con «Preparando a Lumi…», y se encienden aunque algo
  falle al preparar.
- **La partida en una laptop o un proyector** (641 px o más de ancho y hasta 820 de
  alto) va en dos columnas: la pregunta a la izquierda, la respuesta, lo que pasó y
  «Siguiente» a la derecha. Tras un error, todo se ve sin desplazarse.
- **La competencia proyectada** (900 px o más de ancho) va a todo el ancho y sin
  título; marcador y turno de 32 px o más. «Siguiente equipo» tiene su lugar apartado
  para que nada se mueva al responder.
- **Marcar respuestas:** la correcta lleva ✓ (y «correcta» para el lector de pantalla);
  la elegida y equivocada va tachada, sin ✗, porque «✗» junto a un número se lee como
  «×». Pendiente: la partida todavía marca la equivocada con ✗.
- **La medición** no muestra cifras a quien responde; el resultado es para la persona
  adulta, en su tarjeta.

## Las palabras

Una sola palabra para cada cosa, en todo lo que lee quien juega o enseña:

| Se dice | Para | No se dice |
| --- | --- | --- |
| **mundo** | Todo lo de quien juega: su mapa, sus lugares y lo que ha crecido («El mundo de Sofía», «¡Tu mundo va creciendo!»). También el escenario que se elige al entrar (huerto, espacio, mar…). | «jardín» para hablar del perfil o del juego entero |
| **Mi huerto / Mi bosque / Mi selva / Mi cielo / Mi mar / Mi granja / Mi desierto / Mi jardín** | El lugar donde crecen las 54 multiplicaciones; se llama según el mundo elegido (`MUNDOS[…].lugar`). | «Mi jardín» en un mundo que no es de flores |
| **¿Quién juega?** | Cambiar de persona en un mismo aparato. | «Cambiar de jardín», «Cambiar de jugador» |
| **marca** | El mejor resultado de un reto («Tu marca va en el código»). | — |
| **distintivo** | Con personas adultas: los 3 signos al azar que separan a dos personas con el mismo nombre en «Mi grupo» («Sofía (K7M)»). En el código se llama `marca`. | «marca» |
| **avance** | Lo guardado de cada quien, al hablar con personas adultas (copia, borrar, informe). | «jardín» |
| **Tienda de Lumi** | Donde las estrellas se cambian por amigos. | «Vivero mágico» |
| **Expedición de hoy**, con **paradas** y **banderines** | La práctica corta del día. | — |
| **tabla**, **multiplicación** | El contenido. | «operación», «cuenta» |

Los nombres propios no cambian: el mundo «Jardín de flores», el lugar «Jardín
de las partes» y los problemas que ocurren en un jardín.

En las hojas para imprimir (el kit del piloto, la carta, la ficha):

- Lo que debe saber quien recibe el papel va impreso. La etiqueta BORRADOR es solo
  para quien llena lo amarillo, y no sale en el papel.
- Los botones del juego van entre «» tal como se ven en la pantalla;
  `pruebas/kit-piloto.spec.mjs` lo vigila en el kit: busca cada uno como texto
  completo del juego, sin contar los comentarios.
- Las comillas dentro de comillas van así: «Juntar “Mi grupo”».
- Para hablar de alguien del grupo sin dar su nombre se escribe «una persona», no
  «una niña» o «un niño».

### Los verbos de cada mundo

Lo que le pasa a una multiplicación se dice con las palabras del mundo de quien
juega (`PALABRAS_MUNDO`, en `js/datos.js`). Con personas adultas (informe, vista
para adultos) se dice siempre «de memoria» y «flores».

| Mundo | Al saberla | Al olvidarla | Repasar es | Sin jugar |
| --- | --- | --- | --- | --- |
| Huerto | ya dio cosecha | se seca | regar | por sembrar |
| Bosque | ya es un árbol | se seca | regar | por sembrar |
| Selva de dinosaurios | ya es un dinosaurio | se duerme | despertar | por encontrar |
| Espacio | ya es un planeta | se apaga | encender | por descubrir |
| Fondo del mar | ya es un pez | se esconde | explorar | por encontrar |
| Granja | ya llegó a la granja | tiene hambre | alimentar | por llegar |
| Desierto | ya es un cactus | se seca | regar | por sembrar |
| Jardín de flores | floreció | se marchita | regar | por sembrar |

Donde una sola frase sirve para todos, se habla de la multiplicación y no del
mundo: «Te la sabes de memoria», «Se te está olvidando: repásala».

Los dibujos de los estados siguen las mismas palabras (`DIBUJO_MUNDO`, en
`js/arte.js`); en los mundos de plantas son semilla, brote, capullo y planta caída:

| Mundo | Sin jugar | Practicando | Casi | Al olvidarla |
| --- | --- | --- | --- | --- |
| Selva de dinosaurios | huevito | huevo | huevo agrietado | dinosaurio dormido, con «z» |
| Espacio | piedrita | roca con cráteres | luna | planeta gris, con los ojos cerrados |
| Fondo del mar | burbujas | algas | concha | piedra con una cola que asoma |
| Granja | nido | huevo en el nido | pollito en su cascarón | gallina gris junto a un plato vacío |

El estado se sigue distinguiendo por la forma, no solo por el color.

### Cómo crece una tabla entera

Cada tabla sube cuatro pasos (`ESCALERAS`, en `js/datos.js`; los dibujos, en
`ESTATUS_MUNDO`, en `js/juego-jardin.js`). En el informe y la vista para
personas adultas se usan siempre los de plantas.

| Mundo | La empezaste | Te la sabes | Toda de memoria | Y no la olvidas |
| --- | --- | --- | --- | --- |
| Huerto, bosque, desierto y jardín | semilla | arbolito | árbol | árbol con frutos |
| Selva de dinosaurios | huella | cría | dinosaurio grande | dinosaurio con corona |
| Espacio | chispa | estrella | sol | sol con planetas |
| Fondo del mar | burbuja | pececito | delfín | ballena |
| Granja | huevo | pollito | gallina | gallina con pollitos |

## La idea

**Un mundo hecho a mano:** formas redondas y gorditas, contorno oscuro
y cálido, colores planos con una sola sombra y un brillo. Amable, nunca de
miedo; claro antes que detallado. Público: de 8 a 12 años, niñas y niños por
igual.

La **operación** es siempre lo más importante de la pantalla. El arte
acompaña y no compite: los fondos son claros y de poco contraste, y los
números van sobre papel liso.

## Colores

Están definidos como variables CSS en `:root` (en `juego.css`). Úsalas en
lugar de escribir colores sueltos.

### Base de la interfaz

| Variable | Color | Uso |
|----------|-------|-----|
| `--hoja` | `#047857` | Color principal: botones primarios, elegido, barra del navegador |
| `--hoja-clara` | `#d1fae5` | Fondos de lo elegido y de los aciertos |
| `--cielo` | `#0369a1` | Enlaces y acciones secundarias |
| `--cielo-claro` | `#e0f2fe` | Fondos de información |
| `--sol` | `#facc15` | Estrellas, monedas, premios |
| `--sol-oscuro` | `#a16207` | Texto sobre fondos amarillos |
| `--flor` | `#be185d` | Foco del teclado y avisos suaves |
| `--tierra` | `#78350f` | Texto sobre fondos cálidos |
| `--tinta` | `#1f2937` | Texto principal |
| `--tinta-suave` | `#4b5563` | Texto secundario (contraste AA sobre blanco) |
| `--papel` | `#fffdf7` | Tarjetas y fondo de los números |

### Arte

| Variable | Color | Uso |
|----------|-------|-----|
| `--contorno` | `#2e2a3b` | El contorno de todos los dibujos: oscuro y cálido, nunca negro puro |
| `--brillo` | `#ffffff` al 55 % | El brillo de arriba a la izquierda |
| `--sombra-arte` | `#2e2a3b` al 18 % | La sombra plana de abajo a la derecha |
| `--mejilla` | `#fb7185` al 55 % | Mejillas de personajes |

Cada mundo conserva sus colores de fondo (ver `body[data-mundo=…]`). El arte
de un mundo usa **como mucho 5 colores propios** además del contorno, el
brillo y la sombra.

## Letra

- **Títulos y números grandes:** Fredoka One (incluida en el juego, sin
  internet).
- **Texto:** Quicksand, en negrita (600–700) para que se lea bien en pantallas
  pequeñas.
- **Tamaño mínimo** de texto que el niño necesita leer: 16 px. Operaciones:
  32 px o más en la partida.

## Formas

- **Esquinas:** tarjetas con radio de 1 rem (16 px), botones con 1 rem o
  redondos, fichas con 0.75 rem.
- **Bordes de la interfaz:** 2 a 3 px.
- **Relieve de los botones:** la sombra inferior de 4 px que ya usan; al
  tocar, se hunden 2 px.
- **Tamaño táctil:** 44 × 44 px como mínimo para todo lo que se toca.

## Reglas del dibujo (SVG)

1. **Lienzo de 100 × 100** (`viewBox="0 0 100 100"`) para personajes e
   iconos grandes; el dibujo deja 4 unidades de margen.
2. **Contorno** de 3 unidades (`stroke-width="3"`) en `--contorno`, con
   `stroke-linejoin="round"` y `stroke-linecap="round"`. Los iconos pequeños
   (24 × 24) llevan 2.
3. **Relleno plano** con una sola sombra: una forma del mismo color, más
   oscura, abajo a la derecha, y un brillo blanco **arriba a la izquierda**,
   como si la luz viniera de ahí. Sin degradados en los personajes (sí en los
   cielos).
4. **Formas redondas:** el cuerpo cabe en un círculo o una gota; sin puntas
   agresivas. Los enemigos pueden tener cuernos o antenas, siempre romos.
5. **Ojos grandes:** de 1/6 a 1/5 del ancho de la cara, con un punto de brillo
   blanco. Las expresiones cambian sobre todo con ojos, cejas y boca.
6. **Proporción de personaje:** cabeza grande (la mitad o más de la altura),
   cuerpo pequeño, brazos y piernas cortos.
7. **Legible a 48 px:** si a ese tamaño no se reconoce, sobra detalle.
8. **Accesibilidad:** todo dibujo decorativo lleva `aria-hidden="true"`; lo
   que comunica (acierto, nivel, nombre del personaje) va también en texto.
9. **Reutilizar:** las piezas que se repiten se definen una vez con
   `<symbol>` y se usan con `<use href="#…">`.
10. **Sin internet:** todo va dentro del HTML, sin imágenes externas.

## Cómo se dibuja la multiplicación

Una sola regla en todo el juego: **a × b son a filas de b**. 7 × 4 son 7
filas de 4 puntos, y «7 veces 4» quiere decir lo mismo. La siguen la ayuda de
la partida, «Descubre la tabla» (3 filas de 7 son 3 × 7), los rectángulos de
perímetro y área, y los textos para adultos. Si un dibujo nuevo pone filas,
el primer número dice cuántas son.

## Iconos

La interfaz usa un solo juego de símbolos SVG (`<symbol id="i-…">`, al principio
del `<body>`), no emojis. Hay 28: volver, siguiente, estrella, corazón (lleno y
vacío), ajustes, ayuda, lanzar, borrar, goma, listo, voz, habla, efectos,
música, velocidad, calma, candado, corona, compartir, mapa, jardín, vivero, los
tres modos (teclear, elegir y dedo), girar y adultos.

- Se usan con `<svg class="icono" aria-hidden="true" focusable="false"><use href="#i-nombre"/></svg>`,
  o desde el código con `icono("nombre")`.
- Lienzo de 24 × 24 y contorno de 2 (1,8 en los rellenos).
- Los de línea (siguiente, listo, compartir, modos y girar) usan
  `currentColor`, para tomar el color del botón.
- Son decorativos: el nombre lo da el texto del botón o su `aria-label`.
- Miden lo que la letra (1,25 em). En las teclas no pasan de 1 em de alto, para
  que la fila no crezca.
- Los emojis siguen donde son contenido: lo que crece en cada mundo, los
  personajes del jardín y las frases.

## Movimiento

- **Corto:** de 150 a 600 ms para reacciones y hasta 1.2 s para celebraciones
  grandes.
- **Suave:** `ease-out` al entrar y rebote ligero en los personajes.
- **Respirar:** los personajes quietos se mueven poco (2 a 3 % de escala cada
  3 a 4 s) y parpadean cada 4 a 6 s.
- **«Menos movimiento»** (`prefers-reduced-motion` o el ajuste del juego)
  apaga todo; la expresión cambia sin animar.
- Nada parpadea más de 3 veces por segundo.

## La mascota: Lumi

Lumi es una **semilla mágica** que acaba de brotar. Es la guía del jardín:
- saluda;
- explica;
- anima cuando algo sale mal;
- celebra lo aprendido.

Lumi tiene un cuerpo redondo como un frijol, dos hojitas en la cabeza y, en la
punta del tallo, una chispa de luz: la magia del jardín. No es niña ni niño. Es
original y no se parece a ningún personaje de otro juego.

| Parte | Color |
|-------|-------|
| Cuerpo | `#f4c27a` (semilla tostada), sombra `#d99a4e` |
| Hojas | `#4ade80`, sombra `#16a34a` |
| Chispa | `--sol` con halo blanco |
| Mejillas | `--mejilla` |

**Expresiones:**

| Nombre | Cuándo | Cara |
|--------|--------|------|
| `contenta` | En reposo | Ojos abiertos, sonrisa |
| `pensando` | Al pedir ayuda | Ojos mirando arriba, boca de lado, una hoja levantada |
| `animando` | Tras un fallo | Cejas arriba, sonrisa pequeña, brazo en puño («¡casi!») |
| `celebrando` | Acierto en racha, nivel superado | Ojos cerrados de felicidad, boca abierta, brazos arriba, chispa más grande |
| `sorprendida` | Florecer, récord | Ojos muy abiertos, boca en «o» |
| `durmiendo` | Bienvenida sin tocar | Ojos cerrados en línea, «z» flotando |

**Objetos de los temas.** En las partidas de los temas nuevos, Lumi lleva un
objeto del tema abajo a la derecha (`ACCESORIOS_LUMI`, en `js/arte.js`): mismo
contorno de 2.5 que Lumi, colores de la paleta y nada más grande que su mano
levantada (unos 25 × 22 en su dibujo de 100 × 100). Lo sigue llevando aunque
cambie de cara, y en la victoria.

**Etapas.** Lumi crece con las tablas que se saben (`ETAPAS_LUMI`, en
`js/arte.js`): semilla, brote (dos hojitas más), plantita (hojas grandes),
arbolito (frutos) y árbol en flor (una flor alrededor de la chispa). Los
adornos van en la plantilla, en grupos `data-etapas`, detrás del cuerpo y con
su mismo contorno. Lumi nunca pierde una etapa.

**Voz y tono:**
- frases cortas, de tú y en positivo;
- nunca regaña: «¡Casi! Mira: 7 × 8 es una vez más 7 que 7 × 7»;
- celebra el esfuerzo, no solo el acierto.

## Cómo revisar un dibujo nuevo

- [ ] Contorno de 3 (o 2 en iconos de 24) en `--contorno`, puntas redondas.
- [ ] Una sombra plana y un brillo; sin degradados en personajes.
- [ ] Como mucho 5 colores propios.
- [ ] Se reconoce a 48 px.
- [ ] `aria-hidden` y el significado también en texto.
- [ ] Su animación se apaga con «Menos movimiento».
- [ ] Se ve igual en iPhone, Android y computadora (no depende de emojis).
