#!/bin/bash
# do.sh NN < js : sends js to the live page and waits for the answer
C=/home/claude/work/tower2/cmd; cat > /tmp/t2.$1; [ -e $C/over ] && { echo "page is over"; exit 1; }; cp /tmp/t2.$1 $C/$1.js.tmp; mv $C/$1.js.tmp $C/$1.js; while [ ! -e $C/$1.out ]; do [ -e $C/over ] && { echo over; exit 1; }; sleep .3; done; sleep .2; cat $C/$1.out
