---
name: Eppur si croa
description: Salamanca de noche, pintada píxel a píxel, con la Física dentro.
colors:
  noche: "#0b1033"
  panel: "#131a49"
  tinta: "#eef0ff"
  tenue: "#b4bdec"
  oro: "#ffd98c"
  coral: "#ff8f7e"
  piedra: "#e3a05c"
  cacao: "#1d1233"
  acierto: "#a6e283"
  fallo: "#ff9a86"
typography:
  titulo:
    fontFamily: "Jersey 25, Arial Narrow, sans-serif"
    fontWeight: 400
    lineHeight: 1
  cuerpo:
    fontFamily: "Alegreya Sans, Gill Sans, sans-serif"
    fontSize: "18px"
    fontWeight: 500
    lineHeight: 1.5
---

## Overview

Cada modo es un sitio de Salamanca y toda la interfaz está pintada como el decorado: losas de piedra dorada, letreros de madera, pergaminos y vigas de noche. Nada es una caja plana con esquinas redondeadas.

Las referencias son cinco paisajes de pixel art: árboles oscuros que enmarcan, filo de luz coral en los contornos, cielo a pinceladas horizontales y nubes a trazos sueltos.

## Colors

- De noche: azules de `noche` a `panel`, con la luz en `oro` y `coral`.
- La acción principal de cada pantalla va en losa dorada; las demás, en azul noche o en piedra.
- La letra oscura sobre losa, papel o carta lleva la tinta dentro: usa las mismas fuentes, pero con el color en la propia letra, como un emoji (`tinta.css`, que escribe `fuente-arte/tinta.py`). Algunos móviles en modo oscuro aclaran toda la letra oscura de las webs sin ver que debajo hay piedra pintada, y darle la vuelta con un filtro no basta. El color se cambia con `font-palette`, no con `color`. Los iconos de casillas son otra fuente más, y las casillas claras de las pistas se pintan en un lienzo.
- Verde y rojo solo para acierto y fallo, siempre con su marca (✓ o ✗ dibujada), nunca solo con el color.
- Cada baraja tiene su tono en `BARAJAS` (`nucleo.js`): mesa, marco de la carta y los colores de sus modelos.

## Typography

- **Jersey 25** para títulos, botones y números. Siempre a peso normal y en minúsculas.
- **Alegreya Sans** para leer. Nunca por debajo de 16 px en textos ni de 13 px en rótulos.
- Las fórmulas, con KaTeX. En los lienzos, las cifras van en Source Sans 3 y las letras de las magnitudes en Source Serif 4 cursiva, porque el cero antiguo de Alegreya parece una «o».

## Layout

- Primero, un móvil de 360 px. Márgenes de 16 px y botones de 44 px como mínimo.
- En un móvil apaisado (menos de 480 px de alto) la cabecera y los decorados encogen (`--cab`, `--px`).
- El tamaño de la casilla es `Pincel.px()`: 2 px en móvil y 3 px a partir de 700.

## Shapes

- Las superficies las pinta `Pincel` (`nucleo.js`) según `data-p="tipo:variante"`: `losa`, `cartel`, `viga`, `pergamino`, `frente`…
- Pixel art de verdad: casillas enteras, sin suavizado ni degradados. Los bordes se rompen y las manchas llevan trazos encima.
- Nada de bloques «sólidos». Si algo se ve plano, le faltan trazos.

## Components

