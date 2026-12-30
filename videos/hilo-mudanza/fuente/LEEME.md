# Cómo están hechos los vídeos de instalar

Son dos, de 1080 × 1350 a 60 fotogramas por segundo: iPhone (1312 fotogramas) y Android (1056). La música va a un pulso cada 32 fotogramas, y cada lengüetazo cae en un pulso (`guion.json`).

El juego que se ve dentro del teléfono está grabado de la propia web. El teléfono, el navegador y los menús están dibujados: son una versión sencilla de los de verdad, que cambian con cada versión del sistema.

| Archivo | Qué hace |
|---|---|
| `guion.json` | En qué pulso pasa cada cosa |
| `tomas.js` | Lo que se graba de la web |
| `pixel.py` | El lienzo de casillas y la letra |
| `telefono.py` | La pantalla de inicio, el navegador, el teclado y los menús |
| `lugar.py` | La Casa de las Conchas, la Plaza Mayor, el letrero y la rana con su lengua |
| `monta.py` y `monta.sh` | El montaje: qué se ve en cada fotograma |
| `banda.py` | La música y los efectos, con la orquesta de `juego/fuente-sonido/` |

`sucesos/` lo dejan las tomas, y lo lee la música.

## Rehacerlos

1. Las tomas, sobre una copia de la web ya montada (`python3 juego/app/monta.py <carpeta>`):

```bash
SITIO=<carpeta de la web> KATEX=<carpeta dist de katex 0.16.9> TOMAS=. node ../../hilo-poderes/fuente/graba.js tomas iphone android appiphone appandroid
```

2. La imagen (la letra sale de la web; si no hay una copia de `eppursicroa.github.io` al lado de este repositorio, añade `SITIO=<carpeta de la web>`):

```bash
TOMAS=tomas ./monta.sh iphone montaje
```

3. La música (`muestras.sh` está en `juego/fuente-sonido/`):

```bash
MUESTRAS=<carpeta de muestras.sh> python3 banda.py iphone iphone.wav
```

4. Las dos cosas juntas:

```bash
CRF=16 ../../trailer/fuente/une.sh montaje/iphone.mkv iphone.wav "../2. En iPhone.mp4"
```

Para el otro, cambia `iphone` por `android` en los pasos 2, 3 y 4.
