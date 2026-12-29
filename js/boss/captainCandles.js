// GIANT HALF-MELTED CANDLES (switch `newCaptain`): what rises out of the floor in his fight instead of the barnacle columns. You hide behind them, his chain snags on them, his swing cuts them down.
// They push up out of the floor, their flame catches, the wave puts it out, and when their time is up they run down to a puddle. Looks only: js/boss/captainProps.js keeps the walls and the rules.
//   needTable() -> { name: geometry }, filled when the file is here     createCandles({ scene, groundY, burst, sfx })     K.make(c) K.frame(c, dt) K.out(c) K.fell(c, dx, dz) K.drop(c)
import * as THREE from 'three';
import { FILE, LOOK } from '../data/captainOwn.js';
import { toonOf } from '../core.js';
import { gltfLoader } from '../models.js';
import { nearLight } from '../fx/nearFoes.js';

// ---------- the file with candles, silver and guests. Until it is here everybody holds a tiny stand-in with the same kinds of corners, so nothing has to be built again when it comes ----------
const small = (n = 3) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, .01, 0, 0, 0, .01, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(3 * n).fill(200), n, true)); return g; };
export const TABLE = { candle_a: small(), candle_b: small(), fork: small(4), knife: small(4), spoon: small(4), guest: small(4), guest_cheers: small(4), tip: { candle_a: [.2, 3.54, .05], candle_b: [-.02, 3.03, .05] }, here: false };
const waiting = new Set(); let asked = null;
export function needTable(then) {          // then(): called once the real shapes are here (at once, if they are)
  if (then) { if (TABLE.here) then(); else waiting.add(then); }
  asked ??= gltfLoader.loadAsync(FILE).then(f => { f.scene.traverse(o => { if (!o.isMesh || !(o.name in TABLE)) return; const g = o.geometry; if (o.name.startsWith('candle')) { const c = g.attributes.color, n = c.count, a = new Uint8Array(n * 3), full = c.array instanceof Uint8Array ? 1 : 255; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) a[i * 3 + k] = c.array[i * c.itemSize + k] * full; g.setAttribute('color', new THREE.BufferAttribute(a, 3, true)); if (o.userData.tip) TABLE.tip[o.name] = o.userData.tip; } TABLE[o.name] = g; }); TABLE.here = true; for (const f of waiting) f(); waiting.clear(); }).catch(e => {          // no file: plain round candles, so that nobody runs into a wall he can't see
    console.warn('His table failed', e); for (const n of ['candle_a', 'candle_b']) { const g = new THREE.CylinderGeometry(.75, .9, 3.2, 14).translate(0, 1.6, 0), a = new Uint8Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) a.set([245, 222, 176], i); g.setAttribute('color', new THREE.BufferAttribute(a, 3, true)); TABLE[n] = g; TABLE.tip[n] = [0, 3.3, 0]; } for (const f of waiting) f(); waiting.clear(); });
  return asked;
}

