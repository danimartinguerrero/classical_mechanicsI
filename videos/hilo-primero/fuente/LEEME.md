# Cómo están hechos los clips de primero

Se graban sobre la propia web, fotograma a fotograma, con la grabadora y el reloj de `../../hilo-poderes/fuente/`. Las pantallas del juego son las de verdad, con una partida de mentira preparada para cada toma. Están hechos aparte, con los dibujos del juego, los dorsos repartidos, las simulaciones a pantalla entera, las bandas de rótulos, las cuentas, la lluvia de perseidas, la lista de logros, el muro de personajes y el cierre.

| Archivo | Qué hace |
|---|---|
| `guion.js` | Los tiempos de los cuatro clips: qué toma entra en cada segundo. Lo leen el montaje y la música |
| `tomas.js` | Qué pasa en cada toma |
| `escena.js` | Lo que no es una pantalla del juego |
| `sucesos/` | Lo que apunta la grabadora: cuándo suena cada cosa |
| `banda.py` | La música, con la orquesta de `juego/fuente-sonido/` y los instrumentos del hilo de los poderes |
| `monta.py` | Empalma, pone los rótulos y la música, y saca los MP4 |

```bash
SITIO=<copia de eppursicroa.github.io> KATEX=<su carpeta libre/katex> bash todas.sh <tomas>
```

```bash
MUESTRAS=<carpeta de muestras.sh> python3 banda.py <musica>
```

```bash
python3 monta.py <tomas> <musica> ..
```

Con `CUADROS=20` delante, el último no monta: deja uno de cada 20 fotogramas para revisar. La primera vez, `banda.py` va clip a clip: si se lanzan varios a la vez, chocan al preparar los instrumentos.
