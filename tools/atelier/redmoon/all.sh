#!/bin/bash
# Rebuild the whole street kit (about four minutes; the rooms and the tower too): tools/atelier/redmoon/all.sh
cd "$(dirname "$0")"; set -e
for f in atlas local13 mendery seventeen tower tower_floor house_a house_b house_c house_low cafe shop_front goods stairs street walls checkroom check_bodies; do [ -f $f.py ] && python3 $f.py; done
