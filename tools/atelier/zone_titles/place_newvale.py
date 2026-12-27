"""The redesigned Bellwake Vale (switch newBellwake): the same card as place_vale.py without a single bell, and with the trees a step aside, so the letters stand free. The old Vale keeps its own."""
import place_vale
from place_vale import *
def build(samples): return place_vale.build(samples,False,.9)
