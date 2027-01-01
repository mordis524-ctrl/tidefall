// ORISON in the sky (switch `newOrison`). His numbers: js/data/land/newvale/orison.js. The model and its bones: tools/atelier/orison/build.py (no bone is turned at rest: x = nose down, y = to his left, z = left side up).
// Everything he does is worked out from the clock alone, so two players see the same. His shadow is drawn by the ground itself (tfGiant in js/land/newvale/shade.js): no second picture of him, no texture.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ORISON as O } from '../../data/land/newvale/orison.js';
import { shadeUniforms } from '../bloom/shade.js';

const RAD = Math.PI / 180, TAU = Math.PI * 2, SIZE = O.wide / O.span, FILES = new URL('../../../assets/models/blender/newvale/', import.meta.url).href;
const dice = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); }, ease = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// one beat, s from 0 to 1: slowly up, hard down, a little past and back to the glide. In shares of up and down
const wing = s => s <= 0 || s >= 1 ? 0 : s < .40 ? O.beat.up * ease(0, .40, s) : s < .66 ? O.beat.up - (O.beat.up + O.beat.down) * ease(.40, .66, s) : -O.beat.down * (1 - ease(.66, .94, s)) + 2.4 * Math.sin((s - .66) / .34 * Math.PI) ** 2;
const sumBeats = (t, f) => { const B = O.beat, n = Math.floor(t / B.every); let v = 0; for (let i = n - 1; i <= n; i++) v += f(t - i * B.every - dice(i) * B.shift); return v; };
const beat = t => sumBeats(t, s => wing(s / O.beat.long)), heave = t => sumBeats(t, s => O.beat.heave * ease(O.beat.long * .42, O.beat.long * .80, s) * (1 - ease(O.beat.long * .9, O.beat.every * .95, s)));

/** Where he is at a moment: place, which way he looks, how steep. R = a round (data). */
export function onRound(R, t) {
  const a = R.start * RAD + t / R.seconds * TAU, h = a - R.high * RAD, lift = heave(t);          // 0 = north, on to the east: seen from above he turns right, toward the built wing
  return { x: R.at[0] + Math.sin(a) * R.r, y: R.y + R.tilt * Math.cos(h) + lift, z: R.at[1] - Math.cos(a) * R.r, yaw: Math.PI / 2 - a, climb: -R.tilt * Math.sin(h) / R.r };
}
/** Everything that turns on him at a moment, in degrees. eye = [to his left, down] to whoever looks up at him, or null */
export function pose(t, eye = null) {
  const b = beat(t), soon = beat(t - .38), late = beat(t - O.beat.late), later = beat(t - O.beat.late - .25), up = heave(t) - heave(t - .9), idle = Math.sin(t * .37), L = O.look, n = Math.floor(t / L.every), s = t - n * L.every - 3, see = ease(0, L.turn, s) * (1 - ease(L.long - L.turn, L.long, s));
  const [left, down] = eye || [-28, 26], side = see * Math.max(-L.side, Math.min(L.side, left)) + (1 - see) * 5 * Math.sin(t * .23), nod = see * Math.max(8, Math.min(L.down, down)) + 2.2 * Math.sin(t * .41 + 1) - up * 1.2, wind = k => Math.sin(t * k[0] + k[1]) * .7 + Math.sin(t * k[0] * 1.9 + k[1] * 3) * .3, leg = (k, m) => [O.legs * (.9 + wind(k)) + up * 2.2 * m, 0, 2.2 * wind([k[0] * .7, k[1] + 2])], ear = (k, q) => [O.ears * (.8 + .7 * wind(k)) + up * 2 - nod * .72 /* they hang straight down, also when he looks down */, 0, side * .16 + q * (4 + O.ears * .5 * wind([k[0] * .8, k[1] + 1]) + Math.max(0, -up) * 2)];
  return {
    lean: O.lean + O.leanMore * idle + (b - late) * .10, nose: b * .05,
    neck: [nod * .42, side * .42, 0], head: [nod * .58, side * .58, side * -.16], earL: ear([1.25, 0], 1), earR: ear([1.17, 2.1], -1),
    tail: [5 + up * 1.6, O.tail * wind([.52, 0]), 0], tail2: [4, O.tail * 1.2 * wind([.52, -.9]), 0], legFL: leg([.83, 0], 1), legFR: leg([.79, 1.7], 1.1), legBL: leg([.71, 3.1], 1.3), legBR: leg([.74, 4.4], 1.2),
    // the real wing: every part follows the one before it. The built one: later, less far, and hardly any bend
    wing1: [-b * .10, 0, 1.6 * idle + b * .78], wing2: [-b * .06, 0, 1.3 * Math.sin(t * .37 - .5) + soon * .42 + (soon - b) * .32], wing3: [0, 0, 1.8 * Math.sin(t * .37 - 1) + soon * .22 + (later - b) * .42],
    mast: [0, 0, -(O.beat.stiff * late + .5 * idle)], fan: [0, 0, -(later * .10 + (later - late) * .10)],
  };
}

