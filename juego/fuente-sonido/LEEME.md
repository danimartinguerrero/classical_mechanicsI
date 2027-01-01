# La música y los efectos

Todo el sonido del juego sale de estos programas. La música es original, salvo la melodía del examen, el *Gaudeamus igitur*, y el bajo de la biblioteca, la folía, que son tradicionales. Los temas son los de los clips de `videos/hilo-croa/`, tocados con instrumentos grabados.

| Archivo | Qué hace |
|---|---|
| `piezas.py` | Las ocho piezas en bucle, una por lugar: `portada`, `baraja`, `examen`, `ruleta`, `salto`, `elenco`, `duelo` y `biblioteca` |
| `efectos.py` | Los efectos del juego y el sonido de los primeros 24 personajes |
| `poderes.py` | El sonido de los otros 40, el de los poderes, el de la máquina de cápsulas, el de los golpes del duelo, el de los sobres y el reparto en tiras (`TIRAS`) |
| `orquesta.py` | Los instrumentos y la mesa de mezclas. Lo que suena después del final vuelve a entrar por el principio, así que los bucles no tienen costura |
| `exporta.py` | Lo pasa a MP3 y lo deja en `juego/sonido/`: un archivo por lugar, las tiras de efectos y su tabla de cortes, `efectos.json` |
| `muestras.sh` | Descarga los instrumentos grabados |
| `mide.py` | Mide una pieza sin tener que oírla: volumen, graves y agudos, peso de cada instrumento, choques de semitono y espectrograma |

## Rehacerlo

```bash
bash muestras.sh ~/muestras
```

Si dice que no encuentra un paquete, antes hace falta `apt-get update`.

```bash
MUESTRAS=~/muestras python3 exporta.py
```

Con nombres detrás solo rehace esos: `python3 exporta.py portada salto` para dos lugares, `python3 exporta.py sabios3` para una tira o `python3 exporta.py tiras` para todas. Hacen falta `ffmpeg`, `numpy`, `scipy` y `numba`.

Después, `node ../pruebas/sonido-archivos.js` comprueba que los archivos nuevos encajan.

## Cambiar algo

- **Una pieza:** se retoca en `piezas.py` y se exporta. Si cambia lo que dura, hay que cambiarlo también en `VUELTA` (`sonido.js`).
- **Poner otra canción:** un MP3 que ya sea un bucle, con un cuarto de segundo de más por cada lado, y su duración en `VUELTA`. Solo canciones propias o con licencia para publicarlas.
- **Un efecto nuevo:** se añade a `JUEGO` en `efectos.py`, se exporta la tira `efectos` y se llama con `Sonido.toca('nombre')`.
- **El sonido de un personaje:** es la función que lleva su nombre, en `efectos.py` o en `poderes.py`. Después se exporta su tira: van de doce en doce, de `sabios1` a `sabios6`. Los de las colaboraciones, de ocho en ocho desde `sabios7`: así solo se descargan si hacen falta.
- **El sonido de un poder:** las texturas están en `TEXTURAS` (`poderes.py`), y cada animación las llama con `K.son('nombre', segundo)`.

La página solo descarga las tiras que hacen falta: `efectos` siempre, `poderes` al empezar a jugar, las de personajes según quién juegue, `cielo` solo en la máquina de cápsulas, `golpes` solo en el duelo y `laminas` solo en la biblioteca.

## Créditos

- **Piano:** [Salamander Grand Piano V3](https://archive.org/details/SalamanderGrandPianoV3), de Alexander Holm, con licencia [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Aquí va afinado, recortado y mezclado con reverberación. Esta licencia obliga a citarlo, y por eso aparece también en la página «Elige personaje».
- **Orquesta:** VSCO 2 Community Edition y VCSL, de Versilian Studios, y `tiny-orchestra` (CC0).
- **Coro, guitarra y otros:** MuseScore General (MIT).
