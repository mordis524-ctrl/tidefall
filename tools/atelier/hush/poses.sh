#!/bin/bash
# pv.sh out "clip times yaws" ...
export BOSS_RAW=${BOSS_RAW:?folder with the raw models} TOLL_OUT=${TOLL_OUT:-/tmp}
cd "$(dirname "$0")"; out=$1; shift; L=""
for a in "$@"; do set -- $a; PYTHONPATH=$PWD python3 ../boss/view.py $1 $2 ${3:-0,1} | grep -v bones; L="$L $TOLL_OUT/p_$1.jpg"; done
python3 - $TOLL_OUT/$out.jpg $L <<'P'
import sys,cv2,numpy as np
a=[cv2.imread(f) for f in sys.argv[2:]];w=max(i.shape[1] for i in a);cv2.imwrite(sys.argv[1],np.vstack([np.pad(i,((0,0),(0,w-i.shape[1]),(0,0))) for i in a]))
P
