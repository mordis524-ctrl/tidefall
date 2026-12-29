// THE SOUL FIGHT, the water that Nell's oar throws: a streak that hangs behind the blade while she swings, and the water balls she bats at the enemy.
// Made once behind the loading screen. The streak is 2 x `keep` corners that are written anew while she swings, nothing else is sent.
import * as THREE from 'three';
import { WAVE } from '../data/soulBodies.js';
import { ORDER } from '../data/soulDemo.js';

const C = h => ({ value: new THREE.Color(h) }), NOISE = 'float h1(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}';
// q.x = along (0 = the end that dries up, 1 = the newest), q.y = across (1 = the outer edge, where the foam is)
const PAINT = `varying vec2 q;uniform float time,a;uniform vec3 body,bright,light,vein;${NOISE}
void main(){float n=ns(vec2(q.x*7.-time*2.,q.y*3.)),m=ns(vec2(q.x*17.-time*3.,q.y*9.+4.)),y=q.y+(n-.5)*.22;vec3 c=mix(mix(body,bright,smoothstep(.15,.65,y)),light,smoothstep(.62,.80,y)*.6);c=mix(c,vein,clamp(smoothstep(.80,.88,y)+smoothstep(.62,.70,m)*smoothstep(.45,.8,y)*.8,0.,1.));
float k=a*smoothstep(.0,.35,q.x-(m-.5)*.25)*smoothstep(0.,.16,q.y+(n-.5)*.12)*smoothstep(1.02,.95,q.y+(m-.5)*.07);if(k<.01)discard;gl_FragColor=vec4(c,min(k,.94));
#include <colorspace_fragment>
}`;
export function createStrokes(scene, { keep = 16, bolts = 4 } = {}) {
  const colors = () => ({ body: C(WAVE.colors.body), bright: C(WAVE.colors.bright), light: C(WAVE.colors.light), vein: C(WAVE.colors.vein), time: { value: 0 }, a: { value: 0 } }), mat = (u, vertexShader) => new THREE.ShaderMaterial({ uniforms: u, vertexShader, fragmentShader: PAINT, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const put = m => { m.frustumCulled = false; m.renderOrder = ORDER.effect; m.raycast = () => {}; m.userData.painted = m.userData.noOutline = m.userData.ol = m.userData.keep = m.userData.company = true; scene.add(m); return m; };
  // ---------- the streak behind the blade ----------
  const pos = new Float32Array(keep * 6), uv = new Float32Array(keep * 4), idx = [], g = new THREE.BufferGeometry(); for (let i = 0; i < keep; i++) { uv.set([i / (keep - 1), 0, i / (keep - 1), 1], i * 4); if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2 + 1, i * 2 - 2, i * 2 + 1, i * 2); }
  const P = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', P); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); const u = colors(), streak = put(new THREE.Mesh(g, mat(u, 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}'))); streak.matrixAutoUpdate = false;
  let on = 0, fresh = true; const A = new THREE.Vector3(), B = new THREE.Vector3();
  // ---------- the water ball: it wobbles, and gets longer the faster it flies (its own z is the way it goes) ----------
  const cg = new THREE.IcosahedronGeometry(1, 4), list = Array.from({ length: bolts }, () => { const u = { ...colors(), go: { value: 0 } }, m = put(new THREE.Mesh(cg, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false,
    vertexShader: 'uniform float time,go;varying vec3 nn,vv,o;void main(){vec3 p=position;o=p;p*=1.+.07*sin(p.y*4.+time*11.)+.06*sin(p.x*5.-time*13.);p.z=p.z*(1.+go*.45)-go*.55*smoothstep(.2,-1.,p.z);p.xy*=1.-.12*go-.35*go*smoothstep(0.,-1.,o.z);nn=normalMatrix*normal;vec4 v=modelViewMatrix*vec4(p,1.);vv=-v.xyz;gl_Position=projectionMatrix*v;}',
    fragmentShader: `uniform float time,a;uniform vec3 body,bright,light,vein;varying vec3 nn,vv,o;${NOISE}
void main(){vec3 n=normalize(nn),v=normalize(vv);float f=clamp(dot(n,v),0.,1.),s=ns(vec2(o.x*3.+o.z*2.+time*3.,o.y*4.-time*2.));vec3 c=mix(bright,body,smoothstep(.35,.95,f));c=mix(c,light,smoothstep(.55,.72,s)*.55);c=mix(c,vein,smoothstep(.45,.22,f)*.85);
c=mix(c,vec3(1.),smoothstep(.955,.975,dot(n,normalize(vec3(-.45,.62,.64)))));gl_FragColor=vec4(c,a*mix(.96,.86,f));
#include <colorspace_fragment>
}` }))); m.position.y = -60; return { m, u }; });
  return {
    ball: i => list[i],
    // on = 0..1, how much water the blade throws right now. blade(near, far) writes where it is
    step(dt, want, blade) {
      on += (want - on) * (1 - Math.exp(-dt * (want > on ? 30 : 9))); u.time.value += dt; u.a.value = on * .92; for (const c of list) c.u.time.value += dt; streak.visible = on > .02; if (!streak.visible) { fresh = true; return; } if (dt <= 0) return;
      blade(A, B); if (fresh) { fresh = false; for (let i = 0; i < keep; i++) { A.toArray(pos, i * 6); B.toArray(pos, i * 6 + 3); } } pos.copyWithin(0, 6); A.toArray(pos, keep * 6 - 6); B.toArray(pos, keep * 6 - 3); P.needsUpdate = true;
    },
    // up to here it is drawn once while loading
    clear() { on = 0; fresh = true; streak.visible = false; for (const c of list) { c.m.position.y = -60; c.m.visible = false; } },
  };
}
