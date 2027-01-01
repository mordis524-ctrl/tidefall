#!/bin/bash
# bash build.sh        the painted opening, from the pictures to the film: about 10 minutes on two cores. Needs ffmpeg, python3 with opencv, numpy, scipy
# bash build.sh join   only puts the finished pieces in /tmp/w together again (after a change in sound.py)
set -e
if [ "$1" != join ]; then
  python3 prep.py
  python3 wall.py 0 528 /tmp/w/wa.avi & python3 wall.py 528 1050 /tmp/w/wb.avi & wait
  python3 giant_clean.py   # his face without the birds that melted into it
  python3 end.py
  python3 title.py
fi
python3 sound.py
# 552 = (TITLE-T8)*24 pictures, then title.avi. The old shot 8 fades in over the sunrise at T8 (times.py)
ffmpeg -v error -y -i /tmp/w/wa.avi -i /tmp/w/wb.avi -i /tmp/w/end.avi -i /tmp/w/mix.wav -i /tmp/w/sound.wav -i /tmp/w/title.avi -filter_complex "[0:v][1:v]concat=n=2:v=1,settb=AVTB,fps=24,format=yuv420p,setsar=1[a];[2:v]trim=end_frame=552,setpts=PTS-STARTPTS,settb=AVTB,fps=24,format=yuv420p,setsar=1[b];[a][b]xfade=transition=fade:duration=0.55:offset=43.0,format=yuv420p[c];[5:v]settb=AVTB,fps=24,format=yuv420p,setsar=1[t];[c][t]concat=n=2:v=1,split[v][w]" -map "[v]" -map 3:a -c:v libx264 -preset medium -b:v 6500k -maxrate 11M -bufsize 16M -c:a aac -b:a 192k -movflags +faststart evershore-painted-opening.mp4 -map "[w]" -map 4:a -c:v libx264 -preset medium -b:v 6500k -maxrate 11M -bufsize 16M -c:a aac -b:a 192k -movflags +faststart /tmp/w/no-voice.mp4
