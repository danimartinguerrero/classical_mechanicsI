# Cómo están hechos los clips del duelo

Se graban sobre la propia web, fotograma a fotograma, con la grabadora y el reloj de `../../hilo-poderes/fuente/`. Los dos cuentan el mismo duelo, Croac contra Bufo: lo que se escribe en el primero son los golpes del segundo. Las pantallas, los golpes, los poderes y los chapuzones son los del juego.

Solo existen en el vídeo los títulos, las bandas de rótulos con las cinco estrellas en grande, la cigüeña que lleva la carta (`ciguena.py`), y el final con la rana encima del toro y todos a remojo. El combate va con los golpes puestos a compás; en el juego llevan su propio ritmo.

| Archivo | Qué hace |
|---|---|
| `guion.js` | Los tiempos de los dos clips: qué toma entra en cada segundo y cuándo da cada golpe. Lo leen el montaje y la música |
| `tomas.js` | Qué pasa en cada toma |
| `escena.js` | Lo que no está en el juego |
| `ciguena.py` | Pinta la cigüeña y la carta |
| `sucesos/` | Lo que apunta la grabadora: cuándo suena cada cosa |
| `banda.py` | La música: la charrada del puente en versión tráiler, a 120 y en 3 + 3 + 2 |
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

Con `CUADROS=20` delante, el último no monta: deja uno de cada 20 fotogramas para revisar.