export function createOrison({ root, clock, sun, round = O.round, shade = true }) {
  const group = new THREE.Group(), C = O.colors, U = { t: clock, oSun: sun, thru: { value: new THREE.Color(C.through) }, bounce: { value: new THREE.Color(C.bounce) }, oK: { value: new THREE.Vector3(O.glow, O.cloth, O.fill) } }, bones = {}, rest = {}; let there = false;
  group.name = 'nv:orison'; group.rotation.order = 'YXZ'; group.scale.setScalar(SIZE); root.add(group);
  new GLTFLoader().load(FILES + O.file, ({ scene: S }) => {
    let skin = null; S.traverse(o => { if (o.isSkinnedMesh) skin = o; if (o.isBone) { bones[o.name] = o; rest[o.name] = o.position.clone(); } }); const from = skin.material;
    const m = new THREE.MeshLambertMaterial({ map: from.map, normalMap: from.normalMap, color: C.tint, side: THREE.DoubleSide, forceSinglePass: true }); m.map.anisotropy = 4; m.customProgramCacheKey = () => 'tf-orison'; skin.geometry.setAttribute('fx', skin.geometry.attributes.color); skin.geometry.deleteAttribute('color');
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = 'attribute vec4 fx; uniform float t; varying vec4 vFx; varying vec3 vWn;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vFx=fx; transformed.y+=fx.r*${O.flutter.toFixed(4)}*(sin(t*5.1+position.x*70.+position.z*38.)+.6*sin(t*8.3-position.x*41.+position.z*90.))+fx.b*fx.b*${O.ripple.toFixed(4)}*(sin(t*1.9-fx.b*3.4+position.x*9.)+.35*sin(t*3.7-fx.b*6.+position.x*21.));`)
        .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\n vWn=inverseTransformDirection(transformedNormal,viewMatrix);');
      sh.fragmentShader = 'uniform vec3 oSun,thru,bounce,oK; varying vec4 vFx; varying vec3 vWn;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 wn=normalize(vWn)*(gl_FrontFacing?1.:-1.); float back=clamp(-dot(wn,oSun)*1.5+.15,0.,1.); vec3 pic=diffuseColor.rgb; float skin=vFx.g*oK.x+vFx.r*oK.y;          // the sun stands behind the skin one looks at: it glows like a leaf, its veins stay dark
          totalEmissiveRadiance+=pic*sqrt(pic+.02)*mix(vec3(1.),thru*1.5,vFx.g*.6)*back*skin*1.7; totalEmissiveRadiance+=pic*bounce*oK.z*(.5-.5*wn.y); }`);
    };
    skin.material = m; skin.castShadow = skin.receiveShadow = false; skin.userData.painted = true; skin.frustumCulled = false; S.position.set(-O.middle[0], -O.middle[1], -O.middle[2]); S.traverse(o => o.userData.painted = true); group.add(S);
    skin.boundingSphere = new THREE.Sphere(new THREE.Vector3(...O.middle), .62); skin.onAfterRender = () => { skin.frustumCulled = true; skin.onAfterRender = () => {}; }; there = true;          // drawn once behind the loading screen, after that only when he is in the picture
  }, undefined, e => { console.warn('orison', e); there = true; });
  const eye = [0, 0], to = new THREE.Vector3(), S = shadeUniforms.shO.value, D = shadeUniforms.shOd.value, hide = () => { shadeUniforms.shOk.value = 0; }; hide();
  const shift = +new URLSearchParams(location.search).get('orisonAt') || 0; let turn = shift > 0 ? 40 : 0;          // only for links to look at him (&orisonAt=30): how many seconds he is ahead on his round, and the camera turns to him once, when the game begins
  return { shift, group, ready: () => there, hide, shadow: on => { shade = on; if (!on) hide(); }, frame(cam, t = clock.value + this.shift) {
    const p = onRound(round, t), yaw = p.yaw; group.position.set(p.x, p.y, p.z);
    // whoever looks up at him: how far to his left and how far down
    root.worldToLocal(to.copy(cam.position)).sub(group.position); const side = Math.atan2(to.x, to.z) - yaw; eye[0] = Math.atan2(Math.sin(side), Math.cos(side)) / RAD; eye[1] = -Math.atan2(to.y, Math.hypot(to.x, to.z)) / RAD;
    if (turn && globalThis.tfOpen?.playing && !--turn) { tfOpen.rig.look(Math.atan2(-to.x, to.z) / RAD, -Math.max(2, Math.min(24, eye[1] - 9))); tfOpen.rig.reset(); }
    const q = pose(t, Math.abs(eye[0]) < 100 ? eye : null); group.rotation.set(-Math.atan(p.climb) * .8 + q.nose * RAD, yaw, q.lean * RAD);
    for (const k in bones) if (q[k]) bones[k].rotation.set(q[k][0] * RAD, q[k][1] * RAD, q[k][2] * RAD);
    if (shade) { S.set(p.x, p.y, p.z, 1 / SIZE); D.set(Math.sin(yaw), Math.cos(yaw), q.wing1[2] * RAD, -q.mast[2] * RAD); shadeUniforms.shOk.value = O.shadow.k; }
  } };
}
