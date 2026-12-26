#!/bin/bash
# Monta los clips a partir de los fotogramas de graba.js:  monta.sh <carpeta de fotogramas> <salida>
set -e; F=$1; S=$2; mkdir -p "$S"
C="-c:v libx264 -preset slow -crf 14 -profile:v high -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart -an"
Y="scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"
uno() { ffmpeg -v error -y -framerate 60 -i "$F/$1/%05d.png" -vf "$Y" $C "$S/$2"; }
# gancho: tres tableros alineados que se funden durante 0,6 s
n1=$(ls "$F/gancho1" | wc -l); n2=$(ls "$F/gancho2" | wc -l)
o1=$(python3 -c "print($n1/60-.6)"); o2=$(python3 -c "print(($n1+$n2)/60-1.2)")
ffmpeg -v error -y -framerate 60 -i "$F/gancho1/%05d.png" -framerate 60 -i "$F/gancho2/%05d.png" -framerate 60 -i "$F/gancho3/%05d.png" -filter_complex "[0][1]xfade=fade:duration=0.6:offset=$o1[a];[a][2]xfade=fade:duration=0.6:offset=$o2,$Y" $C "$S/1. Tres preguntas.mp4" &
uno partida "2. Una partida.mp4" & wait
uno electrete "4. Electrete.mp4" & uno trompo "6. Trompo de Kovalévskaya.mp4" & wait
