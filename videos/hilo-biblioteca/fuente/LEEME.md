# Cómo están hechos la felicitación y los clips de la biblioteca

Se graban sobre la propia web, fotograma a fotograma, con la grabadora y el reloj de `../../hilo-poderes/fuente/`. Las láminas están vivas: son las del juego, pintadas por el juego.

Son pantallas de verdad, con partidas de ejemplo: la página de la biblioteca, el álbum del cielo, el visor de láminas, los avisos de los cuartos y los dos sobres, con las láminas elegidas.

Solo existen en el vídeo:

- los títulos y las bandas de rótulos;
- las campanadas en la Plaza Mayor, con las uvas y los fuegos;
- la sala que se enciende con el velón y la bóveda pintada de encima;
- el desfile de los ocho libros, la estantería y el muro de láminas;
- los cuatro periodos, con la Tierra, la Luna, el año y el tránsito de Venus;
- la hoja de enero, las monedas en grande y los cuartos que se juntan hasta hacer un sobre.

| Archivo | Qué hace |
|---|---|
| `guion.js` | Los tiempos: qué toma entra en cada segundo y cuándo cae cada golpe. Lo leen la grabadora, el montaje y la música |
| `tomas.js` | Qué pasa en cada toma |
| `escena.js` | Lo que no está en el juego |
| `sucesos/` | Lo que apunta la grabadora: cuándo suena cada cosa |
| `banda.py` | La música: las campanas y el tema de la portada en la felicitación; la folía de la biblioteca, con clave, en el primero y en el tercero, y un vals de caja de música en el de las láminas |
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
