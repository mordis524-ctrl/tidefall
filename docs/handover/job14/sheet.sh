#!/bin/bash
# sheet.sh dir cols width names... -> dir/x.jpg
cd $1; c=$2; w=$3; shift 3; n=$#; i=0; in=""; f=""; for x in "$@"; do in="$in -i $x.jpg"; f="$f[$i]scale=$w:-1,pad=iw+4:ih+4[s$i];"; i=$((i+1)); done
l=""; for j in $(seq 0 $((n-1))); do l="$l$((j%c==0?0:0))"; done
lay=""; for j in $(seq 0 $((n-1))); do col=$((j%c)); row=$((j/c)); x=0; for k in $(seq 1 $col); do x="$x+w0"; done; y=0; for k in $(seq 1 $row); do y="$y+h0"; done; lay="$lay$x"_"$y|"; done
s=""; for j in $(seq 0 $((n-1))); do s="$s[s$j]"; done
ffmpeg -v error -y $in -filter_complex "$f${s}xstack=inputs=$n:layout=${lay%|}:fill=black" -q:v 3 x.jpg
