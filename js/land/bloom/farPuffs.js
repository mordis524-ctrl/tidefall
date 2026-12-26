// SPEED (switch `lightLand`): the far dandelions and poppies, drawn with a tenth of their triangles, and only those that are in the picture.
//   stalk     from about 30 m on a flat band that turns to the camera, shaded like a round one
//   gold      the yellow flower as one painted picture on a flat dome. The picture is taken from the real flower while the game loads, so the colors are the same
//   poppy     a simple cup of eight petals
// Nothing pops: over a few meters both kinds are drawn, one dot for the one, the next dot for the other (`fade`). Used by js/land/bloom/puffs.js.
import * as THREE from 'three';
import { behindHill } from '../behind.js';

export const FAR = { near: 27, tall: .8, soft: 4, flat: 40, flatSoft: 7 };          // meters: the full shape up to near + tall x height, then the simple one; the picture from flat x radius on
export const nearEnd = p => FAR.near + FAR.tall * p.h, flatFrom = p => Math.max(nearEnd(p) + FAR.soft + 2, FAR.flat * p.R);
const TAU = Math.PI * 2;

// `out` / `in`: 'near' = the change from full to simple, 'flat' = from simple to the picture
const LINE = { near: ['tfN', 'tfN+' + FAR.soft.toFixed(1)], flat: ['tfP', 'tfP+' + FAR.flatSoft.toFixed(1)] };
export function fade(m, id, { from, to }) {
  const prior = m.onBeforeCompile, key = m.customProgramCacheKey(); m.customProgramCacheKey = () => key + '-fade' + id;
  m.onBeforeCompile = (sh, r) => { prior.call(m, sh, r); const end = sh.vertexShader.lastIndexOf('}');
    sh.vertexShader = 'varying vec2 tfFade;\n' + sh.vertexShader.slice(0, end) + `{ float tfN=${FAR.near.toFixed(1)}+${FAR.tall.toFixed(2)}*stem.w,tfP=max(tfN+${(FAR.soft + 2).toFixed(1)},${FAR.flat.toFixed(1)}*head.x),tfD=distance(cameraPosition.xz,(modelMatrix*vec4(stem.xyz,1.)).xz); tfFade=vec2(${from ? `smoothstep(${LINE[from]},tfD)` : '1.'},${to ? `smoothstep(${LINE[to]},tfD)` : '0.'}); }\n}`;
    sh.fragmentShader = 'varying vec2 tfFade;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n{ float tfG=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))); if(tfG>=tfFade.x||tfG<tfFade.y) discard; }').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=clamp(diffuseColor.rgb,0.,1.6);'); /* at the rim of a thin shape a smoothed edge can guess a color beyond black: those were the single dark and red dots in far meadows */ }; return m;
}
// ---------- the stalk as a band: x = -1 or 1, y = 0 at the ground and 1 under the head ----------
export function bandShape(tint, rings = 5) {
  const pos = [], col = [], own = [], idx = []; for (let i = 0; i <= rings; i++) { const t = (i / rings) ** 1.35, k = 1.25 - .55 * t + .9 * Math.exp(-t * 26), c = tint(t); for (const s of [-1, 1]) { pos.push(s * k, t, 0); col.push(c.r, c.g, c.b); own.push(0, 0); } if (i < rings) { const o = i * 2; idx.push(o, o + 1, o + 3, o, o + 3, o + 2); } }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('own', new THREE.Float32BufferAttribute(own, 2)); g.setIndex(idx); return g;
}
// which way it turns. The light falls on it as on a round stalk: at its rims the surface looks to the side, in the middle to the camera
export const BAND = { normal: 'vec2 tfTo=normalize(cameraPosition.xz-(modelMatrix*vec4(stem.xyz,1.)).xz); vec3 objectNormal=normalize(vec3(tfTo.x,0.,tfTo.y)*.6+vec3(tfTo.y,0.,-tfTo.x)*sign(position.x));',
  place: 'vec3(tfTo.y*position.x+tfTo.x*.8*abs(position.x),0.,-tfTo.x*position.x+tfTo.y*.8*abs(position.x))*thick' }          // a little toward the camera, where the front of a round one is;
