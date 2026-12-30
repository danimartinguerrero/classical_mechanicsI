# Cómo está hecho el tráiler

Son 2428 fotogramas a 60 por segundo. La música va a un pulso cada 28 fotogramas, y todos los cambios de escena caen en un pulso (`guion.json`).

La fachada, el vuelo, la subida, el agujero negro y el final se pintan aparte, con los mismos dibujos del juego. Las cartas, el examen, la ruleta, El gran salto y los poderes salen del propio juego, grabados fotograma a fotograma.

| Archivo | Qué hace |
|---|---|
| `guion.json` | En qué fotograma empieza y acaba cada escena |
| `cine.py` | Lo común: cámara, luz, brillo y tamaños |
| `fachada.py` | La rana escondida en la fachada, hasta que se rompe la piedra |
| `vuelo.py` | El salto por delante de la Luna y la caída sobre Salamanca |
| `cartas.py` | La Casa de las Conchas y las cartas que se giran |
| `subida.py` | El ascenso, de la catedral a la luz más antigua |
| `elenco.py` | El muro de los 48 y el agujero negro que se lo traga |
| `final.py` | La última noche: estrellas, lámpara, título y croar |
| `direccion.py` | El buscador del final, donde se escribe la dirección |
| `tomas.js` y `escena.js` | Lo que se graba del juego |
| `letras.js` | Los rótulos, con las letras del juego |
| `monta.py` y `monta.sh` | El montaje: qué se ve en cada fotograma |
| `banda.py` | La música y los efectos, con la orquesta de `juego/fuente-sonido/` |
| `une.sh` | Junta imagen y música en el MP4 |

`sucesos/` y `piezas/` los dejan las tomas, y los leen el montaje y la música.

## Rehacerlo

1. Las tomas del juego y los rótulos:

```bash
TOMAS=. KATEX=<carpeta dist de katex 0.16.9> node ../../hilo-poderes/fuente/graba.js tomas examen ruleta salto piezas naipes@0,1,2 hondo@pdoble,kam-110,laurent-110 fx@tesla-24-150,schrodinger-24-170,hamilton-84-130,hilbert-84-130,rubin-128-160,fermi-108-140,higgs-104-130,euler-130-160,planck-125-145,laplace-130-150,dirac-84-100,meitner-140-160
```

```bash
node letras.js tomas
```

2. La imagen, entera o solo unos tramos (`bash monta.sh montaje 1240-1400`):

```bash
bash monta.sh montaje
```

3. La música:

```bash
MUESTRAS=<carpeta de muestras.sh> python3 banda.py montaje/banda.wav
```

4. El MP4:

```bash
bash une.sh montaje/mudo.mkv montaje/banda.wav "../Eppur si croa. Tráiler.mp4"
```

Para cambiar un rótulo basta con `letras.js` y los tramos donde sale. Para cambiar solo la música, los pasos 3 y 4.
