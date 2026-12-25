// HILLS THAT GET OUT OF THE WAY (switch `softHills`). Where the land itself stands between the camera and the hero, a round place in it turns to a thin
// mist: one still sees that a hill is there (the owner, Dec 25: "super faded, so they're still there"), and behind it the hero and the ground around him.
// How: the land is drawn whole with a soft hole in it, and a second, thin picture of the same hill is laid into the hole. No dots, no popping: every
// spot decides for itself, out of the real heights, whether open ground is hidden behind it, and the hole opens and closes in a third of a second.
// What may be looked through may be clicked through: lift.js asks `through` (a click on the mist reaches the ground behind it).
// Bosses, enemies, the tall dandelions and everything north of him are never touched. Where it is needed: node tools/land/blocked.mjs bloomland
import * as THREE from 'three';
import { VEIL } from '../../data/land/bloomVeil.js';

const WANT = VEIL.around, sat = v => Math.min(1, Math.max(0, v)), smooth = (a, b, v) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const VEIL_GLSL = `
uniform highp sampler2D vlH; uniform vec4 vlA,vlP,vlS; uniform vec3 vlC;
float vlAt(vec2 w){ return textureLod(vlH,((w-vlA.xy)*vlA.z+.5)/vlS.xy,0.).r; }
// how much of a spot on a hill gives way, 0..1. at = its place in the picture. vlA = corner, 1/step, how high the picture's zero lies. vlP = the hero, how far open. vlC = the camera
float tfVeil(vec3 at){
  if(vlP.w<.004||at.y<vlP.y+.75||at.z<vlP.z-.4) return 0.;
  vec3 d=at-vlC; if(d.y>-.01) return 0.; vec3 p=vlC+d*((vlP.y+.25-vlC.y)/d.y);          // where the line of sight would meet the ground he stands on
  float w=1.-smoothstep(vlS.z*.42,vlS.z,length((p.xz-vlP.xz)*vec2(.86,1.)+vec2(0.,.7))/max(.05,vlP.w)); if(w<=0.) return 0.;
  vec3 s=p-at; float L=length(s),t0=min(.8,1.5/max(L,.01)),open=0.;
  for(int i=0;i<5;i++){ vec3 q=at+s*mix(t0,1.,float(i)*.25); open=max(open,smoothstep(.05,.5,q.y-(vlAt(q.xz)-vlA.w))); }          // does it come out into the open again behind the hill?
  return w*open*smoothstep(vlP.y+.75,vlP.y+1.7,at.y)*smoothstep(vlP.z-.4,vlP.z+.8,at.z);
}`;