- **La rana sobre la calavera** es la marca. No se cambia el dibujo; sí parpadea, croa y se le encienden las estrellas de las cuencas.
- **Los científicos** son 64, de cuerpo entero, delgados y cada uno con su cara y su gesto: quieto, parpadeo, su número, celebración y chasco.
- **Los poderes** ocupan la pantalla entera. Primero, el corte: el personaje la cruza con el nombre y la fórmula. Después, su efecto, que actúa sobre las opciones o el reloj de verdad y cuenta su física. Menos de cuatro segundos, y un toque lo salta.
- **El botón del poder** lleva la cara asomada y una pila debajo. Con su color cuando está listo; en azul noche, mientras se recarga.
- **La máquina de cápsulas** es un mueble de piedra de Villamayor con conchas, y en la cúpula, el Cielo de Salamanca: Leo, Sagitario y Escorpio. Detrás, la ciudad de la portada, a oscuras. Las cápsulas caen y ruedan de verdad, y cada una lleva el color de su banda. Caben dieciocho; la ventanilla dice cuántos quedan.
- **El Puente Romano** (`puente.js`) está fijo detrás de todo el duelo, con el sol saliendo por la catedral, el toro de piedra sin cabeza, las farolas y las cigüeñas. Entre fases solo se mueve la cámara: a los personajes, al cielo o al río.
- **Los golpes del duelo** son las cinco estrellas de El gran salto, cada una con su física: la gigante roja suelta gas, el púlsar barre con dos haces, el magnetar enseña sus líneas de campo y la kilonova son dos estrellas que caen en espiral, se funden y sueltan oro. Cuanto más rara, más retroceso, más temblor y más luz.
- **Las bandas** (`bandas.js`) son la rareza, y cada una tiene un color y una onda cada vez más apretada: gris azulado la radio, naranja el infrarrojo, amarillo con la onda de colores el visible, violeta el ultravioleta, cian los rayos X y verde los gamma. La onda va siempre con su nombre o debajo de la figura, y el aro del medallón toma su color.
- **Las monedas** son una estrella dorada con la cola azul, un prisma de cristal con el arcoíris saliendo y un Sol tapado con su corona (`Perseida`, `Prisma` y `Eclipse`, en `bandas.js`). En la máquina, cada una tiene su escena: las perseidas caen a la ranura, el prisma abre un rayo blanco y se queda con el color de la disciplina, y el eclipse hace de noche el día. Lo que se gana se dice en un aviso que baja y se va solo, sin tapar nada que haya que tocar. Lo de una carta suelta, con una chispa.
- **Una cápsula que se abre:** una onda la cruza y sube de frecuencia hasta la banda de quien hay dentro, más despacio cuanto más arriba. Quien sale se ve primero como en su banda (cámara térmica, colores separados, luz negra, radiografía o un brote de rayos gamma) y un barrido lo deja como es. Un toque lo adelanta.
- **Quien no se tiene aún** es su silueta llena de noche estrellada, con el filo azul.
- **Los de las colaboraciones** tienen cuerpo, cara y gesto propios, como los 64. A oscuras son su figura en azul noche con el borde verde de la aurora, sin estrellas: se les reconoce y se sabe a quién se va a encender. Su banda es la gravitacional, rosa, con una onda que se aprieta y se apaga de golpe, como la de dos agujeros negros al fundirse.
- **«El gran apagón»** es la ribera de la portada sin una luz, con la ciudad en sombra y auroras de verdad, de las que siguen una línea y suben a rayos. Cada personaje encendido devuelve la luz a unas cuantas ventanas. La dinamo se enciende como una de verdad: la tensión sube con la velocidad y la bombilla, con el cuadrado.
- **La biblioteca** (`biblioteca.js`) es la sala de verdad, de noche: estanterías talladas hasta la bóveda, la luna por los ventanales y los globos, que giran si se les empuja. En la mesa están los sobres que se tienen, y también se abren tocándolos.
- **Las láminas** son pinturas de 84 × 96 casillas con un marco según su periodo: madera, plata, oro o el violeta de un cometa. En grande están vivas, se inclinan con el dedo y el fondo se mueve menos que lo de delante. Las iluminadas llevan reflejos de arcoíris que corren al inclinarlas.
- **Un sobre** cae, se le rompe el lacre, se levanta la solapa y suben las láminas de dorso. Se les da la vuelta de una en una, y la mejor va al final. Los rayos de detrás se adelantan: cuanto más fuertes, mejor es la que viene. Una secular tiembla un segundo antes de girar.
- **Los modelos** de las cartas se mueven a su paso natural, sin pulso artificial.
- **El gramófono** de la portada y el altavoz de las demás páginas encienden y apagan el sonido. Enseñan lo que pasa de verdad: si el navegador no lo deja sonar, salen apagados.

## Sound

- La música es de cine y despacio: piano de cola, cuerda, coro y mucho eco, con los temas de los clips. Debajo queda algún timbre de consola, para que siga siendo un juego de pixel art.
- Una pieza por lugar, en bucle y sin costura. Al cambiar de sitio se funden, y al volver sigue por donde iba.
- Con una carta en la mano, la música se aleja como si sonara en otra sala. Los momentos grandes (posarse en un astro, la nota, ganar la ruleta) la apartan del todo.
- Los efectos son del decorado: la rana croa, la ruleta suena clavo a clavo y cada científico tiene el suyo. Nada de pitidos de interfaz.
- La máquina suena a lo que es: monedas de cristal, manivela y trinquete, la cápsula rodando y, al abrirla, la cuerda y las campanas.
- El duelo es una charrada, con gaita y tamboril, en el modo frigio de la música de la provincia. Los golpes pesan más cuanto más raros son, y la kilonova sube de tono como las ondas gravitatorias de verdad.
- La biblioteca son unas diferencias sobre la folía, que es de dominio público y de la época: clave, chelo, caja de música y alguien que pasa una página. El lacre cruje, el papel roza y cada periodo brilla más que el anterior.
- Los poderes suenan a tráiler: golpe grave al lanzarlos, y luego lo que pide cada uno (hielo, viento, chispas, granos de arena).
- Nunca suena nada antes del primer toque. Si está apagado, no se descarga.

## Do's and Don'ts

- Sí: transiciones que casi no se noten, y todo quieto si el sistema pide menos movimiento. En ese caso, el poder hace lo suyo sin animación.
- Sí: el foco del teclado, visible en todas partes.
- No: música genérica de fondo, ni canciones de otros.
- No: emojis ni caracteres sueltos como iconos, texto con degradado, cristal esmerilado, tarjetas dentro de tarjetas.
- No: rehacer la rana ni el paisaje sin preguntar. Costaron varias vueltas y están aprobados.

## Rehacer el arte

Los dibujos salen de los programas de `fuente-arte/` (la máquina, de `deseos.py`; el puente, de `duelo.py`; la sala, los sobres y los marcos, de `biblioteca.py`; las efemérides, de `almanaque/`). `arma.py` los junta en `arte/` y escribe sus coordenadas en `arte.js`.

Las letras van dentro de `fuentes.css`, para que la página y la tarjeta del enlace salgan siempre con la suya. Lo prepara `fuentes.py`, solo con el alfabeto latino; las griegas las sigue sirviendo Google.
