#!/bin/bash
# sheet.sh out cols a b c ...
cd /home/claude/work/job10; o=$1; c=$2; shift 2; montage "${@/%/.jpg}" -tile ${c}x -geometry 960x540+4+4 -quality 88 $o.jpg 2>/dev/null || python3 - "$o" "$c" "$@" <<'P'
import sys,cv2,numpy as np
o,c,*f=sys.argv[1:];c=int(c);a=[cv2.resize(cv2.imread(x+'.jpg'),(960,540),interpolation=cv2.INTER_AREA) for x in f]
while len(a)%c:a.append(np.zeros_like(a[0]))
cv2.imwrite(o+'.jpg',np.vstack([np.hstack(a[i:i+c]) for i in range(0,len(a),c)]),[1,88])
P
