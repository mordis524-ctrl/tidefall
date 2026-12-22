"""Run from repo root with blender -b -t 4 -P tools/blender-heroes/mage.py"""
import sys,os
sys.path.insert(0,os.path.dirname(__file__))
from mesh import *
from paint import atlas
from head import head

head()
print('Head triangles',len(faces)*2)
if '--portrait' not in sys.argv:
    from garment import body
    body()
build(atlas())
