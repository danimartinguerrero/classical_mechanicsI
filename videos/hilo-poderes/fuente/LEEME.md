# Cómo están hechos los clips de los poderes

Se graban sobre la propia web (`juego/`), fotograma a fotograma, con un reloj propio. Los nombres, el muro de personajes, los cristales de Pauli y la foto de familia están hechos aparte para el vídeo, con los mismos dibujos del juego.

| Archivo | Qué hace |
|---|---|
| `guion.js` | Los tiempos de los tres clips: qué toma entra en cada segundo. Lo leen el montaje y la música |
| `tomas.js` | Qué pasa en cada toma |
| `escena.js` | Lo que no es una pantalla del juego: muro, rótulos, cristales y foto |
| `reloj.js` y `graba.js` | El reloj y la grabadora. Dejan cada toma sin pérdidas y apuntan en `sucesos/` cuándo suena cada cosa |
| `banda.py` | La música, con la orquesta de `juego/fuente-sonido/` |
| `monta.py` | Empalma, pone los rótulos y la música, y saca los MP4 |

```bash
KATEX=<carpeta dist de katex 0.16.9> bash todas.sh <tomas>
```

```bash
MUESTRAS=<carpeta de muestras.sh> python3 banda.py <musica>
```

```bash
python3 monta.py <tomas> <musica> ..
```

Para cambiar solo la música, `SOLO_MUSICA=1` delante del último: no vuelve a codificar la imagen.
