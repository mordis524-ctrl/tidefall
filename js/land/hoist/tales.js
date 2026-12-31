// WHAT THE VILLAGE ITSELF SHOWS OF ITS STORIES: the forge that is lit again, the plate on the harbor steps, boards over them, a light far out on the rocks, and the ropes on Patty's wall. Words: js/data/quests/hoist/.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { at, facing, STREET } from '../../data/land/hoist/shape.js';
import { TAVERN, spin } from '../../data/land/hoist/rooms.js';
import { WOOD } from '../../data/land/hoist/look.js';
import { known } from '../../fame/rules.js';
import { tinted } from './streets.js';
const bare = g => { if (g.attributes.uv) g.deleteAttribute('uv'); return g; }, box = (w, h, d, c, x = 0, y = 0, z = 0) => bare(tinted(new THREE.BoxGeometry(w, h, d), c)).translate(x, y, z), cyl = (a, b, h, c, x = 0, y = 0, z = 0, n = 12) => bare(tinted(new THREE.CylinderGeometry(a, b, h, n), c)).translate(x, y, z);
import { NEW } from '../../data/newLooks.js'; import { createForge } from '../../tessSword/forge.js'; import { FORGE as ORE } from '../../data/tessSword.js'; import { FORGE, SEAT, place } from '../../data/land/hoist/town.js';          // TESSSWORD
export function createTales({ root, H, rooms, streets, ropes, player, sfx }) {
  const F = place(FORGE.deg, FORGE.r, FORGE.turn), beside = (x, z) => [F.at[0] + x * Math.cos(F.yaw) + z * Math.sin(F.yaw), F.at[1] - x * Math.sin(F.yaw) + z * Math.cos(F.yaw)], forge = NEW.tessSword ? createForge({ root, H, at: beside(SEAT[0] - ORE.side, SEAT[1] + .1), yaw: F.yaw, sfx }) : null;
  const paint = new THREE.MeshLambertMaterial({ vertexColors: true }), show = (list, to = root, name = 'tale') => { const o = new THREE.Mesh(mergeGeometries(list), paint); o.castShadow = o.receiveShadow = true; o.userData.painted = true; o.name = 'nv:' + name; to.add(o); return o; };
  // a place set for company: a cloth, a plate, a cup, a fork, a stub of candle
  const setting = () => [box(.95, .02, .62, '#e9dcc0', 0, .01), cyl(.2, .15, .03, '#dfe6ea', 0, .035), cyl(.12, .12, .02, '#c98a52', .01, .055), cyl(.055, .045, .13, '#8a9aa6', .3, .08, -.1), box(.02, .012, .22, '#b9c2c8', -.28, .03), cyl(.03, .035, .1, '#f4ead2', .34, .07, .17), cyl(.012, .02, .05, '#ffcf6a', .34, .145, .17)];
  const [px, pz] = at(-35.4, 18.1), plate = show(setting(), root, 'plate'); plate.position.set(px, H.groundAt(px, pz) + .02, pz); plate.rotation.y = facing(-35.4); plate.visible = false;
  const [bx, bz] = at(-36, 17.2), boards = show([box(3.6, .2, .1, WOOD.pale, 0, .55, 0), box(3.4, .2, .1, WOOD.post, .1, .95, .02).rotateZ(.06), box(3.7, .2, .1, WOOD.pale, -.1, 1.3, 0).rotateZ(-.05), box(.16, 1.6, .16, WOOD.dark, -1.6, .7, 0), box(.16, 1.6, .16, WOOD.dark, 1.6, .7, 0)], root, 'boards'); boards.position.set(bx, H.groundAt(bx, bz), bz); boards.rotation.y = facing(-36); boards.visible = false;
  // the harbor steps, the one way in that can't be hauled up
  { const L = []; for (let i = 0; i < 6; i++) L.push(box(3, .5, .62, i % 2 ? '#a58f98' : '#b39ca2', 0, 1.35 - i * .46 - .25, .3 + i * .56)); for (const s of [-1, 1]) L.push(box(.36, .5, 3.6, '#8d768c', s * 1.62, .35, 1.75).rotateX(0), cyl(.1, .13, 1.5, WOOD.post, s * 1.62, 1.9, .2, 8)); const o = show(L, root, 'harborSteps'), [x, z] = at(-36, 16.1); o.position.set(x, 0, z); o.rotation.y = facing(-36); }
  // out on the western rocks, across the harbor: a dry place near the water
  let far = null; for (let d = -124; d > -142; d -= 2) for (let r = 24; r < 50; r += 1) { const [x, z] = at(d, r), h = H.groundAt(x, z); if (h > .6 && h < 3.4 && (!far || r < far.r)) far = { x, z, h, r }; } far ||= { x: at(-110, 34)[0], z: at(-110, 34)[1], h: 1 };
  const table = show([box(1.5, .09, .95, '#8c6040', 0, .78), ...[[-.65, -.38], [.65, -.38], [-.65, .38], [.65, .38]].map(([x, z]) => box(.1, .78, .1, '#5b3a2a', x, .39, z)), ...setting().map(g => g.translate(0, .82, 0)), box(.5, .08, .5, '#8c6040', 0, .46, -.95), box(.5, .7, .07, '#8c6040', 0, .85, -1.18)], root, 'table'); table.position.set(far.x, far.h, far.z); table.visible = false;
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd98a' })), glow = new THREE.Sprite(new THREE.SpriteMaterial({ color: '#ffb765', transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, map: soft() })); lamp.position.set(.5, 1.05, .2); glow.position.copy(lamp.position); glow.scale.setScalar(4.2); lamp.userData.painted = glow.userData.painted = true; table.add(lamp, glow);

  // ---------- the ropes on Patty's wall: the Captain's, with all its knots, and yours ----------
  const R = TAVERN.rope, wall = new THREE.Group(); wall.position.set(R.x, 0, R.z); rooms[0].group.add(wall); let knots = -1, mine = null;
  const rope = (x, n, c, c2, long, thick) => { const L = [cyl(thick, thick, long, c, x, R.h - .3 - long / 2, .1, 8)]; for (let i = 0; i < n; i++) { const y = R.h - .55 - i * (long - .5) / Math.max(n - 1, 1) * (n < 7 ? n / 7 : 1), s = thick * (1.9 + .5 * Math.sin(i * 2.7)); L.push(bare(tinted(new THREE.TorusKnotGeometry(s, thick * .75, 28, 6, 2, 3), i % 3 ? c : c2)).rotateY(i).translate(x, y, .13)); } L.push(cyl(thick * 1.6, thick * .5, .22, c2, x, R.h - .3 - long - .08, .1, 7)); return L.map(g => g.index ? g : idx(g)); };
  show([box(R.w, .16, .12, WOOD.dark, 0, R.h - .2, .04), box(R.w + .2, 2.7, .05, '#8a6a4c', 0, R.h - 1.62, 0), ...[-.85, .1, .85].map(x => cyl(.045, .045, .3, '#74708a', x, R.h - .24, .12, 8).rotateX(0))].map(g => g.index ? g : idx(g)), wall, 'ropeWall'); show(rope(-.8, 16, '#3d5552', '#2a3f44', 2.45, .05), wall, 'captainRope');
  function tie(n) { if (n === knots) return; knots = n; mine?.geometry.dispose(); mine?.removeFromParent(); mine = show(rope(.75, n, '#d8b98a', '#e8705a', Math.min(2.3, .9 + n * .13), .045), wall, 'yourRope'); }
  const [rx, rz] = spin(TAVERN, R.x, R.z + .9); let ray = false, first = true, waved = 0;
  return {
    exits: [
      { at: at(STREET.deg, STREET.exit), far: 4.2, up: 1.5, text: 'Go out to Halfstorm', zone: 'newBellwake', spot: 'village', name: 'Halfstorm', when: () => ropes.up < .02 },
      { at: at(STREET.deg, 49.4), far: 3, up: 1.2, text: 'Ride the basket down and go out', zone: 'newBellwake', spot: 'village', name: 'Halfstorm', when: () => ropes.up > .9 },
    ],
    *things(town) { if (town.inside()?.id === 'pattys') yield { x: rx, z: rz, up: 1.7, far: 2.3, text: 'Read the ropes', run: () => read(town) }; },
    // once in a while, and after everything that happens in a story
    story(hero, e, town) {
      const q = id => hero.quests?.[id], w = q('hoist.welcome'), j = q('hoist.joan'), step = j && !j.out ? j.step : null, picked = hero.story.picks || {}, home = !!hero.scaling?.beaten?.drownedKeep?.length; streets.coals.value += ((home ? 1 : 0) - streets.coals.value) * (first ? 1 : .2); first = false;
      const party = !hero.story.done['hoist.party'] && (!w || !w.out && ['start', 'party', 'trudy', ...(NEW.tessSword ? ['tess', 'sword'] : [])].includes(w.step)); forge?.story(hero, e, town); if (party && !town.held) town.hold(19.3, 20.3); else if (!party && town.held && step !== 'see') town.hold(null);
      if (step === 'see' && !town.held) town.hold(town.clock.hour, town.clock.hour + .01); const night = town.clock.hour >= 21.95 || town.clock.hour < 5, sets = picked['hoist.joan'] !== 'told' && picked['hoist.joan'] !== 'moved' && !!hero.story.done['hoist.boat']; plate.visible = sets && night; boards.visible = picked['hoist.joan'] === 'told'; table.visible = picked['hoist.joan'] === 'moved'; lamp.visible = glow.visible = town.clock.hour >= 18.5 || town.clock.hour < 6;
      // the first evening: Ike looks at him and waves until somebody has talked to him (it said so in the corner, but he only stood there)
      const ike = town.bodies?.get('ike'), P = player.position; if (ike && !ike.walking && (!w || !w.out && w.step === 'start') && Math.hypot(ike.root.position.x - P.x, ike.root.position.z - P.z) < 34) { ike.look(P.x, P.z); if (!ike.g && performance.now() > waved) { waved = performance.now() + 4200; ike.gesture('wave', 2.6); } }
      const r = town.bodies?.get('ray'); if (r) { if (step === 'see' && !ray) { ray = true; r.deep = 2.1; r.sink = 0; } if (step !== 'see') ray = false; } town.hush = step === 'see' || step === 'watch'; tie(known(hero, 'hoist').length);
    },
  };
  function read(town) { const l = known(town.hero, 'hoist').sort((a, b) => a.t - b.t), lines = ['The black one is the Captain’s. Patty tied a knot for every night he came. It nearly touches the floor.']; if (!l.length) lines.push('There’s a new rope next to it. It doesn’t have a single knot in it yet.'); else { lines.push(l.length === 1 ? 'The new one next to it is yours. It has one knot.' : `The new one next to it is yours. It has ${l.length} knots.`); for (const d of l.slice(-6)) lines.push('“' + d.knot + '”'); } town.quests.tale(lines); }
}
const idx = g => { const n = g.attributes.position.count; g.setIndex(Array.from({ length: n }, (_, i) => i)); return g; };
function soft() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.28)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
