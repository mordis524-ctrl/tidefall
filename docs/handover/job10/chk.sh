#!/bin/bash
cd /home/claude/tf-job10; for f in $(git diff --name-only HEAD; git ls-files -o --exclude-standard); do case $f in *.js) cp $f /tmp/chk10.mjs; node --check /tmp/chk10.mjs 2>&1 | grep -m3 "Error\|chk10" | sed "s#^#$f: #";; esac; done