// ---------- flame, light around it and smoke, drawn together: one mesh a candle ----------
const C = LOOK.candle, rgb = h => new THREE.Color(h); let quad = null;
function flameGeo() { if (quad) return quad; const P = [], A = [], I = []; for (let i = 0; i < 3; i++) { for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { P.push(x, y, 0); A.push(i); } I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); } quad = new THREE.BufferGeometry(); quad.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); quad.setAttribute('who', new THREE.Float32BufferAttribute(A, 1)); quad.setIndex(I); return quad; }
export function flameMesh(size = C.flame) {
  const m = new THREE.Mesh(flameGeo(), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { t: { value: Math.random() * 9 }, lit: { value: 1 }, gone: { value: 1 }, tall: { value: size }, wide: { value: C.wide }, halo: { value: C.halo }, shine: { value: C.shine }, lean: { value: new THREE.Vector2() }, core: { value: rgb(C.color.core) }, warm: { value: rgb(C.color.warm) }, edge: { value: rgb(C.color.edge) }, glow: { value: rgb(C.color.glow) }, smoke: { value: rgb(C.color.smoke) } },
    vertexShader: `attribute float who; uniform float t,lit,gone,tall,wide,halo; uniform vec2 lean; varying vec2 v; varying float id;
      void main(){ id=who; v=position.xy; vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.); vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); vec3 side=normalize(cross(up,-normalize(c.xyz))); float y=position.y, l=lit*(1.+.09*sin(t*11.)+.06*sin(t*19.+1.7)); vec3 p=c.xyz;
        if(who<.5){ float h=tall*l; p+=up*(y-.10)*h+side*(position.x*h*wide*.5+h*y*y*(.12*sin(t*6.)+lean.x))+vec3(0.,0.,.02); }
        else if(who<1.5){ p+=(side*position.x+up*(y*2.-1.+.15))*halo*tall*l; }
        else { float h=tall*(.9+2.2*gone); p+=up*(y*h+.25*gone)+side*position.x*tall*.7; }
        gl_Position=projectionMatrix*vec4(p,1.); }`,
    fragmentShader: `uniform vec3 core,warm,edge,glow,smoke; uniform float t,shine,gone,lit; varying vec2 v; varying float id;
      void main(){
        if(id>1.5){ if(gone>=1.) discard; float y=v.y,x=v.x-y*(.42*sin(y*6.-t*2.7)+.16*sin(y*14.-t*4.)),w=.10+.24*y; float a=exp(-x*x/(w*w))*smoothstep(0.,.06,y)*pow(1.-y,1.2)*(1.-gone)*.7; if(a<.004) discard; gl_FragColor=vec4(smoke*a,a); }
        else if(id>.5){ float r=length(vec2(v.x,v.y*2.-1.)), g=pow(max(0.,1.-r),2.2)*shine*min(1.,lit); if(g<.001) discard; gl_FragColor=vec4(glow*g,0.); }
        else { if(lit<.02) discard; float y=v.y,w=.62*pow(max(0.,sin(3.14159*pow(clamp(y,0.,1.),.62))),.9)*(1.-y*.42)+.02,x=abs(v.x)/w,a=1.-smoothstep(.72,1.,x); a*=smoothstep(0.,.06,y)*(1.-smoothstep(.93,1.,y)); if(a<.01) discard;
          float in_=1.-smoothstep(.12,.74,x+max(0.,y-.42)*1.5); vec3 c=mix(edge,warm,smoothstep(1.,.35,x+y*.35)); c=mix(c,core*1.10,in_); c=mix(c,vec3(.35,.45,.9),(1.-smoothstep(.02,.15,y))*.5); gl_FragColor=vec4(c*a,a*.94); }
        #include <colorspace_fragment>
      }` }));
  m.frustumCulled = false; m.renderOrder = 6; m.userData.painted = m.userData.noOutline = true; return m;
}
// every candle has its own paint (one program for all): `thin` makes this one fall into dots while it stands between the camera and the hero
function waxPaint() {
  const m = toonOf(new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: .8 })); m.vertexColors = true; nearLight(m, C.paint, true); const U = m.userData.thin = { value: 0 }, before = m.onBeforeCompile, key = m.customProgramCacheKey(); m.customProgramCacheKey = () => key + '-candle';
  m.onBeforeCompile = (sh, r) => { before.call(m, sh, r); sh.uniforms.thin = U; sh.fragmentShader = 'uniform float thin;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n{ vec2 q=mod(floor(gl_FragCoord.xy),4.); float b=mod(q.x*2.+q.y*3.+floor(q.y*.5)*2.+q.x*q.y,8.)/8.+.06; if(b<thin) discard; }'); }; return m;
}

