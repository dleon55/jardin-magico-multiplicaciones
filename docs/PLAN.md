# Plan de proyecto

El Jardín Mágico de las Multiplicaciones: de un buen juego de tablas a uno de
calidad comparable a los líderes, y después a una plataforma de aprendizaje.

**Actualizado: 23 de diciembre de 2026.**
- El estado del día a día está en el
  [issue de estado #20](https://github.com/dleon55/jardin-magico-multiplicaciones/issues/20).
- El detalle de cada cambio, con su PR, está en el [CHANGELOG](../CHANGELOG.md).

## Resumen

| Hito | Issue | Avance | Estado |
|------|-------|--------|--------|
| 1 · Calidad que se ve y se oye | [#45](https://github.com/dleon55/jardin-magico-multiplicaciones/issues/45) | **10 de 11** | Casi cerrado: el guion de la voz está listo ([`GUION-VOZ.md`](GUION-VOZ.md)); faltan la grabación y el permiso, del titular |
| 2 · Un solo camino y mejor enseñanza | [#46](https://github.com/dleon55/jardin-magico-multiplicaciones/issues/46) | **7 de 7** | **Cerrado** el 16 de noviembre |
| 3 · Plataforma | [#47](https://github.com/dleon55/jardin-magico-multiplicaciones/issues/47) | **Todo lo que no necesita servidor, hecho** | Los cinco temas nuevos (#71 cerrado), turnos en un aparato, guía de pruebas y opciones de plataforma. Lo demás espera las decisiones del titular (#66, #72) |
| 4 · El mundo vivo (nueva presentación) | [#117](https://github.com/dleon55/jardin-magico-multiplicaciones/issues/117) | **7 de 7** | **Completo** el 22 de noviembre: el mundo como inicio (#118), Lumi que crece (#120), los tres tonos (#122), «Enséñale a Lumi» (#124), la Expedición de hoy (#126), los retos con código (#128) y el progreso en un solo lugar (#130) |
| 5 · Pulido de la presentación nueva | [#137](https://github.com/dleon55/jardin-magico-multiplicaciones/issues/137) | **9 de 9** | **Completo** el 22 de noviembre, sin dependencias externas: inicio simple (#133), lo nuevo para adultos (#135), la compuerta más rápida (#138), Brote sin leer (#139), la bienvenida con el mundo y el tono (#140), los ajustes para adultos (#141), el QR de los retos (#142), un mundo más vivo (#143) y el presupuesto de peso (#144) |
| 6 · Enseñanza a la medida y uso real | [#145](https://github.com/dleon55/jardin-magico-multiplicaciones/issues/145) | **8 de 8** | **Completo** el 23 de noviembre: seis partes hechas (#146 a #151) y dos descartadas con datos (la compuerta más corta y la carga tardía) |

**Cifras al día:**
- Hasta el PR #196 (23 de diciembre de 2026), cada cambio fusionado y verificado en el sitio publicado.
- La compuerta de calidad (`npm run comprobar`) tiene **2550 pruebas en 98 archivos** (de 25 a 35 minutos con 4 procesos), en escritorio y tableta.
- Cada cambio pasó una **comprobación de mutaciones**: romper el código a propósito y ver que una prueba falla.
- El juego, en varios archivos desde #96: `index.html` pesa 267 KB (61 KB comprimido, como lo sirve el sitio; antes de partirlo en #154 y #162, 568 y 140), más el arte, el sonido, los datos, los estilos propios y un archivo por tema en `js/`: 299 KB de texto comprimido en total en la primera carga, con tope de 305 en una prueba (`pruebas/archivos.spec.mjs`). Sin dependencias externas, y funciona sin internet.

## Objetivos cumplidos

### Hito 1 · Calidad que se ve y se oye

| Tarea | Issue | PR | Qué quedó |
|-------|-------|----|-----------|
| F1.1 Guía de estilo | #48 | #73 | [`ESTILO.md`](ESTILO.md): colores como variables, reglas medibles del dibujo, movimiento, iconos |
| F1.2 Mascota | #52 | #74 | **Lumi**, con 6 caras, en la bienvenida, la partida y la victoria |
| F1.8 Celebraciones | #49 | #75 | Racha con globo de Lumi, florecer con brillo y bono, victoria con ritmo, confeti propio |
| F1.10 Bienvenida guiada | #58 | #76 | Pasos con Lumi hasta la primera tabla (5 al principio; 7 desde #140; 2 desde #193: el nombre y el mundo, y de ahí a la Aventura); se puede saltar |
| Lumi en los temas nuevos | #45 | #111 | En los 8 temas nuevos, Lumi lleva un objeto del tema, lo presenta con una frase y da un truco al segundo fallo seguido |
| F1.3 Héroes | #53 | #77 | 8 héroes SVG con tres poses (quieto, lanzando, golpeado) |
| F1.4 Enemigos y jefes | #54 | #77 | 6 enemigos y sus jefes con corona; «pof» al vencer |
| F1.5 Paisajes | #55 | #78 | 8 fondos de mundo y 6 arenas por capas (unos 15 KB) |
| F1.6 Iconos | #56 | #79 | 28 iconos propios en lugar de emojis de interfaz |
| F1.7 Plantas | #57 | #80, #82 | Forma por estado, florecido por mundo con un color por tabla, animación de lo que cambió |
| F1.9 Sonidos por capas | #50 | #81 | Un efecto por momento, en la escala de la música, con volumen igualado |
| F1.11 Voz grabada | #51 | — | **Pendiente del titular** |

### Hito 2 · Un solo camino y mejor enseñanza (cerrado)

| Tarea | Issue | PR | Qué quedó |
|-------|-------|----|-----------|
| F2.1 Seguir | #59 | #83 | Un botón propone lo que toca: regar, el mundo recién abierto, terminar la tabla, descubrir otra, repasar o un reto |
| F2.2 Una moneda y una meta | #60 | #84 | La estrella, solo para la moneda; meta de hoy: acertar 10 |
| F2.4 Confusiones típicas | #62 | #85, #91 | Reconoce cuatro patrones de error, los nombra y practica juntos los que se cruzan |
| F2.3 Diagnóstico inicial | #61 | #86 | «¿Qué tablas ya sabes?»: siembra como «casi» lo que ya sabe y «Seguir» empieza por lo que falta |
| F2.5 Ayuda manipulable | #63 | #88 | Poner y quitar filas, partir con un toque (7 × 8 = 5 × 8 + 2 × 8), girar; flechas y total en voz, sin dar la respuesta |
| F2.6 Estatus por soltura | #64 | #89 | Semilla, arbolito, árbol y árbol con frutos por tabla, en el mapa y el jardín; respeta «Sin prisa»; se celebra al subir |
| F2.7 Informe imprimible | #65 | #91 | Una hoja carta para adultos, con una idea concreta para casa; se imprime o guarda como PDF, sin servidor |
| Camino jardín + Aventura | #46 | #92 | «Mi camino»: 15 tramos; cada mundo se abre al saberse sus tablas; nadie pierde lo jugado |

### Hito 3 · Plataforma (lo que no necesita servidor)

| Tarea | Issue | PR | Qué quedó |
|-------|-------|----|-----------|
| F3.1 Opciones de plataforma | #66 | #90 | [`DECISION-PLATAFORMA.md`](DECISION-PLATAFORMA.md): cuatro opciones con costo, riesgo y recomendación. **Falta la decisión del titular** |
| F3.6 Guía de pruebas con niños | #72 | #90 | [`PRUEBAS-CON-NINOS.md`](PRUEBAS-CON-NINOS.md): permiso, ocho tareas, hoja de registro, de la observación al issue. **Las sesiones son del titular** |
| F3.5 Primer tema nuevo: división con residuo | #71 | #93 | «17 ÷ 5 = 3, y sobran 2», con errores típicos explicados, ayuda visual y registro para adultos |
| F3.4 Turnos en el mismo aparato | #70 | #94 | «En equipo»: dos o tres niños se turnan; cada respuesta crece en el jardín de quien contesta; meta común, sin comparar |
| Separar el juego en archivos | — | #96 | Arte, sonido, datos y estilos fuera de `index.html` (569 → 445 KB); una prueba vigila la lista sin internet y el orden de carga |
| F3.5 Múltiplos y divisores | #71 | #97 | Múltiplo, divisor y «en dos tablas a la vez»; la ayuda muestra las tablas como filas |
| F3.5 Perímetro y área | #71 | #98 | Área, perímetro y un lado desde el área; la ayuda es el rectángulo de las tablas en cuadritos |
| F3.5 Decimales y dinero | #71 | #99 | Sumar precios llevando el peso, el cambio, varias cosas iguales y comparar decimales |
| F3.5 Porcentajes | #71 | #100 | El tanto por ciento, descuentos y fracción ↔ porcentaje, con 100 cuadritos |
| F1.11 Guion de la voz | #51 | #101 | [`GUION-VOZ.md`](GUION-VOZ.md): 50 frases con nombre de archivo, cómo grabar y modelo de permiso |
| F3.5b Fracciones decimales | #102 | #103 | Fracción ↔ decimal, comparar y sumar décimos; la ayuda es una tira de 10 o 100 cuadritos |
| F3.5c Medidas de tiempo | #105 | #106 | Leer el reloj, qué hora será, cuánto dura y horas a minutos; el reloj es un dibujo propio y la ayuda, bloques de 5 minutos |
| F3.5d El calendario | #108 | #109 | Días y semanas, qué día será, los meses y días entre fechas; un mes dibujado y los nudillos. El informe pasa a dos columnas en «Otros temas» |

**Calidad que se mantuvo en todo el camino:**
- accesibilidad WCAG 2.1 AA medida con axe en cada pantalla nueva;
- botones de 44 px;
- nada fuera de la pantalla en un teléfono vertical (360 × 640) ni acostado (740 × 360);
- «Menos movimiento» apaga toda animación nueva;
- sin internet.

## Hito 4 · El mundo vivo

El juego enseñaba bien pero se presentaba como una lista de botones. Este hito
lo convierte en un mundo que crece con lo aprendido, para niñas y niños de 6 a
12 años. Decisiones del titular: los lugares se abren con el avance, y el tono
lo elige quien juega.

| Parte | Estado | Qué es |
|-------|--------|--------|
| 4.1 El mundo como inicio | **Hecho** (#118) | Cinco lugares que despiertan con las tablas; la lista de siempre queda en Ajustes |
| 4.2 Lumi crece contigo | **Hecho** (#120) | De semilla a árbol en flor con 2, 4, 6 y 8 tablas; nunca encoge |
| 4.3 Tres tonos | **Hecho** (#122) | Brote, Explora y Pro: el mismo mundo para 6, 9 y 12 años; lo elige quien juega. Pro mide tiempos contra la marca propia |
| 4.4 Enséñale a Lumi | **Hecho** (#124) | Lumi se equivoca con los errores típicos y quien juega la corrige; rondas de cinco dudas |
| 4.5 Expedición de hoy | **Hecho** (#126) | Dos paradas (tablas y «Enséñale a Lumi») y un banderín por día en el mundo |
| 4.6 Retos con código | **Hecho** (#128) | Diez multiplicaciones en un código de seis signos o un enlace, sin cuentas, servidor ni nombres |
| 4.7 El progreso en un solo lugar | **Hecho** (#130) | «Mi progreso»: camino, jardín, mapa y vivero resumidos en una pantalla; cada tarjeta abre el detalle |

## Hito 5 · Pulido de la presentación nueva

El Hito 4 cambió la presentación. Este hito la pule con lo que no depende de
nadie más: ni decisión de plataforma, ni grabaciones, ni pruebas con niños.
Seguimiento en [#137](https://github.com/dleon55/jardin-magico-multiplicaciones/issues/137).

| Parte | Estado | Objetivo | Cómo se implementa | Hecho cuando |
|-------|--------|----------|--------------------|--------------|
| Inicio simple | **Hecho** (#133) | Menos cosas antes del mapa | La Expedición ocupa el lugar de «Seguir»; meta compacta tras el mundo | En teléfono, el mundo asoma sin desplazarse |
| Lo nuevo, para adultos | **Hecho** (#135) | Que quien acompaña vea lo nuevo | Clave `actividad` por jardín; líneas en la vista de adultos y el informe | El informe sigue en una hoja |
| 5.1 Compuerta más rápida | **Hecho** (#138) | Acortar cada entrega | Un proceso por núcleo en `playwright.config.mjs` (`PROCESOS=2` vuelve a lo de antes) | Medido en 4 núcleos: de 28 a 23 minutos. El tiempo está repartido en 1 580 pruebas de unos 2 segundos, sin un punto caliente; para bajar más habría que dejar de repetir en tableta las pruebas de pura lógica |
| 5.2 Brote sin leer | **Hecho** (#139) | Que 6 años jueguen sin leer | En tono Brote: cada pantalla nueva se dice en voz al abrirse; partidas y rondas más cortas; menos botones bajo el mundo | Una prueba recorre el inicio, «Enséñale a Lumi», la Expedición y «Mi progreso» en Brote y comprueba lo dicho y lo corto |
| 5.3 La bienvenida presenta el mundo y el tono | **Hecho** (#140) | Que el primer día se entienda el mundo | Un paso de la guía pregunta el tono (tres fichas) y otro muestra el mundo con un lugar despierto y uno dormido | La guía sigue cabiendo en teléfono vertical y acostado, y se puede saltar |
| 5.4 Ajustes para adultos | **Hecho** (#141) | Que el atajo del menú no esté a mano de quien juega, y que «Cuándo practica» sea completo | «Menú en lista» pasa a la pantalla de adultos; `actividad` guarda los días y «Cuándo practica» los cuenta | Las pruebas que usan la lista siguen pasando; un día con solo un reto cuenta como practicado |
| 5.5 Retos para el salón | **Hecho** (#142) | Mandar un reto sin teclear | Código QR dibujado por el propio juego (sin bibliotecas) con el enlace del reto, para proyectar o imprimir | Un lector escrito aparte vuelve a sacar el enlace del QR dibujado, y las matrices se comprobaron con un lector independiente fuera del repositorio |
| 5.6 Un mundo más vivo | **Hecho** (#143) | Que el mundo no sea un dibujo fijo | Animaciones pequeñas solo con `transform` (apagadas con «Menos movimiento»), un sonido al entrar a un lugar y un detalle que cambia con la racha | Accesibilidad y «Menos movimiento» en verde; sin trabajo en reposo |
| 5.7 Presupuesto de peso | **Hecho** (#144) | Que el juego no se vuelva pesado | Medir la carga con el procesador frenado y fijar topes de tamaño por archivo en una prueba | La prueba falla si lo que se descarga pasa su tope. Medido en el sitio publicado, con el procesador 4× más lento y 4G lenta: listo en 1,9 s; el procesador casi no pesa (0,7 s sin frenar la red), lo que cuesta es bajar los archivos |

**Fuera de este hito** (necesitan a la persona dueña): retos con otros temas
que cambien el formato del código se deciden tras ver cómo se usan los
actuales; voz grabada (#51); plataforma (#66); pruebas con niñas y niños (#72).

## Hito 6 · Enseñanza a la medida y uso real

Ocho mejoras que no dependen de nadie más. Siguen siendo hipótesis: nada de
los hitos 4 y 5 se ha probado con niñas y niños. Seguimiento en
[#145](https://github.com/dleon55/jardin-magico-multiplicaciones/issues/145).

| Parte | Estado | Objetivo | Cómo se implementa | Hecho cuando |
|-------|--------|----------|--------------------|--------------|
| 6.1 Compuerta más corta | **Descartada con datos** | Acortar cada entrega | Se midió: las pruebas de pura lógica son unos 300 s de los 2 743 que corre la tableta (el 11 %), así que quitarlas de la tableta ahorraría poco más de un minuto de 24 | No compensa el riesgo de perder cobertura; la compuerta se queda como está |
| 6.2 Lumi se equivoca como quien juega | **Hecho** (#146) | Practicar justo lo que más falta | «Enséñale a Lumi» toma los errores guardados en las tablas (los tres más repetidos, de lo que aún no florece) | Lumi dice ese error y la explicación depende de la confusión |
| 6.3 Candado sencillo para adultos | **Hecho** (#147) | Que la pantalla de adultos no sea un enlace cualquiera | Mantener presionado para entrar, con alternativa de teclado | Un toque corto no entra; mantener presionado sí |
| 6.4 Brote sin voz en español | **Hecho** (#148) | Que Brote no quede mudo | Si no hay voz, una flecha señala el botón que toca | En un aparato sin voz en español se ve la señal |
| 6.5 Hoja para el salón | **Hecho** (#149) | Jugar un reto sin aparato | Hoja imprimible con el QR, el código y las diez preguntas | Cabe en una hoja carta |
| 6.6 Cuando ya se sabe todo | **Hecho** (#150) | Mantener lo aprendido | Una vez por semana, diez de todas las tablas; al ganarlo el sol del mundo brilla con rayos. Complementa al riego, que ya existía | Con las ocho tablas sabidas, el inicio propone el repaso |
| 6.7 Antes de multiplicar, para Brote | **Hecho** (#151) | Contenido propio para 6 años | Contar de 2 en 2, grupos iguales y dobles | Un lugar o juego nuevo con sus pruebas |
| 6.8 Cargar tarde lo que casi no se usa | **Descartada con datos** | Aligerar la primera visita | Se midió: lo que podría cargarse tarde (los temas de los lugares dormidos, el QR y los retos) son 36 KB de 228 comprimidos, el 16 %: unas 0,2 s de los 1,9 s en 4G lenta. Además, el juego los baja igual en segundo plano para funcionar sin internet | No compensa tocar el motor del juego; el tope de peso (#144) sigue vigilando |

## Hito 7 · Listo para escuelas

Lo que hace falta para poner el juego en manos de una docente o una familia
que no lo conoce. Tampoco depende de nadie más.

| Parte | Estado | Objetivo | Cómo se implementa | Hecho cuando |
|-------|--------|----------|--------------------|--------------|
| 7.1 Revisión de los Hitos 4 a 6 | **Hecho** (#152) | Que lo nuevo no tenga cabos sueltos | Recorrido de 31 estados en cuatro tamaños y tres tonos, midiendo y mirando | Siete detalles corregidos, con sus pruebas |
| 7.2 Guía de pruebas con niños al día | **Hecho** (#153) | Que las sesiones prueben el juego de hoy | Once tareas con la expedición, Lumi, los retos y «Antes de multiplicar» | `docs/PRUEBAS-CON-NINOS.md` no nombra nada que ya no exista |
| 7.3 Ayuda para quien acompaña | **Hecho** (#153) | Que una persona adulta sepa usarlo sin que nadie se lo explique | Seis preguntas que se abren al tocarlas, en «Para las personas adultas» | Se lee en el teléfono y pasa la revisión de accesibilidad |
| 7.4 Jardín de ejemplo | **Hecho** (#153) | Ver el juego avanzado sin tocar el jardín de nadie | Un perfil «Ejemplo» sembrado: tres tablas sabidas, una a medias, tropiezos y días de práctica | Se crea con un botón, no se duplica y se borra como cualquiera |
| 7.5 Toda la actividad en la vista de adultos | **Hecho** (#153) | Que el informe no calle lo que se juega | «Antes de multiplicar» y el repaso de la semana se cuentan y se dicen | Aparecen en la tarjeta y en el informe |
| 7.6 Material para escuelas | **Hecho** (#153) | Presentar el juego a un colegio | Carta de una página y hoja para docentes con el QR, en `docs/para-escuelas.html` | Se imprime en cuatro páginas: la carta (1), la hoja para docentes (2) y las imágenes (1) |
| 7.7 Partir `index.html` | **Hecho** (#154 y #162) | Que el código sea más fácil de mantener | En dos pasos, 16 partes salieron a `js/juego-*.js` sin cambiar una línea de lo que hacen: `index.html` pasó de 568 a 256 KB (de 140 a 57 comprimido) y su script, de 7 700 a 1 900 líneas. Queda dentro lo que corre al cargar (almacenamiento, perfiles, ajustes, voz, teclado, bienvenida, candado, informe) y el estado común | Sin cambios visibles y con la compuerta en verde |

## Hito 8 · Para el salón y para la casa

Lo que una docente notaría en la primera clase y lo que llega a la familia.
Sin dependencias externas.

| Parte | Estado | Objetivo | Cómo se implementa | Hecho cuando |
|-------|--------|----------|--------------------|--------------|
| 8.1 Aviso de privacidad | **Hecho** (#155) | Que un colegio o una familia sepa qué se guarda | `privacidad.html`: qué guarda, qué no recoge, qué sale del aparato y cómo se borra. Enlazado desde «Para las personas adultas» | Se lee sin internet y no pide nada a otros sitios |
| 8.2 La tabla de la clase | **Hecho** (#155) | Que el grupo practique lo que se ve en clase | La persona adulta elige una tabla; «Seguir» y la Expedición empiezan por ella hasta que cada quien la aprenda | Vale para todos los jardines del aparato y se quita con «Ninguna» |
| 8.3 Sesión con tiempo | **Hecho** (#155) | Ordenar la clase | 10, 15 o 20 minutos; al cumplirse deja terminar la partida y se despide con un resumen | Nunca corta a media partida |
| 8.4 Hoja de práctica | **Hecho** (#155) | Practicar sin aparato lo que más falta | Veinte multiplicaciones por estudiante: lo que falló, lo que está a medias, lo que sigue; con respuestas al pie | Cabe en una hoja carta |
| 8.5 Nota para la familia | **Hecho** (#155) | Decir cómo va, sin tecnicismos | Cinco frases llanas y cuatro consejos para casa, para imprimir | Se arma con lo guardado, sin enviar nada |
| 8.6 Letra grande y alto contraste | **Hecho** (#155) | Que se vea bien | Dos ajustes: todo un 15 % más grande; texto negro y fondo liso | Sin desbordes en un teléfono de 360 px y con axe en verde |
| 8.7 Ver al grupo en un solo aparato | **Hecho** (#156) | Que la docente vea a todos sin servidor | Cada jardín muestra su avance en un código QR (16 signos: 13 del avance y 3 de un distintivo al azar que separa a dos personas con el mismo nombre; más el nombre y, si la hay, la medición, en la parte de la dirección que no viaja al servidor); el aparato de la docente lo abre con la cámara y lo suma a «Mi grupo». Es la opción B de #66, en su forma más simple | Tabla del grupo en pantalla e imprimible, hasta 60 |

## Hito 9 · Lo que pida el salón

Lo que falta para que una clase de verdad salga bien. La 9.1 tapa un hueco
del Hito 8; lo demás conviene decidirlo después de la primera clase.

| Parte | Estado | Objetivo | Cómo se implementa | Hecho cuando |
|-------|--------|----------|--------------------|--------------|
| 9.1 El código de la clase | **Hecho** (#157) | No poner la tabla y el tiempo aparato por aparato | La docente proyecta un QR con `#clase=TABLA.MINUTOS`; cada aparato que lo abre queda con esa tabla y empieza a contar ese tiempo | Un aparato que abre el código queda igual que el de la docente |
| 9.2 Diploma imprimible | **Hecho** (#158) | Celebrar cada tabla aprendida | Una hoja con el nombre, las tablas que se sabe, una flor por tabla y la fecha. Solo se ofrece con al menos una tabla sabida | Se imprime desde la tarjeta de adulto y cabe en una hoja |
| 9.50 La Tienda, Lumi y La Aventura, del mundo | **Hecho** (#209) | Eran lo último «de huerto» en espacio, mar y dinosaurios | Amigos de la Tienda por mundo (mismos ids y precios), Lumi por etapas y La Aventura nombrada por sus enemigos. Sin dibujos nuevos | `pruebas/mundo-congruente.spec.mjs` |
| 9.49 Dos frases sin «crecer» | **Hecho** (#208) | Recorrido de mar, dinosaurios y granja: coherentes, salvo dos frases | «Cómo avanza cada tabla» y «Cada respuesta cuenta en el mundo de quien la contesta» | `pruebas/mundo-congruente.spec.mjs` |
| 9.48 El resto de las pantallas, sin huerto | **Hecho** (#207) | Un recorrido de 39 pantallas del espacio halló textos y colores del huerto | Verbo y emoji del mundo en la partida, texto neutro en «Mi mundo» y color del mundo en cuatro pantallas (espacio, mar, desierto). Pendiente del titular: Lumi, nombres de La Aventura y amigos de la Tienda | `pruebas/mundo-congruente.spec.mjs` |
| 9.47 El mapa de tablas y los avisos, del mundo | **Hecho** (#205) | En el espacio salían brotes de planta y verde huerto | «Practicando» con el emoji del mundo (✨ 💧 🐾 🥚 🌱), también en los avisos de la partida; color del mundo en el mapa de tablas de espacio, mar y desierto | `pruebas/mundo-congruente.spec.mjs` |
| 9.46 De vuelta a los emojis donde ya se veía bien | **Hecho** (#204) | Los dibujos de #201 y #202 que reemplazaron emojis eran más pobres | Iconos, barra de avance, tarjetas y mapa de tablas vuelven a emojis; se quedan las variedades por mundo. Pendiente del titular: si se contrata ilustración | `pruebas/mundo-congruente.spec.mjs` |
| 9.45 Los personajes vuelven a ser emojis | **Hecho** (#203) | Los trece personajes dibujados en #202 se veían peor que los emojis | Se regresan los emojis; se quedan las variedades y los iconos. Pendiente: decidir con el titular qué dibujos más revisar | `pruebas/mundo-congruente.spec.mjs` |
| 9.44 Variedades por mundo, personajes e iconos dibujados | **Hecho** (#202) | Que nueve tarjetas no sean el mismo dibujo, y que personaje e iconos se vean igual en cualquier teléfono | Cinco variedades en seis mundos (24 dibujos nuevos), trece personajes y diez iconos; el dibujo del mundo donde iba su emoji | `pruebas/hija.spec.mjs` y `pruebas/mundo-congruente.spec.mjs` |
| 9.43 Dibujos propios en lugar de emojis | **Hecho** (#201) | Que se vea igual en cualquier teléfono | Tarjetas de las tablas, mapa de tablas (casillas y leyenda) y barra de avance, con dibujos del mundo; ocho dibujos nuevos de quien avanza. Quedan como emoji el personaje y los iconos de botones | `pruebas/mundo-congruente.spec.mjs` (17 casos) |
| 9.42 Los ocho mundos, cada uno con su estilo | **Hecho** (#200) | Que elegir un mundo cambie de verdad lo que se ve, con buena presentación | Mapa propio en los ocho (lugar de las tablas, árboles, camino, suelo y cielo), tarjetas de las tablas con lo del mundo y color propio en espacio, mar, desierto y flores | `pruebas/mundo-congruente.spec.mjs` (16 casos) y 7 mutaciones |
| 9.41 Cada mundo, congruente | **Hecho** (#199) | Que quien elige el espacio no vea un huerto ni un granjero | Personaje de serie, barra de avance, palabras de la partida y nombres de los cinco lugares por mundo; dibujos propios del mapa en el espacio y el mar. Falta dibujar los lugares de los otros cinco mundos y revisar la calidad visual general | `pruebas/mundo-congruente.spec.mjs` (7 casos) y 13 mutaciones |
| 9.40 Lo de hoy, compacto en el teléfono | **Hecho** (#198) | Que los tres atajos se vean sin deslizar también en teléfonos bajos | Estrellas en el renglón del nombre, menos aire en el encabezado y la tarjeta de hoy, y atajos más chicos en pantallas bajas; nada se quita. En 320 × 568 aún no caben | `pruebas/inicio-plegado.spec.mjs` (360 × 640, 375 × 667, 412 × 915 y nombre largo) |
| 9.39 El inicio, simple | **Hecho** (#197) | Que al llegar se entienda qué tocar: había 18 botones en tres pantallas y media | «Seguir», tres atajos (La Aventura, Tablas, Duelo) y lo demás plegado en «Más temas», «Más juegos» y «Mi avance»; nada se quita y cada aparato recuerda lo que dejó abierto | `pruebas/inicio-plegado.spec.mjs` (16 casos), 10 mutaciones y una revisión independiente |
| 9.38 Para que enganche, y los cabos del arranque | **Hecho** (#195) | Corregir lo que una revisión independiente halló en #193 y #194, y que lo que se gana se vea | La primera Aventura va en «Elegir», con el enemigo quieto hasta el primer acierto y la instrucción a la vista; cabe en laptop y tableta acostada. La franja de lo que crece sube en el teléfono y la victoria muestra lo crecido en la ronda. «Casi» solo si quedó cerca. La competencia se presenta también para casa. Marcas de Pro por ronda de 5, sin «Otra ronda» con la sesión vencida, continuidad cortada al borrar un perfil | `pruebas/guia.spec.mjs`, `pruebas/que-enganche.spec.mjs` |
| 9.37 Tablas en rondas de 5 | **Hecho** (#194) | Que practicar una tabla no sea diez preguntas seguidas | Una tabla va en rondas de 5 (los demás temas, en 10; en equipo, 10 entre todos). «Otra ronda de la tabla del N» sigue donde quedó: la bolsa de preguntas y los repasos pendientes se conservan para la misma persona y la misma tabla. Queda aparte subir la franja de lo que crece | `pruebas/juego.spec.mjs`, `pruebas/brote.spec.mjs`, `pruebas/aprendizaje.spec.mjs` |
| 9.36 Un arranque corto y primero se juega | **Hecho** (#193) | Que los primeros minutos enganchen: una niña de 8 años lo dejó por aburrido | La guía pasa de 7 pasos a 2 (nombre y mundo) y lleva al primer nivel de La Aventura, con la instrucción escrita y dicha una vez. «Seguir» propone después «¿Qué tablas ya sabes?». Se quitan los pasos de personaje, tono, práctica y lugares. Queda aparte acortar las rondas de práctica | `pruebas/guia.spec.mjs` |
| 9.35 Proyector con «Letra grande» | **Hecho** (#192) | Que la competencia quepa sin desplazar con «Letra grande», con nombres largos y en pantallas angostas | El marcador va como siempre; al empezar cada turno, al cambiar Ajustes y al cambiar el tamaño de la ventana, `ajustarMarcadorComp` mide y, solo si la pantalla no alcanza, pone `comp-apretado`: una fila, mismo ancho por equipo, letra `min(2rem, 2.2vw)` y nombre en línea con «…». Donde cabía, nada cambia (37 px con «Letra grande»). Tres revisiones independientes. Quedan: con «Letra grande», pantallas menores de 1024 × 576; la pantalla del ganador con «Letra grande» en pantallas bajas y navegadores sin `:has()` | `pruebas/salon-proyector.spec.mjs`: 21 casos más la medición en vivo (dónde entra el último recurso y dónde no, 2 a 4 equipos, nombres largos y mixtos, texto «Nombre: puntos», puntos visibles) |
| 9.34 La versión del juego, a la vista | **Hecho** (#191) | Que la docente sepa que cada aparato quedó en la versión congelada del piloto | El service worker responde su sello (`VERSION`) por mensaje; «Para las personas adultas» lo muestra al pie, dice si ya hay una más nueva descargada o si el juego aún no se guardó para usar sin internet (y se pone al día sola), y no inventa una versión si el service worker no responde. La lista del día 0 del kit tiene una casilla para comprobarla. Revisión independiente: 8 hallazgos confirmados y corregidos | `pruebas/version-visible.spec.mjs` |
| 9.33 Kit del piloto en papel (bloque A) | **Hecho** (#189) | Hacer el piloto por escrito y sin que Lion Systems reciba nombres | `docs/kit-piloto.html` (lo arma `herramientas/kit-piloto.cjs`): oficio, aviso con talón, guion de asentimiento, lista del día 0, asistencia por número de lista, bitácora con criterios previos, observación de la competencia con metas, papelitos, juntar «Mi grupo», cuestionario y entrega sin nombres. Revisado por tres lectores críticos, uno final y una segunda revisión independiente de los arreglos (#190) | `pruebas/kit-piloto.spec.mjs`: cada hoja en una página carta, botones con el mismo nombre que en el juego, lo que se entrega dice en el papel que va sin nombres |
| 9.32 Arreglos del bloque B para el piloto | **Hecho** (#188) | Lo que una revisión en ocho ángulos encontró antes del piloto de enero | Arranque sin botones muertos («Preparando a Lumi…») y que nunca se traba; en cada variante de español, la voz del aparato antes que la de red, con vigilancia, 🔊 «Oír otra vez» y «Probar la voz»; lo acertado tras abrir la ayuda no cuenta (tampoco riega) y se dice; la partida en dos columnas en una laptop o un proyector de hasta 820 px de alto; Mi grupo con distintivo, «Juntar los dos renglones», copia que lo lleva y «Descargar la tabla del grupo» (CSV). El tope de peso de la primera carga sube de 295 a 305 KB, por decisión del titular | `pruebas/arranque-voz.spec.mjs`, `pruebas/partida-honesta.spec.mjs`, `pruebas/grupo-respaldo.spec.mjs` |
| 9.31 Errores de la revisión del 12 de diciembre | **Hecho** | Dos revisiones independientes encontraron 19 errores | 17 corregidos con pruebas; quedan el dominio propio (decisión del titular) y un candado técnico para el sello de versión | `pruebas/errores-juego.spec.mjs` y pruebas en copia, grupo, medición, dedo, equipo, perfiles y sin-internet |
| 9.30 Comparte el juego | **Hecho** | El objetivo es llegar a más niñas y niños, no cobrar | Página con mensajes para WhatsApp, imagen de estados con QR y materiales; sin medir a nadie | `pruebas/comparte.spec.mjs`, `pruebas/qr.spec.mjs` |
| 9.29 Tarjeta docente y pasos explicados | **Hecho** | La tarjeta era un muro de texto; los puntitos no se entendían | Tres datos a la vista y detalle plegado; explicación de los pasos arriba de las tablas | `pruebas/inicio-ordenado.spec.mjs` |
| 9.28 Claridad para quien juega | **Hecho** | Lo que se vio al grabar recorridos reales | Un número principal, Mi progreso como resumen, tiempo para leer el error, victoria con un mensaje | `pruebas/claridad.spec.mjs`, `pruebas/progreso.spec.mjs` |
| 9.27 Inicio con un solo diseño | **Hecho** | Que el juego se vea ordenado y fino al abrirlo | Tarjeta única de hoy, mosaicos, pestañas de «Mi avance», adultos en tres partes | `pruebas/inicio-ordenado.spec.mjs` |
| 9.26 Presentación como propuesta y ficha del piloto | **Hecho** | Que la escuela entienda el producto y el piloto en un minuto | `presentacion.html` con índice y secciones; `docs/ficha-piloto.html` de una hoja | `pruebas/pagina-presentacion.spec.mjs` |
| 9.25 Competencia por equipos | **Hecho** | Lo pidió una niña: competir por equipos como en su salón | De 2 a 4 equipos, cada uno con su tabla (con la tabla de la clase, propuesta a todos); turnos, marcador y ganador; sin tocar el avance. Proyectada: a todo el ancho y sin desplazar en 1280 × 720 y 1280 × 610; «Inicio» no la borra («Seguir la competencia»); la correcta lleva ✓ y la equivocada va tachada; al final, primero «Entre todos» | `pruebas/competencia.spec.mjs`, `pruebas/salon-proyector.spec.mjs` |
| 9.24 Medición de entrada y salida | **Hecho** | Que el piloto de dos semanas termine con evidencia | 16 multiplicaciones fijas al empezar y al terminar, en la tarjeta de adultos y en «Mi grupo»; plan de dos semanas en la guía docente. Quien responde no ve cifras y vuelve a su inicio; repetir conserva la primera, y cuenta la primera; una salida antes de 7 días se confirma | `pruebas/medicion.spec.mjs`, `pruebas/medicion-segura.spec.mjs` |
| 9.3 Guía de cuatro semanas | **Hecho** (#158) | Dar la secuencia, no solo las piezas | `docs/guia-docente.html`: una sesión tipo de 15 minutos y qué hacer cada semana, con lo que ya existe. De paso, un reto nuevo es de la tabla de la clase cuando hay una | Cada botón que nombra existe en el juego |
| 9.7 Página de presentación y video | **Hecho** (#159) | Que quien llega desde la carta vea qué es antes de que le pidan un nombre | `presentacion.html` con un video de un minuto (grabación real del juego con rótulos, sin sonido), qué es, para quién y los enlaces a la guía, la carta y el aviso de privacidad | No pide nada a otros sitios y pasa la revisión de accesibilidad |
| 9.8 Pulido y material de promoción | **Hecho** (#160) | Que el primer contacto salga bien | Revisión completa de textos (24 correcciones), auditoría externa con Lighthouse (juego: rendimiento 93, accesibilidad 100; presentación: 100 en las cuatro), vista previa al compartir, video horizontal y de veinte segundos, y capturas en la carta | Lo que señaló la auditoría, corregido o explicado |
| 9.10 Primeras observaciones de uso real | **Hecho** (#161) | Arreglar lo que encontró una niña jugando | Tras el jefe, el botón lleva a la tabla que falta en vez de no hacer nada; la voz no repite en fila la misma frase; ocho flores y seis cosechas distintas al florecer | Cada fallo, con su prueba |
| 9.11 Identidad del juego | **Hecho** (#164) | Un nombre, un lema, un objetivo y un concepto | «Lumi y las tablas»: nombre, lema y objetivo en la bienvenida, icono con Lumi, color de marca, imagen para compartir y videos rehechos, y la identidad escrita en `docs/ESTILO.md`. |
| 9.12 Vocabulario | **Hecho** | Una sola palabra para cada cosa | «Mundo» para todo lo de quien juega; el lugar de las 54 con el nombre de cada mundo («Mi huerto», «Mi selva»…); «¿Quién juega?» y «Tienda de Lumi»; «avance» con personas adultas. Tabla en `docs/ESTILO.md`. En el espacio lo que florece son «planetas»; «estrellas» queda solo para la moneda. |
| 9.13 Los verbos de cada mundo | **Hecho** | Que la selva no se riegue ni el cielo se marchite | Cada mundo dice con sus palabras qué pasa al saber, olvidar y repasar una multiplicación (`PALABRAS_MUNDO`). |
| 9.14 Los dibujos de cada mundo | **Hecho** | Que lo dormido se vea dormido | Selva, cielo, mar y granja tienen sus propios dibujos para sin jugar, practicando, casi y olvidada (`DIBUJO_MUNDO`), y su suelo. |
| 9.15 El estatus de la tabla en cada mundo | **Hecho** | Que una tabla de la selva no sea un «arbolito» | Cuatro pasos con nombre y dibujo propios en selva, cielo, mar y granja (`ESCALERAS`, `ESTATUS_MUNDO`). El informe para personas adultas sigue con plantas. |
| 9.16 Entrada corta y material al día | **Hecho** | Que el primer contacto sea rápido y coherente | «¡A jugar!» visible sin desplazarse; diploma con el mundo de cada quien; la Aventura como viaje de Lumi; capturas y videos rehechos. Los nombres de las tierras de la Aventura no cambian. |
| 9.17 El método a la vista | **Hecho** | Que se vea cómo enseña el juego | Cada tabla marca su paso (Descubrir, Practicar, Recordar); la pantalla lo explica; el informe lo dice a quien acompaña y traduce las palabras del mundo. |
| 9.18 Los pasos en el menú | **Hecho** | Que se vean sin entrar al lugar | En el lugar de las tablas (menú de serie), en la Expedición y en el menú en lista. |
| 9.19 Revisión de coherencia | **Hecho** | Que el primer contacto no muestre nada viejo | Portada del video rehecha; textos de la presentación y las guías al día; contraste de los puntos de los pasos a 3:1 o más. |
| 9.20 Preparar la prueba con niños | **Hecho** | Que diez minutos den respuestas concretas | Sesión corta en `PRUEBAS-CON-NINOS.md` con seis tareas y hoja de registro; tope de peso a 285 KB. |
| 9.21 Lo que Lumi recuerda | **Hecho** | Emoción, orgullo y foco en lo difícil | El diario de Lumi en la victoria; «Tú contra ti» (solo si mejora); el álbum de las 10 rebeldes. Todo sale de los intentos guardados. |
| 9.22 La plataforma, organizada | **Hecho** | Que todo se encuentre | Un inicio con Hoy, Aprender, Jugar y Mi avance; cinco módulos siempre abiertos, con su pantalla y su ruta; cada actividad en un solo módulo; al terminar se vuelve al módulo. Prueba `plataforma.spec` con el recorrido completo. |
| 9.23 Orden y personalidad | **Hecho** | Que Lumi sea alguien y que cada pantalla diga lo justo | Saludo de Lumi según la hora y lo que recuerda; frase de Lumi en cada módulo; ficha de carácter; victoria sin «Diploma» y con un botón; «Mi huerto» con las plantas primero; volver coherente desde las pantallas del inicio. |
| 9.9 Coherencia | **Hecho** (#161) | Que el juego diga una sola cosa | El primer mundo de la Aventura es de las tablas del 2 y del 5 (ya no pregunta por 10); el botón «Cambiar de jugador» pasa a «Cambiar de jardín» | Ningún texto habla de la tabla del 10 ni de «jugador» |
| 9.4 Varios grupos y avance entre fechas | **Hecho** (#161) | Reportar el cambio, por grupo | Cada avance se suma al «grupo en uso» (3.º A, 3.º B…); al volver otro día, la lista dice cuántas aprendió desde el avance anterior | «+7 desde el 20 de noviembre», por grupo |
| 9.5 Problemas con texto | **Ya existía** | Reconocer cuándo se multiplica | «Problemas cortos», en el Bosque de dividir, desde el Hito 3: enunciados breves en los que hay que decidir si se multiplica o se divide. Lo propuse sin revisar que ya estaba | — |
| 9.6 Relación con el programa de la SEP | **Hecho** (#161) | Responder lo que un colegio pregunta | `docs/programa-sep.html`: el contenido de multiplicación y división de las fases 3 y 4, resumido (no citado), frente a lo que hace el juego, con lo que no cubre y los enlaces a los documentos oficiales | Cada juego que nombra existe; cada resumen remite a su documento |

## Pendientes

### De Claude (orden de trabajo)

| # | Tarea | Issue | Depende de | Notas |
|---|-------|-------|------------|-------|
| 1 | Reproducir la voz grabada, con la sintética de respaldo | [#51](https://github.com/dleon55/jardin-magico-multiplicaciones/issues/51) | **Las grabaciones y el permiso del titular** | El guion dice qué archivo suena en cada momento |
| 2 | Salón por archivos (opción B de la plataforma) | #66 | **Decisión del titular** | Solo si elige A + B: la docente junta los archivos de su salón en su aparato |
| 3 | Convertir en issues los hallazgos de las pruebas con niños | #72 | **Las sesiones del titular** | Con la plantilla de la guía |
| 4 | Lo que se decida con servidor: cuentas, salón en vivo, privacidad, métricas | #66, #67 | **Decisión del titular** | Solo con la opción C o D |

**Con el Hito 6 completo, todo lo que queda depende de una decisión o una
tarea del titular.** Ya hay ocho temas nuevos: los cinco de #71, las fracciones decimales
(#102), las medidas de tiempo (#105) y el calendario (#108). Si se quieren
más, se abre un issue nuevo y se hacen con el mismo método.

### Del titular (no los puede hacer Claude)
- [ ] **Decidir la plataforma** (#66): A, B, C o D, con el documento delante. Bloquea cuentas, salón en vivo, retos en línea, métricas y privacidad.
- [ ] **Probar con niños** (#72): 3 a 5 niños de 8 a 11 años, con la guía. Ahora también vale probar la presentación nueva (Hito 4): el mundo, los tonos, «Enséñale a Lumi», la Expedición, los retos y «Mi progreso».
- [ ] **Voz grabada** (#51): quién graba y con qué permiso de uso.
- [ ] **Probar en un teléfono modesto** la Aventura con 3 enemigos.
- [ ] **Probar en iPad y con lector de pantalla real** (VoiceOver o TalkBack).
- [ ] **Escuchar las muestras de sonido** (#50).
- [ ] **Revisar legalmente el aviso de privacidad** (#67), cuando se redacte.
- [ ] **Licencia del código:** la presentación dice «código abierto», pero el repositorio no tiene archivo de licencia. Elegir una (por ejemplo MIT para el código y CC BY para los materiales).
- [ ] **Dominio propio:** la dirección dleon55.github.io la comparten todos los proyectos de la cuenta, que pueden leer lo que el juego guarda en el navegador.
- [ ] **Candado para el sello de versión:** con la CI local, nada impide publicar sin correr `npm run comprobar`. Un gancho de git lo resolvería; requiere tu permiso.
- [ ] **Borrar las ramas fusionadas** (más de 60) y activar «Automatically delete head branches»: Claude no tiene permiso para borrar ramas.

## Cronograma

Son estimaciones. El ritmo hasta ahora fue de 3 a 4 tareas por día de
trabajo, cada una con su PR verificado. Lo que depende del titular no tiene
fecha propia: se indica qué queda bloqueado mientras tanto.

```mermaid
gantt
    title Plan del Jardín Mágico (estimado)
    dateFormat  YYYY-MM-DD
    axisFormat  %d %b
    section Hito 1
    Arte, mascota, sonido, bienvenida (10 tareas)  :done,    h1, 2026-11-15, 2d
    Guion de la voz                                :done,    h1g, 2026-11-18, 1d
    Voz grabada (titular)                          :         h1v, 2026-11-23, 7d
    section Hito 2
    Las 7 tareas y el camino                       :done,    h2, 2026-11-16, 1d
    section Hito 3 sin servidor
    Opciones de plataforma y guía de pruebas       :done,    h3a, 2026-11-16, 1d
    División con residuo y turnos                  :done,    h3b, 2026-11-16, 1d
    Separar arte y datos en archivos               :done,    h3s, 2026-11-17, 1d
    Más temas (múltiplos, área, decimales, %)      :done,    h3t, 2026-11-17, 2d
    Tres temas más (décimos, tiempo, calendario)   :done,    h3u, 2026-11-18, 1d
    Pruebas con niños (titular)                    :         h3n, 2026-11-23, 14d
    section Hito 4
    Lumi en los temas y revisión visual            :done,    h4a, 2026-11-18, 3d
    Mundo, Lumi que crece, tonos y Enséñale a Lumi :done,    h4b, 2026-11-21, 1d
    Expedición, retos con código y Mi progreso     :done,    h4c, 2026-11-21, 2d
    section Hito 5 (sin dependencias)
    Inicio simple y lo nuevo para adultos          :done,    h5a, 2026-11-22, 1d
    Las siete partes restantes (5.1 a 5.7)         :done,    h5b, 2026-11-22, 1d
    section Hito 6 (sin dependencias)
    Seis mejoras hechas y dos descartadas con datos :done,   h6, 2026-11-23, 1d
    section Hito 7 (listo para escuelas)
    Revisión, ayuda, jardín de ejemplo y material   :done,   h7, 2026-11-26, 2d
    Partir index.html (primera parte)               :done,    h7p, 2026-11-28, 1d
    section Hito 8 (salón y casa)
    Privacidad, tabla de la clase, sesión, hojas, letra :done, h8, 2026-11-29, 1d
    section Hito 9 (lo que pida el salón)
    Código de la clase, diploma, guía, presentación y pulido :done, h9, 2026-11-30, 2d
    section Hito 3 con servidor (si se decide)
    Decisión de plataforma (titular)               :crit,    h3d, 2026-11-23, 10d
    Salón por archivos (opción B)                  :         h3b2, after h3d, 5d
    Cuentas y sincronización (opción C)            :         h3e, after h3d, 7d
    Aviso de privacidad y métricas                 :         h3g, after h3e, 5d
```

| Semana | Claude | Titular |
|--------|--------|---------|
| 16 al 22 de noviembre | **Hecho:** separar en archivos, los temas que faltaban, el guion de la voz y el Hito 4 entero (la presentación nueva) | Probar lo nuevo en el teléfono; leer el documento de plataforma |
| 23 al 29 de noviembre | Lo que pidan las decisiones o las pruebas del titular (el Hito 5 se terminó el 22) | **Decidir la plataforma**; grabar la voz; empezar pruebas con niños, con la presentación nueva |
| 30 de noviembre al 13 de diciembre | Lo que salga de las pruebas con niños; salón por archivos si se elige B | Terminar las pruebas con niños |
| Desde el 14 de diciembre | Si se elige C: cuentas, salón en vivo, privacidad y métricas | Revisión legal del aviso de privacidad |

## Dependencias

```mermaid
graph LR
    H2[Hito 2 ✅] --> F35[F3.5 Cinco temas ✅]
    SEP[Separar arte y datos ✅] --> F35
    T1{{Titular: plataforma}} --> F31[F3.1 Decisión]
    DOC[DECISION-PLATAFORMA.md ✅] --> F31
    F31 --> B[Salón por archivos]
    F31 --> F32[F3.2 Cuentas]
    F32 --> F33[F3.3 Salón en vivo]
    F31 --> F34[F3.4 Retos en línea]
    F31 --> F36[F3.6 Métricas]
    F31 --> F37[F3.7 Privacidad]
    T3{{Titular: niños}} --> HALL[Hallazgos → issues]
    GUIA[PRUEBAS-CON-NINOS.md ✅] --> HALL
    T2{{Titular: voz}} --> F111[F1.11 Voz grabada]
```

## Riesgos y mitigaciones

| Riesgo | Prob. | Impacto | Mitigación | Estado |
|--------|-------|---------|------------|--------|
| La Fase 3 se queda sin decisión de plataforma | Alta | Alto | Documento de opciones con costo y recomendación (#90); mientras, avanza lo que no necesita servidor (ya: división con residuo y turnos) | Abierto: espera al titular |
| No se prueba con niños reales y se decide a ciegas | Media | Alto | Guía de observación lista (#90); cada hallazgo se vuelve un issue | Abierto: espera al titular |
| La página se vuelve pesada o lenta en teléfonos modestos | Media | Medio | Arte generado con piezas reutilizables (15 KB de paisajes, 28 iconos en un solo juego de símbolos); animaciones solo con `transform`; prueba de peso | Mitigado; falta medir en un teléfono real |
| Romper el progreso guardado de los niños | Baja | Alto | Migraciones probadas en cada cambio de datos (misiones → meta, héroe guardado, «vistos») | Mitigado |
| Pruebas que no prueban nada (pasan aunque el código esté roto) | Media | Alto | Comprobación de mutaciones en cada PR. Ya destapó aserciones negativas que esperaban algo que desaparece solo; se corrigieron | Mitigado |
| Pruebas que dependen de la fecha real o del azar | Media | Medio | Fechas relativas a hoy; datos fijos donde importa. Una prueba fallaba solo cuando salía 3 × 1 y se corrigió (#91) | Mitigado |
| Un solo archivo grande es difícil de mantener y pesa en teléfonos modestos | Media | Medio | Separado en #96: arte, sonido, datos y estilos en archivos aparte (index.html, 445 KB). Pruebas que vigilan el tamaño de cada archivo, la lista para usar sin internet y el orden de carga | Mitigado |
| La compuerta tarda y frena cada entrega | Alta | Medio | Un proceso por núcleo (#138): de 28 a 23 minutos; mientras se desarrolla solo corren las pruebas afectadas. Al ir más cargada la máquina salió una prueba que dependía del tiempo, y se corrigió | Mitigado en parte |
| Sin presupuesto de GitHub Actions: la compuerta depende de correrla en local | Alta | Medio | `npm run comprobar` antes de cada fusión, sin excepción; el resultado se escribe en cada PR | Mitigado |
| Arte desigual o que se parezca a otro juego | Baja | Medio | Guía de estilo con reglas medibles; todo dibujado desde cero | Mitigado |
| Datos de menores (LFPDPPP) si se añade servidor | Media | Alto | Hoy no sale nada del dispositivo. Con servidor: datos mínimos, alias, consentimiento y derechos ARCO (F3.7), revisión legal del titular | Abierto |
| Ramas fusionadas acumuladas (más de 60) | Alta | Bajo | Script de limpieza listo; el titular las borra o activa el borrado automático | Abierto |
| Un mundo cerrado de la Aventura frustra a quien quería jugar | Media | Medio | El primer mundo está abierto desde el primer día; lo ya jugado nunca se cierra; el cierre dice qué tabla falta | Mitigado; confirmar en pruebas con niños |
| El informe imprimible crece con cada tema y pasa de una hoja | Media | Bajo | Una línea por tema (#100); la prueba de «una hoja carta» siembra todas las clases de todos los temas, así que avisa si un tema nuevo la desborda | Mitigado |

## Cómo se trabaja cada tarea

Cada tarea pasa por las mismas ocho etapas, y no se fusiona si una falla:

| Etapa | Qué se hace | Cómo se sabe que está |
|-------|-------------|------------------------|
| 1. Análisis | Leer el código que se va a tocar y medir antes de proponer | Se sabe qué hay y qué falta, con datos |
| 2. Diseño | Decidir pantalla, textos y datos con el alcance mínimo que cumple el objetivo | Las decisiones que se pueden cambiar quedan anotadas en el PR |
| 3. Desarrollo | Una rama por tarea; sin dependencias externas | El juego construye y el sello cambia |
| 4. Pruebas | Una especificación nueva, en escritorio y tableta, con accesibilidad (axe) y tamaños táctiles | Las pruebas nuevas y las afectadas pasan |
| 5. Verificación | Capturas en teléfono, la compuerta entera (`npm run comprobar`) y mutaciones | Compuerta en verde; cada mutación muere, o se quita el código que sobraba |
| 6. Integración | PR con lo hecho, lo decidido y los resultados; fusión | PR fusionado en `main` |
| 7. Despliegue | GitHub Pages publica `main` | El sello de `sw.js` publicado es el de `main` |
| 8. Cierre | README, CHANGELOG, este plan y #20 al día | El issue de la tarea queda marcado |

**Para ir rápido sin perder calidad:**
- mientras se desarrolla, solo se corren las pruebas afectadas; la compuerta entera, una vez por PR;
- la compuerta corre de fondo mientras se preparan las mutaciones;
- una tarea, un PR: los cambios pequeños se revisan y se deshacen fácil;
- lo que una mutación muestra como redundante se quita, no se justifica.

**Reglas que no cambian:**
- sin internet;
- accesible (WCAG 2.1 AA);
- táctil (44 px, nada fuera de la pantalla);
- «Menos movimiento» lo apaga todo;
- arte y personajes originales;
- nada de publicidad ni de datos de los niños fuera del dispositivo sin decisión del titular.
