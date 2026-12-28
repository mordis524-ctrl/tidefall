// THE SOUL FIGHT, the water that Nell's oar throws: a streak that hangs behind the blade while she swings, and the crescent that flies on to the enemy.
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
  // ---------- the crescent: it lies in its own plane and flies along its z ----------
  const n = 22, cp = [], cu = [], ci = []; for (let i = 0; i <= n; i++) { const k = i / n, w = (k - .5) * 2.5, thick = .05 + .40 * Math.sin(k * Math.PI) ** 1.3; for (const [r, y] of [[1 - thick, 0], [1 - thick * .5, .5], [1, 1]]) { cp.push(Math.sin(w) * r, y === .5 ? .07 * Math.sin(k * Math.PI) : 0, Math.cos(w) * r - .72); cu.push(.35 + .65 * Math.sin(k * Math.PI), y); } if (i) { const a = i * 3; for (const j of [0, 1]) ci.push(a - 3 + j, a - 2 + j, a + 1 + j, a - 3 + j, a + 1 + j, a + j); } }
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3)); cg.setAttribute('uv', new THREE.Float32BufferAttribute(cu, 2)); cg.setIndex(ci); const list = Array.from({ length: bolts }, () => { const u = colors(), m = put(new THREE.Mesh(cg, mat(u, 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'))); m.rotation.order = 'YXZ'; m.position.y = -60; m.scale.setScalar(.01); return { m, u }; });
  return {
    crescent: i => list[i],
    // on = 0..1, how much water the blade throws right now. blade(near, far) writes where it is
    step(dt, want, blade) {
      on += (want - on) * (1 - Math.exp(-dt * (want > on ? 30 : 9))); u.time.value += dt; u.a.value = on * .92; for (const c of list) c.u.time.value += dt; streak.visible = on > .02; if (!streak.visible) { fresh = true; return; } if (dt <= 0) return;
      blade(A, B); if (fresh) { fresh = false; for (let i = 0; i < keep; i++) { A.toArray(pos, i * 6); B.toArray(pos, i * 6 + 3); } } pos.copyWithin(0, 6); A.toArray(pos, keep * 6 - 6); B.toArray(pos, keep * 6 - 3); P.needsUpdate = true;
    },
    // up to here it is drawn once while loading
    clear() { on = 0; fresh = true; streak.visible = false; for (const c of list) { c.m.position.y = -60; c.m.visible = false; } },
  };
}