// ---------- the yellow flower as a picture ----------
const WIDE = 1.12;
export function flowerPicture(renderer, geometry, back) {
  const S = 256, rt = new THREE.WebGLRenderTarget(S, S, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, samples: 4 }); rt.texture.anisotropy = 4;
  const plain = new THREE.BufferGeometry(); for (const k of ['position', 'color']) plain.setAttribute(k, geometry.attributes[k]); plain.setIndex(geometry.index); const m = new THREE.Mesh(plain, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false, fog: false })), scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-WIDE, WIDE, WIDE, -WIDE, .1, 10); m.frustumCulled = false; scene.add(m); cam.position.set(0, 5, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0);
  const was = { rt: renderer.getRenderTarget(), c: renderer.getClearColor(new THREE.Color()), a: renderer.getClearAlpha(), auto: renderer.shadowMap.autoUpdate }; renderer.shadowMap.autoUpdate = false; renderer.setClearColor(back, 0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(was.rt); renderer.setClearColor(was.c, was.a); renderer.shadowMap.autoUpdate = was.auto; m.material.dispose(); return rt.texture;
}
export function domeShape(sides = 8) {          // the flower's own flat dome, seen from every side the same
  const R = [[0, .36], [.60, .30], [WIDE, -.13]], pos = [], uv = [], idx = [], v = (r, y, a) => { const x = Math.cos(a) * r, z = Math.sin(a) * r; pos.push(x, y, z); uv.push(.5 + x / WIDE / 2, .5 - z / WIDE / 2); };
  v(...R[0], 0); const k = 1 / Math.cos(Math.PI / sides); for (const [r, y] of R.slice(1)) for (let i = 0; i < sides; i++) v(r === WIDE ? r * k : r, y, i / sides * TAU); for (let i = 0; i < sides; i++) { const j = (i + 1) % sides; idx.push(0, 1 + j, 1 + i, 1 + i, 1 + j, 1 + sides + i, 1 + j, 1 + sides + j, 1 + sides + i); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(pos.length).fill(1), 3)); g.setIndex(idx); return g;
}
// ---------- who is in the picture ----------
const SHARE = 14, SURE = 45, EDGE = .05;          // a 14th of them is asked for hills in every picture · nearer than this nobody is left out for a hill · room at the rim of the picture for the turn until the next look
export function createSight(H, all) {
  const under = behindHill(H), L = new THREE.Vector3(), R = new THREE.Vector3(), U = new THREE.Vector3(), E = new THREE.Vector3(); let tx = 1, ty = 1, fov = 0, turn = 0, changed = false, base = 0;
  const off = (dx, dy, dz, r) => { const f = dx * L.x + dy * L.y + dz * L.z, a = dx * R.x + dy * R.y + dz * R.z, b = dx * U.x + dy * U.y + dz * U.z, sx = f * tx + r * (1 + tx), sy = f * ty + r * (1 + ty); return (a > sx ? 1 : 0) | (a < -sx ? 2 : 0) | (b > sy ? 4 : 0) | (b < -sy ? 8 : 0) | (f < -r ? 16 : 0); };          // which sides of the picture it lies outside of
  return {
    get changed() { const c = changed; changed = false; return c; },
    // hills, a few plants in every picture
    ask(cam, up) { base = up; if (Math.abs(cam.fov - fov) > .6) { fov = cam.fov; changed = true; } const ex = cam.position.x, ey = cam.position.y - up, ez = cam.position.z; for (let i = turn; i < all.length; i += SHARE) { const p = all[i], x = p.x + p.bx, z = p.z + p.bz, dx = x - ex, dz = z - ez, d = Math.hypot(dx, dz), y = p.y + p.h + p.R * 1.2; let gone = false; if (d > SURE + p.R) { const sx = -dz / d * p.R * 1.2, sz = dx / d * p.R * 1.2; gone = under(ex, ey, ez, x, y, z, 1) && under(ex, ey, ez, x + sx, y, z + sz, 1) && under(ex, ey, ez, x - sx, y, z - sz, 1); } if (gone !== !!p.gone) { p.gone = gone; changed = true; } } turn = (turn + 1) % SHARE; },
    // where the camera looks now
    look(cam) { E.copy(cam.position); const m = cam.matrixWorld.elements; R.set(m[0], m[1], m[2]); U.set(m[4], m[5], m[6]); L.set(-m[8], -m[9], -m[10]); ty = Math.tan(cam.fov * Math.PI / 360) / cam.zoom + EDGE; tx = (ty - EDGE) * cam.aspect + EDGE; },
    head: p => !p.gone && !off(p.x + p.bx + (p.push || 0) - E.x, p.y + p.h + base - E.y, p.z + p.bz - E.z, p.R * 1.5 + .6),
    // stalk and flower: outside only when both ends lie beyond the same side
    whole: p => !p.gone && !(off(p.x - E.x, p.y + base - E.y, p.z - E.z, .8) & off(p.x + p.bx + (p.push || 0) - E.x, p.y + p.h + base - E.y, p.z + p.bz - E.z, p.R * 1.2 + .8)),
  };
}
