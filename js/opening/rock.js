// THE ROCK ON HIS BACK: made to pass for one of the island's own boulders (js/island/paint.js, cragPaint): the same chipped paint and moss, but
// measured from the rock itself, so nothing swims when it walks. Barnacles, a starfish, weed and a tuft of beach flowers sit on it.
//   const r = walkingRock(); r.root; r.wet.value = 1 (just out of the sea) .. 0; r.crack.value = 0 .. 1; chip(size, seed) = a broken-off piece
import * as T from 'three';
import { outline } from '../core.js';
import { picture, pictures, toLinear } from '../island/paint.js';
import { ZONE_LOOKS } from '../data/zoneLooks.js';
import { mold } from '../demo/finds/tools.js';

export const ROCK = { deep: '#2f2759', low: '#4f4688', mid: '#8176aa', light: '#b3a2c2', sun: '#f3dccb', mossLow: '#1f7566', moss: '#8fcb62', barnacle: ['#a88fae', '#fff0dc'], hole: '#b59aae', star: ['#d8452e', '#ffa94f'], weed: ['#0f5a55', '#46b06a'], stem: ['#1f8a62', '#8fd45c'], petal: ['#ff7fb0', '#ffd6e6'], eye: '#ffd24a', crack: '#ffc45a' };
const chipsTex = picture('rock.webp');
const CALM = { mossLow: '#2a7a6a', moss: '#78b566' };   // the boulders of the pool: quieter, the face in the water comes first
const lin = c => new T.Vector3(...new T.Color(c).convertLinearToSRGB().toArray());

