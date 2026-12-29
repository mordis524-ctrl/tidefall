// HOIST, where a basket's rope ends at a house: a beam with a wheel over an open window (or a balcony). Somebody inside pulls it in. Data: LINES in js/data/land/hoist/town.js. Everything in the house's own meters, front = +z.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WOOD } from '../../data/land/hoist/look.js';
import { tinted } from './streets.js';
const FACE = 2.5, bare = g => { g.deleteAttribute('uv'); return g; }, box = (w, h, d, c, x, y, z) => bare(tinted(new THREE.BoxGeometry(w, h, d), c)).translate(x, y, z);
const PANE = { w: 1.12, h: 1.2, out: .3 };          // the opening, and how far in front of the wall it lies (over the bars of the painted window)
let room = null;
// the room behind the window: warm light, a shelf with jars, a beam
function inside() {
  if (room) return room; const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }), g = c.getContext('2d'), l = g.createRadialGradient(78, 60, 6, 70, 66, 92); l.addColorStop(0, '#ffd894'); l.addColorStop(.4, '#c98647'); l.addColorStop(1, '#4a2a26'); g.fillStyle = l; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#3c2420'; g.fillRect(0, 0, 128, 15); g.fillRect(14, 58, 46, 5); g.fillRect(14, 88, 46, 5); for (const [x, y, w, h, k] of [[18, 44, 9, 14, '#7fc4b4'], [30, 40, 8, 18, '#d9694f'], [42, 46, 12, 12, '#e9d2a0'], [19, 74, 13, 14, '#b98455'], [38, 70, 9, 18, '#6f8fb0']]) { g.fillStyle = k; g.fillRect(x, y, w, h); } g.fillStyle = '#2c1a1c'; g.fillRect(0, 0, 5, 128); g.fillRect(123, 0, 5, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; room = new THREE.MeshBasicMaterial({ map: t }); room.name = 'hoist window'; return room;
}
export function houseEnd(l, wood) {
  const [x, up, out] = l.hook, L = [], g = new THREE.Group(); g.name = 'nv:basketEnd';
  // the beam out of the wall with its brace, and the wheel on it
  L.push(box(.2, .22, out + .3 - FACE + .3, WOOD.dark, x, up + .26, (out + .3 + FACE - .3) / 2)); { const len = Math.min(1.1, out - FACE - .3), b = box(.13, len * 1.414, .13, WOOD.post, 0, 0, 0); b.rotateX(Math.PI / 4).translate(x, up + .18 - len / 2, FACE + len / 2); L.push(b); }
  L.push(bare(tinted(new THREE.TorusGeometry(.24, .06, 6, 14), WOOD.iron)).rotateY(Math.PI / 2).translate(x, up - .04, out), box(.05, .3, .05, WOOD.iron, x, up + .1, out));
  if (l.window) { const [wx, wy] = l.window, z = FACE + PANE.out, W = PANE.w / 2, H = PANE.h, w = .5;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(PANE.w, H), inside()); p.position.set(wx, wy, z); p.userData.painted = true; p.name = 'nv:basketRoom'; g.add(p);
    L.push(box(PANE.w + .5, .1, .5, WOOD.pale, wx, wy - H / 2 - .05, z + .06)); for (const e of [-1, 1]) L.push(box(.09, H + .1, .16, WOOD.post, wx + e * (W + .03), wy, z)); L.push(box(PANE.w + .3, .1, .18, WOOD.post, wx, wy + H / 2 + .04, z));
    // both halves of the window, swung wide open
    for (const e of [-1, 1]) { const P = [box(w, .07, .05, WOOD.post, w / 2, H / 2 - .04, 0), box(w, .07, .05, WOOD.post, w / 2, -H / 2 + .04, 0), box(w, .05, .05, WOOD.post, w / 2, 0, 0), box(.07, H, .05, WOOD.post, .035, 0, 0), box(.07, H, .05, WOOD.post, w - .035, 0, 0), box(w - .1, H - .1, .015, '#74bfe4', w / 2, 0, 0)]; for (const q of P) L.push(q.rotateY(e > 0 ? -.42 : Math.PI + .42).translate(wx + e * (W + .05), wy, z + .07)); } }
  const o = new THREE.Mesh(mergeGeometries(L), wood); o.castShadow = o.receiveShadow = true; o.userData.painted = true; o.name = 'nv:basketBeam'; g.add(o); return g;
}
