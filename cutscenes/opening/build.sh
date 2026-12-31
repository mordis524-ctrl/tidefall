#!/bin/bash
# bash build.sh        run in this folder. Needs ffmpeg, python3 with opencv and numpy. Makes evershore-opening-so-far.mp4
# bash build.sh fx     makes the parts with effects again first (3 girl, 4 painting, 5 meteor, 6 flood)
set -e
if [ "$1" = fx ]; then
  ffmpeg -v error -y -ss 0.6 -i clips/3_girl.mp4 -an -vf "setpts=(PTS-STARTPTS)/1.22,minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:vsbmc=1" -c:v libx264 -crf 8 /tmp/s3.mp4
  python3 star.py; python3 paint.py; python3 meteor.py
  for p in 3:girl 4:painting 5:meteor; do ffmpeg -v error -y -i /tmp/s${p%%:*}fx.avi -c:v libx264 -crf 9 -pix_fmt yuv420p parts/${p%%:*}_${p##*:}.mp4; done
  python3 isles.py; python3 flood.py; python3 flood_sound.py; ffmpeg -v error -y -i 6_flood_fx.avi -c:v libx264 -crf 9 -pix_fmt yuv420p parts/6_flood.mp4; rm 6_flood_fx.avi; mv 6_many_islands_end.png pictures/; mv 5_6_sound.wav parts/
fi
F="settb=AVTB,fps=24,format=yuv420p,setsar=1"
ffmpeg -v error -y -i clips/1_sky.mp4 -i clips/2_wagon.mp4 -i parts/3_girl.mp4 -i parts/4_painting.mp4 -i parts/5_meteor.mp4 -i parts/6_flood.mp4 -i parts/5_6_sound.wav -filter_complex "[0:v]trim=0:7,setpts=PTS-STARTPTS,$F[a];[1:v]trim=0:4.6,setpts=PTS-STARTPTS,curves=all='0/0 0.25/0.21 0.5/0.47 0.75/0.74 1/0.985',eq=saturation=1.10,$F[b];[2:v]$F[c];[3:v]$F[d];[4:v]$F[e];[5:v]$F[g];[a][b]xfade=transition=fade:duration=0.6:offset=6.4[ab];[ab][c]xfade=transition=fade:duration=0.7:offset=10.3[abc];[abc]$F[x];[x][d][e][g]concat=n=4:v=1[v];[6:a]adelay=21667:all=1,apad=whole_dur=37.0833,atrim=0:37.0833[a6]" -map "[v]" -map "[a6]" -r 24 -c:v libx264 -crf 15 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart evershore-opening-so-far.mp4
