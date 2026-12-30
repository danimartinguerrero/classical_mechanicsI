#!/bin/bash
# TOMAS=<carpeta> monta.sh <iphone|android> <carpeta de salida> : pinta el vídeo en cuatro procesos (sin pérdidas) y lo une en <iphone|android>.mkv
SO=$1; mkdir -p "$2"; D=$(cd "$2" && pwd); cd "$(dirname "$0")"; N=$(python3 -c "import json; g=json.load(open('guion.json')); print(round(g['$SO']['fin']*g['PULSO']))"); K=$(( (N + 3) / 4 )); rm -f $D/$SO-t-*.mkv
export NUMBA_NUM_THREADS=1 OPENCV_FOR_THREADS_NUM=1 OMP_NUM_THREADS=1; seq 0 $K $((N - 1)) | xargs -P 4 -I{} bash -c 'python3 monta.py tramo '$SO' {} $(({} + '$K')) '$D/$SO'-t-$(printf %05d {}).mkv || echo FALLA {}'
ls $D/$SO-t-*.mkv | sed "s/.*/file '&'/" > $D/$SO.txt; ffmpeg -v error -y -f concat -safe 0 -i $D/$SO.txt -c copy $D/$SO.mkv && ffprobe -v error -count_packets -show_entries stream=nb_read_packets,width,height,r_frame_rate -of csv=p=0 $D/$SO.mkv
