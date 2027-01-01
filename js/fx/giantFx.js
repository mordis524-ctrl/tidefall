// LOOKS of the Redmoon giants (js/boss/longlegsArch.js, oldVinegar.js, shepherd.js): ground warnings, wet ground, flying bits,
// and the see-through window in a giant that stands over the hero. Drawing only: nothing here hurts anybody.
import * as T from 'three';
import { NEW } from '../data/newLooks.js';
import { faceViewer, signMaterial } from './bossSigns.js';          // BOSS SIGNS

const C = c => c instanceof T.Color ? c : new T.Color(c);
const flat = (w, d = w, n = 14) => new T.PlaneGeometry(w, d, n, n).rotateX(-Math.PI / 2);
const SHAPES = { circle: 0, ring: 1, cone: 2, lane: 3, field: 4, safe: 5 };

// ---- warnings on the ground: a dark ink bed that fills with color, a bright edge, and a tick of white just before it lands ----
// colors.sign = the boss's own picture (js/data/bossSigns.js) · colors.quiet = nobody sees them, the body says it alone (QUIET FOES); a warning with a color of its own stays
// circle {r} · ring {inner,r} · cone {r, half (radians), face} · lane {len, width, face} from its start point · field {r, hole:[w,d], face}: everywhere but a box
export const LIVE_MARKS = new Set();          // every list of warnings there is: js/fx/markWalls.js puts walls around them
export function createMarks(scene, colors) {
  const live = [], own = NEW.bossSigns && colors.sign, quiet = NEW.quietFoes && colors.quiet; live.own = !!own; LIVE_MARKS.add(live);
  function add(m) {
    const long = m.shape === 'lane', size = long ? Math.max(m.len, m.width) : m.r * 2;
    const u = { kind: { value: SHAPES[m.shape] }, k: { value: 0 }, dim: { value: 1 }, time: { value: 0 }, r: { value: m.r || 0 }, inner: { value: m.inner || 0 }, half: { value: m.half || 0 }, len: { value: m.len || 0 }, wide: { value: (m.width || 0) / 2 },
      hole: { value: new T.Vector2(...(m.hole || [0, 0])) }, ink: { value: C(colors.ink) }, bed: { value: colors.bed ?? .34 } /* BLOOM: bright grass needs a darker bed */, fill: { value: C(m.color || (m.shape === 'safe' ? colors.safe : colors.danger)) }, edge: { value: C(m.edge || (m.shape === 'safe' ? colors.safeEdge : colors.edge)) } };
    const signed = own && !m.color && m.shape !== 'safe' && m.shape !== 'field' && signMaterial(own, { shape: m.shape, radius: m.r, inner: m.inner, len: m.len || m.r, half: m.half, breadth: (m.width || 0) / 2, back: long ? m.len / 2 : 0 });
    if (signed) { u.k = signed.uniforms.progress; u.dim = signed.uniforms.dim; u.time = signed.uniforms.time; signed.uniforms.beat.value = 1; }
    const mat = signed || new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2,
      vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 p;uniform int kind;uniform float k,dim,time,r,inner,half_,len,wide,bed;uniform vec2 hole;uniform vec3 ink,fill,edge;${NEW.openCamera ? 'float fill_=1.;' : ''}          // OPENCAM: from behind the hero several warnings lie over each other. The one that lands next is bright, the others wait quietly
        float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        void main(){float l=length(p),d=r-l,g=l/r;                                     // d: metres inside the shape · g: 0..1, which part fills first
          if(kind==1){d=min(d,l-inner);g=(l-inner)/(r-inner);}
          if(kind==2){float a=atan(p.x,p.y);d=min(d,sin(clamp(half_-abs(a),-1.57,1.57))*l);}
          if(kind==3){vec2 q=vec2(p.x,p.y+len*.5);d=min(min(wide-abs(p.x),q.y),len-q.y);g=q.y/len;}
          if(kind==4){vec2 q=abs(p)-hole;d=min(d,length(max(q,0.))+min(max(q.x,q.y),0.));g=1.-clamp(d/6.,0.,1.);}
          float w=.10+.05*n(p*2.+time);if(d<-.10)discard;float rag=.35*(n(p*1.7)-.5)+.18*(n(p*5.)-.5);
          float full=smoothstep(.06,-.06,g+rag*.35-k*1.08),rim=smoothstep(w,w*.45,abs(d)),glow=smoothstep(.9,0.,d)*.5;
          float stroke=.75+.5*n(vec2(atan(p.x,p.y)*7.,l*3.));vec3 c=mix(ink,fill,clamp(full*stroke*.85+glow,0.,1.));float a=mix(bed,max(bed,.62),full)+glow*.35;
          if(kind==5){float s=.5+.5*sin(time*5.-l*2.6);c=mix(ink,fill,.45+.35*s);a=bed+.16*s;}
          ${NEW.openCamera ? 'float soon=smoothstep(.45,.88,k); a*=mix(.30,1.,soon); fill_=soon;' : ''}
          c=mix(c,edge,rim);a=mix(a,${NEW.openCamera ? 'mix(.42,1.,fill_)' : '.96'},rim);float last=smoothstep(.86,1.,k);c=mix(c,vec3(1.,.96,.86),last*.35*(kind==5?0.:1.));
          gl_FragColor=vec4(c,a*smoothstep(-.10,.0,d)*min(1.,k*9.)*dim);}`.replace(/half_/g, 'halfA') });
    if (!signed) u.halfA = u.half;
    const mesh = new T.Mesh(flat(size + .4), mat); mesh.position.set(m.x, .09, m.z); mesh.rotation.y = m.face || 0; mesh.renderOrder = 2; mesh.userData.painted = true;
    if (long) { const f = m.face || 0; mesh.position.x += Math.sin(f) * m.len / 2; mesh.position.z += Math.cos(f) * m.len / 2; }
    scene.add(mesh); if (signed) faceViewer(mesh); const it = { ...m, mesh, u, age: 0, gone: false, stop() { it.gone = true; } }; if (quiet && !m.color) { mesh.visible = false; it.flat = true; } live.push(it); return it;
  }
  const drop = m => { m.mesh.removeFromParent(); m.mesh.geometry.dispose(); m.mesh.material.dispose(); };
  function update(dt) {
    for (let i = live.length - 1; i >= 0; i--) {
      const m = live[i]; m.age += dt; m.u.k.value = Math.min(1, m.age / m.wind); m.u.time.value += dt;
      if (m.move) { const [x, z] = m.move(m); m.x = x; m.z = z; if (m.shape !== 'lane') m.mesh.position.set(x, .09, z); }
      if (!m.gone && m.age < m.wind) continue;
      if (!m.gone && m.stay) { if (!m.landed) { m.landed = true; m.land?.(m); } const left = m.wind + m.stay - m.age; m.u.dim.value = Math.min(.62, left * 1.6); if (left > 0) continue; m.gone = true; }   // stay: the ground keeps its warning while something is still running over it
      live.splice(i, 1); drop(m); if (!m.gone && !m.landed) m.land?.(m);
    }
  }
  return { add, update, clear() { while (live.length) drop(live.pop()); }, live };
}
// Is (x, z) inside a warning? The same shapes the shader draws.
export function inside(m, x, z, pad = 0) {
  let dx = x - m.x, dz = z - m.z; const f = m.face || 0, s = Math.sin(f), c = Math.cos(f), side = dx * c - dz * s, fwd = dx * s + dz * c, l = Math.hypot(dx, dz);
  if (m.shape === 'lane') return Math.abs(side) < m.width / 2 + pad && fwd > -pad && fwd < m.len + pad;
  if (l > m.r + pad) return false;
  if (m.shape === 'ring') return l > m.inner - pad;
  if (m.shape === 'cone') return Math.abs(Math.atan2(side, fwd)) < m.half + pad / Math.max(1, l);
  if (m.shape === 'field') return Math.abs(side) > m.hole[0] || Math.abs(fwd) > m.hole[1];
  return true;
}

// ---- wet ground: glossy pools with a wobbly edge and slow rings ----
const POOL_SHAPE = flat(2.3, 2.3, 10);   // SPEED: one shape for every giant that ever comes, not a new one each time
export function createPools(scene, look) {
  const live = [], geo = POOL_SHAPE;
  function add(x, z, r, life, pop = .35) {
    const u = { time: { value: Math.random() * 9 }, a: { value: 0 }, seed: { value: Math.random() * 40 }, deep: { value: C(look.deep) }, body: { value: C(look.body) }, foam: { value: C(look.foam) } };
    const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 p;uniform float time,a,seed;uniform vec3 deep,body,foam;void main(){float l=length(p),t=atan(p.y,p.x);float e=.88+.04*sin(t*3.+seed)+.035*sin(t*5.-seed*2.);float d=(e-l)*1.2;if(d<0.)discard;
        float w=.5+.5*sin(l*13.-time*2.1);float gl=smoothstep(.90,.99,sin(p.x*4.+time*.6+seed)*sin(p.y*5.-time*.45));vec3 c=mix(body,deep,smoothstep(0.,.7,d));c=mix(c,foam,smoothstep(.055,.02,d)*.75+smoothstep(.9,1.,w)*.16*(1.-l)+gl*.5);gl_FragColor=vec4(c,a*(.36+.30*smoothstep(0.,.35,d)+.25*smoothstep(.055,.02,d)));}` }));
    m.position.set(x, .06, z); m.renderOrder = 1; m.scale.setScalar(.01); m.userData.painted = true; scene.add(m); const p = { x, z, r, life, age: 0, pop, m, u }; live.push(p); if (live.length > 34) live[0].age = Math.max(live[0].age, live[0].life - .4); return p;
  }
  const drop = p => { p.m.removeFromParent(); p.m.material.dispose(); };
  return { add, live,
    update(dt) { for (let i = live.length - 1; i >= 0; i--) { const p = live[i]; p.age += dt; if (p.age >= p.life) { drop(p); live.splice(i, 1); continue; } const up = Math.min(1, p.age / p.pop), out = Math.min(1, (p.life - p.age) / 1.2); p.now = p.r * (1 - (1 - up) ** 3) * (.6 + .4 * out); p.m.scale.setScalar(Math.max(.01, p.now)); p.u.a.value = out; p.u.time.value += dt; } },
    under(x, z) { for (const p of live) if (Math.hypot(x - p.x, z - p.z) < p.now * .85) return p; return null; },
    clear() { while (live.length) drop(live.pop()); } };
}

