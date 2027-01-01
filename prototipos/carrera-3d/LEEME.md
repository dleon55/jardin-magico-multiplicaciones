# Prototipo: Carrera 3D

Prueba aparte, **no forma parte del juego publicado** y no se despliega. Sirve para decidir si conviene
añadir al juego un modo opcional en 3D.

El volcán despertó y la lava viene detrás. Quien juega lleva un dromeosaurio por un sendero de tres
carriles. Cada pregunta trae tres portales con un número: hay que cruzar por el de la respuesta correcta
(tocando la izquierda, el centro o la derecha de la pantalla, deslizando o con las flechas). La lava se ve
como una ola que sube por la parte baja de la pantalla. Entre portal y portal hay huevos para recoger (cada uno aleja un poco la lava y se guarda en el nido:
al juntar bastantes nace un dinosaurio de otro color, que se puede elegir)
y obstáculos que esquivar: rocas y bolas de lava que caen con un aro rojo de aviso. Chocar hace tropezar
un momento; siempre queda un carril libre y la primera pregunta va sin obstáculos. Acertar da un impulso y aleja
la lava; las rachas dan más. Fallar frena un momento, muestra la respuesta y repite la pregunta. Con ocho
aciertos se escapa; si la lava alcanza, la partida termina sin castigo y se puede repetir.

## Cómo abrirlo

```
node prototipos/carrera-3d/herramientas/servidor.cjs
```

y abrir `http://localhost:4311`. Hace falta internet: Three.js se carga desde `cdn.jsdelivr.net`.

Parámetros útiles en la dirección: `?auto` (contesta solo; `?auto=falla` falla siempre y `?auto=mixto` falla a veces, `?auto=choca` no esquiva), `?paso` (avanza cuadro a cuadro con
`window.avanzar()`, para grabar), `?calidad=baja` (sin sombras ni reflejos, menos plantas),
`?vista=lado`.

`droma.html` muestra sólo al dinosaurio de lado, para revisar la carrera pose por pose
(`window.pose(grados)`).

## Qué hay

- `index.html`: la escena y la partida.
- `correr.js`: la carrera. El modelo trae esqueleto pero no animación; cada pie se coloca con
  cinemática inversa para que quede apoyado en el suelo mientras el cuerpo pasa por encima.
- `modelos/`: el dinosaurio, las plantas, las rocas, el suelo y el cielo, ya convertidos y aligerados.
- `herramientas/`: los guiones con los que se bajaron y convirtieron los modelos (Blender como módulo
  de Python, `bpy` 4.2) y con los que se sacaron capturas y video (Playwright y ffmpeg). Son de
  apoyo: algunos escriben archivos temporales en `/tmp`.

## Estado

- Pesa unos 9 MB; el juego completo pesa 315 KB.
- En el aparato de quien lo probó marcó 61 cuadros por segundo con una versión anterior (sin hierba,
  sendero ni volcán nuevo). **No se ha medido la versión actual ni se ha probado en una tableta
  escolar.**
- Sólo existe el mundo de dinosaurios.
- El sonido se hace con osciladores, sin archivos.
- **No se ha probado con niñas ni niños.**
- Pendiente: brazos casi quietos, cada paso idéntico al anterior, colección de dinosaurios, sorpresas en el camino.

## Créditos y licencias

Todo el material es de uso libre.

| Material | Autoría | Licencia |
| --- | --- | --- |
| Dromeosaurio (`droma.*`) | Animaniac888, publicado en OpenGameArt («Dromaeosaur dinosaur») | CC0 |
| Plantas y rocas: `fern_02`, `shrub_03`, `calathea_orbifolia_01`, `pachira_aquatica_01`, `quiver_tree_02`, `rock_07`, `rock_09` | Poly Haven | CC0 |
| Texturas: `forrest_ground_01`, `brown_mud_leaves_01`, `aerial_rocks_02` | Poly Haven | CC0 |
| Cielo: `kloofendal_48d_partly_cloudy_puresky` (`cielo.*`) | Poly Haven | CC0 |
| Ondas del agua (`agua.jpg`) | ejemplos de Three.js | MIT |
| Tipografía Baloo 2 (se carga desde Google Fonts, no está en el repositorio) | Ek Type | SIL Open Font License |
| Three.js 0.160 (se carga desde la red, no está en el repositorio) | autores de Three.js | MIT |
