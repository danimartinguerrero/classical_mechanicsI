#!/bin/bash
# une.sh <mudo.mkv> <banda.wav> <salida.mp4> : la imagen sin pérdidas y la música, en el MP4 que se sube
ffmpeg -v error -y -i "$1" -i "$2" -map 0:v -map 1:a -vf "scale=out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p" -r 60 -c:v libx264 -preset ${RITMO:-slow} -crf ${CRF:-21.4} -maxrate 45M -bufsize 45M -aq-mode 3 -profile:v high -level 4.2 -g 120 -threads ${HILOS:-4} -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest "$3"
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,profile,width,height,r_frame_rate,pix_fmt,nb_frames,sample_rate,bit_rate -of compact "$3"
