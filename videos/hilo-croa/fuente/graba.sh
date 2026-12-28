#!/bin/bash
# Graba tomas con cuatro procesos a la vez y las deja en vídeo sin pérdidas:
#   KATEX=<dist de katex> bash graba.sh <carpeta> toma:fotogramas [toma:fotogramas ...]
cd "$(dirname "$0")" || exit 1
D=$1; shift; mkdir -p "$D"
for q in "$@"; do
  T=${q%%:*}; N=${q##*:}; F="$D/cuadros-$T"; mkdir -p "$F"; I=$(date +%s); P=()
  for k in 0 1 2 3; do TOTALES="{\"$T\": $N}" node graba.js "$T" "$F" $k 4 > "$D/$T-$k.log" 2>&1 & P+=($!); done
  M=0; for p in "${P[@]}"; do wait "$p" || M=1; done
  H=$(ls "$F" | wc -l); L=$(node -p "JSON.parse(require('fs').readFileSync('sucesos/$T.json')).n")
  if [ $M = 1 ] || [ "$H" != "$L" ] || grep -q "ERROR\|FALLO" "$D/$T"-*.log; then echo "MAL $T: $H de $L"; cat "$D/$T"-*.log; continue; fi
  ffmpeg -v error -y -framerate 60 -i "$F/%05d.png" -c:v libx264rgb -preset veryfast -qp 0 "$D/$T.mkv" && [ "$(ffprobe -v error -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$D/$T.mkv")" = "$L" ] && rm -r "$F"
  echo "$T: $L fotogramas en $(($(date +%s) - I)) s, $(du -h "$D/$T.mkv" | cut -f1)"
done
echo FIN
