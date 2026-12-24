// Draws everything that stands on a land (land.dress) in two draw calls, however many houses there are: one for all solid things, one
// for all leaves and flowers. Every piece of the kit is loaded once and packed into two big buffers (three.js BatchedMesh); every copy is
// only a place, a size and a row of colors. Copies outside the picture, and small ones far away, are skipped before anything is drawn.
//   all pictures     -> the layers of one texture array
//   material colors  -> roof, cloth, shutter, stone and flower colors per copy, in a little picture of their own (8 dots per copy)
//   moving parts     -> their own copies (one per node), moved by the model's own clip only while the hero is near
// Looks of the surfaces: js/land/dressPaint.js.
import * as THREE from 'three';
import { NEW } from '../data/newLooks.js';
import { loadModel } from '../kit/stairwater.js';
import { PIECES } from '../data/land/redmoonMade.js';
import { MAKE, makePiece } from './made.js';
import { solidPaint, leafPaint } from './dressPaint.js';

const SLOTS = { roof: 1, cloth: 2, shutter: 3, stone: 4 }, ROW = 8;
const isLeaf = n => n === 'leaf' || n === 'flower';
const NEAR = 46;                                                   // meters: closer than this, clips play

export function createDress({ land, H, root, renderer, small = false }) {
  const S = small ? 512 : 1024, state = { ready: false, failed: null, bytes: 0, copies: 0 };
  const layers = [], layerOf = new Map();                          // picture -> layer
  const layer = tex => { if (!tex) return 0; const img = tex.image, k = tex.name || img?.src || tex.source.uuid, key = k + img.width; if (!layerOf.has(key)) { layerOf.set(key, layers.length); layers.push(img); } return layerOf.get(key); };
  const toggled = new Map(); for (const c of land.changes || []) if (c.piece?.includes('/')) { const [id, node] = c.piece.split('/'); if (!toggled.has(id)) toggled.set(id, new Set()); toggled.get(id).add(node); }   // nodes that come and go: js/land/changes.js
  const M = new THREE.Matrix4(), N = new THREE.Matrix3(), v = new THREE.Vector3(), c = new THREE.Color();

  // ---------- one model file -> packed parts ----------
  function pack(id, gltf) {
    const scene = gltf.scene; scene.updateMatrixWorld(true);
    const moving = new Set(toggled.get(id) || []); for (const clip of gltf.animations) for (const t of clip.tracks) moving.add(t.name.split('.')[0]);
    const base = {}, groups = new Map([['', { solid: [], leaf: [] }]]);
    scene.traverse(o => {
      if (!o.isMesh) return;
      let node = o; while (node && !moving.has(node.name)) node = node.parent;            // the moving thing this belongs to, if any
      const key = node ? node.name : ''; if (!groups.has(key)) groups.set(key, { solid: [], leaf: [], node });
      const m = o.material, name = m.name; if (SLOTS[name]) base[SLOTS[name]] = m.color.clone();
      groups.get(key)[isLeaf(name) ? 'leaf' : 'solid'].push({ o, m, name, local: node ? M.copy(node.matrixWorld).invert().multiply(o.matrixWorld).clone() : o.matrixWorld.clone() });
    });
    const parts = []; for (const [node, g] of groups) for (const kind of ['solid', 'leaf']) if (g[kind].length) parts.push({ id, node, kind, geo: merge(g[kind]) });
    return { id, parts, base, clips: gltf.animations, scene: moving.size ? scene : null };
  }
  function merge(list) {
    let nv = 0, ni = 0; for (const { o } of list) { nv += o.geometry.attributes.position.count; ni += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; }
    const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), uv = new Float32Array(nv * 2), col = new Uint8Array(nv * 4), kind = new Uint8Array(nv * 4), idx = new Uint32Array(ni); let a = 0, b = 0;
    for (const { o, m, name, local } of list) {
      const g = o.geometry, P = g.attributes.position, Q = g.attributes.normal, U = g.attributes.uv, C = g.attributes.color, n = P.count, glow = name.startsWith('glow');
      const map = layer(glow ? m.emissiveMap || m.map : m.map), slot = SLOTS[name] || 0; c.copy(slot || glow || isLeaf(name) ? c.set('#fff') : m.color); N.getNormalMatrix(local);
      const what = glow ? 1 : name === 'wet' ? 2 : name === 'flower' ? 3 : name === 'cloth' ? 4 : 0, q = x => Math.max(0, Math.min(255, Math.round(x * 255)));
      for (let i = 0; i < n; i++) {
        const k = a + i; v.fromBufferAttribute(P, i).applyMatrix4(local).toArray(pos, k * 3); v.fromBufferAttribute(Q, i).applyMatrix3(N).normalize(); nor.set([v.x * 127, v.y * 127, v.z * 127, 0], k * 4);
        uv[k * 2] = U ? U.getX(i) : 0; uv[k * 2 + 1] = U ? U.getY(i) : 0; col.set(C ? [q(C.getX(i) * c.r), q(C.getY(i) * c.g), q(C.getZ(i) * c.b), C.itemSize > 3 ? q(C.getW(i)) : 0] : [q(c.r), q(c.g), q(c.b), 0], k * 4); kind.set([map, slot, what, 0], k * 4);
      }
      if (g.index) for (let i = 0; i < g.index.count; i++) idx[b + i] = g.index.getX(i) + a; else for (let i = 0; i < n; i++) idx[b + i] = a + i;
      b += g.index ? g.index.count : n; a += n;
    }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); G.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    G.setAttribute('color', new THREE.BufferAttribute(col, 4, true)); G.setAttribute('kind', new THREE.BufferAttribute(kind, 4)); G.setIndex(new THREE.BufferAttribute(idx, 1)); G.computeBoundingSphere(); return coarser(G, [.16, .42]);
  }
  // Coarser versions of a shape that use the same corners: all corners inside one small cube become one, triangles that vanish are left out.
  // [shape as it is, for the middle distance, for shadows and the far hillside]. Only the list of triangles grows, not the corners.
  function coarser(G, cells) {
    const P = G.attributes.position, main = G.index.array, lists = [main];
    for (const cell of cells) {
      const first = new Map(), to = new Uint32Array(P.count), out = [], had = new Set();
      for (let i = 0; i < P.count; i++) { const k = (Math.round(P.getX(i) / cell) + 512) * 1048576 + (Math.round(P.getY(i) / cell) + 512) * 1024 + Math.round(P.getZ(i) / cell) + 512; const f = first.get(k); if (f === undefined) { first.set(k, i); to[i] = i; } else to[i] = f; }
      for (let i = 0; i < main.length; i += 3) { const a = to[main[i]], b = to[main[i + 1]], c = to[main[i + 2]]; if (a === b || b === c || a === c) continue; const k = Math.min(a, b, c) * 4e10 + (a + b + c - Math.min(a, b, c) - Math.max(a, b, c)) * 2e5 + Math.max(a, b, c); if (had.has(k)) continue; had.add(k); out.push(a, b, c); }
      lists.push(out.length && out.length < lists.at(-1).length * .8 ? out : lists.at(-1));
    }
    const ranges = [], all = []; for (const l of lists) { const at = lists.indexOf(l); if (ranges[at]) { ranges.push(ranges[at]); continue; } ranges.push([all.length, l.length]); for (const v of l) all.push(v); }
    G.setIndex(new THREE.BufferAttribute(new Uint32Array(all), 1)); G.userData.ranges = ranges; return G;
  }
  // all pictures, one size, one texture
  function pictures() {
    const data = new Uint8Array(S * S * 4 * layers.length), cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d', { willReadFrequently: true });
    layers.forEach((img, i) => { g.clearRect(0, 0, S, S); g.drawImage(img, 0, 0, S, S); data.set(g.getImageData(0, 0, S, S).data, i * S * S * 4); });
    const t = new THREE.DataArrayTexture(data, S, S, layers.length); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  }

  // ---------- the walls of the hill and their railings: measured from the heights ----------
  function edges() {
    const out = [], stairs = H.built.filter(b => b.pts);
    for (const t of land.terraces) {
      if (!t.rail || t.id === 'tor') continue; const P = t.poly, turn = THREE.ShapeUtils.area(P.map(p => new THREE.Vector2(...p))) > 0 ? 1 : -1;
      for (let i = 0; i < P.length; i++) {
        const [ax, az] = P[i], [bx, bz] = P[(i + 1) % P.length], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, ox = uz * turn, oz = -ux * turn, yaw = Math.atan2(ox, oz);
        const low = s => H.groundAt(ax + ux * s + ox * .9, az + uz * s + oz * .9), free = (s, r) => { const x = ax + ux * s, z = az + uz * s; return t.h - low(s) > 1.3 && !stairs.some(w => w.pts.some((p, k) => k && Math.abs(p[2] - w.pts[k - 1][2]) > .5 && seg(x, z, w.pts[k - 1], p) < w.w / 2 + r)) && !H.bridges.some(b => { const m = b.at(x, z); return m.along > -2 && m.along < b.long + 2 && Math.abs(m.off) < b.w / 2 + r; }); };
        // a railing wherever somebody could fall
        const n = Math.max(1, Math.round(L / 4)), w = L / n; for (let k = 0; k < n; k++) { const s = (k + .5) * w; if (free(s, 1.6) && free(s - w * .42, .4) && free(s + w * .42, .4)) out.push({ id: 'balustrade', x: ax + ux * s - ox * .34, z: az + uz * s - oz * .34, y: t.h, yaw, s: [w / 4.02, .92, 1], c: { flower: ['magenta', 'magenta', 'coral', 'lilac'][(k * 7 + i) % 4], stone: 'cream' } }); }
        // real masonry where no house stands in front of the wall
        const m = Math.max(1, Math.round(L / 6)), u = L / m; if (oz > .5 && t.id !== 'palaceFloor') for (let k = 0; k < m; k++) { const s = (k + .5) * u, x = ax + ux * s, z = az + uz * s, d = t.h - low(s); if (d < 2.6 || !free(s, u * .55) || land.plots.some(p => Math.abs(p.x - x) < p.w / 2 + 1 && p.z > z && p.z - z < 8)) continue; out.push({ id: k % 3 === 1 ? 'wall_terrace' : 'wall_terrace_plain', x: x + ox * .05, z: z + oz * .05, y: t.h - d, yaw, s: [u / 6, d / 6, 1], c: { flower: 'magenta', stone: 'honey' } }); }
      }
    }
    return out;
  }
  function seg(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l)); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); }

  // ---------- put it all up ----------
  const hidden = new Set(), away = {};                                   // names of pieces that are gone for now · per copy: 1 = don't draw
  const batches = {}, movers = [], soft = { value: new THREE.Vector2(0, 0) }, SOFT = { aqueduct: 128, gate: 100 };      // x = the aqueduct, y = the city gate: 0 solid, 1 gauze
  let spheres = {};
  async function build() {
    const list = [...land.dress, ...edges()], ids = [...new Set(list.map(p => p.id))], packs = new Map();
    const made = ids.filter(id => MAKE[id]), LOOKS = { bell_tower: 0, city_gate: 0 };   // the pieces built in code borrow the painted surfaces of these two
    for (const id of made.length ? Object.keys(LOOKS) : []) if (!ids.includes(id)) ids.push(id);
    await Promise.all(ids.map(async id => { if (!MAKE[id]) try { packs.set(id, (await loadModel(id))[0]); } catch (e) { console.warn('Could not load', id, e.message); } }));
    const t1 = performance.now(); if (made.length) { const mats = {}; for (const id in LOOKS) packs.get(id)?.scene.traverse(o => { const m = o.material; if (m && /^grand_/.test((m.emissiveMap || m.map)?.name || m.map?.source?.data?.src || '') && !mats[m.name]) mats[m.name] = m; }); mats.iron = mats.trim && Object.assign(mats.trim.clone(), { name: 'iron' }); for (const id of made) packs.set(id, makePiece(id, mats)); }
    for (const id of ids) if (packs.has(id)) packs.set(id, pack(id, packs.get(id))); performance.measure('land packing', { start: t1 });
    const t0 = performance.now(), tex = pictures(), copies = { solid: [], leaf: [] };
    const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), s3 = new THREE.Vector3(), p3 = new THREE.Vector3();
    for (const p of list) {
      const k = packs.get(p.id); if (!k) continue; const s = Array.isArray(p.s) ? p.s : [p.s || 1, p.s || 1, p.s || 1], y = (p.y ?? H.groundAt(p.x, p.z)) + (p.up || 0);
      const world = new THREE.Matrix4().compose(p3.set(p.x, y, p.z), q.setFromAxisAngle(up, p.yaw || 0), s3.set(...s)), mine = [];
      for (const part of k.parts) { const e = { part, m: part.node ? new THREE.Matrix4().multiplyMatrices(world, k.scene.getObjectByName(part.node).matrixWorld) : world, p, k }; copies[part.kind].push(e); if (part.node) mine.push(e); }
      if (mine.length) movers.push({ p, k, world, mine, x: p.x, z: p.z, y, mixer: null });
    }
    for (const kind of ['solid', 'leaf']) {
      const L = copies[kind], geos = [...new Set(L.map(e => e.part))], verts = geos.reduce((n, g) => n + g.geo.attributes.position.count, 0), index = geos.reduce((n, g) => n + g.geo.index.count, 0);
      const pal = new Uint8Array(ROW * L.length * 4).fill(255), palTex = new THREE.DataTexture(pal, ROW, L.length); palTex.colorSpace = THREE.SRGBColorSpace;
      const mat = (kind === 'solid' ? solidPaint : leafPaint)({ pictures: tex, palette: palTex, soft }), B = new THREE.BatchedMesh(L.length, verts, index, mat);
      for (const g of geos) { g.gid = B.addGeometry(g.geo); g.ball = g.geo.boundingSphere; g.tris = g.geo.index.count / 3; }
      const ball = new Float32Array(L.length * 5), S1 = new THREE.Sphere();
      L.forEach((e, i) => {
        e.i = B.addInstance(e.part.gid); B.setMatrixAt(e.i, e.m); S1.copy(e.part.ball).applyMatrix4(e.m); const r = S1.radius + (e.part.node ? .8 : 0);
        ball.set([S1.center.x, S1.center.y, S1.center.z, r, r < .5 ? 34 : r < 1.1 ? 60 : r < 2.2 ? 110 : 1e4], i * 5);
        const row = (slot, col) => { if (col) { c.set(col); const h = c.getHex(); pal.set([h >> 16 & 255, h >> 8 & 255, h & 255, 255], (i * ROW + slot) * 4); } }, P = PIECES[e.p.id]?.palettes || {}, C = e.p.c || {};
        for (const [name, slot] of Object.entries(SLOTS)) row(slot, P[name] ? P[name][C[name]] ?? Object.values(P[name])[0] : e.k.base[slot]);
        const ramp = P.flower?.[C.flower]; pal[(i * ROW + 5) * 4 + 3] = ramp ? 255 : 0; if (ramp) ramp.forEach((h, n) => row(5 + n, h));
        pal[i * ROW * 4 + 3] = e.p.soft ? SOFT[e.p.soft] : e.p.base || (NEW.heroMark && r < 1.6) ? 200 : 255;                     // dot 0: 128 = belongs to a bridge that can turn to gauze, 200 = something you walk on, or something small: those never open up for the hero
      });
      palTex.needsUpdate = true; B.sortObjects = false; B.perObjectFrustumCulled = false; B.frustumCulled = false; B.castShadow = B.receiveShadow = true; B.userData.painted = true; B.name = 'dress:' + kind;
      if (kind === 'leaf') B.receiveShadow = false; if (mat.userData.depth) B.customDepthMaterial = mat.userData.depth;
      const starts = new Int32Array(L.length * 3), counts = new Int32Array(L.length * 3), wide = B.geometry.index.array.BYTES_PER_ELEMENT;
      L.forEach((e, i) => { const r = B.getGeometryRangeAt(e.part.gid); e.part.geo.userData.ranges.forEach(([a, n], q) => { starts[i * 3 + q] = (r.start + a) * wide; counts[i * 3 + q] = n; }); });
      const gone = away[kind] = { of: L.map(e => [e.p.id, e.p.id + '/' + e.part.node]), now: Uint8Array.from(L, e => hidden.has(e.p.id) || hidden.has(e.p.id + '/' + e.part.node) ? 1 : 0) };
      const casts = Uint8Array.from(L, e => kind === 'solid' ? !e.p.base : /tree|vineyard/.test(e.p.id)); B.onBeforeRender = cull(ball, starts, counts, L.length, casts, gone.now); B.onBeforeShadow = function (r, o, cam, shadowCam, g, dm) { this.onBeforeRender(r, null, shadowCam, g, dm); };
      batches[kind] = B; spheres[kind] = ball; root.add(B); state.copies += L.length;
    }
    for (const k of packs.values()) for (const p of k.parts || []) p.geo.dispose();
    state.ready = true; performance.measure('land dress', { start: t0 });
  }
  // which copies this camera can see (the shadow's camera asks too)
  const pv = new THREE.Matrix4(), F = new THREE.Frustum(), eye = new THREE.Vector3(), hero = new THREE.Vector3();
  function cull(ball, starts, counts, n, casts, gone) {
    return function (r, sc, cam) {
      F.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).multiply(this.matrixWorld)); eye.setFromMatrixPosition(cam.matrixWorld); eye.y -= this.matrixWorld.elements[13]; const flat = !cam.isPerspectiveCamera;
      const [a, b, c1, d, e] = F.planes, A = this._indirectTexture.image.data; let k = 0;
      for (let i = 0; i < n; i++) {
        if (gone[i]) continue; const x = ball[i * 5], y = ball[i * 5 + 1], z = ball[i * 5 + 2], q = -ball[i * 5 + 3], P = (p) => p.normal.x * x + p.normal.y * y + p.normal.z * z + p.constant;
        if (P(a) < q || P(b) < q || P(c1) < q || P(d) < q || P(e) < q) continue; const far = ball[i * 5 + 4];
        if (flat ? q > -.45 || !casts[i] || (x - hero.x) ** 2 + (z - hero.z + 4) ** 2 > (22 - q) ** 2 : far < 1e4 && (x - eye.x) ** 2 + (y - eye.y) ** 2 + (z - eye.z) ** 2 > far * far) continue;
        const D = flat ? 1e6 : (x - eye.x) ** 2 + (y - eye.y) ** 2 + (z - eye.z) ** 2, lod = i * 3 + (D > 9800 ? 2 : D > 2300 ? 1 : 0);
        this._multiDrawStarts[k] = starts[lod]; this._multiDrawCounts[k] = counts[lod]; A[k++] = i;
      }
      this._indirectTexture.needsUpdate = true; this._multiDrawCount = k; this._visibilityChanged = false; const sum = () => { let t = 0; for (let i = 0; i < k; i++) t += this._multiDrawCounts[i]; return t / 3 | 0; }; if (state.count) state.count[(this.name.slice(6)) + (flat ? '.shadow' : '')] = [k, sum()];
    };
  }
  // ---------- clips, only near the hero ----------
  const T = new THREE.Matrix4();
  function update(dt, at) {
    hero.copy(at);
    if (!state.ready) return;
    for (const m of movers) {
      const d = Math.hypot(m.x - hero.x, m.z - hero.z) - (m.p.id === 'bell_tower' || m.p.id === 'tall_ship' ? 40 : 0); if (d > NEAR) continue;
      if (!m.mixer) { m.body = m.k.scene.clone(true); m.mixer = new THREE.AnimationMixer(m.body); for (const clip of m.k.clips) if (!/^(ring|peek)$/.test(clip.name)) { const a = m.mixer.clipAction(clip); a.play(); a.time = Math.random() * clip.duration; } }
      m.mixer.update(dt); m.body.updateMatrixWorld(true); for (const e of m.mine) batches[e.part.kind].setMatrixAt(e.i, T.multiplyMatrices(m.world, m.body.getObjectByName(e.part.node).matrixWorld));
    }
  }
  // play a clip by hand: play('monster_door', 'peek')
  function play(id, clip) { const m = movers.find(q => q.p.id === id), a = m?.k.clips.find(q => q.name === clip); if (!a) return false; if (!m.mixer) { m.body = m.k.scene.clone(true); m.mixer = new THREE.AnimationMixer(m.body); } const act = m.mixer.clipAction(a); act.reset().setLoop(THREE.LoopOnce); act.play(); return true; }
  // take every copy of a piece away, or bring it back: hide('lamp_boat', true), or one node of it: hide('forge/chain'). Only the drawing: blocks and lanterns' light on the ground stay
  function hide(name, on = true) { hidden[on ? 'add' : 'delete'](name); for (const { of, now } of Object.values(away)) of.forEach((id, i) => { if (id.includes(name)) now[i] = id.some(n => hidden.has(n)) ? 1 : 0; }); }
  const done = build().catch(e => { state.failed = e; console.error('land dress:', e); });
  return { state, done, update, play, hide, gone: id => hidden.has(id), soft, batches, movers };
}
