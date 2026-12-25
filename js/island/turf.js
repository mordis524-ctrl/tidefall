// START ISLAND: grass and flowers standing on the green, and the turf that hangs over its edge. Painted cards, leaned back toward
// the game camera, in two shared batches. The cards take the ground's own colors at their feet, so they grow out of it.
import * as T from 'three';
import { PLAN, PAINT } from '../data/startIsland.js';
import { heightAt, look, LAWN, onSteps, stand } from './shape.js';
import { painted, own, shown, pictures } from './paint.js';
import { mulberry32 } from '../core.js';

const S = 256, FLOWERS = ['#ff8fc4', '#fff3d6', '#ffcf5e', '#b79bff', '#ff8a72', '#8fe3f2'];
// 4 x 3 cells: four clumps of grass, then eight kinds of flowers
function cards() {
  const c = document.createElement('canvas'); c.width = S * 4; c.height = S * 3; const g = c.getContext('2d'), rnd = mulberry32(44);
  const blade = (x, h, lean, w, a, b) => { const gr = g.createLinearGradient(0, S, 0, S - h); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.beginPath(); g.moveTo(x - w, S); g.quadraticCurveTo(x - w * .7 + lean * .25, S - h * .6, x + lean, S - h); g.quadraticCurveTo(x + w * .9 + lean * .3, S - h * .5, x + w, S); g.fill(); };
  const cell = (i, j, run) => { g.save(); g.translate(i * S, j * S); g.beginPath(); g.rect(2, 2, S - 4, S - 4); g.clip(); run(); g.restore(); };
  for (let i = 0; i < 4; i++) cell(i, 0, () => { const n = 11 + i * 2; for (let k = 0; k < n; k++) { const t = (k + .5) / n, sh = .6 + rnd() * .4; blade(S * (.24 + .52 * t), S * (.5 + .44 * rnd()) * (1 - Math.abs(t - .5) * .75), (t - .5) * S * .62 + (rnd() - .5) * 26, 8 + rnd() * 6, `rgb(${46 * sh},0,0)`, `rgb(${255 * sh},0,0)`); } });
  const petals = (X, Y, r, h, n, long = 1) => { g.save(); g.translate(X, Y); g.scale(1, .84); g.rotate(rnd() * 6);
    for (let q = 0; q < n; q++) { g.rotate(Math.PI * 2 / n); const w = 5 / n; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-r * .75 * w, -r * .5 * long, -r * .45 * w, -r * 1.12 * long, 0, -r * .92 * long); g.bezierCurveTo(r * .45 * w, -r * 1.12 * long, r * .75 * w, -r * .5 * long, 0, 0); g.fillStyle = h; g.fill(); const pg = g.createLinearGradient(0, 0, 0, -r * long); pg.addColorStop(0, 'rgba(140,30,110,.5)'); pg.addColorStop(.5, 'rgba(255,255,255,0)'); pg.addColorStop(1, 'rgba(255,255,255,.7)'); g.fillStyle = pg; g.fill(); }
    g.fillStyle = '#f59a2e'; g.beginPath(); g.arc(0, 0, r * .25, 0, 7); g.fill(); g.fillStyle = '#ffdf7a'; g.beginPath(); g.arc(-r * .05, -r * .06, r * .16, 0, 7); g.fill(); g.restore(); };
  for (let k = 0; k < 8; k++) cell(k % 4, 1 + (k >> 2), () => {
    const h = FLOWERS[k % 6]; for (let b = 0; b < 7; b++) blade(S * (.32 + .06 * b), S * (.32 + .22 * rnd()), (b - 3) * 22, 8, '#1f7f5c', '#9bdc72');
    if (k === 6) { for (let q = 0; q < 3; q++) { const x = S * (.3 + .2 * q), top = S * (.14 + .1 * Math.abs(q - 1)); g.strokeStyle = '#3c9a62'; g.lineWidth = 6; g.beginPath(); g.moveTo(S * .5, S); g.quadraticCurveTo(x, S * .7, x, top); g.stroke(); for (let y = top; y < S * .62; y += 15) { const w = 7 + (y - top) * .055; g.fillStyle = y < top + 34 ? '#f7b4ff' : '#c46be6'; g.beginPath(); g.ellipse(x - w * .6, y, w, 9, .4, 0, 7); g.ellipse(x + w * .6, y + 6, w, 9, -.4, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(x - w * .7, y - 3, w * .45, 3.5, .4, 0, 7); g.fill(); } } return; }
    const heads = k === 7 ? [[.3,.4,24],[.44,.26,26],[.6,.34,25],[.72,.5,22],[.52,.52,24],[.24,.58,20]] : k % 2 ? [[.28,.32,36],[.60,.22,42],[.76,.50,32],[.44,.56,32]] : [[.5,.25,50],[.24,.48,37],[.76,.50,39]];
    for (const [x, y, r] of heads) { const X = x * S, Y = y * S; g.strokeStyle = '#3c9a62'; g.lineWidth = 6; g.beginPath(); g.moveTo(S * .5, S); g.quadraticCurveTo(X, S * .8, X, Y); g.stroke(); petals(X, Y, r, k === 7 ? '#ffffff' : h, k === 1 || k === 7 ? 9 : 5); }
  });
  const t = new T.CanvasTexture(c); t.anisotropy = 4; return t;
}
function hanging() {
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), rnd = mulberry32(31);
  for (let q = 0; q < 2; q++) { g.save(); g.translate(q * 256, 0); g.beginPath(); g.rect(1, 1, 254, H - 2); g.clip();
    g.fillStyle = 'rgb(150,0,0)'; g.beginPath(); g.moveTo(26, 70); g.quadraticCurveTo(40, 4, 128, 6); g.quadraticCurveTo(216, 4, 230, 70); g.quadraticCurveTo(128, 130, 26, 70); g.fill();
    for (let k = 0; k < 50; k++) { const x = 26 + rnd() * 204, y = 10 + rnd() * 34 + Math.abs(x - 128) * .16, L = (90 + rnd() * 135) * (1 - Math.abs(x - 128) / 330), w = 7 + rnd() * 6, b = (x - 128) * .16 + (rnd() - .5) * 34, s = .66 + rnd() * .34, gr = g.createLinearGradient(0, y, 0, y + L); gr.addColorStop(0, `rgb(${215 * s},0,0)`); gr.addColorStop(.5, `rgb(${170 * s},0,0)`); gr.addColorStop(1, `rgb(${90 * s},0,0)`);
      g.fillStyle = gr; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w + b * .2, y + L * .6, x + b, y + L); g.quadraticCurveTo(x + w * 1.2 + b * .3, y + L * .5, x + w, y); g.fill(); }
    g.restore(); }
  return new T.CanvasTexture(c);
}
const P = PAINT.turf, F = PAINT.fringe;