export function createCandles({ scene, groundY, burst, sfx, eye, hero }) {
  const all = [], WAX = new THREE.Color(1.0, .86, .58), ease = k => 1 - (1 - Math.min(1, k)) ** 3; let next = 0;
  // six are kept, so that nothing is built while he fights
  function one() {
    const kind = all.length % 2 ? 'candle_b' : 'candle_a', g = new THREE.Group(), body = new THREE.Mesh(TABLE[kind], waxPaint()), fire = flameMesh(); body.castShadow = body.receiveShadow = true; body.userData.noOutline = true; g.add(body); g.add(fire); g.visible = false; scene.add(g); const k = { kind, g, body, fire, busy: false }; all.push(k); needTable(() => { body.geometry = TABLE[kind]; fire.position.set(...TABLE.tip[kind]); }); return k;
  }
  function ready(n = 6) { needTable(); while (all.length < n) one(); }
  return {
    ready, all,
    make(c) { ready(); let k = null; for (let i = 0; i < all.length; i++) { const q = all[(next + i) % all.length]; if (!q.busy) { k = q; next = (next + i + 1) % all.length; break; } } k ??= one(); k.busy = true; Object.assign(c, { k, g: k.g, burn: 0, want: 0, fall: 0, smoke: 1 }); k.g.visible = true; k.g.position.set(c.x, groundY(c.x, c.z) - 4.2, c.z); k.g.rotation.set(0, Math.random() * 6.28, 0); k.g.scale.set(1, 1, 1); k.fire.material.uniforms.lit.value = 0; k.fire.material.uniforms.gone.value = 1; burst(c.x, groundY(c.x, c.z) + .3, c.z, WAX, 14); sfx('land'); },
    out(c) { if (!c.want) return; c.want = 0; c.smoke = 0; },
    // the anchor went through it: it breaks at the foot and falls that way
    fell(c, dx, dz) { c.want = 0; c.smoke = 0; c.fall = .001; const l = Math.hypot(dx, dz) || 1; c.axis = new THREE.Vector3(dz / l, 0, -dx / l); c.turn = c.k.g.quaternion.clone(); burst(c.x, 1.1, c.z, WAX, 22); },
    frame(c, dt, over) {          // over = 0..1: how far it has run down
      const { g, fire } = c.k, U = fire.material.uniforms, up = Math.min(1, c.t / c.rise), y0 = groundY(c.x, c.z); if (up >= 1 && !c.lit && !c.gone) { c.lit = true; c.want = 1; sfx('lampFlick', { volume: .6, pitch: .8 }); }
      c.burn += Math.sign(c.want - c.burn) * Math.min(Math.abs(c.want - c.burn), dt / .28); U.t.value += dt; U.lit.value = c.burn * (1 - Math.min(1, 1.25 * (c.k.body.material.userData.thin?.value || 0))); if (c.smoke < 1) c.smoke = Math.min(1, c.smoke + dt / 2.6); U.gone.value = c.smoke;
      const soft = Math.min(1, Math.max(0, (c.t - c.rise) / 24)), m = ease(over) * over, w = 1 + .05 * soft + .34 * m, h = Math.max(.02, (1 - .10 * soft) * (1 - m)); g.scale.set(w, h, w); fire.scale.setScalar(1);
      g.position.y = y0 - 4.2 * (1 - ease(up)) + (up < 1 ? Math.sin(c.t * 55) * .02 : 0) - (over > .8 ? (over - .8) * .5 : 0);
      if (c.fall) { c.fall += dt; const f = Math.min(1, c.fall / .55), a = f * f * 1.45 + (c.fall > .55 ? .05 * Math.sin((c.fall - .55) * 24) * Math.exp(-(c.fall - .55) * 7) : 0); g.quaternion.setFromAxisAngle(c.axis, a).multiply(c.turn); if (f >= 1 && !c.down) { c.down = true; sfx('land'); burst(c.x, .4, c.z, WAX, 16); } }
    },
    // between the camera and the hero (or right in front of the camera) it steps out of the way
    giveWay(c, dt) { const e = eye?.()?.position, h = hero?.(), T = c.k.body.material.userData.thin; if (!e || !h || !T) return; const dx = h.x - e.x, dz = h.z - e.z, l = dx * dx + dz * dz || 1, k = ((c.x - e.x) * dx + (c.z - e.z) * dz) / l, t = Math.max(0, Math.min(1, k)), side = Math.hypot(c.x - e.x - dx * t, c.z - e.z - dz * t), in_ = side < 1.5 && k > -.15 && Math.hypot(c.x - h.x, c.z - h.z) > 1.7 && k < 1 ? .74 : 0; T.value += (in_ - T.value) * (1 - Math.exp(-dt * 9)); c.k.fire.material.uniforms.halo.value = C.halo * (1 - T.value); },
    drop(c) { c.k.g.visible = false; c.k.busy = false; },
    warm() { ready(); for (const k of all) { k.g.visible = true; k.g.position.set(0, -60, 0); k.body.frustumCulled = false; k.fire.material.uniforms.lit.value = 1; } return () => { for (const k of all) { if (!k.busy) k.g.visible = false; k.body.frustumCulled = true; } }; },
  };
}
