// node tools/land/pieces.mjs : reads assets/models/blender/redmoon/*.json and writes js/data/land/redmoonPieces.js, so the land's
// rules (where you can walk, where lamplight falls) know every piece without loading a model. Run it again when a piece changes.
import fs from 'fs';
const dir = new URL('../../assets/models/blender/redmoon/', import.meta.url), out = {}, r = v => typeof v === 'number' ? +v.toFixed(2) : Array.isArray(v) ? v.map(r) : v;
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()) {
  const id = f.slice(0, -5), j = JSON.parse(fs.readFileSync(new URL(f, dir))); if (!j.size) continue;          // bosses have their own files
  const p = { size: r(j.size), min: r(j.min || [-j.size[0] / 2, 0, -j.size[2] / 2]), tris: j.triangles }; if (j.blocks?.length) p.blocks = r(j.blocks);
  if (j.stand) p.stand = r(j.stand); if (j.lights?.length) p.lights = j.lights.map(l => r(l.slice(0, 5))); if (Object.keys(j.clips || {}).length) p.clips = Object.keys(j.clips);
  if (Object.keys(j.palettes || {}).length) p.palettes = j.palettes;
  for (const k of ['slots', 'seats', 'hooks', 'rope', 'deck', 'water', 'repeat', 'run', 'rise', 'doorman']) if (j[k] !== undefined) p[k] = j[k];
  out[id] = p;
}
// the same palettes are used again and again: write each once
const sets = [], ref = p => { const s = JSON.stringify(p); let i = sets.indexOf(s); if (i < 0) i = sets.push(s) - 1; return i; };
const body = Object.entries(out).map(([id, p]) => { const { palettes, ...rest } = p; return `  ${id}: { ${Object.entries(rest).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(', ')}${palettes ? `, palettes: P[${ref(palettes)}]` : ''} },`; }).join('\n');
fs.writeFileSync(new URL('../../js/data/land/redmoonPieces.js', import.meta.url), `// Written by tools/land/pieces.mjs. Don't edit: change the piece and run it again.\n// size, min = the box in meters · blocks = what nobody walks through [x, z, w, d] · lights = [x, y, z, color, radius]\nconst P = [\n${sets.map(s => '  ' + s).join(',\n')}\n];\nexport const PIECES = {\n${body}\n};\n`);
console.log(Object.keys(out).length, 'pieces');
