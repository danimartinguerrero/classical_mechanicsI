# La versión con dirección propia

El juego es el mismo de `juego/`. Lo que hay aquí le quita lo que lo ataba a Claude, a Google y a otras webs, y le añade lo necesario para instalarlo como app y jugar sin conexión.

## Dónde está

En https://eppursicroa.github.io, que sale del repositorio público `eppursicroa/eppursicroa.github.io`. Para ponerla al día se monta encima de una copia de ese repositorio y se sube a su rama `main`. GitHub la publica solo, en un par de minutos.

```bash
python3 juego/app/monta.py ../eppursicroa.github.io
```

## Montarla

Para llevarla a otra dirección:

```bash
python3 juego/app/monta.py --en https://la-direccion/del-juego/ carpeta-de-salida
```

- Sale una carpeta de 12 MB que se puede subir tal cual a cualquier sitio que sirva archivos (GitHub Pages, Cloudflare Pages, Netlify…). No necesita servidor propio.
- La dirección solo se usa para la tarjeta que aparece al compartir el enlace y para la página de error. Sin `--en` pone `https://eppursicroa.github.io/`, que es la suya.
- Los cambios se hacen siempre en `juego/`, nunca en la carpeta montada. Después se vuelve a montar y se sube entera.

## Qué hay

| Archivo | Para qué |
|---|---|
| `monta.py` | Copia el juego, cambia la cabecera de la página, escribe la ficha de la app y calcula la huella de cada archivo |
| `instala.js`, `instala.css` | La maquinita de la portada y el cuadro que explica cómo instalarla en iPhone, en Android y desde dentro de otra app |
| `sw.js` | Guarda el juego en el móvil. Cada versión va aparte y solo se baja lo que ha cambiado |
| `iconos.py` | Dibuja los iconos, los accesos directos, la tarjeta del enlace y la maquinita, a partir de `juego/arte/` |
| `capturas.js` | Las capturas que enseña Chrome al instalar. Se sacan del sitio ya montado: montar, `node capturas.js`, volver a montar |
| `fuentes.py` | Las letras griegas, los exponentes y los acentos que no están en `juego/fuentes.css`. Hay que repetirlo si se usan caracteres nuevos |
| `libre/` | KaTeX, esas letras y las licencias |

## Al publicar una versión nueva

Quien ya la tenga abierta sigue con la suya hasta que la deja en la portada y sale; entonces cambia sola. En plena partida no se toca nada.

Los puntos se guardan en el navegador y van ligados a la dirección. Si se cambia de dirección, se empieza de cero y hay que volver a instalarla.
