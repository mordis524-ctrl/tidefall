// The sky over the Dandledown: a blue dome, painted cumulus towers all around, and the sea of clouds the land stands in. Also the loose seeds
// that drift through every picture. Colors: AIR in js/data/land/bloomColors.js.
import * as THREE from 'three';
import { AIR as A } from '../../data/land/bloomColors.js';
import { stream } from './flora.js';

function cloudArt() {                                                  // four clouds in one picture, made of many soft balls lit from the upper left
  const S = 1024, H = S / 2, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'), r = stream(5);
  for (let n = 0; n < 4; n++) {
    const ox = (n % 2) * H, oy = (n >> 1) * H, balls = []; g.save(); g.beginPath(); g.rect(ox, oy, H, H); g.clip();
    for (let i = 0; i < 74; i++) { const u = r() * 2 - 1, top = (1 - u * u) * [230, 170, 270, 130][n] * (.45 + .55 * r()), x = ox + H / 2 + u * 180, y = oy + 400 - top * Math.pow(r(), .6); balls.push([x, y, 26 + 46 * (1 - Math.abs(u)) * (.6 + .5 * r())]); }
    balls.sort((a, b) => a[1] - b[1]);
    for (const [x, y, q] of balls) { const h = Math.min(1, Math.max(0, (oy + 420 - y) / 290)), f = g.createRadialGradient(x - q * .38, y - q * .45, q * .1, x, y, q); const c = h > .55 ? A.cloud : h > .22 ? A.cloudMid : A.cloudLow; f.addColorStop(0, c[0]); f.addColorStop(.45, c[0]); f.addColorStop(.86, c[1]); f.addColorStop(1, c[1] + '00'); g.fillStyle = f; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); }
    { const f = g.createLinearGradient(0, oy + 90, 0, oy + 440); f.addColorStop(0, '#ffffff00'); f.addColorStop(.6, A.cloudLow[1] + '10'); f.addColorStop(1, A.cloudLow[1] + 'd0'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = f; g.fillRect(ox, oy, H, H); g.globalCompositeOperation = 'source-over'; }
    g.restore();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function createSky({ land, H, root, scene, sunDir }) {
  const sky = new THREE.Group(); sky.name = 'bloomSky'; sky.userData.tfSky = true; scene.add(sky);
  const time = { value: 0 }, col = v => ({ value: new THREE.Color(v) }), art = cloudArt(), r = stream(21);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(440, 32, 18), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: col(A.top), mid: col(A.mid), low: col(A.low), warm: col(A.warm), sun: { value: sunDir.clone().normalize() } },
    vertexShader: 'varying vec3 d; void main(){ d=normalize(position); vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 d; uniform vec3 top,mid,low,warm,sun; void main(){ vec3 n=normalize(d); float y=n.y; vec3 c=mix(low,mid,smoothstep(-.02,.20,y)); c=mix(c,top,smoothstep(.16,.75,y)); float s=max(0.,dot(n,sun)); c=mix(c,warm,.55*pow(s,5.)*(1.-.5*y)); c+=warm*(.9*smoothstep(.9992,.9996,s)+.35*pow(s,90.)); gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
    }` }));
  dome.renderOrder = -50; dome.frustumCulled = false; sky.add(dome);
  // ---------- cloud pictures that always face the camera, all in one draw ----------
  function clouds(list, fade) {
    const g = new THREE.InstancedBufferGeometry(), n = list.length; g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const at = new Float32Array(n * 3), what = new Float32Array(n * 4); list.forEach((c, i) => { at.set([c.x, c.y, c.z], i * 3); what.set([c.w, c.h, c.n, c.k ?? 1], i * 4); }); g.setAttribute('at', new THREE.InstancedBufferAttribute(at, 3)); g.setAttribute('what', new THREE.InstancedBufferAttribute(what, 4)); g.instanceCount = n;
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { map: { value: art }, t: time, haze: col(A.low), fade: { value: fade } },
      vertexShader: `attribute vec3 at; attribute vec4 what; varying vec2 u; varying float k; uniform float t; void main(){ vec3 p=at; p.x+=sin(t*.03+at.z)*3.; vec4 c=modelViewMatrix*vec4(p,1.); c.xy+=position.xy*what.xy; float n=what.z; u=(vec2(mod(n,2.),1.-floor(n/2.))+position.xy+.5)*.5; k=what.w; gl_Position=projectionMatrix*c; }`,
      fragmentShader: `varying vec2 u; varying float k; uniform sampler2D map; uniform vec3 haze; uniform float fade; void main(){ vec4 c=texture2D(map,u); if(c.a<.02) discard; c.rgb=mix(haze,c.rgb,k); gl_FragColor=vec4(c.rgb,c.a*fade);
#include <colorspace_fragment>
      }` });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
  }
  const far = []; for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283 + r() * .12, d = 330 + 80 * r(), big = 90 + 150 * r() ** 2; far.push({ x: Math.sin(a) * d, z: Math.cos(a) * d - 20, y: -40 + big * .42, w: big * 1.5, h: big * 1.15, n: i % 4, k: .55 + .4 * r() }); }
  far.sort((a, b) => Math.hypot(b.x, b.z) - Math.hypot(a.x, a.z)); const towers = clouds(far, 1); towers.renderOrder = -40; towers.name = 'towers'; root.add(towers);
  // ---------- the sea of clouds: a wide floor of soft waves, and thick banks along the foot of the cliffs ----------
  const floor = new THREE.Mesh(new THREE.RingGeometry(20, 430, 72, 10).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ fog: false, uniforms: { t: time, a: col(A.sea[0]), b: col(A.sea[1]), c: col(A.sea[2]), haze: col(A.low) },
    vertexShader: 'varying vec3 w; void main(){ w=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 w; uniform float t; uniform vec3 a,b,c,haze; float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float puffs(vec2 p){ vec2 i=floor(p),f=fract(p); float m=1.; for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){ vec2 o=vec2(x,y),q=i+o; vec2 k=o+.5+.34*vec2(sin(t*.05+6.3*h2(q)),cos(t*.04+6.3*h2(q+9.)))-f; m=min(m,dot(k,k)/(0.55+.6*h2(q+3.))); } return 1.-clamp(m,0.,1.); }
      void main(){ vec2 p=w.xz*.05+vec2(t*.010,0.); float n=puffs(p)*.55+puffs(p*2.1+4.)*.30+puffs(p*4.6)*.15,lit=puffs(p+vec2(.10,.14))*.55+puffs(p*2.1+4.+vec2(.16,.2))*.30; vec3 col=mix(c,b,smoothstep(.34,.60,n)); col=mix(col,a,smoothstep(.58,.80,n)); col*=1.+.5*clamp(n-.15*.6-lit,-.22,.12); col=mix(col,haze,smoothstep(120.,400.,length(w.xz))); gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
      }` }));
  floor.position.y = -27; floor.renderOrder = -45; floor.name = 'cloudSea'; root.add(floor);
  const banks = []; const E = land.coast; for (let i = 0; i < E.length; i++) { const [a, b] = E[i], [c, d] = E[(i + 1) % E.length], l = Math.hypot(c - a, d - b); for (let k = 0; k < l; k += 11) { const t = k / l, out = 8 + 24 * r(), x = a + (c - a) * t, z = b + (d - b) * t, q = Math.hypot(x, z + 20); banks.push({ x: x + x / q * out, z: z + (z + 20) / q * out, y: -25 + 5 * r(), w: 30 + 24 * r(), h: 20 + 12 * r(), n: r() * 4 | 0, k: .92 }); } }
  banks.sort((a, b) => a.z - b.z); const near = clouds(banks, .95); near.renderOrder = 3; near.name = 'cloudBanks'; root.add(near);
  // ---------- seeds on the wind: a box of them that travels with the camera ----------
  const N = 130, sg = new THREE.InstancedBufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); sg.setIndex([0, 1, 2, 0, 2, 3]); const ph = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) ph[i] = r(); sg.setAttribute('ph', new THREE.InstancedBufferAttribute(ph, 4)); sg.instanceCount = N;
  const here = { value: new THREE.Vector3() }, seeds = new THREE.Mesh(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { t: time, here },
    vertexShader: `attribute vec4 ph; varying vec2 u; varying float k; uniform float t; uniform vec3 here; void main(){ vec3 b=vec3(46.,15.,40.),p=ph.xyz*b; p.x+=t*(1.4+1.5*ph.w)+sin(t*.7+ph.z*20.)*1.2; p.y+=sin(t*.5+ph.x*30.)*1.4+sin(t*1.3+ph.y*9.)*.4; p.z+=t*.35+cos(t*.6+ph.y*25.)*1.; p=mod(p-here+b*.5,b)-b*.5+here; vec4 c=viewMatrix*vec4(p,1.); float r=sin(t*.8+ph.w*30.)*.5,s=.20+.26*ph.w*ph.w; vec2 q=mat2(cos(r),-sin(r),sin(r),cos(r))*position.xy; c.xy+=q*s; u=position.xy*2.; k=smoothstep(23.,15.,abs(p.x-here.x))*smoothstep(3.,6.,-c.z); gl_Position=projectionMatrix*c; }`,
    fragmentShader: `varying vec2 u; varying float k; void main(){ vec2 p=u-vec2(0.,.2); float d=length(p),a=atan(p.x,p.y),up=smoothstep(-.35,.25,p.y+.15); float rays=smoothstep(.55,.95,cos(a*9.)*.5+.5)*smoothstep(.78,.6,d)*up*smoothstep(.02,.1,d); float tips=smoothstep(.13,.02,abs(d-.68))*up*smoothstep(.2,.8,cos(a*9.)*.5+.5); float stem=smoothstep(.05,.02,abs(u.x))*step(u.y,.2)*step(-.72,u.y); float seed=smoothstep(.13,.08,length((u+vec2(0.,.75))*vec2(1.6,.8))); float o=max(max(rays,tips),max(stem*.8,seed)); if(o<.03) discard; vec3 c=mix(vec3(1.,.985,.94),vec3(.80,.50,.20),seed); gl_FragColor=vec4(c,o*k*.95);
#include <colorspace_fragment>
    }` }));
  seeds.frustumCulled = false; seeds.renderOrder = 6; seeds.userData.tfLand = true; seeds.name = 'seeds'; scene.add(seeds);
  return { time, update() {}, frame(cam, dt, t) { time.value = t; dome.position.set(0, 0, 0); cam.getWorldDirection(here.value).multiplyScalar(14).add(cam.position); }, dome, seeds };
}
