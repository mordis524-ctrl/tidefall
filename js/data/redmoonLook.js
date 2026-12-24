// REDMOON: a suggested evening light for Stairwater (same shape as ZONE_LOOKS). Warm lantern dusk under a big red moon,
// bright enough that the hero always reads. The south faces are what the player sees, so the bounce from the south does a lot here.
export const REDMOON_LOOK = {
  sky: { top:'#251a5c', mid:'#6a3a92', horizon:'#e8606a', bottom:'#3c2456', sunCol:'#ff7a5a' },
  fog: { color:'#523a7c', density:.010 },
  sun: { color:'#ffc3a6', strength:1.7, softness:2.6 },
  fill: { sky:'#c9c0ff', ground:'#b08a9a', strength:1.25, bounce:'#ffd9b4', intensity:1.35 },
  grade: { shadows:'#5a3a96', highlights:'#ffc890', saturation:1.06, contrast:1.04 },
  bloom:.34, ao:.55, rays:.05, wind:.8,
  actor: { glow:'#ffe0b0', intensity:.72 },
  water: { main:'#0b6f7c', accent:'#35e0a8', glow:'#b8ffe0', intensity:1.1, speed:.55, scale:1.2 },
  ice: { main:'#487ccf', accent:'#b7f5ff', glow:'#98ffff', intensity:.74, scale:1.1 },
  surface: { main:'#8a5a92', accent:'#ffc890', glow:'#ff9a86', intensity:.12 },
  verge: { main:'#2f5f5a', accent:'#7fa855', glow:'#ffd08a', intensity:.14 },
  pieces: {},
};
// ROOMS: light for the cut-away rooms. The walls of a room cast no shadow (their node is called `shell`), and the sun stands to the
// south-west behind the camera (`from`), so the tall north wall is lit. `lamp` = strength of the baked lantern light in there.
const room = (o) => ({ ...REDMOON_LOOK, bloom:.3, ao:.5, rays:0, wind:.3, ...o });
export const ROOM_LOOKS = {
  tower_a: room({ from:[-.35,.86,.42], lamp:1.55,
    sky:{ top:'#160f3a', mid:'#33205e', horizon:'#7a3560', bottom:'#140e34', sunCol:'#ff7a5a' }, fog:{ color:'#221848', density:.004 },
    sun:{ color:'#ffdcb0', strength:1.7, softness:3 }, fill:{ sky:'#cfc4f0', ground:'#80688a', strength:1.3, bounce:'#ffc890', intensity:.9 },
    grade:{ shadows:'#40307e', highlights:'#ffdca8', saturation:1.06, contrast:1.05 }, surface:{ main:'#8a6a8a', accent:'#ffd8a0', glow:'#ffcf9a', intensity:.12 } }),
  mendery: room({ from:[-.3,.86,.45], lamp:1.5,
    sky:{ top:'#1c1038', mid:'#3a1c4a', horizon:'#6a3048', bottom:'#1c1038', sunCol:'#ff8a5a' }, fog:{ color:'#2a1840', density:.006 },
    sun:{ color:'#ffe0b0', strength:1.7, softness:3 }, fill:{ sky:'#d8c8e8', ground:'#8a6a7a', strength:1.3, bounce:'#ffc890', intensity:.9 },
    grade:{ shadows:'#4a3080', highlights:'#ffe0a8', saturation:1.06, contrast:1.05 },
    surface:{ main:'#8a6a82', accent:'#ffdca0', glow:'#ffd9a0', intensity:.12 } }),
  knot_cave: room({ from:[-.35,.86,.42], lamp:1.7,
    sky:{ top:'#0d0a1e', mid:'#120d26', horizon:'#181030', bottom:'#0d0a1e', sunCol:'#c23a3a' }, fog:{ color:'#1a1034', density:.005 },
    sun:{ color:'#ffb090', strength:1.55, softness:3 }, fill:{ sky:'#b8a8e8', ground:'#7a4a6a', strength:1.3, bounce:'#ff9a78', intensity:.9 },
    grade:{ shadows:'#3a2470', highlights:'#ffd0a0', saturation:1.06, contrast:1.05 }, surface:{ main:'#7a5a86', accent:'#ffc8a0', glow:'#ff8a6a', intensity:.12 } }),
  local13_hall: room({ from:[-.35,.86,.42], lamp:1.5,
    sky:{ top:'#04122e', mid:'#062448', horizon:'#0a3a5c', bottom:'#04122e', sunCol:'#1a6a80' }, fog:{ color:'#06203c', density:.006 },
    sun:{ color:'#ffdcb4', strength:1.7, softness:3 }, fill:{ sky:'#a8d4e0', ground:'#7a6a90', strength:1.3, bounce:'#ffc48c', intensity:.9 },
    grade:{ shadows:'#1c4a86', highlights:'#ffd8a0', saturation:1.08, contrast:1.05 },
    surface:{ main:'#4a7a92', accent:'#ffd29a', glow:'#7ff0dc', intensity:.12 } }),
};
ROOM_LOOKS.big_ring = room({ from:[-.3,.88,.38], lamp:1.45,                                  // RING: an amber pit in a plum dark
    sky:{ top:'#120a2c', mid:'#241344', horizon:'#4a1f48', bottom:'#120a2c', sunCol:'#ff7a5a' }, fog:{ color:'#1a0f36', density:.006 },
    sun:{ color:'#ffe0b4', strength:1.95, softness:3 }, fill:{ sky:'#b9a8ec', ground:'#7a4a70', strength:1.15, bounce:'#ffb070', intensity:.9 },
    grade:{ shadows:'#34206e', highlights:'#ffd9a0', saturation:1.08, contrast:1.06 }, surface:{ main:'#7a5078', accent:'#ffd29a', glow:'#ffb45a', intensity:.12 } });
ROOM_LOOKS.tower_b = ROOM_LOOKS.tower_a;
ROOM_LOOKS.tower_c = room({ ...ROOM_LOOKS.tower_a, lamp:1.9, sun:{ color:'#c8d0ff', strength:1.5, softness:3 }, fill:{ sky:'#a8b4ff', ground:'#5a4a8a', strength:1.35, bounce:'#ffb880', intensity:.8 }, surface:{ main:'#5a5a9a', accent:'#c8d0ff', glow:'#8ad0ff', intensity:.16 } });
// CHECKROOM: gold lamps in a big dusty dark that goes blue. The lamps do most of the work (`lamp`), so keep the sun low.
const checkroom = (o) => room({ from:[-.35,.86,.42], lamp:1.9, bloom:.34,
  sky:{ top:'#0a1026', mid:'#101a3a', horizon:'#1a2a4a', bottom:'#0a1026', sunCol:'#6a7aa0' }, fog:{ color:'#0e1630', density:.006 },
  sun:{ color:'#ffe2b4', strength:1.25, softness:3 }, fill:{ sky:'#a8b8e0', ground:'#6a5a6a', strength:1.1, bounce:'#ffc27a', intensity:.75 },
  grade:{ shadows:'#1e2c66', highlights:'#ffdc9a', saturation:1.04, contrast:1.06 },
  surface:{ main:'#7a6a7a', accent:'#ffd89a', glow:'#ffcf80', intensity:.12 }, ...o });
for (const k of ['1', '2', 'porch', '3', '4', '5', 'under_t', '6', 'nook1', 'nook2', 'sheet']) ROOM_LOOKS['checkroom_' + k] = checkroom({});
