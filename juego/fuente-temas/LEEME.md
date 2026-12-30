# Los temas de El gran salto y el duelo

Las categorías están en `datos/salto.js` y se escriben allí. Quitar una publicada no rompe nada: lo que cada cual tuviera guardado con ella se olvida al cargar, y un enlace que la lleve avisa de que no vale. En «Para todos» el total es múltiplo de 8 y en «Para especialistas», de 6; si cambia, también `CUANTOS`, en `duelo.js`. Aquí queda lo que las rodea y no se publica.

- `corrientes.py` y `palabras.js`: hacen `PALABRAS`, las palabras corrientes que se parecen a una respuesta sin ser una errata suya. Solo hay que rehacerla si se añaden muchas respuestas.

```bash
pip install wordfreq
```

```bash
npm pack an-array-of-spanish-words && tar xzf an-array-of-spanish-words-*.tgz
```

```bash
python3 corrientes.py package/index.json > corrientes.txt
```

```bash
node palabras.js corrientes.txt > palabras.txt
```

Lo que sale va al final de `datos/salto.js`, en `PALABRAS`. Después, `node ../pruebas/datos.js` y `node ../pruebas/buscador.js`.