function paintOf(chipsPicture, wet, crack, fine = 1) {
  const m = new T.MeshBasicMaterial({ color: '#fff' }), sun = new T.Vector3(...ZONE_LOOKS.startIsland.sun.dir).normalize(); m.toneMapped = false;
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, pictures(), { chips: { value: chipsPicture }, wet, crack, fine: { value: fine * 1.25 }, sun: { value: sun } }); for (const k of ['deep', 'low', 'mid', 'light', 'sun', 'mossLow', 'moss', 'crack']) sh.uniforms['c_' + k] = { value: lin(fine > 1 && CALM[k] || ROCK[k]) };
    sh.vertexShader = 'attribute float shade;varying vec3 vAt,vN,vL;varying float vShade;\n' + sh.vertexShader.replace('#include <project_vertex>', 'vAt=position;vL=normal;vShade=shade;vN=normalize(mat3(modelMatrix)*normal);\n#include <project_vertex>');
    sh.fragmentShader = 'varying vec3 vAt,vN,vL;varying float vShade;uniform sampler2D ground,chips;uniform vec3 sun,c_deep,c_low,c_mid,c_light,c_sun,c_mossLow,c_moss,c_crack;uniform float wet,crack,fine;\n' + toLinear + sh.fragmentShader.replace('#include <color_fragment>', `vec3 fn=normalize(cross(dFdx(vAt),dFdy(vAt))+vec3(1e-7));vec3 N=normalize(vN);if(dot(fn,vL)<0.)fn=-fn;vec3 bw=pow(abs(fn),vec3(5.));bw/=bw.x+bw.y+bw.z;vec3 P=vAt*fine;
      vec3 k=texture2D(chips,P.zy*.34).rgb*bw.x+texture2D(chips,P.xz*.34+.37).rgb*bw.y+texture2D(chips,P.xy*.34+.61).rgb*bw.z;vec3 g=texture2D(ground,P.xz*.36).rgb;
      float li=dot(N,sun)*.36+.50+.14*N.y;li=li*vShade+(k.r-.5)*.20;li-=.10*k.b;li=clamp(li,0.,1.);
      vec3 c=mix(c_deep,c_low,smoothstep(.02,.22,li));c=mix(c,c_mid,smoothstep(.20,.42,li));c=mix(c,c_light,smoothstep(.42,.64,li));c=mix(c,c_sun,smoothstep(.76,1.0,li));c+=vec3(.17,.13,.10)*k.g*(.35+li)*.7;
      float lie=normalize(vL).y*.75+fn.y*.25+(texture2D(ground,P.xz*.17+.4).b-.5)*.42+(g.g-.42)*.22+(fine>2.?(texture2D(ground,vAt.xz*.11+.13).g-.52)*1.5:0.),moss=smoothstep(fine>2.?.54:.60,fine>2.?.72:.64,lie)*smoothstep(-.12/fine,.45/fine,vAt.y),rim=smoothstep(.50,.60,lie)*(1.-moss)*smoothstep(-.12/fine,.45/fine,vAt.y);
      vec3 gr=mix(c_mossLow,c_moss,clamp(g.g*1.1+li*.75-.42,0.,1.));c*=1.-.32*rim;c=mix(c,gr,moss);
      if(crack>.01){vec3 A=abs(normalize(vL));vec2 f=A.x>A.y&&A.x>A.z?vAt.zy:A.y>A.z?vAt.xz:vAt.xy;f=f*1.02+.16*sin(f.yx*4.+vec2(1.,2.6));vec2 ci=floor(f),cf=fract(f);float d1=9.,d2=9.;for(int j=0;j<9;j++){vec2 o=vec2(float(j%3-1),float(j/3-1)),h=fract(sin(vec2(dot(ci+o,vec2(127.1,311.7)),dot(ci+o,vec2(269.5,183.3))))*43758.5);vec2 q=o+h-cf;float d=dot(q,q);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}
        float line=sqrt(d2)-sqrt(d1),w=.018+.085*crack;c=mix(c,vec3(.10,.06,.18),smoothstep(w,w*.55,line));c=mix(c,c_crack,smoothstep(w*.42*crack,w*.12*crack,line));}
      c=mix(c,c*vec3(.70,.74,.84)+vec3(.02,.03,.05),wet*.65);float shine=pow(max(0.,dot(reflect(-sun,N),normalize(vec3(0.,.55,.83)))),18.);c+=vec3(.55,.62,.60)*shine*wet*(.4+k.r);
      diffuseColor.rgb=toLinear(c);`); };
  m.customProgramCacheKey = () => 'openingRock'; return m;
}
const still = { value: 0 }; let paint = null, worn = null; const wet = { value: 0 }, crack = { value: 0 };   // worn = the rock he wears, it can be wet and cracked
// a ball cut flat in many places, the edges worn round again, then roughened
export function boulder(r, seed, detail = 22) {
  const geo = new T.IcosahedronGeometry(1, detail), a = geo.attributes.position, n = new T.Vector3(), cut = [], shade = new Float32Array(a.count);
  for (let k = 0; k < 24; k++) { const y = 1 - 2 * (k + .5) / 24, q = Math.sqrt(1 - y * y), t = k * 2.4 + seed; cut.push([Math.cos(t) * q, y, Math.sin(t) * q, .80 + .19 * Math.abs(Math.sin(k * 5.3 + seed))]); }
  const at = (v, out) => { let s = 0; for (const [x, y, z, d] of cut) { const h = Math.max(0, (v.x * x + v.y * y + v.z * z) / d); s += h ** 26; } const f = s ** (-1 / 26), b = .020 * Math.sin(v.x * 9 + seed) * Math.cos(v.y * 8 + v.z * 7) + .012 * Math.sin(v.z * 21 + v.y * 17 + seed); return out.set(v.x * (f + b) * r[0], v.y * (f + b) * r[1], v.z * (f + b) * r[2]); };
  const p = new T.Vector3(); for (let i = 0; i < a.count; i++) { n.fromBufferAttribute(a, i).normalize(); at(n, p); a.setXYZ(i, p.x, p.y, p.z); shade[i] = Math.min(1, .62 + .42 * (p.y / r[1] + 1) * .5 + .10 * Math.max(0, p.y / r[1])); }
  // smooth normals over the split corners
  const sum = new Map(), key = i => `${a.getX(i).toFixed(3)},${a.getY(i).toFixed(3)},${a.getZ(i).toFixed(3)}`; geo.computeVertexNormals(); const no = geo.attributes.normal;
  for (let i = 0; i < a.count; i++) { const k = key(i), s = sum.get(k) || [0, 0, 0]; s[0] += no.getX(i); s[1] += no.getY(i); s[2] += no.getZ(i); sum.set(k, s); } for (let i = 0; i < a.count; i++) { n.set(...sum.get(key(i))).normalize(); no.setXYZ(i, n.x, n.y, n.z); }
  geo.setAttribute('shade', new T.BufferAttribute(shade, 1)); geo.userData.at = (v, out = new T.Vector3()) => at(v.clone().normalize(), out); return geo;
}
const solid = (geo, his) => { const m = new T.Mesh(geo, his ? worn ??= paintOf(chipsTex, wet, crack) : paint ??= paintOf(chipsTex, still, still, 2.4)); m.castShadow = true; m.userData.painted = true; return m; };

