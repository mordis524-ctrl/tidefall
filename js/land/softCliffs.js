// SOFTCLIFFS (switch `softCliffs`): how a wall of rock stands in the land, one rule for the cliffs, the loose rocks and the steep ground of Halfstorm, Hoist and the Dandledown. The pieces themselves are sculpted anew too (cliffsSoft.glb, tools/atelier/softcliffs.py): the hero and the camera ask js/data/land/newvale/rockShapesSoft.js.
// A wall is lit at its brow and goes cool and dark toward its foot, and at the foot the ground climbs up into the rock.
// How it knows top and foot: one small picture of the land's heights, R = height, G = how much a wall towers over this spot. Numbers: SOFT in js/data/softCliffs.js.
import * as THREE from 'three';
import { NEW } from '../data/newLooks.js';
import { SOFT as S, sunk } from '../data/softCliffs.js';

export const SOFTCLIFFS = NEW.softCliffs, CLIFFFILE = SOFTCLIFFS ? S.sculpt : 'cliffs', TAG = SOFTCLIFFS ? '-soft' : '';          // TAG: a program of its own, or the old one would be taken from the shelf
const known = new WeakMap(), f = x => Number(x).toFixed(3), v3 = c => `vec3(${c.map(f)})`;
// the uniforms of a land: shared, so a paint can be made before the picture is
export function softUniforms(land) {
  if (!SOFTCLIFFS) return {}; let u = known.get(land); if (u) return u;
  const [x0, z0, x1, z1] = land.bounds, t = new THREE.DataTexture(new Uint16Array(8), 1, 1, THREE.RGBAFormat, THREE.HalfFloatType); t.needsUpdate = true;
  known.set(land, u = { sHigh: { value: t }, sAt: { value: new THREE.Vector4(x0, z0, x1 - x0, z1 - z0) } }); return u;
}
export function softPicture(land, H) {
  if (!SOFTCLIFFS) return; const [x0, z0, x1, z1] = land.bounds, W = Math.min(640, Math.round((x1 - x0) / S.cell)), D = Math.min(640, Math.round((z1 - z0) / S.cell)), h = new Float32Array(W * D), P = new Uint16Array(W * D * 2), half = THREE.DataUtils.toHalfFloat, sx = (x1 - x0) / W, sz = (z1 - z0) / D;
  for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) h[j * W + i] = Math.max(-60, Math.min(200, H.groundAt(x0 + (i + .5) * sx, z0 + (j + .5) * sz) || 0));
  const R = Math.ceil(S.reach / Math.min(sx, sz)); for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) { const o = h[j * W + i]; let most = 0;
    for (let q = 0; q < 8; q++) { const u = Math.sin(q * .785), w = Math.cos(q * .785); for (let r = 1; r <= R; r++) { const a = Math.round(i + u * r), b = Math.round(j + w * r); if (a < 0 || b < 0 || a >= W || b >= D) break; const up = (h[b * W + a] - o - r * sx * .7 /* a mere slope is no wall */) / (2.2 + r * 1.1); if (up > most) most = up; } }
    P[(j * W + i) * 2] = half(o); P[(j * W + i) * 2 + 1] = half(Math.min(1, most)); }
  const t = new THREE.DataTexture(P, W, D, THREE.RGFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; softUniforms(land).sHigh.value = t;
}
// Where a row of cliffs ends, nobody stands beside the last piece: it used to stop in a sharp upright cut in the middle of the grass. Now such an end goes down into the ground.
// One rule for the picture (here), the simple far shape (sinkFar) and what stops hero and camera (js/land/newvale/rockSolid.js, sunk in js/data/softCliffs.js). `ends` = 9: nobody there
export const SOFTEND = SOFTCLIFFS ? `{ float k=smoothstep(${f(S.end[0])},${f(S.end[1])},abs(position.x))*step(8.9,position.x<0.?ends.x:ends.y); transformed.y=position.y*(1.-${f(S.sink)}*k)-.06*k;
      // the part of a piece that reaches back into the hill never stands higher than the ground there: where the hill is thin, a flat dark corner stuck out on its other side, beside the road
      if(position.z<-.3&&color.g<.5){ vec3 w=(instanceMatrix*vec4(transformed,1.)).xyz; float over=w.y+.12-texture2D(sHigh,(w.xz-sAt.xy)/sAt.zw).r; if(over>0.) transformed.y-=over/max(.5,instanceMatrix[1].y)*smoothstep(.3,1.1,-position.z); }${NEW.thinHills ? `
      // THINHILLS: turf and rock behind the brow go right under the ground where the hill is lower than the piece. They stayed in the air as flat sheets and shards beside the castle road (the owner, Dec 29)
      if(position.z<-.02&&instanceMatrix[1].y<12.){ vec3 w=(instanceMatrix*vec4(transformed,1.)).xyz; float g=texture2D(sHigh,(w.xz-sAt.xy)/sAt.zw).r,top=instanceMatrix[3].y+instanceMatrix[1].y,gone=smoothstep(.5,1.1,top-g); transformed.y-=gone*max(0.,w.y-g+1.6)/max(.5,instanceMatrix[1].y)*smoothstep(.02,.22,-position.z); }` : ''} }` : '';
