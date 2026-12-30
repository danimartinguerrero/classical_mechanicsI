# Eppur si croa

register: brand (un juego: la impresión es el producto)
platform: web (página estática, sin cuentas ni servidor)

## Qué es

Un juego de Física hecho con los apuntes de la carrera. El nombre junta el «Eppur si muove» de Galileo con el croar de la rana de la fachada de la Universidad de Salamanca; la calavera con la rana encima es la «o» de «croa».

## Para quién

- Un estudiante de Física que quiere enseñar a sus amigos lo que abarca su carrera, y repasarla.
- Sus amigos, que no estudian Física. Casi siempre juegan con un solo móvil, pasándoselo.

## Modos

| Modo | Lugar | Qué se hace |
|---|---|---|
| La baraja | Casa de las Conchas | 526 cartas boca abajo en catorce barajas y cinco niveles: siete de primero y siete de segundo, con las ecuaciones aparte. Se dice qué es, se toca y se comprueba, con explicación divulgativa, otra especializada y un modelo que se mueve |
| El examen | Fachada de la Universidad | De 5 a 40 preguntas con cuatro o cinco opciones, de una baraja, de un curso entero o de todo. La rana escondida deja solo dos opciones, una vez. Un código permite que otro haga el mismo examen |
| La ruleta | Plaza Mayor | De una a seis personas por turnos: unos contra otros, o todos contra la calavera. En la rueda caben siete barajas: las de primero, las de segundo o una mezcla que se sortea |
| El gran salto | De la catedral al borde del universo | Reto diario de siete preguntas abiertas. Cuanto más rara la respuesta, más sube la rana |

## Personajes y poderes

Hay 48 científicos y científicas, en siete gremios. Cada uno tiene un poder sacado de lo que hizo de verdad, con un efecto distinto en las preguntas (examen y ruleta) y en El gran salto.

- Se empieza con el poder cargado. Se gasta de una vez y se recarga con cuatro aciertos en el examen y con tres en la ruleta y en el salto (a Joule le bastan dos).
- Ayuda, pero no gana la partida: quita opciones, da tiempo, perdona un fallo o cambia lo que vale el riesgo.
- El personaje no se puede cambiar a mitad de partida.
- En la baraja no hay poderes: ahí nadie corrige, lo que vale es lo que se cuentan los dos.
- «Ver su poder», en la página de personajes, lo enseña con una pregunta de prueba que no cuenta.

## Voz

Cercana y con humor seco, sin perder el rigor. Primero lo entiende cualquiera; después, la versión de especialista. Se tutea.

## Lo que no puede pasar

- Términos que no se han dado en la carrera (nada de ecuaciones de campo ni de Schrödinger) ni básicos de relleno. Las fórmulas de los poderes son la excepción: salen de la vida de cada personaje y nadie pregunta por ellas.
- Dos poderes que hagan lo mismo, o uno que regale la buena sin más. Tiene que costar algo, o haber que fijarse.
- Las ecuaciones con nombre van en «Ecuaciones y símbolos», no en las asignaturas.
- Nombres de compañeros o de profesores.
- Textos que se corten o se pisen en un móvil de 360 px.

## Cómo se añade contenido

Después de añadir algo, `node pruebas/datos.js` dice en un segundo si está bien escrito y si le falta alguna pieza. El resto de pruebas las cuenta `pruebas/LEEME.md`.

- **Cartas** (`cartas/*.js`): `[nivel, término, modelo, parámetros, valores, divulgativa, especializada, fórmula]`. El modelo es el nombre de una función de `sims/`. Las nuevas van al final de su baraja: los puntos de quien ya jugaba se guardan por su puesto en la lista.
- **Barajas** (`BARAJAS`, en `nucleo.js`): nombre, nombre corto, maestro, una frase y sus colores. Se añaden siempre al final, porque el orden decide los códigos de examen y la casilla del emblema. `CURSOS` dice de qué curso es cada una. El dorso sale de `fuente-arte/naipes.py` y el emblema, de `emblemas.py`.
- **Preguntas** (`datos/preguntas.js` y, las de primero, `datos/preguntas-1.js`): una por línea, `nivel | pregunta | buena | cuatro malas | por qué`. La buena va siempre la primera; el juego las baraja. También se añaden al final.
- **El gran salto** (`datos/salto.js`): cada categoría lleva cinco líneas, de la respuesta que dice todo el mundo (10 puntos) a la que no dice nadie (100). Las respuestas se separan con `;`, los sinónimos con `|` y la explicación con `~`. La línea que empieza por `!` recoge las que no valen y por qué. El corrector usa esa misma lista, no hay que tocarlo. Lo que se añade a una categoría ya publicada va en la lista del final del archivo, que lo pone detrás: las partidas guardan cada respuesta por su número. El número de categorías generales tiene que ser múltiplo de 8 y el de las de carrera, de 6: así el reparto de cada día (`ascenso.js`) sale exacto. Una categoría nueva cambia el salto de los días siguientes; para no cambiar el del día en que se publica, los ya jugados se apuntan en `PRIMEROS`.
- **Personajes:** nombre, fechas y nombre corto en `SABIOS` (`nucleo.js`); su frase en `DICEN` y su gremio en `GREMIOS` (`elenco.js`); el dibujo en `fuente-arte/cabezas.txt` y `cientificos.py`; el sonido en `fuente-sonido/poderes.py`.
- **Poderes:** el nombre, el color, la fórmula y los textos en `poderes.js`; lo que hace en una pregunta, en `poderes-pregunta.js`; lo que hace en el salto, en `poderes-salto.js`; y la animación, en `efectos-mec.js`, `efectos-cal.js` o `efectos-cua.js`.
- **Música y efectos** (`sonido/`): salen de `fuente-sonido/`; su `LEEME.md` explica cómo cambiarlos y a quién hay que citar.

## Fuera de Claude

`app/monta.py` prepara la misma versión para subirla a una dirección propia, instalable como app y jugable sin conexión. Los cambios se hacen aquí y luego se vuelve a montar: lo cuenta `app/LEEME.md`. Está en https://eppursicroa.github.io.

Desde entonces, en la versión de Claude la rana de la portada dice que se ha mudado y lleva hasta allí (`mudanza.js` y `mudanza.css`), y lo que se comparte desde ella lleva también a la dirección nueva. El montador quita ese aviso. Las dos versiones se actualizan a la vez: los códigos de examen y el salto del día solo coinciden si comparten las mismas preguntas.
