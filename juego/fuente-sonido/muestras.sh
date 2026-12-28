#!/bin/bash
# muestras.sh <carpeta>: descarga los instrumentos grabados con los que suena la música (ocupan unos 3 GB contando la caché que se crea después; no van en el repositorio).
#   Luego: MUESTRAS=<carpeta> python3 exporta.py
set -e
mkdir -p "$1"; cd "$1"
baja() { mkdir -p "$1"; curl -fsS -m 280 "https://registry.npmjs.org/$2/-/${2##*/}-$3.tgz" | tar -xz -C "$1" --no-same-owner; echo "$1: $2 $3"; }
for v in 1 2 3 4 5 6 7 8; do baja "piano$v" "@audio-samples/piano-velocity$v" 1.0.5; done    # Salamander Grand Piano V3, de Alexander Holm (CC BY 3.0)
baja minicut1 @minicut/music-samples-1 1.0.0; baja minicut2 @minicut/music-samples-2 1.0.0      # VSCO 2 CE y VCSL, de Versilian Studios (CC0)
baja orquestita tiny-orchestra 0.2.0                                                           # CC0
mkdir -p deb/x; (cd deb; apt-get download musescore-general-soundfont-lossless; dpkg -x musescore-general-soundfont-lossless_*.deb x)   # MuseScore General (MIT)
