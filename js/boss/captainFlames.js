// THE ANCHOR ON ITS CHAIN IN A RING OF FIRE, AND THE DARK (switch `newCaptain`). Looks only, the rules: js/boss/captainOwn.js.
//   createSwing(scene, props)   W.frame(hand, center, { r, y, angle, trail 0..1 }, dt)   W.hide()      angle: 0 = +z, grows toward +x
//   createDark(scene)           D.frame(dt, k 0..1, hero, flames)   hero, flames = Vector3 in the world: the two places with a little light
import * as THREE from 'three';
import { LOOK } from '../data/captainOwn.js';
import { CHAIN } from '../data/captainNew.js';

const F = LOOK.fire, SEG = 72;
export function createSwing(scene, props) {
  // the trail: an arc behind the anchor, two bands (standing and lying), wide in the middle, smoke at the end
  const P = [], K = [], I = []; for (let b = 0; b < 2; b++) for (let i = 0; i <= SEG; i++) for (let s = 0; s < 5; s++) { P.push(0, 0, 0); K.push(i / SEG, s / 4 * 2 - 1, b); }
  for (let b = 0; b < 2; b++) for (let i = 0; i < SEG; i++) for (let s = 0; s < 4; s++) { const o = (b * (SEG + 1) + i) * 5 + s; I.push(o, o + 1, o + 5, o + 1, o + 6, o + 5); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('way', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); const c = h => ({ value: new THREE.Color(h) });
  const fire = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { t: { value: 0 }, a: { value: 0 }, r: { value: 1 }, on: { value: 0 }, span: { value: F.long }, tall: { value: F.tall }, core: c(F.core), warm: c(F.warm), edge: c(F.edge), smoke: c(F.smoke) },
    vertexShader: `attribute vec3 way; uniform float a,r,span,tall,t,on; varying vec3 v; varying float far; void main(){ v=way; float k=way.x, b=a-k*span*on+.10, w=tall*.5*(.55+.75*smoothstep(0.,.16,k))*(1.-.55*k); float rr=r+(way.z>.5?way.y*w*.8:0.)+.12*sin(k*19.-t*9.), y=(way.z>.5?.1:way.y*w)+k*1.1+.10*sin(k*23.-t*11.); vec4 q=modelViewMatrix*vec4(sin(b)*rr,y,cos(b)*rr,1.); far=smoothstep(1.2,5.5,length(q.xyz)); gl_Position=projectionMatrix*q; }`,
    fragmentShader: `uniform float t,on; uniform vec3 core,warm,edge,smoke; varying vec3 v; varying float far; float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){ float k=v.x, y=v.y*.5+.5, run=k*30.; float m=n(vec2(run-t*9.,y*2.4-t*2.6+v.z*7.))*.55+n(vec2(run*2.3-t*15.,y*5.-t*5.))*.30+n(vec2(run*5.-t*20.,y*9.-t*9.))*.15;
        // tongues: the lower edge is firm, the upper one tears off in points, the farther behind the more
        float tongue=n(vec2(run*1.5-t*9.,t*2.)), top=.40+.62*tongue-.30*k, body=v.z>.5?1.-abs(v.y)*1.1:min(smoothstep(.02,.20,y),1.-smoothstep(top-.30,top,y)); float a=smoothstep(.20,.50,body*(1.15-.55*k)-(1.-m)*(.45+.55*k)+.12)*on*smoothstep(0.,.02,k+.01); if(a<.03) discard;
        float hot=clamp(body*.95+m*.95-.72-k*.75,0.,1.); vec3 c=mix(edge,warm,smoothstep(.06,.34,hot)); c=mix(c,core,smoothstep(.40,.72,hot)); float s=smoothstep(.60,.95,k+m*.22-.08); c=mix(c,smoke,s); a*=mix(.96,.40,s)*smoothstep(1.,.86,k)*far; gl_FragColor=vec4(c*a,a);
        #include <colorspace_fragment>
      }` })); fire.frustumCulled = false; fire.renderOrder = 7; fire.visible = false; fire.userData.painted = fire.userData.noOutline = true; fire.name = 'captainFire'; scene.add(fire);
  // the chain: long links in one drawing
  const N = 84, links = new THREE.InstancedMesh(new THREE.TorusGeometry(.085, .026, 5, 10).scale(.60, 1, 1), new THREE.MeshToonMaterial({ color: CHAIN.color, emissive: CHAIN.color, emissiveIntensity: .3 }), N); links.frustumCulled = false; links.visible = false; links.castShadow = true; links.userData.noOutline = true; links.name = 'captainLongChain'; scene.add(links);
  let anchor = null; const at = new THREE.Vector3(), dir = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), p = new THREE.Vector3(), was = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);
  function hook() { if (anchor && !anchor.userData.stand) return anchor; if (anchor && !props.makeAnchor.real?.()) return anchor; if (anchor) scene.remove(anchor); anchor = props.makeAnchor(); anchor.scale.setScalar(1.6); anchor.visible = false; scene.add(anchor); return anchor; }
  return {
    meshes: [fire, links], hook, at,
    frame(hand, x, z, floor, { r, y, angle, trail }, dt) {
      const A = hook(); at.set(x + Math.sin(angle) * r, floor + y, z + Math.cos(angle) * r); dir.subVectors(at, hand).normalize(); A.visible = links.visible = true;
      // the shank points away from him, the arms lie flat in the way it flies
      Z.set(Math.cos(angle), 0, -Math.sin(angle)); X.crossVectors(dir, Z).normalize(); Z.crossVectors(X, dir); M.makeBasis(Z, dir, X); A.position.copy(at); A.quaternion.setFromRotationMatrix(M);
      p.copy(at).addScaledVector(dir, -1.35); const far = hand.distanceTo(p), sag = Math.min(.5, far * .04), n = Math.min(N, Math.max(4, Math.ceil(far / .125))); was.copy(hand); links.count = n;
      for (let i = 0; i < n; i++) { const k = (i + .5) / n; pose.lerpVectors(hand, p, k); pose.y -= sag * 4 * k * (1 - k); const b = angle - (1 - k) * 0 - .10 * Math.sin(k * Math.PI); pose.x += Math.sin(b) * 0 - Z.x * .5 * Math.sin(k * Math.PI) * Math.min(1, r / 6); pose.z += -Z.z * .5 * Math.sin(k * Math.PI) * Math.min(1, r / 6); q.setFromUnitVectors(Y, dir).multiply(q2.setFromAxisAngle(Y, i % 2 ? .9 : -.67)); M.compose(pose, q, S.set(1, Math.max(.8, far / n / .125), 1)); links.setMatrixAt(i, M); } links.instanceMatrix.needsUpdate = true;
      const U = fire.material.uniforms; fire.position.set(x, floor + y, z); U.t.value += dt; U.a.value = angle; U.r.value = r; U.on.value = trail; fire.visible = trail > .02;
    },
    burnOut(dt) { const U = fire.material.uniforms; if (!fire.visible) return; U.t.value += dt; U.on.value = Math.max(0, U.on.value - dt * 2.6); if (U.on.value <= .02) fire.visible = false; },
    hide(now) { if (anchor) anchor.visible = false; links.visible = false; if (now) fire.visible = false; },
  };
}
const pose = new THREE.Vector3();