// ---- flying bits: stone chips, splinters, drops, dust, leaves. One instanced mesh per kind ----
const KINDS = { chip: () => new T.DodecahedronGeometry(.5, 0), drop: () => new T.IcosahedronGeometry(.5, 1), dust: () => new T.PlaneGeometry(1.5, 1.5), leaf: () => new T.ConeGeometry(.45, 1, 3).scale(1, 1, .25), wisp: () => new T.OctahedronGeometry(.5, 0) };
const BITS = {}, bitShape = kind => BITS[kind] ??= KINDS[kind]();   // SPEED: the same for every giant
let puffMap = null;   // one soft, lumpy cloud, drawn once
function puff() { if (puffMap) return puffMap; const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'); for (const [x, y, r, a] of [[32, 34, 26, .75], [22, 26, 16, .6], [42, 24, 17, .6], [30, 44, 16, .5], [46, 40, 13, .5]]) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(.55, `rgba(255,255,255,${a * .55})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); } return puffMap = new T.CanvasTexture(cv); }
export function createBits(scene, most = 220) {
  const sets = {}, o = new T.Object3D(), col = new T.Color(); let hx = 0, hz = 0;   // BLOOM: where solid bits hang. A land with real heights lifts them by the ground under that point (js/land/lift.js)
  const set = kind => sets[kind] ??= (() => { const soft = kind === 'dust', mat = kind === 'chip' || kind === 'leaf' ? new T.MeshToonMaterial({ color: '#fff' }) : new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: soft ? .5 : .9, depthWrite: false, toneMapped: kind !== 'wisp', ...(soft ? { map: puff() } : {}) });
    const m = new T.InstancedMesh(bitShape(kind), mat, most); m.frustumCulled = false; m.count = 0; m.renderOrder = soft ? 5 : 4; m.setColorAt(0, col.set('#fff')); scene.add(m); return { m, list: [] }; })();
  // spray(kind, x, y, z, how many, colors, { speed, up, size, life, spread, pull, dir: [x, z], drag })
  function spray(kind, x, y, z, n, colors, s = {}) {
    const L = set(kind).list, list = Array.isArray(colors) ? colors : [colors];
    for (let i = 0; i < n && L.length < most; i++) { const a = Math.random() * 6.283, sp = (s.speed ?? 3) * (.35 + .65 * Math.random()), sd = s.spread ?? .3, q = Math.sqrt(Math.random()) * sd;
      L.push({ x: x + Math.cos(a) * q, y: y + Math.random() * (s.tall || 0), z: z + Math.sin(a) * q, vx: Math.cos(a) * sp + (s.dir?.[0] || 0), vy: (s.up ?? 3) * (.4 + .6 * Math.random()), vz: Math.sin(a) * sp + (s.dir?.[1] || 0), g: s.pull ?? 9.8, dr: s.drag ?? 0, w: (s.size ?? .2) * (.6 + .8 * Math.random()), t: 0, life: (s.life ?? .8) * (.7 + .6 * Math.random()), r: Math.random() * 6, vr: (Math.random() - .5) * 10, grow: s.grow ?? 0, c: list[i % list.length], floor: s.floor ?? .05 }); }
  }
  function update(dt) {
    for (const k in sets) { const { m, list } = sets[k];
      for (let i = list.length - 1; i >= 0; i--) { const p = list[i]; p.t += dt; if (p.t > p.life) { list[i] = list.at(-1); list.pop(); continue; } const q = Math.exp(-p.dr * dt); p.vx *= q; p.vz *= q; p.vy = p.vy * q - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.vr * dt; if (p.y < p.floor) { p.y = p.floor; p.vy *= -.3; p.vx *= .6; p.vz *= .6; } }
      if (k === 'chip' || k === 'leaf') m.position.set(hx, 0, hz); m.count = list.length; list.forEach((p, i) => { const v = p.t / p.life, w = p.w * (1 + p.grow * v) * (v > .7 ? (1 - v) / .3 : 1) * Math.min(1, v * 12 + .3); o.position.set(p.x - m.position.x, p.y, p.z - m.position.z); if (k === 'dust') o.rotation.set(-.93, 0, p.r * .3); else o.rotation.set(p.r, p.r * .7, p.r * .4); o.scale.setScalar(Math.max(.001, w)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, col.set(p.c)); });
      m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
  return { spray, update, home(x, z) { hx = x; hz = z; }, clear() { for (const k in sets) { sets[k].list.length = 0; sets[k].m.count = 0; } }, dispose() { for (const k in sets) { sets[k].m.removeFromParent(); sets[k].m.dispose(); } } };
}

// ---- rings that run out over the ground when something heavy lands ----
const SHOCK_SHAPE = new T.RingGeometry(.80, 1, 56, 2).rotateX(-Math.PI / 2);
export function createShocks(scene) {
  const geo = SHOCK_SHAPE, live = [];
  return {
    add(x, z, r0, r1, life, color, a = .9) { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: C(color), transparent: true, opacity: a, depthWrite: false, toneMapped: false, side: T.DoubleSide })); m.position.set(x, .12, z); m.renderOrder = 3; scene.add(m); live.push({ m, r0, r1, life, a, t: 0 }); },
    update(dt) { for (let i = live.length - 1; i >= 0; i--) { const s = live[i]; s.t += dt; const k = Math.min(1, s.t / s.life), e = 1 - (1 - k) ** 2; s.m.scale.setScalar(s.r0 + (s.r1 - s.r0) * e); s.m.material.opacity = s.a * (1 - k) ** 1.4; if (k >= 1) { s.m.removeFromParent(); s.m.material.dispose(); live.splice(i, 1); } } },
    clear() { for (const s of live) { s.m.removeFromParent(); s.m.material.dispose(); } live.length = 0; } };
}

