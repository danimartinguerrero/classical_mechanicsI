# La música y los efectos

Todo el sonido del juego sale de estos programas. La música es original, salvo la melodía del examen, el *Gaudeamus igitur*, que es tradicional. Los temas son los de los clips de `videos/hilo-croa/`, tocados con instrumentos grabados.

| Archivo | Qué hace |
|---|---|
| `piezas.py` | Las seis piezas en bucle, una por lugar: `portada`, `baraja`, `examen`, `ruleta`, `salto` y `elenco` |
| `efectos.py` | Los efectos del juego y el sonido de cada científico |
| `orquesta.py` | Los instrumentos y la mesa de mezclas. Lo que suena después del final vuelve a entrar por el principio, así que los bucles no tienen costura |
| `exporta.py` | Lo pasa a MP3 y lo deja en `juego/sonido/`, con la tabla de cortes `efectos.json` |
| `muestras.sh` | Descarga los instrumentos grabados |

## Rehacerlo

```bash
bash muestras.sh ~/muestras
```

```bash
MUESTRAS=~/muestras python3 exporta.py
```

Con nombres detrás solo rehace esos: `python3 exporta.py portada salto`, o `python3 exporta.py efectos`. Hacen falta `ffmpeg`, `numpy`, `scipy` y `numba`.

## Cambiar algo

- **Una pieza:** se retoca en `piezas.py` y se exporta. Si cambia lo que dura, hay que cambiarlo también en `VUELTA` (`sonido.js`).
- **Poner otra canción:** un MP3 que ya sea un bucle, con un cuarto de segundo de más por cada lado, y su duración en `VUELTA`. Solo canciones propias o con licencia para publicarlas.
- **Un efecto nuevo:** se añade a `JUEGO` en `efectos.py`, se exportan los efectos y se llama con `Sonido.toca('nombre')`.

## Créditos

- **Piano:** [Salamander Grand Piano V3](https://archive.org/details/SalamanderGrandPianoV3), de Alexander Holm, con licencia [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Aquí va afinado, recortado y mezclado con reverberación. Esta licencia obliga a citarlo, y por eso aparece también en la página «Elige personaje».
- **Orquesta:** VSCO 2 Community Edition y VCSL, de Versilian Studios, y `tiny-orchestra` (CC0).
- **Coro, guitarra y otros:** MuseScore General (MIT).
