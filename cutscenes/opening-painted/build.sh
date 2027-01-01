#!/bin/bash
# bash build.sh        the painted opening, from the pictures to the film: about 10 minutes on two cores. Needs ffmpeg, python3 with opencv, numpy, scipy
# bash build.sh join   only puts the finished pieces in /tmp/w together again (after a change in sound.py)
set -e
if [ "$1" != join ]; then
  python3 prep.py
  python3 wall.py 0 447 /tmp/w/wa.avi & python3 wall.py 447 900 /tmp/w/wb.avi & wait
  python3 end.py
fi
python3 sound.py
# wall until 37.1 s; the old shot 8 fades in over the sunrise from 36.55 on (picture 877)
ffmpeg -v error -y -i /tmp/w/wa.avi -i /tmp/w/wb.avi -i /tmp/w/end.avi -i /tmp/w/mix.wav -i /tmp/w/sound.wav -filter_complex "[0:v][1:v]concat=n=2:v=1,settb=AVTB,fps=24,format=yuv420p,setsar=1[a];[2:v]settb=AVTB,fps=24,format=yuv420p,setsar=1[b];[a][b]xfade=transition=fade:duration=0.55:offset=36.5417,format=yuv420p,split[v][w]" -map "[v]" -map 3:a -c:v libx264 -preset medium -b:v 6500k -maxrate 11M -bufsize 16M -c:a aac -b:a 192k -movflags +faststart evershore-painted-opening.mp4 -map "[w]" -map 4:a -c:v libx264 -preset medium -b:v 6500k -maxrate 11M -bufsize 16M -c:a aac -b:a 192k -movflags +faststart /tmp/w/no-voice.mp4
