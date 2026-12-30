# Los temas de El gran salto y el duelo

Las categorías están en `datos/salto.js` y se escriben allí. Aquí queda lo que las rodea y no se publica.

- `guardadas.txt`: catorce categorías escritas y sin usar, porque no son de ciencia (países, capitales, provincias, deportes, oficios, idiomas, mitología, pintores, escritores, compositores, monumentos, monedas, bailes y ropa).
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
