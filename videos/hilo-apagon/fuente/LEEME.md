# Cómo están hechos los clips del apagón

Se graban sobre la propia web, fotograma a fotograma, con la grabadora y el reloj de `../../hilo-poderes/fuente/`. Las pantallas, los poderes, los deseos y el encendido de la dinamo son los del juego, con partidas de ejemplo.

Solo existen en el vídeo:

- los títulos y las bandas de rótulos;
- el Sol, la ciudad que se apaga, el libro con la vela y la estantería;
- Frankenstein a oscuras bajo la lluvia, y los dieciséis delante de la ciudad que se vuelve a encender;
- la onda del espectro, el desfile de las seis bandas y las dos masas que se funden;
- las tres monedas en grande y los cierres con la rana;
- el acercamiento a quien sale de una cápsula o de la dinamo: en el juego aparece ya con el tamaño que tendrá después.

En el tercer clip los poderes empiezan ya a medias, sin el paso del personaje por delante. `TROZO`, en `tomas.js`, dice desde qué segundo.

| Archivo | Qué hace |
|---|---|
| `guion.js` | Los tiempos de los cinco clips: qué toma entra en cada segundo y cuándo cae cada golpe. Lo leen la grabadora, el montaje y la música |
| `tomas.js` | Qué pasa en cada toma |
| `escena.js` | Lo que no está en el juego |
| `sucesos/` | Lo que apunta la grabadora: cuándo suena cada cosa |
| `banda.py` | La música: el tema de la portada en los cinco. En el primero se queda sin notas con el apagón; en la dinamo gana una con cada pieza; las novelas van a seis por ocho y con órgano; el espectro pone más notas por pulso en cada banda, y las monedas son un vals |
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