export const SOFTVERTEX = SOFTCLIFFS ? 'uniform sampler2D sHigh; uniform vec4 sAt;\n' : '';
export function sinkFar(g, ends, m, H) {          // m = its place (wallAt)
  if (!SOFTCLIFFS) return g; const P = g.attributes.position, C = g.attributes.color; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); let y = sunk(x, P.getY(i), ends); if (z < -.3 && C.getY(i) < .5) { const w = k => m[k] * x + m[3 + k] * y + m[6 + k] * z + m[9 + k], over = w(1) + .12 - H.groundAt(w(0), w(2)); if (over > 0) y -= over / Math.max(.5, m[4]); } P.setY(i, y); } return g; }
// needs `grain`
export const SOFTGLSL = SOFTCLIFFS ? `
uniform sampler2D sHigh; uniform vec4 sAt;
vec2 tfLand(vec2 p){ return texture2D(sHigh,(p-sAt.xy)/sAt.zw).rg; }
// a picture laid along a wall, whichever way it looks: x runs along it, y up
float tfAlong(vec3 at,vec2 n,vec2 k){ vec2 w=pow(abs(n)+.0001,vec2(5.)); w/=w.x+w.y; float a=w.x>.04?texture2D(grain,vec2(at.z,at.y)*k).g:0.,b=w.y>.04?texture2D(grain,vec2(at.x+17.,at.y)*k).g:0.; w*=step(vec2(.04),w); return (a*w.x+b*w.y)/(w.x+w.y); }
// c = the rock's own color, n = which way the wall looks (flat), U = the way this very spot looks, K = the corner's own numbers, under = the painting of the ground in front of it, tone = the relief
vec3 tfSettle(vec3 c,vec3 at,vec2 n,vec3 under,vec3 band,float tone,float wall,vec3 U,vec4 K){
  float foot=tfLand(at.xz+n*${f(S.front)}).r,top=max(foot,tfLand(at.xz-n*${f(S.back)}).r),rise=at.y-foot,tall=top-foot,big=smoothstep(${f(S.low)},${f(S.high)},tall)*wall,k=clamp(rise/max(1.,tall),0.,1.);
  float wide=tfAlong(at,n,vec2(.013,.021)),mid=tfAlong(at,n,vec2(.061,.083)),fine=tfAlong(at,n,vec2(.31,.29));
  c*=mix(vec3(1.),mix(${v3(S.deep)},${v3(S.lit)},smoothstep(.0,.95,k+.55*(wide-.5)+.25*(mid-.5))),big);                                   // cool and deep below, warm toward the brow
  c=mix(c,c*${v3(S.hollow)},${f(S.hollows)}*big*smoothstep(.53,.40,wide+.35*(mid-.5)));                                                    // broad hollows: whole stretches lie back
  { float e=(K.a-.5)*2.*wall,sun=dot(U,shL); c*=1.-wall*.10+wall*${f(S.form)}*clamp(sun-.15,-.75,.75);                                       // the form itself: a face turned to the sun, a face turned away
    c=mix(c,band*(.80+.45*tone),${f(S.edge)}*smoothstep(.22,.62,e+.5*(fine-.5)+.3*(mid-.5))); c=mix(c,c*${v3(S.gap)},${f(S.gaps)}*smoothstep(.06,.60,-e+.25*(fine-.5))); }          // worn edges are pale, the gaps between the columns are deep
  c=mix(c,band*(.72+.5*tone),.34*big*smoothstep(.80,.99,k+.10*(fine-.5)));                                                                 // the brow has caught the sun for a thousand years
  vec2 e=abs((at.xz-sAt.xy)/sAt.zw-.5); float near=rise-(1.5*(fine-.5)+1.9*(mid-.5))+9.*step(.5,max(e.x,e.y)); c=mix(c,c*mix(vec3(.62),under*1.25,.40),${f(S.contact)}*smoothstep(${f(S.dark)},.0,near));          // the light of the ground, and the dark where the two meet
  c=mix(c,under*(.52+.62*tone)*(.75+.7*fine),smoothstep(${f(S.climb)},${f(S.climb*.45)},rise-1.3*(fine-.5)-.8*(mid-.5)+9.*step(.5,max(e.x,e.y)))*mix(.20,.66,wall));                                                      // and the ground itself climbs into the lowest cracks
  return c; }
// the ground right under a wall: trodden earth in the shade, with crumbs of the rock in it
vec3 tfUnder(vec3 c,vec3 at,vec3 rock,vec3 up){ float t=tfLand(at.xz).g; if(t<.02) return c; float a=texture2D(grain,at.xz*.13).g-.5,b=texture2D(grain,at.zx*.47).g-.5; t=smoothstep(.10,.75,t+.55*a+.22*b)*smoothstep(.7,.88,up.y); return mix(c,mix(c*${v3(S.shade)},c*rock*1.5,.40*smoothstep(.05,.30,a+b)),t*${f(S.under)}); }
` : '';
