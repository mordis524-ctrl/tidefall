// Writes js/data/land/redmoonRoomShapes.js from the room files of the kit. Run it again whenever a room's JSON changes:  node tools/land/rooms.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const here = new URL('../../', import.meta.url), { ROOMS } = await import(new URL('js/data/land/redmoonRooms.js', here));
const n = v => +v.toFixed(2), out = {};
for (const r of ROOMS) {
  const f = new URL('assets/models/blender/redmoon/' + r.piece + '.json', here); if (!existsSync(f)) { console.log('no file yet:', r.piece); continue; }
  const j = JSON.parse(readFileSync(f)), w = Array.isArray(j.walk) ? { x: [Math.min(...j.walk.map(p => p[0])), Math.max(...j.walk.map(p => p[0]))], z: [Math.min(...j.walk.map(p => p[1])), Math.max(...j.walk.map(p => p[1]))] } : j.walk;
  const flat = v => Array.isArray(v) ? v.map(flat) : typeof v === 'number' ? n(v) : v, turns = !!j.exits || j.spotsAre === 'x,z,turn';
  // every spot becomes [x, z, turn, height over the floor]. Files say [x, z], [x, y, z], [x, y, z, turn], or (with `exits`) [x, z, turn]
  const one = v => v.length === 2 ? [v[0], v[1], 0, 0] : v.length === 3 ? (turns ? [v[0], v[1], v[2], 0] : [v[0], v[2], 0, v[1]]) : [v[0], v[2], typeof v[3] === 'number' ? v[3] : 0, v[1]];
  const spots = Object.fromEntries(Object.entries(j.spots || {}).map(([k, v]) => [k, Array.isArray(v[0]) ? v.map(p => flat(one(p))) : flat(one(v))]));
  out[r.piece] = { walk: [w.x[0], w.z[0], w.x[1], w.z[1]].map(n), blocks: flat(j.blocks || []), ...(j.heights && { heights: j.heights }), ...(j.ring && { ring: flat({ at: j.ring.at, r: j.ring.r, fence: j.ring.fence, gap: [...j.ring.gap.at, j.ring.gap.width] }) }), spots };
}
writeFileSync(new URL('js/data/land/redmoonRoomShapes.js', here), `// Made by tools/land/rooms.mjs from the room files of the kit. Don't edit by hand.\nexport const SHAPES = {\n${Object.entries(out).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join('\n')}\n};\n`);
console.log(Object.keys(out).length, 'rooms written');
