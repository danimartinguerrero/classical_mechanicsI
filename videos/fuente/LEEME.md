# Vídeos de Mecánica I

Ocho simulaciones verticales (1080×1920, 60 fps, 30 s, sin audio) de los temas 4, 5 y 6.

| Vídeo | Tema | Modelo |
|---|---|---|
| `v1_galaxias.py` | 4 | Dos halos de Hernquist con fricción dinámica y 2,4 millones de estrellas de prueba (problema restringido) |
| `v2_bertrand.py` | 4 | Órbitas en F = −k rⁿ por cuadratura exacta; n cambia de forma continua |
| `v3_rutherford.py` | 4 | Trayectorias de Coulomb exactas; impactos con la sección eficaz de Rutherford |
| `v4_pendulo_doble.py` | 5 | 30 000 péndulos dobles y un mapa de 1080×1080 (RK4) |
| `v5_braquistocrona.py` | 5 | Descenso sin rozamiento, isócronas de la cicloide y tautócrona |
| `v6_espacio_fases.py` | 6 | Péndulo simple: retrato de fases, 1,6 millones de puntos, área medida en la propia simulación |
| `v7_kam.py` | 6 | Aplicación estándar; órbitas clasificadas con el promedio ponderado de Birkhoff; el toro áureo son 240 000 puntos que se difunden al superar Kc |
| `v8_reversible.py` | 6 | 2,6 millones de granos en H = T(p,t) + V(q,t); integrador simpléctico y reversible |

- `python3 vN_nombre.py` hace la simulación (`placa`) y los rótulos (`rotula`). Para cambiar solo un texto basta `python3 vN_nombre.py rotula`.
- `python3 vN_nombre.py hoja 2 10 25` saca una hoja con esos segundos (`ESC=0.4` la hace en pequeño).
- `v8` necesita antes `python3 v8_reversible.py estados`.
- `python3 vN_nombre.py tramo k` rehace un solo tramo de la simulación y `une` repite solo el codificado final.
- `cola.sh` encadena renders, `revisa.py` comprueba formato, parones y saltos entre fotogramas y `comprueba.py` contrasta la física.
- Hacen falta numpy, scipy, numba, opencv, pymupdf, ffmpeg y LuaLaTeX (Inter, Cormorant Garamond y Latin Modern Math).
