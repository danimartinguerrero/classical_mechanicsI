# Mecánica I y «Eppur si croa»

Tres cosas en un repositorio público: los apuntes de Mecánica I, los vídeos y el juego «Eppur si croa». Lo nuevo casi siempre es del juego. Todo se habla y se escribe en español.

| Dónde | Qué |
|---|---|
| Raíz | Los PDF: temas, transparencias, problemas y el libro, en oscuro y en claro para imprimir |
| `fuente/` | El LaTeX y las simulaciones de los temas 4 a 6 y del libro |
| `juego/` | El original del juego |
| `videos/` | Ocho vídeos de física, los hilos de X y el tráiler. Cada carpeta lleva sus textos y, en `fuente/`, cómo se hizo |

## El juego

Es una página estática: HTML, CSS y JavaScript a pelo. Antes de tocarlo, lee `juego/PRODUCT.md` (qué es y cómo se añade cada cosa) y `juego/DESIGN.md` (cómo se ve y cómo suena). Las pruebas las explica `juego/pruebas/LEEME.md`, y la versión instalable, `juego/app/LEEME.md`.

### Publicar

Vive en dos sitios y se ponen al día a la vez, porque los códigos de examen y el salto del día solo coinciden si tienen las mismas preguntas. En cuanto se sube, lo ve todo el mundo: si en la conversación no han pedido publicar, pregunta antes.