export function makeTurf(ctx, { free, seed = 5 }) {
  const rnd = mulberry32(seed), spots = [];
  const wave = (x, z) => .5 + .5 * Math.sin(x * .42 + 1.7) * Math.sin(z * .5 + x * .16) , drift = (x, z) => Math.sin(x * .55 + 2 + z * .2) * Math.sin(z * .62 + x * .22) + .4 * Math.sin(x * 1.3 - z * 1.1);
  // Flowers grow in families: long drifts of one kind with a second one mixed in, thick in the middle, a few runaways at the edge, and open
  // lawn between them. Where they are: seeded, so the island looks the same every time.
  const own2 = mulberry32(91), beds = [], KIND = [[4, 11], [5, 6], [6, 11], [7, 9], [8, 5], [9, 7], [10, 4], [11, 9]];
  for (let i = 0; i < 900 && beds.length < 17; i++) { const x = -25 + own2() * 50, z = -24 + own2() * 35, l = look('lawn', x, z), k = look('knoll', x, z); if (l < .5 || Math.abs(k + .4) < 1 || look('path', x, z) < .25 || free(x, z, 0) < .35 || beds.some(b => Math.hypot(b.x - x, b.z - z) < 6.4)) continue;
    const a = own2() * 3.14, q = KIND[(beds.length * 3 + (own2() * 2 | 0)) % 8]; beds.push({ x, z, c: Math.cos(a), s: Math.sin(a), long: 1.9 + 1.9 * own2(), wide: .75 + .6 * own2(), main: q[0], with: q[1] }); }
  const inBed = (x, z) => { let best = 0, at = null; for (const b of beds) { const dx = x - b.x, dz = z - b.z, u = (dx * b.c + dz * b.s) / b.long, v = (-dx * b.s + dz * b.c + .35 * Math.sin(u * 2.4 + b.x)) / b.wide, d = Math.hypot(u, v) + .22 * Math.sin(x * 2.3 + z * 1.1) * Math.sin(z * 2.7 - x * .8), k = Math.max(0, Math.min(1, (1.12 - d) / .62)); if (k > best) { best = k; at = b; } } return [best, at]; };
  for (let i = 0; i < 34000; i++) {
    const x = -26 + rnd() * 52, z = -26 + rnd() * 38.5, l = look('lawn', x, z), k = look('knoll', x, z), p = look('path', x, z), [t, side] = onSteps(x, z);
    if (l < .12 || (k > -1.0 && k < .18) || (side < PLAN.steps.half + .3 && t > -.1 && t < 1.15)) continue;
    const room = Math.min(free(x, z, 0), p - .06); if (room < .04) continue;
    const rim = Math.exp(-Math.pow((Math.min(l, room * 1.4) - .35) / .4, 2)), v = drift(x, z);
    // three moods: open lawn (nearly bare), longer grass, and the drifts
    const [bed, family] = inBed(x, z), calm = Math.max(0, Math.min(1, (.10 - v) / .35));
    const clump = Math.max(0, .5 + .8 * Math.sin(x * 1.7 + z * .6 + 2 * Math.sin(z * .5)) * Math.sin(z * 1.5 - x * .45));   // tufts stand in families, with bare lawn between them
    if (rnd() > (.03 + .50 * wave(x, z)) * clump * (1 - .86 * calm) * (1 - .8 * bed) + .92 * bed + .40 * rim) continue;
    const fl = rnd() < .90 * bed ** .7 + .0015, kind = fl ? family && bed > 0 ? rnd() < .15 ? family.with : family.main : 11 : Math.floor(rnd() * 4);
    let s = fl ? .42 + rnd() * .22 + .26 * bed : .22 + .50 * rnd() ** 1.7 + .24 * wave(x, z) * clump; s = Math.min(s, .30 + room * .9);
    spots.push([x, z, kind, s, rnd()]);
  }
  // a few tufts and sea oats in the sand just below the green
  for (let i = 0; i < 2600; i++) { const x = -27 + rnd() * 54, z = 0 + rnd() * 15, l = look('lawn', x, z), p = look('path', x, z); if (l > -.25 || l < -2.6 || p < .4 || look('coast', x, z) < 2.6 || free(x, z, 0) < .2 || rnd() > .10 + .5 * Math.exp(-Math.pow((l + .6) / .5, 2)) || Math.sin(x * .9 + 2) * Math.sin(z * .7 + x * .3) < -.05) continue; spots.push([x, z, Math.floor(rnd() * 4), .36 + rnd() * .3, rnd()]); }
  spots.sort((a, b) => b[1] - a[1]);   // nearest first: what they hide is never painted
  const g = new T.PlaneGeometry(1, 1).translate(0, .5, 0), o = new T.InstancedMesh(g, null, spots.length), d = new T.Object3D(), tone = new Float32Array(spots.length * 4);
  spots.forEach(([x, z, k, s, r], i) => { d.position.set(x, heightAt(x, z) - .03, z); d.rotation.set(-.62 - r * .15, (r - .5) * .9, ((r * 7) % 1 - .5) * .2, 'YXZ'); d.scale.set(s * (r < .5 ? -1 : 1) * 1.05, s, s); d.updateMatrix(); o.setMatrixAt(i, d.matrix); tone.set([k, (r * 13) % 1, wave(x, z), r], i * 4); });
  g.setAttribute('kind', new T.InstancedBufferAttribute(tone, 4));
  o.material = painted({ name: 'turf', uniforms: { ...pictures(), art: { value: cards() }, tLow: { value: shown(P.low) }, tMid: { value: shown(P.mid) }, tSun: { value: shown(P.sun) }, tTip: { value: shown(P.tip) }, shadeC: { value: shown(PAINT.shade) } },
    vertexHead: 'attribute vec4 kind;varying vec2 vCell;varying vec3 vKind;varying float vT;\n',
    vertex: `vCell=vec2((mod(kind.x,4.)+uv.x*.98+.01)/4.,(2.-floor(kind.x/4.)+uv.y*.98+.01)/3.);vKind=kind.xyz;vT=uv.y;{ vec3 stem=instanceMatrix[3].xyz;transformed.x+=uv.y*uv.y*(.075*sin(now*1.5+stem.x*.5+stem.z*.35)+.03*sin(now*3.1+kind.w*20.)); }`,
    head: 'uniform sampler2D art,ground;uniform vec3 tLow,tMid,tSun,tTip,shadeC;varying vec2 vCell;varying vec3 vKind;varying float vT;\n',
    code: `vec4 t=texture2D(art,vCell);if(t.a<.5)discard;
      if(vKind.x<3.5){ float big=texture2D(ground,at.xz*.021+.2).b;float k=clamp(t.r*(.32+.78*vT)+(vKind.y-.5)*.22+(vKind.z-.5)*.22+(big-.5)*.5,0.,1.);c=k<.45?mix(tLow,tMid,k/.45):mix(tMid,tSun,(k-.45)/.55);c=mix(c,tTip,smoothstep(.72,1.,k)*.8);c*=.80+.24*smoothstep(0.,.5,vT); }
      else c=t.rgb*(.94+.12*vKind.y);
      {vec3 g1=texture2D(ground,at.xz*.19).rgb,g2=texture2D(ground,at.xz*.31+vec2(.13,.71)).rgb;sunny=leafyShadow(vec2(g1.g,g2.g)*1.1,vec2(g2.b,g1.b),.0165);}sunny=max(sunny,sunSpots(at.xz,1.));c=leafShade(c,sunny);a=1.;` });
  own(o); o.name = 'islandTurf'; ctx.scene.add(o);

  // the hanging edge: along the green, and round the top of the knoll
  const list = [], walk = (L, at, drop) => { let run = 0; for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length], n = Math.hypot(b[0] - a[0], b[1] - a[1]); for (; run < n; run += .27) { const t = run / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; at(x, z, (b[0] - a[0]) / n, (b[1] - a[1]) / n, drop); } run -= n; } };
  const settle = (name, x, z, goal) => { for (let i = 0; i < 6; i++) { const e = .15, v = look(name, x, z) - goal, gx = (look(name, x + e, z) - look(name, x - e, z)) / (2 * e), gz = (look(name, x, z + e) - look(name, x, z - e)) / (2 * e), m = gx * gx + gz * gz || 1; x -= v * gx / m * .8; z -= v * gz / m * .8; } return [x, z]; };
  const put = (name, goal, big) => (x, z) => { [x, z] = settle(name, x, z, goal); const e = .2, gx = look(name, x + e, z) - look(name, x - e, z), gz = look(name, x, z + e) - look(name, x, z - e), m = Math.hypot(gx, gz) || 1; const [t, side] = onSteps(x, z);
    if (name === 'lawn' && (look('knoll', x, z) > -1.2 || look('path', x, z) < .15 + .3 * rnd())) return; if (name === 'knoll' && side < PLAN.steps.half + .35 && t > .4) return;
    const nx = -gx / m, nz = -gz / m; if (nz < -.55) return; list.push([x, z, nx, nz, big * (.8 + rnd() * .4), rnd()]); };
  walk(LAWN, put('lawn', .10, .62)); walk(LAWN, put('lawn', -.10, .5));
  const K = PLAN.knoll, ring = Array.from({ length: 80 }, (_, i) => [K.at[0] + Math.cos(i / 80 * 6.2832) * K.r[0], K.at[1] + Math.sin(i / 80 * 6.2832) * K.r[1]]);
  walk(ring, put('knoll', .12, .85)); walk(ring, put('knoll', -.08, .7));
  const f = new T.PlaneGeometry(1, 1, 1, 3).translate(0, -.5, 0), h = new T.InstancedMesh(f, null, list.length), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), M = new T.Matrix4(), var_ = new Float32Array(list.length * 2);
  list.sort((a, b) => b[1] - a[1]);
  list.forEach(([x, z, nx, nz, s, r], i) => { const high = look('knoll', x, z) > -.5, y = (high ? K.top : heightAt(x + -nx * .35, z + -nz * .35)) + .07; const dn = high ? .80 : .42, out = Math.sqrt(1 - dn * dn); X.set(-nz, 0, nx).multiplyScalar(s * 1.1); Y.set(-nx * out, dn, -nz * out).multiplyScalar(s); Z.crossVectors(X, Y).normalize(); M.makeBasis(X, Y, Z).setPosition(x - nx * .10, y, z - nz * .10); h.setMatrixAt(i, M); var_.set([r, (r * 17) % 1], i * 2); });
  f.setAttribute('kind', new T.InstancedBufferAttribute(var_, 2));
  h.material = painted({ name: 'fringe', uniforms: { art: { value: hanging() }, lo: { value: shown(F[0]) }, mi: { value: shown(F[1]) }, hi: { value: shown(F[2]) }, shadeC: { value: shown(PAINT.shade) } }, vertexHead: 'attribute vec2 kind;varying vec2 vCell;varying float vK;\n',
    vertex: 'vCell=vec2((step(.5,kind.x)+uv.x*.99+.005)*.5,uv.y);vK=kind.y;{ float d=1.-uv.y;transformed.x+=d*d*.05*sin(now*1.3+instanceMatrix[3].x*.8+kind.y*5.);transformed.z+=(kind.y-.5)*.06; }', head: 'uniform sampler2D art;uniform vec3 lo,mi,hi,shadeC;varying vec2 vCell;varying float vK;\n',
    code: 'vec4 t=texture2D(art,vCell);if(t.a<.5)discard;float k=t.r*(.86+.28*vK);c=mix(lo,mi,smoothstep(.12,.5,k));c=mix(c,hi,smoothstep(.45,.95,k));sunny=max(sunny,sunSpots(at.xz,1.));c=leafShade(c,sunny);a=1.;' });
  own(h); h.name = 'islandFringe'; ctx.scene.add(h);
}