export function walkingRock() {
  const root = new T.Group(), R = [1.08, 1.10, 1.02], geo = boulder(R, 2), body = solid(geo, true), ink = new T.Mesh(geo, new T.MeshBasicMaterial({ color: '#1a0f33', side: T.BackSide })); ink.scale.setScalar(1.022); ink.userData.ol = ink.userData.painted = true; root.add(body, ink);
  const on = (x, y, z, sink = 0) => { const p = geo.userData.at(new T.Vector3(x, y, z)); return p.multiplyScalar(1 - sink); };
  const extras = mold(({ put, lathe, taper, round, r }) => {
    // barnacles, in three families
    for (const [x, y, z, n] of [[.8, .25, .7, 8], [-.9, -.1, .55, 7], [-.35, .45, .95, 5], [.7, .5, -.6, 6], [-.6, .2, -.8, 6]]) for (let i = 0; i < n; i++) { const p = on(x + (r() - .5) * .62, y + (r() - .5) * .55, z + (r() - .5) * .62, .02), d = p.clone().normalize(), s = .065 + .06 * r(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d), e = new T.Euler().setFromQuaternion(q, 'YXZ');
      lathe(ROCK.barnacle, [[1.0, 0], [.82, .55], [.52, .95], [.40, .98]], p.x, p.y, p.z, s, 9, e.x, e.y, e.z); const h = p.clone().addScaledVector(d, s * .80); put('disc', ROCK.hole, h.x, h.y, h.z, s * .43, s * .43, s * .43, e.x, e.y, e.z); }
    // the starfish holds on at the front
    { const c = on(.52, .50, .90, 0), d = c.clone().normalize(), X = new T.Vector3(0, 1, 0).cross(d).normalize(), Y = d.clone().cross(X); for (let i = 0; i < 5; i++) { const a = i * 1.2566 + .25, u = X.clone().multiplyScalar(Math.sin(a)).addScaledVector(Y, Math.cos(a)), tip = c.clone().addScaledVector(u, .33), t = on(tip.x / R[0], tip.y / R[1], tip.z / R[2], -.015), m = on((c.x + t.x) / 2 / R[0], (c.y + t.y) / 2 / R[1], (c.z + t.z) / 2 / R[2], -.05); taper(ROCK.star, [c.toArray(), m.toArray(), t.toArray()], .105, .035, 10, 8); for (let k = 1; k < 4; k++) { const b = c.clone().lerp(t, k / 4).addScaledVector(d, .075 - .012 * k); put('bead', '#ffe2a8', b.x, b.y, b.z, .018); } } put('ball', ROCK.star, c.x, c.y, c.z, .13); }
    // weed that still hangs down from the sea
    for (let i = 0; i < 13; i++) { const a = i * .52 + .3 * r(), y0 = .25 + .4 * r(), L = .5 + .55 * r(), pts = []; for (let k = 0; k < 5; k++) pts.push(on(Math.sin(a + .10 * Math.sin(k * 2 + i)) , y0 - L * k / 4 * 1.2, Math.cos(a + .10 * Math.sin(k * 2 + i)), -.02 - .012 * k).toArray()); if (Math.cos(a) > .72 && Math.sin(a) > -.1) continue; taper(ROCK.weed, pts, .035, .012, 10, 6); }
    // a tuft on top, with three flowers
    for (let i = 0; i < 22; i++) { const a = i * 2.4, q = .05 + .30 * r(), p = on(Math.sin(a) * q - .12, 1, Math.cos(a) * q - .05, .03), h = .20 + .24 * r(), l = .10 + .10 * r(); taper(ROCK.stem, [p.toArray(), [p.x + Math.sin(a) * l * .4, p.y + h * .6, p.z + Math.cos(a) * l * .4], [p.x + Math.sin(a) * l * 1.2, p.y + h, p.z + Math.cos(a) * l * 1.2]], .026, .004, 6, 5); }
    for (const [x, z, h, lean] of [[-.20, .10, .46, -.1], [.04, .02, .38, .12], [-.12, -.18, .42, .05]]) { const p = on(x, 1, z, .03), t = [p.x + lean, p.y + h, p.z + .06]; taper(ROCK.stem, [p.toArray(), [p.x + lean * .3, p.y + h * .55, p.z], t], .016, .012, 6, 5); for (let i = 0; i < 6; i++) { const a = i * 1.047; put('ball', ROCK.petal, t[0] + Math.sin(a) * .075, t[1] + .01, t[2] + Math.cos(a) * .075, .058, .022, .058, .25 * Math.cos(a), 0, -.25 * Math.sin(a)); } put('ball', ROCK.eye, t[0], t[1] + .02, t[2], .038); }
  }, { seed: 5, line: .008, cast: true }); extras.userData.painted = true; root.add(extras);
  return { root, wet, crack, at: on, dispose() { geo.dispose(); extras.geometry.dispose(); } };
}
export const chip = (r, seed) => { const m = solid(boulder(r, seed, 5)), ink = new T.Mesh(m.geometry, new T.MeshBasicMaterial({ color: '#1a0f33', side: T.BackSide })); ink.scale.setScalar(1.05); ink.userData.painted = true; m.add(ink); return m; };
export { solid as rockMesh };
