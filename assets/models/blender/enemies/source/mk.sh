#!/bin/bash
# mk.sh module name height zone [what]
cd /home/claude/work/src && python3 build.py $1 1024 ${TEX:-512} 2>&1 | grep -E "TRIS|WARN|Error|error|pages|line" ; python3 export.py $1 2>&1 | grep -E "GLB|Error|error|line" && cd .. && python3 look.py $2 $3 $4 $5
