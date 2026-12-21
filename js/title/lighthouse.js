// TITLE LIGHTHOUSE (Dec 20, owner): a hand-built lighthouse on its own rock island, the title screen's second hero piece
// beside the keep. Cream and coral striped tower on a stone plinth, a railed gallery, a glass lamp room with a warm lamp,
// a copper dome with a finial, lit windows and a keeper's cottage. Its beam (two soft cones) sweeps slowly over the sea
// and the dusk sky, flaring when it swings toward the camera, and its light shimmers on the water below.
//   const lh = makeLighthouse({ x, z, top });   scene.add(lh.group);   lh.update(t, cam) every frame
//   lh.live = objects that move (keep them out of the title's bake)
import * as THREE from 'three';
import { outline } from '../core.js';
import { soft, U, noiseGLSL } from './titleArt.js';

const H = 15;                 // tower height above the plinth
const STRIPES = ['#f6ead6', '#cf4a3f'];

function stripeTexture() {
  const c = document.createElement('canvas'); c.width = 16; c.height = 256; const g = c.getContext('2d');
  const bands = 7;            // cream / coral bands from the bottom up
  for (let i = 0; i < bands; i++) {
    g.fillStyle = STRIPES[i % 2]; g.fillRect(0, 256 - (i + 1) * 256 / bands, 16, 256 / bands + 1);
  }
  // a painted, slightly weathered look: soft darker lower edge on every band
  for (let i = 1; i < bands; i++) { const y = 256 - i * 256 / bands; const gr = g.createLinearGradient(0, y - 6, 0, y); gr.addColorStop(0, 'rgba(60,20,30,0)'); gr.addColorStop(1, 'rgba(60,20,30,.18)'); g.fillStyle = gr; g.fillRect(0, y - 6, 16, 6); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
}

const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: .8, ...extra });

