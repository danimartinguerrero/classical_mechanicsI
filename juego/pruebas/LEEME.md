# Las pruebas

Programas que juegan al juego y miran si algo se ha roto. Abren un navegador de verdad, así que hacen falta Node y Playwright con Chromium, que en las sesiones de Claude en la nube ya vienen. No necesitan nada más: el juego lo sirven ellos.

```bash
node pasa.js
```

Las pasa todas en unos ocho minutos y al final dice cuáles han salido mal. `node pasa.js rapidas` se salta las de sonido y tarda tres. También se puede pasar una sola: `node datos.js`.

| Prueba | Qué comprueba |
|---|---|
| `datos.js` | El contenido: cartas, preguntas, respuestas, personajes y fórmulas bien escritos y con todas sus piezas. Tarda un segundo: es la primera que hay que pasar al añadir algo |
| `cartas.js` | Las 526 cartas, en móvil y en ordenador: la cara, las dos explicaciones, la fórmula y cómo quedan en la mesa |
| `modelos.js` | El modelo de cada carta, con los mandos como vienen, al mínimo y al máximo |
| `pantallas.js` | Todas las pantallas en cinco tamaños: lo que se sale, se corta o se pisa, letra pequeña o que no se lee y botones pequeños |
| `tinta.js` | La letra oscura sigue oscura aunque el navegador aclare toda la de la página |
| `preguntas.js` | Las preguntas de test, tal como se ven |
| `personajes.js` | Todas las fichas y lo que enseña cada poder en El gran salto |
| `cielo.js` | Las tres monedas, los logros, el reparto por bandas, la máquina de cápsulas, las partidas de antes y el enlace con la partida |
| `eventos.js` | Las colaboraciones: el calendario, los pasos de cada personaje, encenderlo, su examen, su salto, su duelo y cómo viajan en el enlace |
| `biblioteca.js` | Los cuartos de luna, lo que trae cada sobre, abrirlos de verdad, el álbum y sus títulos, las 372 láminas pintadas y cómo se juntan dos partidas |
| `poderes.js` | Los 80 poderes en partidas enteras de examen, ruleta y salto |
| `partidas.js`, `salto.js` | Partidas enteras: notas, códigos, turnos, retomar a medias, rachas, los tres niveles, el reloj y el texto para compartir |
| `duelo.js` | El duelo: el reto que va y viene por enlace, los enlaces rotos, retomar a medias, el rival, el combate y el golpe final |
| `rueda.js` | La física de la ruleta: que se pare siempre y que salgan todos los sectores por igual |
| `buscador.js` | El corrector de El gran salto y el duelo: que arregle miles de erratas, que no complete una palabra a medias y que admita todos los nombres y alias |
| `teclado.js` | Jugar sin ratón, el botón de volver y las animaciones desactivadas |
| `app.js` | La web con dirección propia: sin conexión, instalable y sin cortar una partida al cambiar de versión |
| `relevo.js` | Que quien ya jugaba conserve su partida, sus puntos y su personaje. Compara con el último commit, o con el que se le diga |
| `sonido.js`, `sonido-partidas.js`, `sonido-poderes.js` | Qué suena, cuándo y qué se descarga. Miden tiempos: tienen que ir solas |
| `sonido-archivos.js` | Los MP3: duración, costura de los bucles y tiras de efectos |
| `buzon.js` | El buzón de los duelos de verdad, con sus reglas. No va con las demás: usa internet |
| `vivo.js` | La web ya publicada. No va con las demás: se pasa un par de minutos después de publicar |

## Para mirar

Hay cosas que una prueba no sabe juzgar. Estas dejan imágenes en la carpeta donde se ejecutan:

- `mirar/efectos.js examen einstein,wu`: la animación de un poder, congelada en varios momentos.
- `mirar/modelos.js mecanica`: todos los modelos de una baraja, juntos.
- `mirar/oscuro.js duelo`: una pantalla como la dejan los móviles que oscurecen las webs por su cuenta. Con `390x844 peor` detrás, el navegador más bruto: aclara todas las letras.
- `mirar/fluidez.js`: lo que tarda en pintarse cada poder, con el procesador frenado para parecerse a un móvil.

Con `FOTOS=carpeta` delante, `pantallas.js` guarda además una captura de cada pantalla. Con `SITIO=carpeta`, las pruebas usan la web ya montada en vez de `juego/`. Con `GRABA=carpeta`, `sonido-partidas.js` y `sonido-poderes.js` guardan lo que suena.

## Si se añade algo

- La letra oscura sobre un botón, un papel o una carta usa las fuentes de `tinta.css`, que llevan el color dentro. `pantallas.js` y `poderes.js` avisan si falta, y `tinta.js` lo mide en la foto.
- Una pantalla nueva se apunta en `pantallas.js`; un sonido, un personaje o una carta los encuentran solas.
- Una partida recién empezada solo tiene a los ocho de radio. Para probar con todos se guardan `cielo: CON_TODOS` y `ev: EV_TODOS`, que están en `comun.js`.
- Si aparece un fallo que ninguna cazaba, primero se escribe la comprobación, se ve que falla y luego se arregla.
- Lo que miran es el navegador de un ordenador haciéndose pasar por un móvil. Un teléfono de verdad hay que probarlo a mano.
