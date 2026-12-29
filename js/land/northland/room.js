// NOLAN'S ROOM, the pictures (switch `lightRoom`; js/data/land/northland/room.js has the rules). ChatGPT's room in two drawings, the real door of the lighthouse on its hinge, the sea behind the windows, the light.
// The camera, the dark outside and the empty hands come from js/house/. The tower's own stone goes with the ceiling while he is in: pieces.js asks here for its walls.
//   const house = createNolansRoom({ root, H, player });   house.walls(P), house.hull(geometry), house.paint(material) for pieces.js   house.ready(), house.update(dt, t)
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toonOf } from '../../core.js'; import { unpack } from '../unpack.js'; import { createParts, doorLight, dress } from '../../house/index.js'; import { DOORS } from '../../house/doors.js';
import { HOUSE, ROOM } from '../../data/land/northland/room.js'; import { ROOMLOOK as L } from '../../data/land/northland/colors.js'; import { loadNorth } from './pieces.js';

const FOLDER = new URL('../../../assets/models/blender/northland/', import.meta.url).href;
const HANGS = /shelf|carving|spyglass|Sea_glass|Sunken_gear|stoppered_jar|Fan_shell|spiral_shell|curtain|Shell_candle|Unfinished_count|Frying_pan|drying_line|Salt_fish|Hand_line|seine|Net_float|broom|Coat_peg|scarf|purslane|Lemon_fern|Chimney|painted_sail/, FLOOR = /Rag_rug|Seat_cushion|Coiled_hawser|^Floor/; const SHELL = /headwall|sunrise|threshold|workshop$|^Floor|^Ceiling/, SOUTH = /drying_line|Salt_fish/;          // what goes with its wall · what never goes · what wears the picture of the walls
const RAD = Math.PI / 180, HINGE = [.61, 4.2], WIDE = 110 * RAD;          // the door turns outward around its right side
export function createNolansRoom({ root, H, player }) {
  const parts = createParts(ROOM.high), wall = HOUSE.walls.map(() => parts.add()), roof = parts.add(), floor = parts.add(), shell = parts.add(), here = new T.Group(); here.position.set(HOUSE.at[0], HOUSE.foot, HOUSE.at[1]); here.name = 'nl:room'; root.add(here);
  const lights = L.lamps.map(l => { const p = new T.PointLight(l.color, l.power, l.far, 1.6); p.position.set(...l.at); here.add(p); return { p, ...l }; });          // there from the first picture on, or every paint would be made again
  let left = 1, leaf = null, open = 1, inside = 0, age = 0; const solid = [], quarter = (x, z) => Math.abs(z) > Math.abs(x) ? z < 0 ? 0 : 1 : x < 0 ? 2 : 3, mid = new T.Vector3();
  const show = (g, paint, name) => { const o = new T.Mesh(g, parts.paint(paint)); o.name = name; o.castShadow = o.receiveShadow = true; o.userData.painted = true; here.add(o); solid.push(o); return o; };
  (async () => {
    const load = new T.TextureLoader(), [g, P, ...maps] = await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(FOLDER + 'room.glb'), loadNorth(), ...['roomShell', 'roomThings'].map(n => load.loadAsync(FOLDER + n + '.webp'))]); g.scene.updateMatrixWorld(true);
    const paint = maps.map((map, i) => { map.colorSpace = T.SRGBColorSpace; map.flipY = false; map.anisotropy = 4; const m = toonOf(new T.MeshStandardMaterial({ map, color: L.tint[i], side: T.DoubleSide })); m.name = 'lighthouse room ' + i; return m; }), all = []; g.scene.traverse(o => { if (o.isMesh) { const s = unpack(o); s.computeBoundingBox(); all.push([o.name, s, SHELL.test(o.name) ? 0 : 1]); } });
    const lots = [[], []]; for (const [n, s, i] of all.sort((a, b) => a[1].boundingBox.min.y - b[1].boundingBox.min.y)) { s.boundingBox.getCenter(mid); const id = FLOOR.test(n) ? floor : /^Ceiling/.test(n) ? roof : !i || HANGS.test(n) ? wall[SOUTH.test(n) ? 1 : quarter(mid.x, mid.z)] : parts.thing(s); lots[i].push(parts.tag(s, id)); }
    show(mergeGeometries(lots[0]), paint[0], 'nl:roomShell'); show(mergeGeometries(lots[1]), paint[1], 'nl:roomThings');
    leaf = show(parts.tag(P.shape('Lighthouse:Door').translate(-HINGE[0], -ROOM.up, -HINGE[1]).scale(1.03, 1, 1), wall[1]), P.paint, 'nl:roomDoor'); leaf.position.set(.66, 0, HINGE[1]); leaf.rotation.y = WIDE;
    for (const w of L.windows) here.add(sea(w, wall[w.wall]));
    const doors = HOUSE.doors.map(d => doorLight(HOUSE, d)); here.add(...doors); parts.flush(); dress(HOUSE, { group: here, parts, walls: wall.map(w => [w]), roof: [roof, shell], doors }); here.updateMatrixWorld(true);
  })().catch(e => console.warn('lighthouse room:', e.message)).finally(() => { left = 0; });
  // the sea and the sky behind a window, drawn from where one looks: the line between them stays level and far away, whatever he does
  function sea(w, id) {
    const m = new T.Mesh(new T.CylinderGeometry(L.pane.r, L.pane.r, L.pane.y[1] - L.pane.y[0], 12, 1, true, Math.PI - w.to * RAD, (w.to - w.from) * RAD), new T.ShaderMaterial({ side: T.DoubleSide, toneMapped: false, uniforms: { gone: { get value() { return Math.max(parts.of(id), 1 - parts.of(shell)); /* only while the tower's own stone is gone: from outside it would stand out of it */ }, set value(_) {} }, sky: { value: new T.Color(L.sky[0]) }, top: { value: new T.Color(L.sky[1]) }, near: { value: new T.Color(L.sea[1]) }, far: { value: new T.Color(L.sea[0]) } },
      vertexShader: 'varying vec3 d; void main(){ vec4 w=modelMatrix*vec4(position,1.); d=w.xyz-cameraPosition; gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader: 'varying vec3 d; uniform float gone; uniform vec3 sky,top,near,far; void main(){ if(gone>0.&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<gone) discard; float h=normalize(d).y+.30; vec3 c=h>0.?mix(sky,top,smoothstep(0.,.42,h)):mix(far,near,smoothstep(0.,.30,-h)); gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' }));
    m.position.y = (L.pane.y[0] + L.pane.y[1]) / 2; m.name = 'nl:roomWindow'; m.userData.painted = true; return m;
  }
  return {
    ready: () => !left, group: here, parts,
    // the lighthouse without its door, and without its bare inner walls: the room stands there now
    walls(P) { return ['Tower', 'LeanTo', 'Stairs', 'Rails', 'Balcony'].map(n => n === 'Tower' ? hollow(P.shape('Lighthouse:' + n)) : P.shape('Lighthouse:' + n)); },
    hull: g => parts.tag(g, shell), paint: m => parts.paint(m),
    update(dt, t) {
      const x = player.position.x - HOUSE.at[0], z = player.position.z - HOUSE.at[1], far = Math.hypot(x, z), inn = HOUSE.here() && far < HOUSE.round; age += dt; if (!leaf) return; const near = far < 60 || age < 8; if (solid[0].visible !== near) for (const o of solid) o.visible = near;          // only the shapes, never the group: with two lamps fewer every paint of the island would be built again
      inside += ((inn ? 1 : 0) - inside) * (1 - Math.exp(-dt * 4)); for (const l of lights) l.p.intensity = l.power * (.35 + .65 * inside) * (l.fire ? 1 + .10 * Math.sin(t * 9.1) + .07 * Math.sin(t * 14.3 + 1) : 1);
      const on = !inn || HOUSE.walls[1].at - z < DOORS.inside && Math.abs(x) < .65 + DOORS.side, was = open; open = Math.min(1, Math.max(0, open + (on ? dt * DOORS.open : -dt * DOORS.shut))); if (open !== was) leaf.rotation.y = WIDE * open * open * (3 - 2 * open);          // the owner, Dec 29: an open door = one can go in, and it shuts behind him
    },
  };
}
// a tower without the faces of its inside: they stood in front of the room's walls
function hollow(g) { const p = g.attributes.position, I = g.index.array, out = [], inn = i => p.getY(i) > -.05 && p.getY(i) < 4.75 && Math.hypot(p.getX(i), p.getZ(i)) < 4; for (let k = 0; k < I.length; k += 3) if (!(inn(I[k]) && inn(I[k + 1]) && inn(I[k + 2]))) out.push(I[k], I[k + 1], I[k + 2]); g.setIndex(out); return g; }
