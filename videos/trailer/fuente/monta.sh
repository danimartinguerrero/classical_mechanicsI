#!/bin/bash
# monta.sh <carpeta> [tramos…] : pinta el tráiler en cuatro procesos (sin pérdidas) y lo une en mudo.mkv
D=$1; shift; mkdir -p $D; cd "$(dirname "$0")"; T=("$@"); [ ${#T[@]} = 0 ] && T=(0-300 300-500 500-600 600-748 748-972 972-1240 1240-1400 1400-1560 1560-1700 1700-1868 1868-2080 2080-2260 2260-2428)
export NUMBA_NUM_THREADS=1 OPENCV_FOR_THREADS_NUM=1; printf '%s\n' "${T[@]}" | xargs -P 4 -I{} bash -c 'r={}; python3 monta.py tramo ${r%-*} ${r#*-} '$D'/t-$(printf %05d ${r%-*}).mkv || echo FALLA {}'
ls $D/t-*.mkv | sed "s/.*/file '&'/" > $D/lista.txt; ffmpeg -v error -y -f concat -safe 0 -i $D/lista.txt -c copy $D/mudo.mkv && ffprobe -v error -count_packets -show_entries stream=nb_read_packets,width,height,r_frame_rate -of csv=p=0 $D/mudo.mkv
