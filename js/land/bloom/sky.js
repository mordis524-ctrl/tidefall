// The sky over the Dandledown: a deep blue dome with high thin veils, cumulus clouds rendered in Blender (tools/atelier/bloomland/clouds.py), the sea of clouds the
// land stands in, and dandelion seeds on the wind: small ones around you, and a few as big as houses far away. Colors: AIR in js/data/land/bloomColors.js.
import * as THREE from 'three';
import { NEW } from '../../data/newLooks.js';
import { AIR as A, FLORA as F } from '../../data/land/bloomColors.js';
import { stream } from './flora.js';
import { puffArt } from './puffs.js';
import { ROCKS } from '../../data/land/bloomFar.js';

const SHEET = new URL('../../../assets/models/blender/bloomland/clouds.webp', import.meta.url).href;
const quad = g => { g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
export function createSky({ land, H, root, scene, sunDir }) {
  const sky = new THREE.Group(); sky.name = 'bloomSky'; sky.userData.tfSky = true; scene.add(sky);
  const time = { value: 0 }, col = v => ({ value: new THREE.Color(v) }), r = stream(21), art = new THREE.TextureLoader().load(SHEET); art.colorSpace = THREE.SRGBColorSpace; art.anisotropy = 4;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(440, 32, 18), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: col(A.top), mid: col(A.mid), low: col(A.low), warm: col(A.warm), veil: col(A.cloud[0]), t: time, sun: { value: sunDir.clone().normalize() } },
    vertexShader: 'varying vec3 d; void main(){ d=normalize(position); vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 d; uniform vec3 top,mid,low,warm,veil,sun; uniform float t; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float fb(vec2 p){ return n2(p)*.5+n2(p*2.03+7.)*.27+n2(p*4.1+3.)*.15+n2(p*8.3)*.08; }
      void main(){ vec3 n=normalize(d); float y=n.y; vec3 c=mix(low,mid,smoothstep(-.03,.22,y)); c=mix(c,top,smoothstep(.12,.62,y)); float s=max(0.,dot(n,sun)); c=mix(c,warm,.60*pow(s,4.)*(1.-.4*y)); c+=warm*(.9*smoothstep(.9992,.9996,s)+.35*pow(s,90.));
        if(y>.02){ vec2 p=n.xz/(y+.16); p=mat2(.88,.47,-.47,.88)*p; vec2 w=p+.35*vec2(fb(p*1.3),fb(p*1.3+9.)); float v=fb(vec2(w.x*.55+t*.003,w.y*2.6)); v=smoothstep(.46,.86,v)*smoothstep(.30,.62,fb(p*.7+4.))*smoothstep(.04,.26,y); c=mix(c,veil,v*.62); } gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
    }` }));
  dome.renderOrder = NEW.lightLand ? 790 : -50;          /* SPEED: the sky and the sea of clouds come after everything solid, so only the part that really shows is painted. They lie behind all of it, so the picture is the same */ dome.frustumCulled = false; sky.add(dome);
  // ---------- cloud pictures that always face the camera, all in one draw. n = which of the six, k = how much air lies in front (1 = none) ----------
  function clouds(list, fade) {
    const g = quad(new THREE.InstancedBufferGeometry()), n = list.length;
    const at = new Float32Array(n * 3), what = new Float32Array(n * 4); list.forEach((c, i) => { at.set([c.x, c.y, c.z], i * 3); what.set([c.w * (c.flip ? -1 : 1), c.h, c.n, c.k ?? 1], i * 4); }); g.setAttribute('at', new THREE.InstancedBufferAttribute(at, 3)); g.setAttribute('what', new THREE.InstancedBufferAttribute(what, 4)); g.instanceCount = n;
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, uniforms: { map: { value: art }, t: time, haze: col(A.low), shade: col(A.cloudLow[1]), warm: col(A.warm), sun: { value: sunDir.clone().normalize() }, fade: { value: fade } },
      vertexShader: `attribute vec3 at; attribute vec4 what; varying vec2 u,q; varying float k,sunny; uniform vec3 sun; uniform float t; void main(){ vec3 p=at; p.x+=sin(t*.012+at.z)*6.; vec4 c=modelViewMatrix*vec4(p,1.); float d=length(c.xyz); c.xy+=position.xy*what.xy; float n=what.z; q=position.xy+.5; u=vec2((mod(n,2.)+q.x)*.5,(2.-floor(n/2.)+q.y)/3.); k=what.w; sunny=max(0.,dot(normalize(p-cameraPosition),sun)); gl_Position=projectionMatrix*c; }`,
      fragmentShader: `varying vec2 u,q; varying float k,sunny; uniform sampler2D map; uniform vec3 haze,shade,warm; uniform float fade; void main(){ vec4 c=texture2D(map,u); if(c.a<.01) discard; float l=dot(c.rgb,vec3(.3,.6,.1)); c.rgb=mix(shade*.92,mix(c.rgb,vec3(1.),.10)*1.04,smoothstep(.10,.72,l)); c.rgb=mix(c.rgb,warm,.5*pow(sunny,3.)*c.a); c.rgb=mix(haze,c.rgb,k*mix(.45,1.,smoothstep(0.,.45,q.y))); gl_FragColor=vec4(c.rgb,c.a*fade*smoothstep(.02,.34,q.y+.10*sin(q.x*17.+k*9.)*(1.-q.y)));
#include <colorspace_fragment>
      }` });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
  }
  const far = [], tower = [0, 4, 2, 0, 4, 1];
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + r() * .16, d = 620 + 90 * r(), n = tower[i % 6], big = (n === 1 ? 300 : 230) + 190 * r() ** 1.6; far.push({ x: Math.sin(a) * d, z: Math.cos(a) * d - 20, y: -52 + big * .30, w: big, h: big * .625, n, flip: r() < .5, k: .58 + .34 * r() }); }
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283 + r() * .12, d = 430 + 150 * r(), big = 130 + 130 * r(); far.push({ x: Math.sin(a) * d, z: Math.cos(a) * d - 20, y: -40 + big * .16 + 6 * r(), w: big, h: big * .56, n: [3, 1, 5][i % 3], flip: r() < .5, k: .66 + .3 * r() }); }
  for (let i = 0; i < 11; i++) { const a = r() * 6.283, d = 420 + 160 * r(), big = 60 + 80 * r(); far.push({ x: Math.sin(a) * d, z: Math.cos(a) * d - 20, y: 150 + 130 * r(), w: big, h: big * .5, n: [5, 2, 3][i % 3], flip: r() < .5, k: .8 }); }
  far.sort((a, b) => Math.hypot(b.x, b.z) - Math.hypot(a.x, a.z)); const towers = clouds(far, 1); towers.renderOrder = -40; towers.name = 'towers'; root.add(towers);
  // ---------- the sea of clouds: a wide floor of soft waves, and thick banks along the foot of the cliffs ----------
  const floor = new THREE.Mesh(new THREE.RingGeometry(20, 860, 72, 14).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ fog: false, depthWrite: false, uniforms: { t: time, a: col(A.sea[0]), b: col(A.sea[1]), c: col(A.sea[2]), haze: col(A.low) },
    vertexShader: 'varying vec3 w; void main(){ w=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 w; uniform float t; uniform vec3 a,b,c,haze; float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float puffs(vec2 p){ vec2 i=floor(p),f=fract(p); float m=1.; for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){ vec2 o=vec2(x,y),q=i+o; vec2 k=o+.5+.34*vec2(sin(t*.05+6.3*h2(q)),cos(t*.04+6.3*h2(q+9.)))-f; m=min(m,dot(k,k)/(0.55+.6*h2(q+3.))); } return 1.-clamp(m,0.,1.); }
      void main(){ vec2 p=w.xz*.028+vec2(t*.008,0.); float n=puffs(p)*.55+puffs(p*2.1+4.)*.30+puffs(p*4.6)*.15,lit=puffs(p+vec2(.10,.14))*.55+puffs(p*2.1+4.+vec2(.16,.2))*.30; vec3 col=mix(c,b,smoothstep(.30,.56,n)); col=mix(col,a,smoothstep(.52,.80,n)); col*=1.+.6*clamp(n-.15*.6-lit,-.22,.14); col=mix(col,haze,smoothstep(170.,620.,length(w.xz))); gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
      }` }));
  floor.position.y = -27; floor.renderOrder = NEW.lightLand ? 791 : -45; floor.name = 'cloudSea'; root.add(floor);
  const banks = []; const E = land.coast; for (let i = 0; i < E.length; i++) { const [a, b] = E[i], [c, d] = E[(i + 1) % E.length], l = Math.hypot(c - a, d - b); for (let k = 0; k < l; k += 15) { const t = k / l, out = 12 + 60 * r() ** 1.4, x = a + (c - a) * t, z = b + (d - b) * t, q = Math.hypot(x, z + 20), w = 44 + 44 * r(); banks.push({ x: x + x / q * out, z: z + (z + 20) / q * out, y: -31 + w * .17 + 3 * r(), w, h: w * .5, n: [3, 5, 1, 3][r() * 4 | 0], flip: r() < .5, k: 1 }); } }
  for (let i = 0; i < 26; i++) { const w = 26 + 30 * r(); banks.push({ x: -186 - 62 * r(), z: -70 + 180 * r(), y: -27 + w * .12, w, h: w * .5, n: [3, 5][i % 2], flip: r() < .5, k: 1 }); }          // round the stalks west of the edge
  // and round the feet of the great rocks, so they rise out of the clouds and don't stand on anything
  for (const o of ROCKS) if (o.at[1] < 10) { const R = (o.shape === 'arch' ? 125 : 52) * o.size, c = Math.cos(o.turn || 0), s = Math.sin(o.turn || 0), feet = o.shape === 'arch' ? [-1, 1] : [0], q = Math.hypot(o.at[0], o.at[2] + 20); for (const f of feet) for (let k = 0; k < 9; k++) { const w = 90 + 90 * r(), side = (r() - .5) * 170, near = 30 + 60 * r(); banks.push({ x: o.at[0] + c * f * R * .7 - o.at[0] / q * near + side * (o.at[2] + 20) / q, z: o.at[2] - s * f * R * .7 - (o.at[2] + 20) / q * near - side * o.at[0] / q, y: -36 + w * .20 + 10 * r(), w, h: w * .56, n: [1, 3, 5, 2][k % 4], flip: r() < .5, k: .82 }); } }
  banks.sort((a, b) => Math.hypot(b.x, b.z) - Math.hypot(a.x, a.z)); const near = clouds(banks, .97); near.renderOrder = 3; near.name = 'cloudBanks'; root.add(near);
  // ---------- seeds on the wind: a box of them that travels with the camera, and the big ones that sail over the land ----------
  const shown = c => ({ value: new THREE.Color(c).convertLinearToSRGB() });
  function seedCloud(N, vertex, name) {
    const sg = quad(new THREE.InstancedBufferGeometry()), ph = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) ph[i] = r(); sg.setAttribute('ph', new THREE.InstancedBufferAttribute(ph, 4)); sg.instanceCount = N;
    const o = new THREE.Mesh(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { t: time, here, map: { value: puffArt() }, c0: shown(F.clock[1]), c1: shown(F.clock[3]), h0: shown(F.heart[0]), h1: shown(F.heart[1]) }, vertexShader: `attribute vec4 ph; varying vec2 u; varying float k; uniform float t; uniform vec3 here; ${vertex}`,
      fragmentShader: `varying vec2 u; varying float k; uniform sampler2D map; uniform vec3 c0,c1,h0,h1; void main(){ vec4 s=texture2D(map,vec2(u.x*.5+.5,u.y*.5)); vec3 c=mix(mix(c0,c1,s.r),mix(h0,h1,s.r),s.g); float a=min(1.,s.a*1.5)*k; if(a<.02) discard; gl_FragColor=vec4(c,a); }` })); o.frustumCulled = false; o.renderOrder = 6; o.userData.tfLand = true; o.name = name; return o;
  }
  const here = { value: new THREE.Vector3() }, TURN = 'float r=sin(t*.8+ph.w*30.)*.5; vec2 q=mat2(cos(r),-sin(r),sin(r),cos(r))*position.xy; u=position.xy+.5;';
  const seeds = seedCloud(150, `void main(){ vec3 b=vec3(46.,15.,40.),p=ph.xyz*b; p.x+=t*(1.4+1.5*ph.w)+sin(t*.7+ph.z*20.)*1.2; p.y+=sin(t*.5+ph.x*30.)*1.4+sin(t*1.3+ph.y*9.)*.4; p.z+=t*.35+cos(t*.6+ph.y*25.)*1.; p=mod(p-here+b*.5,b)-b*.5+here; vec4 c=viewMatrix*vec4(p,1.); ${TURN} float s=.34+.42*ph.w*ph.w; c.xy+=q*s; k=smoothstep(23.,15.,abs(p.x-here.x))*smoothstep(3.,6.,-c.z); gl_Position=projectionMatrix*c; }`, 'seeds'); scene.add(seeds);
  const sails = seedCloud(46, `void main(){ vec3 b=vec3(520.,1.,460.),p=vec3(ph.x*b.x,0.,ph.z*b.z); p.x=mod(p.x+t*(2.2+2.*ph.w),b.x)-b.x*.55; p.z=p.z-b.z*.72+16.*sin(t*.05+ph.y*20.); p.y=30.+66.*ph.y+7.*sin(t*.12+ph.w*30.); vec4 c=modelViewMatrix*vec4(p,1.); ${TURN} float s=2.4+5.5*ph.w*ph.w; c.xy+=q*s; k=smoothstep(24.,60.,-c.z)*mix(1.,.55,smoothstep(120.,420.,-c.z)); gl_Position=projectionMatrix*c; }`, 'sails'); root.add(sails);
  return { time, ready: () => !!art.image && !!puffArt().image, update() {}, frame(cam, dt, t) { time.value = t; dome.position.set(0, 0, 0); cam.getWorldDirection(here.value).multiplyScalar(14).add(cam.position); }, dome, seeds };
}
