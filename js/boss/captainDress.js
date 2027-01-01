// WHAT THE NEW CAPTAIN WEARS THAT IS ALIVE (switch `newCaptain`): the tablecloth and his coat (js/looks/drape.js), seven candle flames, and the chain from his arm to the anchor's ring.
// One draw call for all flames, one for the chain. Looks only. Numbers: js/data/captainNew.js. Called for every copy of his body (spawnModel in js/models.js).
//   inDark(body, on, bigger)   his flames are drawn over the dark of Lights Out (js/boss/captainFlames.js), and bigger the fewer are left
//   candles(body, n | [7 numbers], at once?)    how many burn (0 to 7, in their order), or each one by itself     drapeOf(body)
import * as THREE from 'three';
import { createDrape } from '../looks/drape.js';
import { DRAPE, CANDLES as C, CHAIN, PAINT } from '../data/captainNew.js';
import { nearLight } from '../fx/nearFoes.js';

const V = () => new THREE.Vector3(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mine = new WeakMap();
let quad = null, linkGeo = null, linkMat = null;
function flameGeo() {
  if (quad) return quad; const P = [], A = [], I = []; for (let i = 0; i < 15 /* 7 flames, the light around them, 7 threads of smoke */; i++) { for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { P.push(x, y, 0); A.push(i); } I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }
  quad = new THREE.BufferGeometry(); quad.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); quad.setAttribute('who', new THREE.Float32BufferAttribute(A, 1)); quad.setIndex(I); return quad;
}
const rgb = h => new THREE.Color(h);
const flameMat = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, toneMapped: false, fog: false, side: THREE.DoubleSide,
  uniforms: { t: { value: 0 }, at: { value: Array.from({ length: 8 }, V) }, lit: { value: new Float32Array(8) }, gone: { value: new Float32Array(7).fill(1) }, smoke: { value: rgb(C.smoke) }, tall: { value: 1 }, lean: { value: V() }, wide: { value: C.wide }, core: { value: rgb(C.core) }, warm: { value: rgb(C.warm) }, edge: { value: rgb(C.edge) }, glow: { value: rgb(C.glow) }, shine: { value: C.shine }, rise: { value: 0 } },          // rise = photo mode only: how much higher he stands than the spot the picture is measured from
  // every flame stands straight up, however he holds his head, and trails behind when he moves. Number 7 is the soft light around all of them
  vertexShader: `attribute float who; uniform vec3 at[8], lean; uniform float lit[8], gone[7], t, wide, tall, rise; varying vec2 v; varying float k, id;
    void main(){ int i=int(who+.5); bool puff=i>7; if(puff) i-=8; vec3 c=at[i]; c.y+=rise; k=puff?1.-gone[i]:lit[i]; id=who; v=vec2(position.x,position.y); vec3 to=normalize(cameraPosition-c), side=normalize(cross(vec3(0.,1.,0.),to)); vec3 p;
      if(puff){ float y=position.y, h=tall*(.35+1.1*gone[i]); p=c+vec3(0.,y*h+tall*.25*gone[i],0.)+side*position.x*tall*.34+lean*y*h; }
      else if(i==7){ vec3 up=cross(to,side); p=c+(side*position.x+up*(position.y*2.-1.))*k; }
      else { float h=k*(1.+.10*sin(t*13.+who*2.1)+.07*sin(t*23.+who*4.7)), y=position.y; p=c+vec3(0.,(y-.10)*h,0.)+side*position.x*h*wide*.5+lean*y*y*h+side*.10*h*y*y*sin(t*7.+who*1.7); }
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: `uniform vec3 core,warm,edge,glow,smoke; uniform float t,shine; varying vec2 v; varying float k,id;
    void main(){ if(k<.004) discard;
      if(id>7.5){ float y=v.y, x=v.x-y*(.42*sin(y*7.-t*3.1+id*2.3)+.16*sin(y*15.-t*4.3+id)), w=.07+.22*y; float a=exp(-x*x/(w*w))*smoothstep(0.,.06,y)*pow(1.-y,1.3)*k*.62; if(a<.004) discard; gl_FragColor=vec4(smoke*a,a); }          // a thin thread that curls and spreads
      else if(id>6.5){ float r=length(vec2(v.x,v.y*2.-1.)); float g=pow(max(0.,1.-r),2.2)*shine; gl_FragColor=vec4(glow*g,0.); }
      else { float y=v.y, w=.62*pow(max(0.,sin(3.14159*pow(clamp(y,0.,1.),.62))),.9)*(1.-y*.42)+.02, x=abs(v.x)/w, a=1.-smoothstep(.72,1.,x); a*=smoothstep(0.,.06,y)*(1.-smoothstep(.93,1.,y)); if(a<.01) discard;
        float in_=1.-smoothstep(.12,.74,x+max(0.,y-.42)*1.5); vec3 c=mix(edge,warm,smoothstep(1.,.35,x+y*.35)); c=mix(c,core*1.12,in_); c=mix(c,vec3(.35,.45,.9),(1.-smoothstep(.02,.15,y))*.5); gl_FragColor=vec4(c*a,a*.92); }
      #include <colorspace_fragment>
    }`,
});
function link() { if (linkGeo) return; linkGeo = new THREE.TorusGeometry(CHAIN.wide, CHAIN.wide * .27, 5, 10).scale(.62, 1, 1); linkMat = new THREE.MeshToonMaterial({ color: CHAIN.color, emissive: CHAIN.color, emissiveIntensity: .25 }); }

// his paint seen from close behind the hero: soft shadows, his own dark edges, colors that stay colors
export function paintCaptain(m) { if (!m?.isMeshToonMaterial || m.userData.host) return; m.userData.host = true; m.userData.edge = PAINT.rim; nearLight(m, PAINT); }
export function dressCaptain(inst, body) {
  link(); const flames = new THREE.Mesh(flameGeo(), flameMat()), links = new THREE.InstancedMesh(linkGeo, linkMat, CHAIN.links); flames.frustumCulled = links.frustumCulled = false; flames.renderOrder = 6; flames.name = 'candleFlames'; links.name = 'anchorChain'; flames.userData.noOutline = links.userData.noOutline = true; flames.raycast = links.raycast = () => {}; links.castShadow = true;
  inst.add(flames, links); const drape = createDrape(inst, DRAPE), U = flames.material.uniforms, tips = Array.from({ length: 7 }, (_, i) => inst.getObjectByName('flame' + i)), arm = inst.getObjectByName('chainArm');
  const S = { flare: 1, drape, want: new Float32Array(7).fill(1), lit: new Float32Array(7).fill(1), flames, links }; mine.set(body, S);
  const head = V(), was = V(), lean = V(), a = V(), b = V(), p = V(), o = V(), mid = V(), vel = V(), goal = V(), inv = new THREE.Matrix4(), mat = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), size = V(); let first = true, clock = 0, anchor = null;
  const pts = Array.from({ length: CHAIN.links + 1 }, V);
  drape.after = (dt, real) => {
    clock += dt; U.t.value = clock; const scale = inst.matrixWorld.getMaxScaleOnAxis();
    // ---------- candles ----------
    head.set(0, 0, 0); for (let i = 0; i < 7; i++) { const w = S.want[i], l = S.lit[i]; S.lit[i] = w > l ? Math.min(w, l + real / C.catch) : Math.max(w, l - real / C.dies); const at = U.at.value[i].setFromMatrixPosition(tips[i].matrixWorld); head.add(at); U.lit.value[i] = C.size[i] * S.flare * scale * S.lit[i] * (S.lit[i] < 1 && w > l ? 1.25 : 1); if (w < l && l === 1) U.gone.value[i] = 0; else if (U.gone.value[i] < 1) U.gone.value[i] = Math.min(1, U.gone.value[i] + real / C.smokes); } U.tall.value = scale * .55;
    head.divideScalar(7); let sum = 0; for (const l of S.lit) sum += l; U.at.value[7].copy(head); U.lit.value[7] = sum > .01 ? C.halo * S.flare * scale * (.45 + .55 * sum / 7) * (1 + .02 * Math.sin(clock * 9)) : 0;
    if (first || head.distanceToSquared(was) > 4) was.copy(head); vel.subVectors(was, head).divideScalar(dt); was.copy(head); vel.y *= .3; if (vel.length() > 5) vel.setLength(5); lean.lerp(vel.multiplyScalar(.30), 1 - Math.exp(-dt * 9)); U.lean.value.copy(lean);
    // ---------- the chain: hangs from his arm to the ring, and swings a little behind ----------
    anchor ??= inst.getObjectByName('prop_anchor') || null; const on = links.visible = !!(anchor && arm && anchor.visible); if (!on) { first = true; return; }
    a.setFromMatrixPosition(arm.matrixWorld); anchor.updateWorldMatrix(true, false); b.set(0, CHAIN.ring + (anchor.userData.grip ?? .16), 0).applyMatrix4(anchor.matrixWorld);
    const L = CHAIN.long * scale, far = a.distanceTo(b), sag = far < L ? Math.sqrt(Math.max(0, .375 * L * (L - far))) * 1.02 : 0; goal.addVectors(a, b).multiplyScalar(.5); goal.y -= sag; const floor = (drape.floor ?? inst.matrixWorld.elements[13]) + .05;
    if (first || mid.distanceToSquared(goal) > 9) { mid.copy(goal); o.set(0, 0, 0); } o.addScaledVector(p.subVectors(goal, mid), 90 * dt).multiplyScalar(Math.exp(-6 * dt)); mid.addScaledVector(o, dt); first = false;
    p.copy(mid).multiplyScalar(2).addScaledVector(a, -.5).addScaledVector(b, -.5); inv.copy(inst.matrixWorld).invert();          // a curve through the lowest point
    for (let i = 0; i <= CHAIN.links; i++) { const t = i / CHAIN.links, u = 1 - t; pts[i].set(0, 0, 0).addScaledVector(a, u * u).addScaledVector(p, 2 * u * t).addScaledVector(b, t * t); if (pts[i].y < floor) pts[i].y = floor; }
    for (let i = 0; i < CHAIN.links; i++) { vel.subVectors(pts[i + 1], pts[i]); const l = vel.length() || 1e-5; q.setFromUnitVectors(Y, vel.divideScalar(l)); q.multiply(q2.setFromAxisAngle(Y, i % 2 ? .9 : -.67)); mat.compose(p.addVectors(pts[i], pts[i + 1]).multiplyScalar(.5), q, size.set(scale, Math.max(scale * .8, l * .74 / CHAIN.wide), scale)).premultiply(inv); links.setMatrixAt(i, mat); }
    links.instanceMatrix.needsUpdate = true;
  };
  // flames are placed in the world by their own numbers: the mesh itself stands nowhere
  flames.matrixAutoUpdate = false; flames.updateMatrixWorld = () => {};
}
export const flamesAt = (body, rise) => { const S = mine.get(body); if (S) S.flames.material.uniforms.rise.value = rise; };          // PHOTO (js/photo/index.js)
export function inDark(body, on, flare = 1) { const S = mine.get(body); if (!S) return null; S.flames.renderOrder = on || 6; S.flare = flare; return S.flames.material.uniforms.at.value[7]; }          // -> the middle of his flames in the world
export const drapeOf = body => mine.get(body)?.drape || null;
export function candles(body, n, now, order = C.order) { const S = mine.get(body); if (!S) return; if (typeof n === 'number') order.forEach((w, i) => { S.want[w] = clamp(n - i, 0, 1) > .5 ? 1 : 0; }); else S.want.set(n); if (now) S.lit.set(S.want); }
export const chainShown = (body, on) => { const S = mine.get(body); if (S) S.links.scale.setScalar(on ? 1 : 0); };
