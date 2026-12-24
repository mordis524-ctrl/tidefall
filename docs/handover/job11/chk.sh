#!/bin/bash
cd /home/claude/tf-hush; for f in $(git diff --name-only HEAD; git ls-files -o --exclude-standard); do case $f in *.js) cp $f /tmp/chk11.mjs; node --check /tmp/chk11.mjs 2>&1 | grep -m3 "Error\|chk11" | sed "s#^#$f: #";; esac; done
