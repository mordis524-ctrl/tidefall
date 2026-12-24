// Lighter bodies for the people of a land: fewer triangles, the same corners, skin, picture and bones.
//   node tools/speed/lighter-bodies.mjs <port> [target triangles] [model keys...]
//   SUB=foes node tools/speed/lighter-bodies.mjs <port> 1400 drownedSailor salamander:3400     enemies in fights (js/foeBodies.js): own folder, key:target
// Reads each model the way the game loads it (so the order of the corners is right), thins out its triangles with meshoptimizer and
// writes only the new list of triangles: assets/models/light/<key>.bin (used by js/kit/lightBody.js).
// Needs: npm i playwright-core three@0.170.0 meshoptimizer in /home/claude/cdn (tools/dev/README.md), and a server on <port>.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), cdn = process.env.CDN || '/home/claude/cdn/', require = createRequire(cdn);
const { chromium } = require('playwright-core'), { MeshoptSimplifier: S } = await import(pathToFileURL(path.join(cdn, 'node_modules/meshoptimizer/index.js')));
const [port, want = 5200, ...only] = process.argv.slice(2), people = new Set(), dir = path.join(root, 'assets/models/light', process.env.SUB || '');
for (const f of fs.readdirSync(path.join(root, 'js/data/people'))) for (const m of fs.readFileSync(path.join(root, 'js/data/people', f), 'utf8').matchAll(/model: *'(\w+)'/g)) people.add(m[1]);
for (const k of ['drownedSailor', 'rattlingSkeleton', 'barrelCrab']) people.add(k);   // FOLK in js/land/people.js
const keys = only.length ? only : [...people]; await S.ready; const sizes = new Map(), scaleOf = p => { if (!sizes.has(p)) { let m = 0; for (const v of p) m = Math.max(m, Math.abs(v)); sizes.set(p, m); } return sizes.get(p); }; fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.setDefaultTimeout(120000);
await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ path: cdn + 'node_modules/three/' + r.request().url().split('three@0.170.0/')[1].split('?')[0], contentType: 'text/javascript' }));
await p.goto(`http://127.0.0.1:${port}/models-test.html`, { waitUntil: 'load' });
for (const one of keys) { const [key, own] = one.split(':'), goal = +own || +want;
  const list = await p.evaluate(async ([key, any]) => {
    const { MODELS, needModel } = await import('/js/models.js'), def = MODELS[key]; if (!def) return null; needModel(key);
    for (let i = 0; i < 300 && !def.ready && !def.failed; i++) await new Promise(r => setTimeout(r, 200)); if (!def.ready) return null;
    const out = [], b64 = a => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
    def.scene.traverse(o => { if (!(o.isSkinnedMesh || any && o.isMesh)) return; const g = o.geometry, n = g.attributes.position.count, flat = (a, k) => { const f = new Float32Array(n * k); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) f[i * k + j] = a.getComponent(i, j); return f; };
      out.push({ n, pos: b64(flat(g.attributes.position, 3)), nor: b64(flat(g.attributes.normal, 3)), uv: g.attributes.uv ? b64(flat(g.attributes.uv, 2)) : null, idx: b64(Uint32Array.from(g.index ? g.index.array : Array.from({ length: n }, (_, i) => i))) }); });
    return out;
  }, [key, !!process.env.SUB]);
  if (!list?.length) { console.log(key, 'no body'); continue; }
  const f32 = s => { const u = Buffer.from(s, 'base64'); return new Float32Array(u.buffer.slice(u.byteOffset, u.byteOffset + u.length)); }, all = list.reduce((s, m) => s + Buffer.from(m.idx, 'base64').length / 12, 0), parts = [], say = [];
  for (const m of list) {
    const u = Buffer.from(m.idx, 'base64'), idx = new Uint32Array(u.buffer.slice(u.byteOffset, u.byteOffset + u.length)), pos = f32(m.pos), nor = f32(m.nor), uv = m.uv && f32(m.uv), A = new Float32Array(m.n * 5);
    for (let i = 0; i < m.n; i++) { A.set(nor.subarray(i * 3, i * 3 + 3), i * 5); if (uv) A.set(uv.subarray(i * 2, i * 2 + 2), i * 5 + 3); }
    // some models come with every triangle on its own: corners in the same place with the same picture and nearly the same direction count as one,
    // or nothing can be thinned out
    if (process.env.SUB) { const seen = new Map(), to = new Uint32Array(m.n);
      for (let i = 0; i < m.n; i++) { const k = [0, 1, 2].map(j => Math.round(pos[i * 3 + j] * 1e5 / scaleOf(pos))) + (uv ? '|' + Math.round(uv[i * 2] * 2048) + ',' + Math.round(uv[i * 2 + 1] * 2048) : ''), L = seen.get(k); let hit = -1;
        if (L) for (const q of L) if (nor[i * 3] * nor[q * 3] + nor[i * 3 + 1] * nor[q * 3 + 1] + nor[i * 3 + 2] * nor[q * 3 + 2] > .5) { hit = q; break; }
        if (hit < 0) { hit = i; if (L) L.push(i); else seen.set(k, [i]); } to[i] = hit; }
      for (let i = 0; i < idx.length; i++) idx[i] = to[idx[i]]; }
    const aim = Math.floor(idx.length / 3 * Math.min(1, goal / all)) * 3;
    const [res, err] = S.simplifyWithAttributes(idx, pos, 3, A, 5, [.35, .35, .35, 1.2, 1.2], null, aim, +process.env.ERR || .03, process.env.LOOSE ? ['Permissive'] : []);
    parts.push([m.n, res]); say.push(`${idx.length / 3} -> ${res.length / 3} (${(err * 100).toFixed(2)}%)`);
  }
  // file: number of meshes, then for each: corners, count of numbers; then all the numbers (16 bit when they fit)
  const wide = parts.some(([n]) => n > 65535), head = new Uint32Array(2 + parts.length * 2); head[0] = parts.length; head[1] = wide ? 4 : 2; parts.forEach(([n, r], i) => { head[2 + i * 2] = n; head[3 + i * 2] = r.length; });
  const T = wide ? Uint32Array : Uint16Array; fs.writeFileSync(path.join(dir, key + '.bin'), Buffer.concat([Buffer.from(head.buffer), ...parts.map(([, r]) => Buffer.from(T.from(r).buffer))]));
  console.log(key, say.join(' · '), Math.round(fs.statSync(path.join(dir, key + '.bin')).size / 1024) + ' KB');
}
await b.close();
