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
| La baraja | Casa de las Conchas | 288 cartas boca abajo en siete barajas y cinco niveles. Se dice qué es, se toca y se comprueba, con explicación divulgativa, otra especializada y un modelo que se mueve |
| El examen | Fachada de la Universidad | De 5 a 40 preguntas con cuatro o cinco opciones, de una asignatura o de todas. La rana escondida deja solo dos opciones, una vez. Un código permite que otro haga el mismo examen |
| La ruleta | Plaza Mayor | De una a seis personas por turnos: unos contra otros, o todos contra la calavera |
| El gran salto | De la catedral al borde del universo | Reto diario de siete preguntas abiertas. Cuanto más rara la respuesta, más sube la rana |

## Voz

Cercana y con humor seco, sin perder el rigor. Primero lo entiende cualquiera; después, la versión de especialista. Se tutea.

## Lo que no puede pasar

- Términos que no se han dado en la carrera (nada de ecuaciones de campo ni de Schrödinger) ni básicos de relleno.
- Las ecuaciones con nombre van en «Ecuaciones y símbolos», no en las asignaturas.
- Nombres de compañeros o de profesores.
- Textos que se corten o se pisen en un móvil de 360 px.

## Cómo se añade contenido

- **Cartas** (`cartas/*.js`): `[nivel, término, modelo, parámetros, valores, divulgativa, especializada, fórmula]`. El modelo es el nombre de una función de `sims/`.
- **Preguntas** (`datos/preguntas.js`): una por línea, `nivel | pregunta | buena | cuatro malas | por qué`. La buena va siempre la primera; el juego las baraja.
- **El gran salto** (`datos/salto.js`): cada categoría lleva cinco líneas, de la respuesta que dice todo el mundo (10 puntos) a la que no dice nadie (100). Las respuestas se separan con `;`, los sinónimos con `|` y la explicación con `~`. La línea que empieza por `!` recoge las que no valen y por qué. El corrector usa esa misma lista, no hay que tocarlo.
- **Música y efectos** (`sonido/`): salen de `fuente-sonido/`; su `LEEME.md` explica cómo cambiarlos y a quién hay que citar.
