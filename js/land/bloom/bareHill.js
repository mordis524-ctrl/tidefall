// THE BARE HILL of the black flower: old roots that dive in and out of the ground, thorns that lean over the rim, sparks that rise out of the cracks. The cracks
// themselves are drawn by the ground (js/land/bloom/ground.js). Shapes: tools/atelier/bloomland/bare.py (Blender). Colors: BARE in js/data/land/bloomColors.js.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { breeze } from '../../graphics/materials.js';
import { BARE as B } from '../../data/land/bloomColors.js';

const FILE = new URL('../../../assets/models/blender/bloomland/bare.glb', import.meta.url).href;
export function createBareHill({ land, H, root }) {
  const [X, Z] = land.bosses[1].at, time = { value: 0 }, col = v => ({ value: new THREE.Color(v) }); let ready = false;
  const m = new THREE.MeshLambertMaterial({ vertexColors: false }); m.customProgramCacheKey = () => 'tf-bare-root';
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { bT: time, r0: col(B.root[0]), r1: col(B.root[1]), r2: col(B.root[2]), hot: col(B.glow) });
    sh.vertexShader = 'attribute vec4 color; varying vec4 vK; varying vec3 vW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=color; vW=position;');
    sh.fragmentShader = 'varying vec4 vK; varying vec3 vW; uniform float bT; uniform vec3 r0,r1,r2,hot;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
      { float ridge=smoothstep(.25,.95,vK.b); vec3 c=mix(r0,r1,ridge); c=mix(c,r2,ridge*ridge*.75*vK.r); diffuseColor.rgb=c*mix(.42,1.12,vK.r); }`)
      .replace('#include <opaque_fragment>', `{ float beat=.62+.38*sin(bT*1.35-length(vW.xz)*.32); vec3 V=normalize(vViewPosition); float rim=pow(1.-max(0.,dot(normalize(vNormal),V)),2.6);
        outgoingLight+=hot*(smoothstep(.55,1.,vK.g)*.55*beat+smoothstep(.45,.0,vK.b)*.24*beat*(1.-vK.g*.5)); outgoingLight+=r2*rim*.55*vK.r; }
      #include <opaque_fragment>`); };
  new GLTFLoader().load(FILE, ({ scene }) => {
    const G = {}; scene.traverse(o => { if (o.isMesh) G[o.name.replace(/\W.*/, '')] = o.geometry; }); const y0 = H.groundAt(X, Z);
    { const g = G.roots, P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) + Math.max(-4, H.groundAt(X + P.getX(i), Z + P.getZ(i)) - y0)); P.needsUpdate = true; g.computeBoundingSphere(); const o = new THREE.Mesh(g, m); o.position.set(X, y0, Z); o.castShadow = o.receiveShadow = true; o.userData.painted = true; o.name = 'bareRoots'; root.add(o); }
    const spots = { thornA: [], thornB: [], thornC: [] }, dice = n => { const s = Math.sin(n * 91.7 + 3.3) * 43758.5; return s - Math.floor(s); };
    for (let i = 0; i < 54; i++) { const a = i / 54 * 6.2832 + .06 * dice(i), r = 22.6 + 3.2 * dice(i + 60), x = X + Math.sin(a) * r, z = Z + Math.cos(a) * r, y = H.groundAt(x, z), way = Math.abs(Math.atan2(Math.sin(a - 4.9), Math.cos(a - 4.9))); if (way < .42 || y < land.bosses[1].r && y < 33.5 || dice(i + 200) < .22) continue;      // free where the ridge arrives
      if (Math.cos(a) > .55 && dice(i + 300) < .55) continue;                      // fewer in front, between the camera and the fight
      const kind = Math.cos(a) > .3 ? 'thornC' : ['thornA', 'thornB', 'thornC', 'thornB'][dice(i + 100) * 4 | 0], s = .75 + .55 * dice(i + 400); spots[kind].push([x, y - .15, z, a + Math.PI / 2 + (dice(i + 500) - .5) * 1.1, s]); }
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    for (const [k, L] of Object.entries(spots)) { const o = new THREE.InstancedMesh(G[k], m, L.length); L.forEach(([x, y, z, a, s], i) => o.setMatrixAt(i, M.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, a), new THREE.Vector3(s, s, s)))); o.computeBoundingSphere(); o.castShadow = o.receiveShadow = true; o.userData.painted = true; o.name = k; root.add(o); }
    ready = true;
  }, undefined, e => { console.warn('bare hill:', e.message); ready = true; });
  // sparks
  const N = 70, g = new THREE.InstancedBufferGeometry(), ph = new Float32Array(N * 4).map(() => Math.random()); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('ph', new THREE.InstancedBufferAttribute(ph, 4)); g.instanceCount = N;
  const sparks = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: { t: breeze, c: col(B.glow), at: { value: new THREE.Vector3(X, H.groundAt(X, Z), Z) } },
    vertexShader: 'attribute vec4 ph; varying vec2 u; varying float k; uniform float t; uniform vec3 at; void main(){ float l=fract(t*(.05+.05*ph.w)+ph.x),a=ph.y*6.283+l*1.4,r=22.*sqrt(ph.z); vec3 p=at+vec3(cos(a)*r+l*2.5,.1+l*6.5,sin(a)*r); vec4 v=viewMatrix*modelMatrix*vec4(p,1.); v.xy+=position.xy*(.10+.16*ph.w); u=position.xy*2.; k=smoothstep(0.,.12,l)*(1.-l)*(.6+.4*sin(t*5.+ph.x*30.)); gl_Position=projectionMatrix*v; }',
    fragmentShader: 'varying vec2 u; varying float k; uniform vec3 c; void main(){ float d=length(u),a=smoothstep(1.,.0,d); gl_FragColor=vec4(c*(a*a*1.3+smoothstep(.35,.0,d)*.9)*k,1.);\n#include <colorspace_fragment>\n}' })); sparks.frustumCulled = false; sparks.renderOrder = 6; sparks.userData.painted = true; sparks.name = 'bareSparks'; root.add(sparks);
  // seen from far away: ash that winds up from the hill into the sky, red at its foot. It thins out as one comes near
  const plume = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { t: breeze, hot: col(B.glow), ash: col('#3a2036'), at: { value: new THREE.Vector3(X, H.groundAt(X, Z) + 1, Z) } },
    vertexShader: 'varying vec2 u; varying float far; uniform vec3 at; void main(){ vec3 c=(modelMatrix*vec4(at,1.)).xyz,d=cameraPosition-c; far=smoothstep(70.,130.,length(d)); vec3 side=normalize(vec3(d.z,0.,-d.x)); u=vec2(position.x*2.,position.y+.5); vec3 p=c+side*position.x*64.+vec3(0.,u.y*74.,0.); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
    fragmentShader: `varying vec2 u; varying float far; uniform float t; uniform vec3 hot,ash; float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ float y=u.y,x=u.x-.22*sin(y*5.-t*.25)*y-.35*y*y; float wide=.10+.34*y; float q=n(vec2(x*4.,y*5.-t*.22))*.6+n(vec2(x*9.+3.,y*11.-t*.4))*.4; float strand=.5+.5*sin(x/wide*5.+y*16.-t*.9+q*4.);
        float a=smoothstep(1.,.2,abs(x)/wide+.7*(q-.5))*smoothstep(0.,.05,y)*smoothstep(1.,.35,y)*(.45+.55*strand*q*1.6); float glow=exp(-y*13.-x*x*16.)*.9; vec3 c=mix(ash,hot*.8,exp(-y*9.)*.7); float al=clamp(a*.72+glow*.55,0.,1.)*far; if(al<.004) discard; gl_FragColor=vec4(mix(c,hot,glow*.5),al);
#include <colorspace_fragment>
      }` })); plume.frustumCulled = false; plume.renderOrder = 3; plume.userData.painted = true; plume.name = 'barePlume'; root.add(plume);
  return { ready: () => ready, frame(cam, dt, t) { time.value = t; sparks.visible = Math.hypot(cam.position.x - X, cam.position.z - Z) < 90; } };
}
