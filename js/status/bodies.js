// STATUS LOOKS, part 1: the body itself. A light tint and an edge light in its paint, and its own ink line in the color of the status.
// No extra drawing: the meshes that are there anyway wear another paint for a while. Colors: BODY in js/data/statuses.js.
//   const bodies = createBodies({ flashOf });      flashOf(mesh) = the hit flash on it right now or undefined (js/game/hitReact.js)
//   bodies.wear(root, id, plainLine)   id = a line of BODY with a rim, null = back to normal. plainLine = false keeps an elite's or rare's own outline
//   bodies.tick(t, calm)               the soft breathing, once a frame
import * as T from 'three';
import { BODY } from '../data/statuses.js';
import { OL_GLSL, OL_WIDTH, OUTLINE_COL, skinOlMat } from '../core.js';

const V = a => new T.Vector3(...a), kinds = {};
// '!' = the same for an elite or a rare: they keep their own outline and glow, so the tint and the edge light are a little stronger
for (const [id, L] of Object.entries(BODY)) if (L.rim) for (const more of [0, 1]) kinds[id + (more ? '!' : '')] = { L, more, stTint: { value: V(L.tint?.[0] || [1, 1, 1]) }, stRim: { value: V(L.rim[0]) }, stK: { value: new T.Vector3() } };
const stT = { value: 0 };

