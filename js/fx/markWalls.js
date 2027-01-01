// WALLS around the warnings on the ground (switch `clearBlows`). From behind the hero a red circle in a flower field is a thin line at best. So every warning
// of js/fx/giantFx.js gets a low, glowing edge that stands up from the true ground and grows brighter until the blow lands.
// SPEED: all walls are one mesh and one draw. It is built once under the loading screen, and only the corners of new warnings are worked out.
// Numbers: WALL in js/data/blows.js.
import { uiOnly } from '../photo/ui.js';   // PHOTO: never in a saved picture
import * as THREE from 'three';
import { WALL as W } from '../data/blows.js';
import { heightOn, onLand } from '../land/lift.js';
import { LIVE_MARKS } from './giantFx.js';

// own = { live, wall: [low, high] }: only for that one list, in its own colors (BOSS SIGNS). Whoever has no own list leaves those alone
export function createMarkWalls({ scene, player, own = null }) {
  const N = W.points, MOST = W.most, pos = new Float32Array(MOST * N * 2 * 3), way = new Float32Array(MOST * N * 2 * 2), idx = new Uint16Array(MOST * (N - 1) * 6);
  for (let m = 0; m < MOST; m++) for (let i = 0; i < N - 1; i++) { const a = (m * N + i) * 2, o = (m * (N - 1) + i) * 6; idx.set([a, a + 1, a + 2, a + 1, a + 3, a + 2], o); }
  const geo = new THREE.BufferGeometry(), P = new THREE.BufferAttribute(pos, 3), K = new THREE.BufferAttribute(way, 2); P.setUsage(THREE.DynamicDrawUsage); K.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('position', P); geo.setAttribute('way', K); geo.setIndex(new THREE.BufferAttribute(idx, 1));
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, uniforms: { low: { value: new THREE.Color(own ? own.wall[0] : W.color) }, high: { value: new THREE.Color(own ? own.wall[1] : W.top) } },
    vertexShader: 'attribute vec2 way;varying vec2 v;void main(){v=way;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',          // way: how high (0 ground, 1 top), how bright
    fragmentShader: `varying vec2 v;uniform vec3 low,high;void main(){float a=v.y*(.12+.88*pow(1.-v.x,1.2));a=max(a,v.y*.9*smoothstep(.90,.96,v.x));float line=smoothstep(.90,.96,v.x);vec3 c=mix(low,high,line*.8+smoothstep(.85,1.,v.y)*.3);if(a<.01)discard;gl_FragColor=vec4(c,a);
      #include <colorspace_fragment>
    }` });
  const mesh = new THREE.Mesh(geo, mat); mesh.name = 'markWalls'; uiOnly(mesh); mesh.frustumCulled = false; mesh.renderOrder = 3; mesh.userData.painted = mesh.userData.noOutline = true; const root = new THREE.Group(); root.add(mesh); if (!onLand(root)) scene.add(root);
  const slots = Array(MOST).fill(null), at = [0, 0];
  // the corner points of a warning, in its own words: x to its right, z the way it faces
  function point(m, t) {
    if (m.shape === 'lane') { const L = m.len, w = m.width / 2, all = 2 * L + 2 * w; let d = t * all; if (d < L) { at[0] = -w; at[1] = d; } else if ((d -= L) < 2 * w) { at[0] = -w + d; at[1] = L; } else { at[0] = w; at[1] = L - (d - 2 * w); } return; }
    if (m.shape === 'cone') { const r = m.r, h = m.half, all = 2 * r + 2 * h * r; let d = t * all; if (d < r) { at[0] = -Math.sin(h) * d; at[1] = Math.cos(h) * d; } else if ((d -= r) < 2 * h * r) { const a = -h + d / r; at[0] = Math.sin(a) * r; at[1] = Math.cos(a) * r; } else { d = r - (d - 2 * h * r); at[0] = Math.sin(h) * d; at[1] = Math.cos(h) * d; } return; }
    at[0] = Math.sin(t * 6.28319) * m.r; at[1] = Math.cos(t * 6.28319) * m.r;
  }
  function build(s, m) {
    const f = m.face || 0, c = Math.cos(f), n = Math.sin(f); for (let i = 0; i < N; i++) { point(m, i / (N - 1)); const x = m.x + at[0] * c + at[1] * n, z = m.z - at[0] * n + at[1] * c, y = heightOn(x, z), o = (s * N + i) * 6; pos[o] = pos[o + 3] = x; pos[o + 1] = y + .02; pos[o + 4] = y + W.high; pos[o + 2] = pos[o + 5] = z; }
  }
  const flat = s => { for (let i = 0; i < N * 2; i++) way[(s * N * 2 + i) * 2 + 1] = 0; };
  for (let i = 0; i < MOST * N; i++) { way[i * 4] = 0; way[i * 4 + 2] = 1; }
  let warm = 0;
  return {
    mesh,
    update() {
      let moved = false, lit = false; const P0 = player.position;
      for (let s = 0; s < MOST; s++) { const q = slots[s]; if (q && (q.m.gone || !q.list.includes(q.m))) { slots[s] = null; flat(s); lit = true; } }
      for (const list of LIVE_MARKS) { if (own ? list !== own.live : list.own) continue; for (const m of list) {
        if (m.gone || m.shape === 'safe' || m.flat /* a lane one may stand in: js/boss/captainOwn.js */ || m.shape === 'field' || slots.some(q => q?.m === m) || Math.hypot(m.x - P0.x, m.z - P0.z) > W.near) continue; const s = slots.indexOf(null); if (s < 0) break; slots[s] = { m, list, x: m.x, z: m.z, f: m.face || 0 }; build(s, m); moved = true;
      } }
      for (let s = 0; s < MOST; s++) { const q = slots[s]; if (!q) continue; const m = q.m; if (Math.abs(m.x - q.x) + Math.abs(m.z - q.z) + 4 * Math.abs((m.face || 0) - q.f)/* RAID: some turn while he still aims */ > .05) { q.x = m.x; q.z = m.z; q.f = m.face || 0; build(s, m); moved = true; }
        const k = Math.min(1, m.age / m.wind), soon = Math.min(1, Math.max(0, (k - .40) / .45)), a = Math.min(1, k * 9) * (W.soft + (W.full - W.soft) * soon * soon) + (k > .86 ? (k - .86) * 1.4 : 0); for (let i = 0; i < N * 2; i++) way[(s * N * 2 + i) * 2 + 1] = a; lit = true; }
      if (moved) P.needsUpdate = true; if (lit) K.needsUpdate = true; warm++; mesh.visible = warm < 400 || slots.some(Boolean);          // drawn empty for a while behind the loading screen, so its program is ready
    },
    clear() { for (let s = 0; s < MOST; s++) { slots[s] = null; flat(s); } K.needsUpdate = true; },
  };
}