// ---- a window in a giant: what stands between the camera and the hero opens in a ragged circle, and hits make it glow ----
// Bosses are never see-through (the owner, Dec 23): the hero shows through them instead (js/game/heroMark.js reads overHero). The window opens only with the switch off.
export const overHero = { v: 0 };
const patched = new WeakMap();   // paint -> its switches: the next giant with the same paint uses the same ones
export function giantSkin(body, { from = 2.4, open = 2.7, on = true } = {}) {
  let had = null; body.traverse(o => { if (o.isMesh && !had) had = patched.get(o.material); });
  const u = had || { gwHero: { value: new T.Vector3(0, 0, -20) }, gwOpen: { value: 0 }, gwFrom: { value: from }, gwHit: { value: new T.Vector4(0, 0, 0, 0) }, gwGlow: { value: new T.Color('#ffd9a0') }, gwFade: { value: 1 } }; u.gwFrom.value = from; u.gwFade.value = 1;
  const soften = (m, line) => {
    if (patched.has(m)) return; patched.set(m, u); const was = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.customProgramCacheKey = () => key + '-giant' + (line ? 'L' : ''); m.onBeforeCompile = (sh, r) => {
      was.call(m, sh, r); Object.assign(sh.uniforms, u);
      sh.vertexShader = 'varying vec3 gwP;varying float gwY;\n' + sh.vertexShader.replace(/}\s*$/, 'gwP=mvPosition.xyz;gwY=dot(mvPosition.xyz,(viewMatrix*vec4(0.,1.,0.,0.)).xyz)+cameraPosition.y;}');
      sh.fragmentShader = `varying vec3 gwP;varying float gwY;uniform vec3 gwHero;uniform float gwOpen,gwFrom,gwFade;uniform vec4 gwHit;uniform vec3 gwGlow;
float gwN(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);vec4 a=vec4(0.,57.,113.,170.)+dot(i,vec3(1.,57.,113.));vec4 x=fract(sin(a)*43758.5),y=fract(sin(a+1.)*43758.5);vec4 z=mix(x,y,f.x);vec2 w=mix(z.xz,z.yw,f.y);return mix(w.x,w.y,f.z);}\n` + sh.fragmentShader
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  {float L=length(gwHero);vec3 dir=gwHero/L;float t=dot(gwP,dir);
   if(gwOpen>.01&&t<L-1.2&&gwY>gwFrom){float side=length(gwP-dir*t)*L/max(t,1.);float rag=.9*(gwN(gwP*1.6)-.5)+.5*(gwN(gwP*4.)-.5);if(side+rag<gwOpen)discard;}
   if(gwFade<.999&&gwN(gwP*3.)*.9+.05>gwFade)discard;}`)
        .replace('#include <opaque_fragment>', line ? '#include <opaque_fragment>' : `{float gh=gwHit.w*smoothstep(3.2,.3,length(gwP-gwHit.xyz));outgoingLight+=gwGlow*gh;}\n#include <opaque_fragment>`);
    }; m.needsUpdate = true;
  };
  body.traverse(o => { if (!o.isMesh) return; if (o.userData.ol) { const m = o.material.clone(); m.onBeforeCompile = o.material.onBeforeCompile; o.material = m; soften(m, true); } else soften(o.material, false); });
  const v = new T.Vector3(); let k = 0, hit = 0;
  return { fade: u.gwFade,
    hit(x, y, z, s = .8) { hit = s; u.gwHit.value.set(x, y, z, 0); this.at = [x, y, z]; },
    update(dt, camera, hero, cover) { if (cover) overHero.v = 1; if (NEW.heroMark) cover = false;   // cover: is the giant over (or in front of) the hero right now
      k += ((on && cover ? 1 : 0) - k) * Math.min(1, dt * 5); u.gwOpen.value = open * k; v.set(hero.x, 1, hero.z).applyMatrix4(camera.matrixWorldInverse); u.gwHero.value.copy(v);
      hit = Math.max(0, hit - dt * 4.5); if (this.at) { v.set(...this.at).applyMatrix4(camera.matrixWorldInverse); u.gwHit.value.set(v.x, v.y, v.z, hit * hit); }
    } };
}
