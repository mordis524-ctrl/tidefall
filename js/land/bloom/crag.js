// THE ROCK OF THE PASS AND WHAT GROWS ON IT (switch `squeeze`), made by tools/atelier/bloomland/pass/crag.py. No picture is baked for it: every corner of a stone brings its color and
// how dark it is there (alpha), and the paint is laid on here from three sides, twice (large, and small for whatever is right in front of the low camera), so it is sharp at any distance.
// Where two planes meet, the narrow side between them gets a bright worn edge: there the normal, mixed from both planes, is shorter than 1. That is all the shader needs to find it.
// While the high camera plays, what stands between it and the hero is cut away. Colors and numbers: bloomSqueeze.js.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { ROCK, CRAG, BLOSSOM } from '../../data/land/bloomSqueeze.js';
import { breeze } from '../../graphics/materials.js';
import { seen } from '../looks.js';

const TAU = Math.PI * 2, open = { value: 1 }, PAINT = new URL('../../../' + CRAG.paint, import.meta.url).href; let paint = null;
/** 1 = the high camera: rock in front of the hero is cut away. 0 = the low one, everything stays */
export const openRock = k => { open.value = k; };
function picture() { if (!paint) { paint = new THREE.TextureLoader().load(PAINT); paint.wrapS = paint.wrapT = THREE.RepeatWrapping; paint.colorSpace = THREE.NoColorSpace; paint.anisotropy = 8; } return paint; }
const CUT = `uniform vec3 tfSeen; uniform float tfOpen;
float tfAway(vec3 v){ vec3 h=(viewMatrix*vec4(tfSeen+vec3(0.,1.,0.),1.)).xyz; return tfOpen*smoothstep(1.1,1.9,v.z-h.z)*(1.-smoothstep(2.9,3.7,length(v.xy*h.z/min(-.01,v.z)-h.xy))); }
`;
const color = c => ({ value: new THREE.Color(c) });
function rockPaint(K) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, color: new THREE.Color().setScalar(K.light) }); m.customProgramCacheKey = () => 'tf-crag';
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, { stone: { value: picture() }, tfSeen: seen, tfOpen: open, m0: color(K.moss[0]), m1: color(K.moss[1]), m2: color(K.moss[2]), n0: color(K.moss2[0]), n1: color(K.moss2[1]), n2: color(K.moss2[2]), turn: { value: new THREE.Vector2(...K.turn) }, foot: { value: K.foot }, deep: { value: K.deep || 0 }, bare: { value: K.bare ?? -999 }, inner: { value: new THREE.Vector2(...(K.inner || [0, -1])) } });
    sh.vertexShader = 'varying vec3 vP,vU; varying float vGo; attribute vec3 mid;\n' + CUT + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position; vU=normal; vGo=tfAway((modelViewMatrix*vec4(mid,1.)).xyz);');
    sh.fragmentShader = `varying vec3 vP,vU; varying float vGo; uniform sampler2D stone; uniform vec3 m0,m1,m2,n0,n1,n2; uniform vec2 turn; uniform float foot,deep; uniform vec2 inner; uniform float tfOpen,bare;
vec3 tfLean=vec3(0.);
float tfLay(vec3 q,vec3 U,float k){ vec3 W=pow(abs(U),vec3(6.)); W/=W.x+W.y+W.z; vec3 x=texture2D(stone,q.zy).rgb,y=texture2D(stone,q.xz+.37).rgb,z=texture2D(stone,q.xy+.61).rgb; vec2 a=x.rg-.5,b=y.rg-.5,c=z.rg-.5; tfLean+=(vec3(0.,a.y,a.x)*W.x+vec3(b.x,0.,b.y)*W.y+vec3(c.x,c.y,0.)*W.z)*2.*k; return x.b*W.x+y.b*W.y+z.b*W.z; }
` + sh.fragmentShader.replace('#include <color_fragment>', `{ vec3 v=-vViewPosition; if(vGo>.02&&vGo>fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))) discard;      // a stone goes as a whole, never cut through
  float reach=length(v),near=smoothstep(12.,4.,reach),worn=1.-length(vU); vec3 U=normalize(vU),own=vColor.rgb;
  float big=tfLay(vP/${CRAG.large.toFixed(2)},U,1.),small=tfLay(vP.zxy/${CRAG.small.toFixed(2)}+.21,U.zxy,.0),t=big+(small-.5)*(.14+.46*near),soft=texture2D(stone,vP.xz*.045+vP.y*.021).b;
  float bed=vP.y*1.15+.9*(soft-.5)+.25*(big-.5)+.35*sin(vP.x*.21+vP.z*.17),line=smoothstep(.10,.0,abs(fract(bed*.5)-.5)-.02);
  own*=1.+.13*sin(bed*2.1)-.13*line*(1.-smoothstep(.25,.6,abs(U.y))); own=mix(own,own*vec3(1.13,1.0,.88),smoothstep(-.2,.8,sin(bed*1.3+1.))*.6);
  vec3 dark=own*mix(vec3(.56,.48,.76),vec3(.68,.44,.50),smoothstep(-.05,.12,own.r-own.b)),light=own*1.28+vec3(.055,.045,.03);
  vec3 c=mix(dark,own,smoothstep(.06,.44,t)); c=mix(c,light,smoothstep(.52,.86,t)*.9);
  float edge=smoothstep(.010,.075,worn)*smoothstep(.22,.58,big+.35*(small-.5)); c=mix(c,own*1.6+vec3(.12,.10,.08),edge*.8);
  float ao=smoothstep(.10,.92,vColor.a); c*=mix(mix(vec3(.20,.15,.33),vec3(.40,.18,.24),smoothstep(-.05,.12,own.r-own.b)),vec3(1.),ao);
  vec3 W=pow(abs(U),vec3(6.)); W/=W.x+W.y+W.z; float tuftA=texture2D(stone,vP.xz*.21).b*W.y+texture2D(stone,vP.zy*.21).b*W.x+texture2D(stone,vP.xy*.21).b*W.z,hair=texture2D(stone,vP.xz*2.3+.4).b*W.y+texture2D(stone,vP.zy*vec2(2.6,.9)).b*W.x+texture2D(stone,vP.xy*vec2(2.6,.9)).b*W.z;
  float go=smoothstep(turn.x,turn.y,vP.z),rag=1.5*(tuftA-.5)+1.1*(hair-.5)+.5*(soft-.5),g=smoothstep(.66,.78,U.y+rag)*smoothstep(.35,.62,U.y)*smoothstep(foot,foot+.5,vP.y+.6*(soft-.5))*smoothstep(bare,bare+2.,vP.z+4.*(soft-.5));
  float lo=smoothstep(.25,.65,tuftA+.7*(hair-.5)),hi=.6*smoothstep(.5,.85,hair+.6*(tuftA-.5)); vec3 moss=mix(mix(m0,m1,lo),m2,hi),mos2=mix(mix(n0,n1,lo),n2,hi);
  c*=1.-.45*smoothstep(.0,.5,g)*(1.-smoothstep(.5,1.,g)); c=mix(c,mix(moss,mos2,go)*(.35+.65*ao),g); c*=1.-deep*tfOpen*smoothstep(inner.x,inner.y,vP.z)*(1.-smoothstep(5.5,8.5,vP.y)*.8); tfLean*=1.-.6*g; diffuseColor.rgb*=c; }`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(tfLean,0.)).xyz*.62);'); };
  return m;
}
// leaves and stems: lit alike from both sides, and never a blade right across the lens
function leafPaint(K, solid = false) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, color: new THREE.Color().setScalar(K.green) }); m.customProgramCacheKey = () => 'tf-crag-leaf' + solid;
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, { tfSeen: seen, tfOpen: open, gustT: breeze }); sh.vertexShader = 'uniform float gustT;\n' + sh.vertexShader.replace('#include <begin_vertex>', solid ? '#include <begin_vertex>' : '#include <begin_vertex>\n{ float w=sin(gustT*1.3+position.x*.9+position.z*.7+position.y*1.7); transformed+=vec3(.6,.25,.5)*w*.022; }');
    sh.fragmentShader = CUT + sh.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal), nonPerturbedNormal=normal;').replace('#include <color_fragment>', `#include <color_fragment>\nif(tfAway(-vViewPosition)>.5${solid ? '' : '||length(vViewPosition)<1.5'}) discard;`).replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*.10;\n#include <opaque_fragment>'); };
  return m;
}
// ---------- blossoms with real petals ----------
const A = new THREE.Color(), B = new THREE.Color(), tone = (P, v) => { const t = Math.min(.999, Math.max(0, v)) * (P.length - 1), i = t | 0; return A.set(P[i]).lerp(B.set(P[i + 1]), t - i); };
/** puts one blossom into a pile {p, n, c, i}: kind 0 = open, wide petals in two rings, 1 = small, five petals, 2 = a bud */
export function petals(o, pal, kind, M = null, size = 1, seed = 0) {
  const { base, heart } = BLOSSOM[pal], v = new THREE.Vector3(), nn = new THREE.Vector3(), put = (x, y, z, c, nx, ny, nz) => { v.set(x, y, z).multiplyScalar(size); nn.set(nx, ny, nz); if (M) { v.applyMatrix4(M); nn.transformDirection(M); } o.p.push(v.x, v.y, v.z); o.n.push(nn.x, nn.y, nn.z); o.c.push(c.r, c.g, c.b); return o.p.length / 3 - 1; };
  const ring = (n, r, w, low, high, turn, k0, k1) => { for (let i = 0; i < n; i++) { const a = (i + turn) / n * TAU + .12 * Math.sin(i * 3.7 + seed), l = r * (1 + .08 * Math.sin(i * 5.1 + seed)), C = Math.cos(a), S = Math.sin(a), at = (u, s, y, q) => put(C * u - S * s, y, S * u + C * s, tone(base, q), -C * .35 + S * s * .5, .9, -S * .35 - C * s * .5);
    const b = at(.05, 0, low, k0), l1 = at(l * .55, -w * .92, low + high * .62, k0 + (k1 - k0) * .55), r1 = at(l * .55, w * .92, low + high * .62, k0 + (k1 - k0) * .62), m = at(l * .60, 0, low + high * .42, k0 + (k1 - k0) * .42), l2 = at(l * .93, -w * .62, low + high * 1.02, k1), r2 = at(l * .93, w * .62, low + high * 1.02, k1), t = at(l * .97, 0, low + high * .84, k1 - .06); if (kind === 1) o.i.push(b, l1, m, b, m, r1, l1, l2, m, m, l2, r2, m, r2, r1); else o.i.push(b, l1, m, b, m, r1, l1, l2, m, l2, t, m, m, t, r2, m, r2, r1); } };
  if (kind === 2) { for (let i = 0; i < 4; i++) { const a = i / 4 * TAU, b = (i + 1) / 4 * TAU, x = Math.cos, y = Math.sin; const p0 = put(0, -.1, 0, tone(base, .0), x(a), .2, y(a)), p1 = put(x(a) * .30, .30, y(a) * .30, tone(base, .45), x(a), .4, y(a)), p2 = put(x(b) * .30, .30, y(b) * .30, tone(base, .5), x(b), .4, y(b)), p3 = put(0, .95, 0, tone(base, .9), 0, 1, 0); o.i.push(p0, p1, p2, p1, p3, p2); } return; }
  if (kind) ring(5, .5, .24, 0, .16, 0, .12, .95); else { ring(6, .5, .225, 0, .12, 0, .05, .80); ring(5, .34, .16, .05, .20, .4, .30, 1); }
  const h = tone(heart, .8).clone(), d = tone(heart, .1).clone(), n = kind ? 4 : 6, w = kind ? .11 : .10, y = kind ? .07 : .13, top = put(0, y + .07, 0, h, 0, 1, 0), first = o.p.length / 3; for (let i = 0; i < n; i++) put(Math.cos(i / n * TAU) * w, y - .03, Math.sin(i / n * TAU) * w, d, Math.cos(i / n * TAU), .6, Math.sin(i / n * TAU)); for (let i = 0; i < n; i++) o.i.push(top, first + (i + 1) % n, first + i);
}
export const pile = () => ({ p: [], n: [], c: [], i: [] });
export function shape(o) { const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', o.p], ['normal', o.n], ['color', o.c]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); g.setIndex(o.i); g.computeBoundingSphere(); return g; }
let bloomMat = null;
export function petalPaint() {
  if (bloomMat) return bloomMat; const m = bloomMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); m.customProgramCacheKey = () => 'tf-crag-petal';
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, { tfSeen: seen, tfOpen: open, gustT: breeze }); sh.vertexShader = 'uniform float gustT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    #ifdef USE_INSTANCING
    { vec4 at=modelViewMatrix*instanceMatrix[3]; transformed*=smoothstep(.9,2.2,-at.z); vec3 w=instanceMatrix[3].xyz; transformed.xz+=.06*sin(gustT*1.6+w.x*1.1+w.z*.8+w.y); }
    #endif`);
    sh.fragmentShader = CUT + sh.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal), nonPerturbedNormal=normal;').replace('#include <color_fragment>', '#include <color_fragment>\nif(tfAway(-vViewPosition)>.5) discard;').replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*.16;\n#include <opaque_fragment>'); };
  return m;
}
function blossoms(L) {                                     // L = [x, y, z, normal x, y, z, size, color, kind]
  const sets = new Map(), up = new THREE.Vector3(0, 1, 0), n = new THREE.Vector3(), at = new THREE.Vector3(), q = new THREE.Quaternion(), t = new THREE.Quaternion(), big = new THREE.Vector3(), m = new THREE.Matrix4(), c = new THREE.Color(); for (const f of L) { const k = f[7] + ':' + f[8]; if (!sets.has(k)) sets.set(k, []); sets.get(k).push(f); }
  return [...sets].map(([k, F]) => { const [pal, kind] = k.split(':').map(Number), o = pile(); petals(o, pal, kind); const I = new THREE.InstancedMesh(shape(o), petalPaint(), F.length); F.forEach((f, i) => { q.setFromUnitVectors(up, n.set(f[3], f[4], f[5]).normalize()).multiply(t.setFromAxisAngle(up, i * 2.4)); I.setMatrixAt(i, m.compose(at.set(f[0], f[1], f[2]), q, big.setScalar(f[6]))); const v = .90 + .16 * ((i * 7) % 5) / 4; I.setColorAt(i, c.setRGB(v, v * (.97 + .03 * (i % 3)), v)); }); I.computeBoundingSphere(); I.userData.painted = true; I.receiveShadow = true; I.name = 'squeeze:blossoms'; return I; });
}
// a stem of the curtain: leaves in pairs, blossoms that get smaller toward its end. `long` meters down from 0
export function strand(long, pal, rnd) {
  const o = pile(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), way = u => new THREE.Vector3(.16 * Math.sin(u * 5 + long * 3), -u * long, .14 * Math.cos(u * 4 + long * 7)), G = CRAG.vine, col = v => tone(G, v).clone(), n = Math.round(long * 5);
  for (let k = 0; k <= n; k++) { const u = k / n, a = way(u), w = .026 - .016 * u, c = col(.2 + .3 * u), b = o.p.length / 3; for (let j = 0; j < 3; j++) { const x = Math.cos(j * 2.094), z = Math.sin(j * 2.094); o.p.push(a.x + x * w, a.y, a.z + z * w); o.n.push(x, 0, z); o.c.push(c.r, c.g, c.b); } if (k) for (let j = 0; j < 3; j++) { const e = (j + 1) % 3; o.i.push(b - 3 + j, b - 3 + e, b + j, b - 3 + e, b + e, b + j); }
    for (let e = 0; e < 2; e++) { const t = k * 2.1 + e * Math.PI + rnd(), l = (.27 - .12 * u) * (.8 + .4 * rnd()), x = Math.cos(t), z = Math.sin(t), s = l * .33, i = o.p.length / 3; for (const [f, g, h, v] of [[0, 0, 0, .1], [.4, -1, -.10, .45], [.75, -.6, -.32, .6], [1, 0, -.62, .95], [.75, .6, -.32, .75], [.4, 1, -.10, .6], [.5, 0, -.2, .4]]) { const c2 = col(v * (.95 - .15 * e)); o.p.push(a.x + x * l * f - z * s * g, a.y + h * l, a.z + z * l * f + x * s * g); o.n.push(x * .4, .85, z * .4); o.c.push(c2.r, c2.g, c2.b); } for (let h = 0; h < 6; h++) o.i.push(i + h, i + 6, i + (h + 1) % 6); } }
  const many = Math.round(long * 5.5); for (let k = 0; k < many; k++) { const u = Math.min(1, (k + rnd()) / many), a = way(u), t = k * 2.4 + 2 * rnd(), big = u < .5 && k % 4 === 0, s = big ? .46 - .16 * u + .08 * rnd() : (.23 - .11 * u) * (.7 + .7 * rnd()), r = big ? .16 : .12; d.set(Math.cos(t), .55 - 1.2 * u * rnd(), Math.sin(t) * .8 + .3).normalize(); q.setFromUnitVectors(up, d); a.addScaledVector(d, r); M.compose(a, q, one); petals(o, pal, big ? 0 : u > .72 || k % 5 === 2 ? 2 : 1, M, s, k); }
  return shape(o);
}
// ---------- the whole half ----------
const flat = (o, m) => {                                    // packed corners back into plain meters: the paint is laid on by them
  const q = o.geometry, g = new THREE.BufferGeometry(), v = new THREE.Vector3(), P = q.attributes.position, N = q.attributes.normal, p = new Float32Array(P.count * 3), n = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).toArray(p, i * 3); n.set([N.getX(i), N.getY(i), N.getZ(i)], i * 3); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('color', q.attributes.color); { const a = q.attributes.uv, b = q.attributes.uv1; if (a && b) { const c = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) c.set([a.getX(i), b.getX(i), a.getY(i)], i * 3); g.setAttribute('mid', new THREE.BufferAttribute(c, 3)); } }      // the middle of the stone a corner belongs to
  g.setIndex(q.index); g.computeBoundingSphere(); const w = new THREE.Mesh(g, m); w.matrixAutoUpdate = false; w.userData.painted = true; w.receiveShadow = true; return w; };
export function loadRock(which, parent) {
  const K = ROCK[which], group = new THREE.Group(), out = { group, over: [], ready: false, failed: false }; group.position.set(...K.at); group.name = 'squeezeRock'; parent.add(group); picture();
  const gl = new GLTFLoader(); gl.setMeshoptDecoder(MeshoptDecoder); Promise.all([gl.loadAsync(K.file), fetch(K.file.replace('.glb', '.json')).then(r => r.json())]).then(([g, L]) => {
    const rock = rockPaint(K), leaf = leafPaint(K); g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (!o.isMesh) return; const what = /^(Rock|Over|Green|Hang)/.exec(o.name)?.[1] || 'Rock', m = flat(o, { Rock: rock, Over: rock, Green: leaf, Hang: leaf }[what]); m.castShadow = what === 'Rock' || what === 'Over'; m.name = 'squeeze:' + what; group.add(m); if (what === 'Over' || what === 'Hang') out.over.push(m); });
    const loose = blossoms(L.filter(f => f[9])); out.over.push(...loose); group.add(...blossoms(L.filter(f => !f[9])), ...loose); for (const m of out.over) m.visible = false; out.ready = true;
  }).catch(e => { out.failed = true; console.warn('squeeze:', e); });
  return out;
}