export function createVeil({ H, lift, player, camera, root, land, soil, views = () => null }) {
  const data = new Uint16Array(H.nx * H.nz); for (let k = 0; k < data.length; k++) data[k] = THREE.DataUtils.toHalfFloat(H.ground[k]);
  const map = new THREE.DataTexture(data, H.nx, H.nz, THREE.RedFormat, THREE.HalfFloatType); map.minFilter = map.magFilter = THREE.LinearFilter; map.generateMipmaps = false; map.needsUpdate = true;
  const U = { vlH: { value: map }, vlA: { value: new THREE.Vector4(H.x0, H.z0, 1 / H.step, 0) }, vlP: { value: new THREE.Vector4(0, 0, 0, 0) }, vlS: { value: new THREE.Vector3(H.nx, H.nz, VEIL.radius) }, vlC: { value: new THREE.Vector3() } };
  // the floor inside a hill: only where the ground really lies higher, so from outside the hill always covers it
  const [x0, z0, x1, z1] = land.bounds, F = VEIL.floor, fm = new THREE.MeshBasicMaterial({ toneMapped: false }); fm.customProgramCacheKey = () => 'tf-veil-floor';
  fm.onBeforeCompile = sh => { Object.assign(sh.uniforms, U, { soil: { value: soil }, field: { value: new THREE.Vector4(x0, z0, x1 - x0, z1 - z0) }, deepC: { value: new THREE.Color(F.deep) }, light: { value: F.light } });
    sh.vertexShader = 'varying vec3 vlW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvlW=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = 'varying vec3 vlW; uniform sampler2D soil; uniform vec4 field; uniform vec3 deepC; uniform float light;' + VEIL_GLSL + sh.fragmentShader.replace('#include <map_fragment>', `
      float up=vlAt(vlW.xz)-vlA.w-vlW.y; if(up<.12) discard; vec2 sq=(vlW.xz-field.xy)/field.zw; vec3 g=textureLod(soil,vec2(sq.x,1.-sq.y),2.5).rgb;
      diffuseColor.rgb=mix(g*light,deepC,max(smoothstep(.2,6.,up)*.9,smoothstep(8.,26.,length(vlW.xz-vlP.xz)))*smoothstep(0.,1.2,up));`); };
  const floor = new THREE.Mesh(new THREE.CircleGeometry(F.reach, 40).rotateX(-Math.PI / 2), fm); floor.userData.painted = true; floor.frustumCulled = false; floor.name = 'veilFloor'; root.add(floor);
  const twins = [], known = new Set(); let open = 0, goal = 0, wait = 0, frames = 0;

  // part: 'hole' = the hill itself, 'mist' = the thin picture in the hole
  function paint(m, part) {
    const prior = m.onBeforeCompile, key = m.customProgramCacheKey(), mist = part === 'mist'; m.customProgramCacheKey = () => key + '-veil-' + part;
    if (mist) { m.transparent = true; m.depthWrite = false; }
    m.onBeforeCompile = (sh, r) => {
      prior.call(m, sh, r); Object.assign(sh.uniforms, U, { vlThin: { value: VEIL.mist } });
      sh.vertexShader = 'varying vec3 vlW;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 vlw=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          vlw=instanceMatrix*vlw;
        #endif
        vlW=(modelMatrix*vlw).xyz; }`);
      sh.fragmentShader = 'varying vec3 vlW; uniform float vlThin;' + VEIL_GLSL + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        float vlK=tfVeil(vlW); if(${mist ? 'vlK<=.01' : 'vlK>.01'}) discard;`);
      if (mist) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a=mix(1.,vlThin,vlK);');
    };
    return m;
  }
  // a second picture of something that stands still. near() = is it worth drawing now
  function twin(of, mist, near = () => true) {
    const o = of.isInstancedMesh ? new THREE.InstancedMesh(of.geometry, mist, 0) : new THREE.Mesh(of.geometry, mist);
    if (of.isInstancedMesh) { o.instanceMatrix = of.instanceMatrix; o.count = of.count; }
    o.receiveShadow = of.receiveShadow; o.userData.painted = true; o.matrixAutoUpdate = false; o.frustumCulled = false; o.renderOrder = 3; o.name = 'mist'; root.add(o); const kind = mist.customProgramCacheKey(); twins.push({ o, of, near, first: known.has(kind) ? 9 : 0 }); known.add(kind); return o;
  }
  function drop(o) { const i = twins.findIndex(t => t.o === o); if (i < 0) return; twins.splice(i, 1); o.removeFromParent(); o.material.dispose(); }

  // ---- the same rule for the mouse, and for how far it opens ----
  const over = (x, y, z, cx, cy, cz) => { for (let n = 1; n < 22; n++) { const t = n / 22, px = cx + (x - cx) * t, pz = cz + (z - cz) * t; if (H.groundAt(px, pz) > cy + (y - cy) * t + .03) return true; } return false; };
  function needed() {                     // how much of the hero and of the ground close to him is hidden, 0..1
    const x = player.position.x, z = player.position.z, y = lift.heroY, c = camera.position, cy = c.y + lift.base; if (over(x, y + 1.0, z, c.x, cy, c.z) || over(x, y + .2, z, c.x, cy, c.z)) return 1;
    let hid = 0; for (let i = 0; i < 16; i++) { const a = i * .3927, r = i % 2 ? WANT : WANT * .55, u = x + Math.sin(a) * r, w = z + Math.cos(a) * r, g = H.groundAt(u, w); if (Math.abs(g - y) < 2.2 && over(u, g + .3, w, c.x, cy, c.z)) hid++; } return sat((hid - 1) / 4);
  }
  const p = new THREE.Vector3(), d = new THREE.Vector3(), q = new THREE.Vector3();
  // at = a spot on the land in true heights. Would it be mist in the picture?
  function amount(at) {
    const P = U.vlP.value, base = lift.base, C = camera.position, y = at.y - base; if (P.w < .05 || y < P.y + .75 || at.z < P.z - .4) return 0;
    d.set(at.x, y, at.z).sub(C); if (d.y > -.01) return 0; p.copy(C).addScaledVector(d, (P.y + .25 - C.y) / d.y);
    const far = Math.hypot((p.x - P.x) * .86, p.z - P.z + .7) / Math.max(.05, P.w), w = 1 - smooth(VEIL.radius * .42, VEIL.radius, far); if (w <= 0) return 0;
    const L = Math.hypot(p.x - at.x, p.y - y, p.z - at.z), t0 = Math.min(.8, 1.5 / Math.max(L, .01)); let free = 0;
    for (let i = 0; i < 5; i++) { const t = t0 + (1 - t0) * i / 4; q.set(at.x + (p.x - at.x) * t, y + (p.y - y) * t, at.z + (p.z - at.z) * t); free = Math.max(free, smooth(.05, .5, q.y - (H.groundAt(q.x, q.z) - base))); }
    return w * free * smooth(P.y + .75, P.y + 1.7, y) * smooth(P.z - .4, P.z + .8, at.z);
  }
  lift.through = at => amount(at) > .4;
  return {
    paint, twin, drop, uniforms: U, amount, get open() { return open; }, warm: () => [],
    frame(cam, dt = 0) {
      frames++; const wide = views()?.far || 0; if ((wait -= dt) <= 0) { wait = .08; goal = needed(); }
      const to = wide > .02 ? 0 : goal; open += (to - open) * (1 - Math.exp(-dt * (to > open ? VEIL.opens : VEIL.closes))); if (open < .004 && !to) open = 0;
      U.vlA.value.w = lift.base; U.vlC.value.copy(cam.position); U.vlP.value.set(player.position.x, lift.heroY - lift.base, player.position.z, open);
      const inside = cam.position.y + lift.base < H.groundAt(cam.position.x, cam.position.z) + 1.5; floor.visible = frames < 12 || (inside && wide < .02); floor.position.set(player.position.x, lift.heroY - .03, player.position.z);
      for (const t of twins) t.o.visible = t.first++ < 8 || (open > .01 && t.near(player.position));          // the first pictures, behind the loading screen, build its programs (one of each kind is enough)
    },
  };
}