export function makeLighthouse({ x, z, top = 0, yaw = 0, scale = 1, sea = null, look = null }) {   // sea = the sea's beam uniforms (glint on the water); look = NIGHT.lighthouse (?night)
  const L = look || {}, rgb = (v, d) => new THREE.Color(...(v || d));
  const group = new THREE.Group(); group.position.set(x, top, z); group.rotation.y = yaw; group.scale.setScalar(scale);
  const stone = mat('#7d6a86'), stoneDark = mat('#5a4a66'), copper = mat('#2f8f86'), iron = mat('#2a2236'), cream = mat('#f1e4cc');
  const add = (geo, m, px = 0, py = 0, pz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.castShadow = true; o.receiveShadow = true; group.add(o); return o; };

  // ---- stone plinth with a door and steps
  add(new THREE.CylinderGeometry(2.55, 2.85, 1.5, 12), stone, 0, .75, 0);
  add(new THREE.CylinderGeometry(2.7, 2.7, .22, 12), stoneDark, 0, 1.55, 0);
  for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(1.5, .22, .5), stone, 0, .11 + i * .22, 3.1 - i * .3);

  // ---- the striped tower (a lathe, gently tapered, with a slight waist like a painted toy)
  const prof = [];
  for (let i = 0; i <= 16; i++) { const k = i / 16; prof.push(new THREE.Vector2(2.15 - k * .75 + Math.sin(k * Math.PI) * .06, 1.66 + k * H)); }
  const tower = add(new THREE.LatheGeometry(prof, 28), mat('#ffffff', { map: stripeTexture() }), 0, 0, 0);
  tower.geometry.computeVertexNormals();
  // door + lit windows facing the sea (+z) and a little to the side
  add(new THREE.BoxGeometry(.9, 1.5, .2), iron, 0, 2.4, 2.05).rotation.x = -.04;
  add(new THREE.CylinderGeometry(.45, .45, .2, 12, 1, false, 0, Math.PI), iron, 0, 3.15, 2.05).rotation.x = Math.PI / 2;
  const glow = new THREE.MeshBasicMaterial({ color: rgb(L.windows, [2.6, 1.7, .75]), toneMapped: false });
  const windows = [[5.4, .25], [9.2, -.55], [12.6, .4]];
  for (const [y, a] of windows) {
    const r = 2.15 - (y - 1.66) / H * .75 + .02, w = add(new THREE.BoxGeometry(.42, .7, .12), glow, Math.sin(a) * r, y, Math.cos(a) * r); w.rotation.y = a;
    const f = add(new THREE.BoxGeometry(.6, .86, .1), iron, Math.sin(a) * (r - .03), y, Math.cos(a) * (r - .03)); f.rotation.y = a;
  }

  // ---- gallery: a wide ring with a railing
  const gy = 1.66 + H;
  add(new THREE.CylinderGeometry(2.25, 1.55, .5, 24), stoneDark, 0, gy - .15, 0);
  add(new THREE.CylinderGeometry(2.3, 2.3, .14, 24), stone, 0, gy + .12, 0);
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; add(new THREE.CylinderGeometry(.04, .04, .85, 5), iron, Math.cos(a) * 2.18, gy + .6, Math.sin(a) * 2.18); }
  add(new THREE.TorusGeometry(2.18, .06, 6, 40).rotateX(Math.PI / 2), iron, 0, gy + 1.02, 0);
  add(new THREE.TorusGeometry(2.18, .035, 6, 40).rotateX(Math.PI / 2), iron, 0, gy + .62, 0);

  // ---- lamp room: glass, mullions, the lamp
  const ly = gy + .2, LH = 2.3;
  add(new THREE.CylinderGeometry(1.25, 1.25, .35, 16), cream, 0, ly + .18, 0);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, LH, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: rgb(L.glass, [1.9, 1.45, .8]), transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
  glass.position.y = ly + .35 + LH / 2; group.add(glass);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(new THREE.BoxGeometry(.09, LH, .09), iron, Math.cos(a) * 1.14, ly + .35 + LH / 2, Math.sin(a) * 1.14); }
  const lampY = ly + .35 + LH * .5;
  const lamp = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft(), color: rgb(L.lamp, [3, 2.3, 1.2]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }));
  lamp.position.set(0, lampY, 0); lamp.scale.setScalar(2.4); group.add(lamp);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft(), color: rgb(L.halo, [1.6, 1.05, .45]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .5, toneMapped: false }));
  halo.position.copy(lamp.position); halo.scale.setScalar(9); group.add(halo);

  // ---- dome, vent and finial
  const dy = ly + .35 + LH;
  add(new THREE.CylinderGeometry(1.45, 1.3, .25, 16), copper, 0, dy + .1, 0);
  add(new THREE.SphereGeometry(1.35, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), copper, 0, dy + .2, 0).scale.y = .85;
  add(new THREE.CylinderGeometry(.22, .3, .5, 8), copper, 0, dy + 1.35, 0);
  add(new THREE.SphereGeometry(.24, 10, 8), mat('#e8b85a', { emissive: '#3a2406' }), 0, dy + 1.75, 0);
  add(new THREE.CylinderGeometry(.03, .03, .9, 4), iron, 0, dy + 2.2, 0);

  // ---- keeper's cottage beside the tower, one window lit
  const cot = new THREE.Group(); cot.position.set(-3.6, 0, .6); cot.rotation.y = .5; group.add(cot);
  const cAdd = (geo, m, px, py, pz) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.castShadow = true; cot.add(o); return o; };
  cAdd(new THREE.BoxGeometry(2.4, 1.6, 1.8), cream, 0, .8, 0);
  const roof = new THREE.CylinderGeometry(0, 1.55, 1.1, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(1.15, 1, .85);
  cAdd(roof, mat('#3b7f86'), 0, 2.15, 0);
  cAdd(new THREE.BoxGeometry(.25, .9, .25), stoneDark, .7, 2.3, -.2);
  cAdd(new THREE.BoxGeometry(.5, .45, .06), glow, .5, .95, .92);
  cAdd(new THREE.BoxGeometry(.45, .9, .06), iron, -.55, .45, .92);

  outline(group, .045);

  // ---- the beam: two soft cones that sweep round, fading out with distance and at their edges
  const beamMat = new THREE.ShaderMaterial({
    uniforms: { k: { value: 1 }, bCol: { value: rgb(L.beam, [1.0, .82, .5]) }, time: U.time }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying float vA;varying vec3 vN;varying vec3 vV;varying vec3 vW;void main(){vA=uv.y;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
    // guarded: a zero-length normal near the apex gave NaN, which the title's bloom smeared into big black blocks
    fragmentShader: `uniform float k,time;uniform vec3 bCol;varying float vA;varying vec3 vN;varying vec3 vV;varying vec3 vW;${L.haze ? noiseGLSL : ''}void main(){float along=clamp(vA,0.0,1.0);
      vec3 nn=vN/max(length(vN),1e-4),vv=vV/max(length(vV),1e-4);float edge=pow(min(abs(dot(nn,vv)),1.0)+1e-5,1.6);
      float a=pow(along+1e-5,1.6)*edge*.7*k;${L.haze ? `a*=1.0-${L.haze.toFixed(2)}*(1.0-(vn(vW.xz*.11+vec2(time*.25,time*.1))*.6+vn(vW.xy*.23-vec2(time*.3,0.0))*.4));` : ''}
      a=a>0.0?min(a,1.0):0.0;gl_FragColor=vec4(bCol*a,a);}`,
  });
  const LEN = L.beamLen || 70, beamGeo = new THREE.ConeGeometry(7, LEN, 24, 1, true);   // apex at +y; uv.y = 1 at the apex
  beamGeo.translate(0, -LEN / 2, 0); beamGeo.rotateZ(Math.PI / 2);          // apex at the lamp, opening toward +x
  const beam = new THREE.Group(); beam.position.set(0, lampY, 0); group.add(beam);
  for (const s of [0, Math.PI]) { const b = new THREE.Mesh(beamGeo, beamMat); b.rotation.y = s; b.rotation.z = -.05; b.renderOrder = 5; beam.add(b); }

  // ---- shimmer on the sea under it (a soft streak stretched toward the viewer)
  const shimmer = new THREE.Mesh(new THREE.PlaneGeometry(4, 22).rotateX(-Math.PI / 2).translate(0, 0, 11),
    new THREE.ShaderMaterial({ uniforms: { time: U.time, k: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float time,k;varying vec2 vU;void main(){float x=abs(vU.x-.5)*2.;float y=vU.y;
        float rip=.55+.45*sin(y*60.-time*3.+sin(vU.x*9.+time)*2.);float a=(1.-x*x)*pow(y,1.4)*rip*.5*k;gl_FragColor=vec4(vec3(1.,.78,.45)*a,a);}` }));
  const world = new THREE.Group(); world.position.set(x, .35, z);   // the sea, not the rock top
  world.add(shimmer);

  const tmp = new THREE.Vector3(), dir = new THREE.Vector3();
  function update(t, cam) {
    const spin = t * .32; beam.rotation.y = spin;
    // flare when a beam swings toward the camera
    tmp.set(x, top + lampY * scale, z); dir.copy(cam.position).sub(tmp); const toCam = Math.atan2(-dir.z, dir.x) - yaw;
    const face = Math.max(Math.cos(spin - toCam), Math.cos(spin + Math.PI - toCam));
    const f = Math.pow(Math.max(0, face), 18);
    lamp.scale.setScalar(2.4 + f * 4.2); lamp.material.opacity = .85 + f * .15;   // Dec 20: gentler flare now the bloom really runs
    halo.material.opacity = .4 + f * .3; halo.scale.setScalar(9 + f * 7);
    beamMat.uniforms.k.value = (.85 + .15 * Math.sin(t * 2.3)) * (L.beamK || 1);
    shimmer.rotation.y = Math.atan2(cam.position.x - x, cam.position.z - z);
    shimmer.material.uniforms.k.value = (.6 + f * .9) * (L.shimmer || 1);
    if (sea) { sea.beamAng.value = spin + yaw; sea.beamK.value = .85 + .15 * Math.sin(t * 2.3) + f * .6; }
  }
  return { group, world, update, live: [beam, lamp, halo, shimmer, world] };
}