1. Pasa las pruebas: `node juego/pruebas/pasa.js`.
2. **https://eppursicroa.github.io** sale de la rama `main` del repositorio `eppursicroa/eppursicroa.github.io`. Con una copia suya al lado de esta, `python3 juego/app/monta.py ../eppursicroa.github.io`, commit y push a `main`. En esa carpeta no se cambia nada a mano.
3. **La versión de Claude** es el artifact `ae4e3b29-81a9-4ec8-85fd-0acdd749e6ea` (https://claude.ai/artifact/eppur-si-croa-NXPjBLsoNaZyZdnhcnjEnd), que es público y se llama «Eppur si croa». Lleva los archivos de `juego/` menos `app/`, `pruebas/`, `fuente-*/` y los `.md`. Se mira qué tiene con `list_files` y se suben con `publish_files` solo los que cambian.
4. A los dos minutos, `node juego/pruebas/vivo.js` comprueba la web publicada.
5. Lo de este repositorio tiene que acabar en su rama `main`: una conversación nueva parte de ahí y no ve lo que se quede en otras.

### Decisiones tomadas

- **Aprobado, no se rehace sin preguntar:** la rana sobre la calavera con estrellas en las cuencas, el paisaje de Salamanca con la Vía Láctea y sus cometas, y los científicos de cuerpo entero, delgados y cada uno con su cara y su gesto.
- **Ya se probó y no gustó:** la rana más grande, más redonda o con ojos de anime; científicos cabezones o con la misma cara; árboles y nubes como manchas sólidas; música genérica.
- **Pixel art como pintado a mano,** a trazos sueltos, con mucho detalle. Lo plano parece hecho con prisa.
- **El móvil, primero.** Que nada se pise, se corte ni cueste leerlo.
- **La rareza de un personaje es su banda del espectro,** de radio a gamma. Los ocho de radio están desde el principio; de los otros 56, 14 vienen con un logro y 42 salen de una máquina de cápsulas, «El cielo de Salamanca». Las monedas son las perseidas, los prismas (eligen disciplina) y los eclipses (solo bandas altas). Nunca sale un repetido y no se compra nada. Quien ya jugaba antes conserva a los que había usado.
- **Colaboraciones semanales,** con personajes de fuera del juego, preguntas y categorías. La primera es «El gran apagón», con dieciséis científicos de novela, cuatro por semana. Su rareza es aparte, la gravitacional, y se consiguen con tres pasos de juego. **Tienen que existir en alguna novela, libro o película, y ser de ciencia:** el hombre invisible o el doctor Jekyll sí; el Quijote, no. Y de dominio público, con dibujo propio: los de Dr. Stone se pidieron y no se pudieron hacer, así que tampoco hay preguntas exclusivas de ese anime.
- **La biblioteca es la otra colección:** 372 láminas en ocho libros, que salen de sobres en la Biblioteca Antigua. Quien lo pidió la quería muy extensa: la mayoría sale en los sobres corrientes y solo unas pocas son exclusivas de los lacrados. Su moneda son los cuartos de luna, aparte de las otras tres. Como en la máquina, nunca sale una repetida y no se compra nada. Se llaman «láminas» para no confundirlas con las cartas de la baraja.
- **El duelo viaja en su enlace,** con la parte de quien reta dentro, y la respuesta vuelve sola por un buzón de Firestore, cifrada con la llave del enlace y borrada al recogerla (`juego/app/buzon/LEEME.md`). El enlace de vuelta se queda por si el buzón falla. Las respuestas van por su número en la lista de `datos/salto.js`, así que ahí solo se añade al final.
- **El perfil no es una cuenta.** La partida vive en el navegador y se lleva a otro aparato en un enlace. Lo único que pasa por fuera es la respuesta a un duelo, y va cifrada.
- **Contenido:** en las cartas y en las preguntas, solo lo que se da en la carrera, primero y segundo. Los puntos de Lagrange y Noether se quedan. En El gran salto y el duelo, cuantas más respuestas válidas, mejor.
- **Tres niveles en El gran salto y el duelo:** «Para todos», «Para especialistas» y «Mezcla». **Todas las categorías son de Física o de Matemáticas.** La mayoría sale de los apuntes; para ficción, científicos, Nobel, inventos, instrumentos, máquinas y experimentos se puede tirar de fuentes externas. Dinosaurios, animales, plantas, geografía, cocina, colores y parecidas se probaron y no gustaron. Tampoco las que son demasiado infantiles: cosas redondas, transparentes, que resbalan o que hacen ruido.
- **Vale la cosa y vale su clase:** en lo que atrae un imán, «hierro» y también «ferromagnéticos». Y una respuesta vale en todas las categorías donde tenga sentido, aunque ya esté en otra.
- **El corrector arregla erratas y no completa.** Con «teorema» o «efecto» a secas no propone nada. Cada enunciado dice sin dudas qué vale.
- **Transiciones que casi no se noten** y simulaciones a su ritmo natural, sin un pulso artificial.

## Los textos

- Cortos y al grano, con pocos ejemplos: unos posts largos se rechazaron enteros.
- Tono humano y cercano, con humor seco, sin perder el rigor. En los hilos se habla de «vosotros»; en el juego, de «tú».
- No se inventan vivencias. Los posts van en primera persona, así que lo que cuenten tiene que haber pasado.
- Los vídeos de física llevan frases emotivas en inglés o solo el desarrollo simbólico. Los del juego, en español.
- Lo que ya está escrito para publicar no se toca al añadir cosas al juego. `videos/hilo/` enseña la web antigua y se queda así.

## Los vídeos

Verticales, a 60 fps y con la música a la par de la imagen: piano, cuerda y golpes de tráiler. Se graban del propio juego, fotograma a fotograma, y lo que solo existe en el vídeo se dice al entregarlo. Para los del juego, `videos/hilo-poderes/fuente/graba.js` y `reloj.js` son la base.

## Los apuntes

Desde `fuente/`:

1. `./compilar.sh tema4` compila un tema.
2. `python3 anclas.py build/tema4-oscuro.pdf build/T4.pdf` le ajusta los enlaces del índice.
3. Con los tres temas compilados, `python3 libro.py` monta el libro oscuro y el claro.
4. Lo que sale queda en `build/`, que no se guarda. Se copia a la raíz con el nombre de cada PDF.

`python3 comprobar.py` rehace las cuentas de los temas 4 a 6. De los temas 1 a 3 solo hay PDF: el libro aprovecha sus páginas.

## Lo que falta por saber

- **Sin comprobar:** el juego en un teléfono de verdad, instalarlo en un iPhone o un Android y cómo quedan los vídeos en X y en TikTok. Las pruebas imitan un móvil, pero no lo son.
- **La música no se puede escuchar desde una sesión,** solo medirla (`juego/fuente-sonido/mide.py`). Al entregarla hay que decirlo.
- **«Efecto túnel»,** en Instrumentación Electrónica, se explica con el diodo Zener. No se ha confirmado que se haya dado.
- **No están aquí:** los apuntes de las demás asignaturas de segundo, las listas de términos ni las imágenes y vídeos de referencia. Para sacar más preguntas, hay que volver a adjuntarlos. Los de primero están en cuatro repositorios aparte (Álgebra Lineal, Análisis, Física I y Física II), que hay que añadir a la sesión.

## Herramientas

El juego y sus pruebas funcionan con lo que trae una sesión en la nube. Lo demás se instala cuando hace falta:

- **Arte, vídeos y libro:** `pip install pillow numpy scipy matplotlib numba sympy opencv-python-headless imageio-ffmpeg pymupdf pikepdf brotli fonttools`
- **LaTeX:** `apt-get install -y texlive-luatex texlive-latex-extra texlive-lang-spanish texlive-science texlive-fonts-recommended texlive-fonts-extra texlive-pictures texlive-plain-generic lmodern poppler-utils`
- **Música:** `bash juego/fuente-sonido/muestras.sh ~/muestras` descarga los instrumentos (unos 3 GB).

## Privacidad

El repositorio y el juego son públicos. No se escriben nombres de compañeros ni de profesores, correos ni nada personal, tampoco en los mensajes de los commits.