// One black sheet over the picture, with a hole of weak light around the hero and one around his flames. Whatever is drawn after it (`ABOVE`) is seen in the dark
export const ABOVE = 96;
export function createDark(scene) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const U = { k: { value: 0 }, wide: { value: 1.6 }, hero: { value: new THREE.Vector4(0, 0, .3, .7) }, fire: { value: new THREE.Vector4(0, 0, .1, .4) }, t: { value: 0 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false, uniforms: U, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'uniform float k,wide,t;uniform vec4 hero,fire;varying vec2 v;float hole(vec4 h){vec2 d=(v-h.xy)*vec2(wide,1.);return h.w*(1.-smoothstep(.15,1.,length(d)/max(.001,h.z)));}void main(){float l=max(hole(hero),hole(fire)*(.92+.08*sin(t*13.)));gl_FragColor=vec4(.006,.010,.028,k*(1.-l));}' }));
  m.frustumCulled = false; m.renderOrder = ABOVE - 1; m.visible = false; m.userData.painted = m.userData.noOutline = true; m.name = 'captainDark'; scene.add(m); const H = new THREE.Vector3(), W = new THREE.Vector3(), v = new THREE.Vector3();
  const spot = (u, p, r, cam, lift) => { v.copy(p); v.y += lift; const d = Math.max(1, v.distanceTo(cam.position)); v.project(cam); u.x = v.x; u.y = v.y; u.z = v.z > 1 ? .001 : r / (d * Math.tan(cam.fov * Math.PI / 360)); };
  m.onBeforeRender = (r, s, cam) => { if (!cam.isPerspectiveCamera) return; U.wide.value = cam.aspect; spot(U.hero.value, H, 3.0, cam, 1); spot(U.fire.value, W, 2.0, cam, -.7); };
  return { mesh: m, frame(dt, k, hero, flames) { U.t.value += dt; U.k.value = k; m.visible = k > .005; if (hero) H.copy(hero); if (flames) W.copy(flames); } };
}