// The same paint with the status on top. It runs after everything the paint does by itself (dye, glow, a rare's pink), so all of that stays.
const copies = new WeakMap();
function painted(m, id) {
  let all = copies.get(m); if (!all) copies.set(m, all = {}); if (all[id]) return all[id];
  const ud = m.userData; m.userData = {}; const c = m.clone(); m.userData = c.userData = ud;   // clone() would copy the notes through JSON
  if (m.emissive) c.emissive = m.emissive; if (m.color) c.color = m.color;   // shared: a rare's pulse goes on
  const K = kinds[id], before = m.onBeforeCompile, key = m.customProgramCacheKey();
  c.customProgramCacheKey = () => key + '|status';
  c.onBeforeCompile = (sh, r) => {
    before.call(m, sh, r); sh.uniforms.stTint = K.stTint; sh.uniforms.stRim = K.stRim; sh.uniforms.stK = K.stK; sh.uniforms.stT = stT;
    sh.fragmentShader = `uniform vec3 stTint,stRim,stK;uniform float stT;
      float stH(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
      float stN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(stH(i),stH(i+vec2(1,0)),f.x),mix(stH(i+vec2(0,1)),stH(i+1.),f.x),f.y);}\n` + sh.fragmentShader.replace('#include <opaque_fragment>', `
      { float stL=dot(outgoingLight,vec3(.2126,.7152,.0722)),stE=pow(1.-clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.,1.),2.3);
        outgoingLight=mix(outgoingLight,stTint*(stL*1.45+.05),stK.x)+stRim*stE*stK.y;
        if(stK.z>0.){ vec2 q=vec2(-vViewPosition.x,-vViewPosition.y);   // firelight climbing over the body: strongest on the sides and low down
          float lick=stN(q*vec2(5.,3.2)-vec2(0.,stT*4.6))*.62+stN(q*vec2(10.,6.5)-vec2(1.3,stT*8.))*.38,side=.35+.65*(1.-clamp(normal.y,0.,1.));
          float hot=smoothstep(.5,.78,lick)*side; outgoingLight+=stK.z*(vec3(1.2,.3,.02)*(.05*side+hot*.75)+vec3(.5,.42,.1)*smoothstep(.68,.86,lick)*side); } }
      #include <opaque_fragment>`);
  };
  return all[id] = c;
}
// The ink line, colored and wider, pushed back a little so only the outer edge shows and not every fold (like js/fx/warGlow.js)
const lines = {}, shapes = {};
function skinLine(id) {
  if (lines[id]) return lines[id]; const L = BODY[id], m = new T.MeshBasicMaterial({ color: new T.Color(...L.line), side: T.BackSide, toneMapped: false });
  m.onBeforeCompile = sh => { sh.uniforms.olW = { get value() { return OL_WIDTH.value * L.wide; } };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float olW;').replace('#include <project_vertex>', OL_GLSL + '\n  vec4 olB=projectionMatrix*vec4(mvPosition.xyz-vec3(0.,0.,.25),1.); gl_Position.z=olB.z/olB.w*gl_Position.w;'); };
  m.customProgramCacheKey = () => 'statusEdge'; return lines[id] = m;
}
function shapeLine(id, th) {
  const key = id + th; return shapes[key] ??= new T.ShaderMaterial({ side: T.BackSide, toneMapped: false, uniforms: { th: { value: th * BODY[id].wide * .8 }, col: { value: new T.Color(...BODY[id].line) } },
    vertexShader: 'uniform float th;void main(){vec3 p=position+normalize(normal)*th;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}', fragmentShader: 'uniform vec3 col;void main(){gl_FragColor=vec4(col,1.0);}' });
}
const paintable = o => o.isMesh && !o.isInstancedMesh && !o.userData.ol && !o.userData.rareFx && !o.userData.wfx && o.material && !Array.isArray(o.material)
  && (o.material.isMeshToonMaterial || o.material.isMeshStandardMaterial) && !o.material.transparent;

export function createBodies({ flashOf = () => null } = {}) {
  const worn = new Map();   // root -> { id, plain, list: [{ o, was, now }] }
  const paintOf = o => flashOf(o)?.was || o.material, give = (o, m) => { const f = flashOf(o); if (f) f.was = m; else o.material = m; };
  function off(root) { const w = worn.get(root); if (!w) return; worn.delete(root); for (const { o, was, now } of w.list) if (paintOf(o) === now) give(o, was); }
  function on(root, id, plain) {
    const list = []; worn.set(root, { id, plain, list });
    root.traverse(o => {
      if (o.userData.ol) { if (!plain || !BODY[id].line || !o.isMesh) return; const m = o.material, now = m === skinOlMat || m.userData.soft/* NEARFOES */ ? skinLine(id) : m.uniforms?.col?.value === OUTLINE_COL ? shapeLine(id, m.uniforms.th.value) : null; if (now) { list.push({ o, was: m, now }); o.material = now; } return; }
      const own = flashOf(o)?.was || o.material; if (!own || !o.isMesh || !paintable(flashOf(o) ? { isMesh: true, userData: o.userData, material: own } : o)) return;
      const now = painted(own, plain ? id : id + '!'); list.push({ o, was: own, now }); give(o, now);
    });
  }
  return {
    wear(root, id, plain = true) {
      const w = worn.get(root); if (!id) { if (w) off(root); return; }
      // somebody else painted it meanwhile (another dye, a new weapon): put ours on again
      if (w && w.id === id && w.plain === plain && w.list.every(q => paintOf(q.o) === q.now)) return;
      off(root); if (kinds[id]) on(root, id, plain);
    },
    keep(set) { for (const root of worn.keys()) if (!set.has(root)) off(root); },   // everybody else goes back to normal
    clear() { for (const root of [...worn.keys()]) off(root); },
    has: root => worn.has(root), get count() { return worn.size; },
    tick(t, calm) {
      stT.value = calm ? t * .25 : t % 600;
      for (const id in kinds) { const { L, more, stK } = kinds[id], b = calm ? .5 : L.flicker ? .5 + .28 * Math.sin(t * 13) + .22 * Math.sin(t * 23 + 1) : L.pulse ? .5 + .5 * Math.sin(t * 6.283 / L.pulse) : .5;
        stK.value.set(Math.min(.8, (L.tint?.[1] || 0) * (more ? 1.9 : 1) * (.82 + .36 * b)), L.rim[1] * (more ? 1.5 : 1) * (.7 + .6 * b), L.fire || 0); }
    },
  };
}
