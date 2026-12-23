#!/bin/bash
# Rebuild the whole street kit (about two minutes): tools/atelier/redmoon/all.sh
cd "$(dirname "$0")"; set -e
for f in atlas house_a house_b house_c house_low cafe shop_front goods stairs street walls; do [ -f $f.py ] && python3 $f.py; done
