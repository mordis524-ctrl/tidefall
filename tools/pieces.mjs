// Writes docs/PIECES.md, the list of building pieces we already have: name, size in meters, triangles, file. Run it after adding, changing or removing a piece:
//   node tools/pieces.mjs            write the list        node tools/pieces.mjs --check     only say whether it is up to date
// It reads the sizes out of the model files. Words about a folder (what it is, who loads it) stand in SHELVES below. Characters, enemies, pets and weapons are not in here.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const ROOT = fileURLToPath(new URL('..', import.meta.url)), M = 'assets/models/';
import { SHELVES, HEAD } from './piecesShelves.mjs';
const mul = (a, b) => { const o = Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const ONE = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], FULL = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 };
function local(n) {
  if (n.matrix) return n.matrix; const [x, y, z, w] = n.rotation || [0, 0, 0, 1], s = n.scale || [1, 1, 1], t = n.translation || [0, 0, 0];
  return [(1 - 2 * (y * y + z * z)) * s[0], 2 * (x * y + z * w) * s[0], 2 * (x * z - y * w) * s[0], 0, 2 * (x * y - z * w) * s[1], (1 - 2 * (x * x + z * z)) * s[1], 2 * (y * z + x * w) * s[1], 0, 2 * (x * z + y * w) * s[2], 2 * (y * z - x * w) * s[2], (1 - 2 * (x * x + y * y)) * s[2], 0, ...t, 1];
}
export function readPieces(file) {
  const b = fs.readFileSync(file); if (b.toString('latin1', 0, 4) !== 'glTF') return [];
  const g = JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12))), box = { lo: [], hi: [] };
  const walk = (i, m, out) => { const n = g.nodes[i], w = mul(m, local(n));
    if (n.mesh != null) for (const p of g.meshes[n.mesh].primitives) { const a = g.accessors[p.attributes.POSITION], q = a.normalized ? FULL[a.componentType] : 1; out.tris += (p.indices != null ? g.accessors[p.indices].count : a.count) / 3;
      for (let k = 0; k < 8; k++) { const v = [0, 1, 2].map(j => (k >> j & 1 ? a.max : a.min)[j] / q); for (let r = 0; r < 3; r++) { const c = w[r] * v[0] + w[4 + r] * v[1] + w[8 + r] * v[2] + w[12 + r]; out.lo[r] = Math.min(out.lo[r], c); out.hi[r] = Math.max(out.hi[r], c); } } }
    for (const c of n.children || []) walk(c, w, out); return out; };
  const fresh = () => ({ tris: 0, lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] }), roots = g.scenes[g.scene || 0].nodes, id = path.basename(file, '.glb');
  const done = (name, o) => ({ name, tris: Math.round(o.tris), size: o.hi.map((h, k) => h - o.lo[k]) });
  const several = roots.length > 1 && g.nodes.length < 400 ? roots : null;
  const all = fresh(); for (const r of roots) walk(r, ONE, all); const whole = { ...done(id, all), kb: Math.round(b.length / 1024) };
  return { whole, inside: several ? several.map(r => done(g.nodes[r].name || '?', walk(r, ONE, fresh()))).filter(p => p.tris) : [] };
}
const m = v => v.toFixed(1), row = (p, s) => `| ${p.name} | ${m(p.size[0])} x ${m(p.size[2])} x ${m(p.size[1])} | ${p.tris.toLocaleString('en-US')} | ${s.note?.[p.name] || ''} |`;
export function list() {
  const out = [HEAD.trim(), ''];
  for (const s of SHELVES) {
    const dir = path.join(ROOT, M, s.dir), files = (s.only ? s.only.map(f => f + '.glb') : fs.readdirSync(dir).filter(f => f.endsWith('.glb'))).filter(f => !s.not?.test(f.slice(0, -4))).sort(), rows = [];
    for (const f of files) { const { whole, inside } = readPieces(path.join(dir, f)); if (s.open?.includes(whole.name)) for (const p of inside) rows.push(row({ ...p, name: p.name }, s) + ` ${whole.name}.glb |`); else rows.push(row(whole, s) + ` ${whole.name}.glb |`); }
    out.push(`## ${s.title}`, s.say, '', `Folder: \`${M}${s.dir}/\`. ${s.use}`, '', '| Piece | Wide x deep x tall (m) | Triangles | Note | File |', '|---|---|---:|---|---|', ...rows, '');
  }
  return out.join('\n');
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const to = path.join(ROOT, 'docs/PIECES.md'), now = list(), old = fs.existsSync(to) ? fs.readFileSync(to, 'utf8') : ''; if (process.argv.includes('--check')) { console.log(now === old ? 'docs/PIECES.md is up to date' : 'docs/PIECES.md is OLD: run node tools/pieces.mjs'); process.exitCode = now === old ? 0 : 1; } else { fs.writeFileSync(to, now); console.log('docs/PIECES.md', now.length, 'letters'); } }
