// THE EMBER DEPTHS' MOVING PARTS IN GRAY: the lava that climbs, bellows, ladles on their rail, the channel between two lanes, the lift whose
// walls slide past, drawings, the hook, the blue pool, the last door. Told what to show by js/runs/emberRooms.js. Colors: js/data/mapLooks.js.
import * as T from 'three';
import { glowTex, toonRamp } from '../core.js';
import { MAP_LOOKS } from '../data/mapLooks.js';
import { grayDoor } from './mapDoor.js';
const C = MAP_LOOKS.ember;

const V = 'varying vec3 p; void main(){ vec4 w=modelMatrix*vec4(position,1.); p=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }';
// one patch of floor under lava: mode 0 = a round front around `m`, mode 1 = a front along the direction `u` from point `m`. far = distance on the course
const F = `varying vec3 p; uniform float t,head,tail,s0,mode,power; uniform vec2 m,u;
  float n(vec2 q){return .5+.25*sin(q.x*1.7+sin(q.y*1.3+t*.3)*1.4)+.25*sin(q.y*2.1-q.x*.6+t*.24);}
  void main(){
    float far=s0+(mode<.5?distance(p.xz,m):dot(p.xz-m,u)); far+=.55*(n(p.xz*.9)-.5)+.3*sin(p.x*1.9+p.z*1.3);
    float in1=smoothstep(head,head-.25,far), age=clamp((head-far)/tail,0.,1.); if(in1<.02||age>=1.)discard;
    float vein=n(p.xz*1.1+vec2(t*.12,-t*.08)), crust=smoothstep(.015,.11,abs(vein-.5)), rim=smoothstep(1.5,0.,head-far);
    vec3 hot=mix(vec3(.95,.2,.02),vec3(1.,.46,.07),smoothstep(.05,.0,abs(vein-.5))), cold=mix(vec3(.5,.06,.02),vec3(.17,.03,.035),smoothstep(.1,.3,abs(vein-.5)));
    vec3 col=mix(hot,cold,crust*.9*(1.-rim*.7)); float cool=smoothstep(.78,1.,age); col=mix(col,vec3(.13,.09,.12),cool); col+=vec3(1.,.55,.12)*rim*.7;
    gl_FragColor=vec4(col*power,in1*(1.-smoothstep(.93,1.,age))*.97);
    #include <colorspace_fragment>
  }`;
const lavaMat = (o = {}) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: V, fragmentShader: F, uniforms: { t: { value: 0 }, head: { value: 0 }, tail: { value: 30 }, s0: { value: o.s0 || 0 }, mode: { value: o.mode || 0 }, power: { value: 1 }, m: { value: new T.Vector2(...(o.m || [0, 0])) }, u: { value: new T.Vector2(...(o.u || [1, 0])) } } });
const flat = poly => new T.ShapeGeometry(new T.Shape(poly.map(([x, z]) => new T.Vector2(x, -z)))).rotateX(-Math.PI / 2);

export function createEmberLooks({ scene, layout: L, groundY, burst, ringFx, realDoor }) {
  const mats = {}, toon = c => mats[c] ??= new T.MeshToonMaterial({ color: c, gradientMap: toonRamp }), light = c => mats['!' + c] ??= new T.MeshBasicMaterial({ color: c, toneMapped: false });
  const add = (g, m, x, y, z, to = scene) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = !!m.isMeshToonMaterial; o.userData.painted = true; to.add(o); return o; };
  const glow = (x, y, z, c, s, op = 0) => add(new T.PlaneGeometry(s, s).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: glowTex, color: c, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }), x, y, z);
  const group = (x, y, z, to = scene) => { const g = new T.Group(); g.position.set(x, y, z); to.add(g); return g; }, box = (a, b, c) => new T.BoxGeometry(a, b, c);
  const seg = L.map.lava.tail, sheets = [], spot = new T.Color(2.4, 1.2, .3);
  let P = null, bellows, puff = 0, ladles = [], streams = [], mold, flow, strips = [], bands = [], tool, hookTool, fire, pool, hung = [], keyDoor, door = null, beatT = 9, big = 0, heatGlow, beats = [];

  function build(spots) {
    P = spots;
    // ---- the lava: one sheet per room and per straight piece of a way ----
    for (const c of P.lava.courses) for (const a of c.areas) {
      if (a.room) { const m = lavaMat({ s0: a.s0, m: [a.mouth.x, a.mouth.z] }), o = add(flat(a.room.poly), m, 0, a.room.y + .055, 0); o.renderOrder = 2; sheets.push({ o, m, c, a }); }
      else for (const q of a.way.seg) {   // strips that follow the slope
        const w = a.way.w / 2, pos = [], idx = []; for (let s = 0; s <= q.l + .01; s += .5) { const d = Math.min(s, q.l), x = q.x0 + q.ux * d, z = q.z0 + q.uz * d, y = a.way.heightAt(q.s + d) + .045; pos.push(x - q.uz * w, y, z + q.ux * w, x + q.uz * w, y, z - q.ux * w); const k = pos.length / 3; if (k > 2) idx.push(k - 4, k - 3, k - 2, k - 2, k - 3, k - 1); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const m = lavaMat({ mode: 1, s0: a.s0 + q.s - a.way.sa, m: [q.x0, q.z0], u: [q.ux, q.uz] }), o = add(g, m, 0, 0, 0); o.renderOrder = 2; o.frustumCulled = false; sheets.push({ o, m, c, a }); }
    }
    // ---- 2 the bellows: a wedge that breathes, its nozzle toward the door ----
    { const { x, z } = P.bellows, y = groundY(x, z); bellows = group(x, y, z - 1.7); add(box(2.6, .18, 1.9), toon(C.wood), 0, .3, 0, bellows); const top = bellows.top = group(-1.3, .4, 0, bellows); add(box(2.6, .18, 1.9), toon(C.wood), 1.3, .55, 0, top); add(box(2.2, .5, 1.5), toon(C.iron), 1.3, .22, 0, top); add(new T.CylinderGeometry(.16, .3, 1.2, 8).rotateZ(-Math.PI / 2), toon(C.brass), 1.9, .4, 0, bellows); glow(x, y + .06, z, C.brass, 4.4, .5); heatGlow = glow(x + 2, y + .08, z - 1.4, C.hot, 5); }
    // ---- 3 ladles on a rail overhead; a round shadow on the floor shows where each is ----
    { const r = P.rail, y = L.by.ladle.y; const sh = new T.CircleGeometry(1.5, 28).rotateX(-Math.PI / 2), shade = new T.MeshBasicMaterial({ color: '#120a16', transparent: true, opacity: .42, depthWrite: false });
      for (let i = 0; i < r.n; i++) { const g = group(0, y, r.z); add(new T.CylinderGeometry(1, .72, 1.15, 14), toon(C.iron), 0, 4.4, 0, g); add(new T.CylinderGeometry(.86, .86, .08, 14), light(C.hot), 0, 4.96, 0, g); for (const e of [-1, 1]) add(box(.07, 1.5, .07), toon(C.dark), e * .95, 5.5, 0, g); add(sh, shade, 0, .05, 0, g).renderOrder = 2; g.scale.set(.74, 1, .74); ladles.push(g); }
      P.levers.forEach(({ x, z }) => { const h = groundY(x, z); add(box(.8, .3, .6), toon(C.kerb), x, h + .15, z); const s = add(box(.12, 1.3, .12), toon(C.brass), x, h + .8, z); s.rotation.z = .4; add(new T.SphereGeometry(.17, 10, 8), toon(C.gold), x - .27, h + 1.4, z); glow(x, h + .06, z, C.brass, 3.2, .45); }); }
    { const { x, z } = P.mold, y = groundY(x, z) + .035; mold = group(x, y, z); const dark = new T.MeshBasicMaterial({ color: '#1c121f' }), rim = light('#a8713a'), key = (m, k, dy) => { add(new T.RingGeometry(.3, .3 + .28 * k, 20).rotateX(-Math.PI / 2), m, -.75, dy, 0, mold); add(new T.PlaneGeometry(1.35, .2 * k).rotateX(-Math.PI / 2), m, .4, dy, 0, mold); for (const e of [.55, .95]) add(new T.PlaneGeometry(.2 * k, .42 * k).rotateX(-Math.PI / 2), m, e, dy, .25, mold); }; add(new T.PlaneGeometry(2.9, 1.7).rotateX(-Math.PI / 2), rim, 0, 0, 0, mold); add(new T.PlaneGeometry(2.7, 1.5).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#57475c' }), 0, .008, 0, mold); mold.fill = dark; key(dark, 1.3, .016); }
    { const g = L.gates.find(g => g.path.id === 'keyway'); keyDoor = group(g.x, g.y, g.z); keyDoor.rotation.y = Math.atan2(g.ux, g.uz); add(box(g.w + .3, 2.2, .35), toon(C.iron), 0, 1.1, 0, keyDoor); add(new T.TorusGeometry(.34, .1, 8, 18), toon(C.brass), 0, 1.35, -.22, keyDoor); add(box(.16, .5, .1), toon(C.brass), 0, .95, -.22, keyDoor); keyDoor.y0 = g.y; }
    // ---- 5 three suits that aren't empty ----
    hung = P.hung.map(p => { const g = group(p.x, groundY(p.x, p.z), p.z); suit(g, .95); return g; });
    // ---- 6 the channel ----
    { const r = L.by.molds, w = L.map.flow.half, c = r.c; flow = lavaMat({ mode: 1, s0: 0, m: [c[0], c[1] - r.rz], u: [0, 1] }); flow.uniforms.tail.value = 1e4; const o = add(flat([[c[0] - w, c[1] - r.rz + .2], [c[0] + w, c[1] - r.rz + .2], [c[0] + w, c[1] + r.rz - .2], [c[0] - w, c[1] + r.rz - .2]]), flow, 0, r.y + .06, 0); o.renderOrder = 2; flow.warn = add(new T.PlaneGeometry(w * 2, r.rz * 2 - .4).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffb02e', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), c[0], r.y + .05, c[1]); flow.head = 0; }
    // ---- 9 the lift: bands of light on the shaft slide up past it, and the strips under the falls ----
    { const r = L.by.drop, [x, z] = r.c, a = r.rx, d = L.map.drop.deep; for (let i = 0; i < 5; i++) { const g = group(x, 0, z), m = toon(i % 2 ? C.wall : C.kerb); for (const [w, l, dx, dz] of [[a * 2 + 4.6, .8, 0, -a - 2], [.8, a * 2 + 4, -a - 2, 0], [.8, a * 2 + 4, a + 2, 0]]) add(box(w, .7, l), m, dx, 0, dz, g); for (let k = 0; k < 4; k++) add(box(.5, .35, .1), light(C.lamp), -7.5 + k * 5, 0, -a - 1.55, g); bands.push(g); }
      strips = [[-a + d / 2, 0, d, a * 2], [a - d / 2, 0, d, a * 2], [0, -a + d / 2, a * 2, d], [0, a - d / 2, a * 2, d]].map(([dx, dz, w, l]) => { const m = lavaMat({ s0: 0, m: [x + dx, z + dz] }); m.uniforms.tail.value = 1e4; const o = add(new T.PlaneGeometry(w, l).rotateX(-Math.PI / 2), m, x + dx, r.y + .06, z + dz), warn = add(new T.PlaneGeometry(w, l).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffb02e', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), x + dx, r.y + .05, z + dz); o.renderOrder = 2;
        const fall = add(box(dx ? .5 : l > w ? .5 : w * .9, 7, dz ? .5 : l * .9), new T.MeshBasicMaterial({ color: '#ff7a24', transparent: true, opacity: .9, toneMapped: false }), x + dx * 1.42, 1.2, z + dz * 1.42); return { o, m, warn, fall, head: 0 }; }); }
    // ---- 7 and 1: the tool behind the third drawing, and the empty hook ----
    { const d = P.drawings[L.map.drawings.right], y = groundY(d.x, d.z); tool = group(d.x, y + 1.35, L.by.bed.c[1] - L.by.bed.rz + .25); hammer(tool); glow(d.x, y + .06, d.z, C.brass, 2.2, .35); }
    { const { x, z } = P.hook, y = groundY(x, z), wall = L.by.stove.c[1] - L.by.stove.rz + .9; hookTool = group(x, y + 1.5, wall); hammer(hookTool); glow(x, y + .06, z, C.brass, 2.8, .4); const s = L.by.stove.c; fire = [glow(s[0] - 1.6, y + .1, s[1] - 4.6, C.hot, 9), add(new T.ConeGeometry(.6, 1.6, 8), light(C.gold), s[0] - 1.6, y + 1, s[1] - 6.1), add(new T.ConeGeometry(.35, 1, 8), light('#fff0b0'), s[0] - 1.6, y + .8, s[1] - 5.8)]; }
    // ---- 10 the pool ----
    { const { x, z } = P.pool, y = groundY(x, z), r = L.map.pool.r; pool = new T.MeshBasicMaterial({ color: C.pool, transparent: true, opacity: .86 }); add(new T.CircleGeometry(r, 40).rotateX(-Math.PI / 2), pool, x, y + .05, z); add(new T.CircleGeometry(r * .62, 36).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: C.poolDeep, transparent: true, opacity: .7 }), x, y + .06, z); pool.shine = glow(x, y + .08, z, C.cool, r * 3, .35); }
    // the hammer's beat runs through the lamps' floor glow in the rooms you stand in
    beats = L.rooms.filter(r => ['stove', 'bellows', 'yard', 'rejects', 'molds'].includes(r.id)).map(r => glow(r.c[0], r.y + .07, r.c[1], C.hot, Math.max(r.rx, r.rz) * 1.7));
    if (!realDoor) door = grayDoor({ scene, groundY, gate: P.door, colors: { ...C, bell: C.iron, eyes: C.hot } });
  }
  const hammer = g => { add(box(.12, .9, .1), toon(C.wood), 0, -.1, 0, g); add(box(.55, .26, .24), toon(C.brass), 0, .35, 0, g); };
  function suit(g, k) { const m = toon(C.iron), t = toon(C.prop); add(box(1 * k, 1.1 * k, .6 * k), m, 0, 1.55 * k, 0, g); add(box(.5 * k, .5 * k, .5 * k), t, 0, 2.4 * k, 0, g); for (const e of [-1, 1]) { add(box(.55 * k, .4 * k, .6 * k), t, e * .72 * k, 2 * k, 0, g); add(box(.32 * k, 1 * k, .36 * k), m, e * .74 * k, 1.35 * k, 0, g); add(box(.38 * k, .95 * k, .42 * k), m, e * .28 * k, .5 * k, 0, g); } }

  function pour(x, wait) { const y = L.by.ladle.y, r = L.map.rail.radius; const ring = add(new T.RingGeometry(r - .16, r, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffb02e', transparent: true, opacity: .9, depthWrite: false, toneMapped: false }), x, y + .07, P.rail.z), fill = add(new T.CircleGeometry(r, 36).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ff6a1c', transparent: true, opacity: .3, depthWrite: false, toneMapped: false }), x, y + .06, P.rail.z), jet = add(new T.CylinderGeometry(.22, .34, 4.4, 10), light(C.gold), x, y + 2.2, P.rail.z); jet.visible = false; streams.push({ ring, fill, jet, t: 0, wait, x }); }
  function flag(name, v, quiet) {
    const [what, k] = name.split(':');
    if (what === 'sprung' && v) { const g = hung[+k]; g.visible = false; if (!quiet) burst(g.position.x, 1.4, g.position.z, spot, 18); }
    else if (what === 'pump' && !quiet) { puff = 1; burst(P.bellows.x + 1.6, 1, P.bellows.z - 1.4, spot, 16); }
    else if (what === 'key') { mold.fill.color.set(v ? C.gold : '#1c121f'); if (!quiet) burst(P.mold.x, .5, P.mold.z, spot, 24); }
    else if (what === 'tool') tool.visible = !v; else if (what === 'stove') { hookTool.visible = !!v; if (!quiet) burst(P.hook.x, 1.6, P.hook.z, spot, 30); }
    else if (what === 'dive' && !quiet) burst(P.pool.x, .8, P.pool.z, new T.Color(.5, 1.6, 2.4), 30);
  }
  return {
    build, flag, pour, beat(last) { beatT = 0; big = last ? 1 : 0; },
    reset(S) { const f = S?.flags || {}; hung.forEach((g, i) => { g.visible = !f['sprung:' + i]; }); tool.visible = !f.tool; hookTool.visible = !!f.stove; mold.fill.color.set(f.key ? C.gold : '#1c121f'); for (const s of streams) for (const o of [s.ring, s.fill, s.jet]) scene.remove(o); streams = []; },
    frame(dt, t, S, w) {
      for (const s of sheets) { const c = s.c; s.o.visible = c.head > s.a.s0 && c.head - seg < s.a.s0 + s.a.len; if (s.o.visible) { s.m.uniforms.t.value = t; s.m.uniforms.head.value = c.head; } }
      puff = Math.max(0, puff - dt * 1.3); bellows.top.rotation.z = .22 + .16 * Math.sin(t * .9) - .3 * Math.sin(puff * Math.PI); heatGlow.material.opacity = Math.max(puff * .8, S.open.flue ? .5 : .12 * (S.flags.pump || 0));
      ladles.forEach((g, k) => { g.position.x = w.ladleX(k); const edge = Math.min(g.position.x - P.rail.x0, P.rail.x0 + P.rail.length - g.position.x); g.visible = edge > .8; });
      for (let i = streams.length - 1; i >= 0; i--) { const s = streams[i]; s.t += dt; const k = s.t / s.wait; s.fill.scale.setScalar(Math.max(.05, Math.min(1, k))); s.jet.visible = k > .75 && k < 1.5; s.fill.material.opacity = k < 1 ? .3 : .85 * Math.max(0, 1 - (s.t - s.wait) / 1.4); s.ring.material.opacity = k < 1 ? .9 : 0; if (k >= 1 && !s.hit) { s.hit = true; burst(s.x, .6, P.rail.z, spot, 30); ringFx(s.x, P.rail.z, .5, L.map.rail.radius, spot, .5); } if (s.t > s.wait + 1.4) { for (const o of [s.ring, s.fill, s.jet]) { scene.remove(o); o.geometry.dispose(); } streams.splice(i, 1); } }
      const len = L.by.molds.rz * 2 + 1; flow.head += Math.sign((w.flow === 2 ? len : 0) - flow.head) * Math.min(Math.abs((w.flow === 2 ? len : 0) - flow.head), dt * 60); flow.uniforms.head.value = flow.head; flow.uniforms.t.value = t; flow.warn.material.opacity = w.flow === 1 ? .35 + .25 * Math.sin(t * 16) : w.flow === 0 ? .05 : 0;
      const live = S.st[L.by.drop.i] === 'active'; bands.forEach((g, i) => { const H = 11, y = (((i / 5) * H + (live ? t * 2.6 : 0)) % H); g.position.y = y - 8.4; g.visible = y < 9.2; });
      strips.forEach((q, i) => { const on = w.strip?.side === i; q.warn.material.opacity = on && !w.strip.hot ? .2 + .3 * w.strip.k + .12 * Math.sin(t * 16) : 0; const to = on && w.strip.hot ? 14 : 0; q.head += Math.sign(to - q.head) * Math.min(Math.abs(to - q.head), dt * 40); q.o.visible = q.head > .1; q.m.uniforms.head.value = q.head; q.m.uniforms.t.value = t; q.fall.visible = on && (w.strip.hot || w.strip.k > .7); });
      fire.forEach((o, i) => { const on = !!S.flags.stove; o.visible = on; if (i) o.scale.y = 1 + .15 * Math.sin(t * 9 + i); else o.material.opacity = .75 + .1 * Math.sin(t * 5); });
      pool.shine.material.opacity = .3 + .1 * Math.sin(t * 1.3); beatT += dt; const b = Math.max(0, 1 - beatT / (big ? 2.2 : .7)); for (const o of beats) { o.visible = b > 0; o.material.opacity = b * b * (big ? .5 : .16); }
      keyDoor.position.y += ((S.open.keyway ? -2.6 : 0) + keyDoor.y0 - keyDoor.position.y) * Math.min(1, dt * 2.5); keyDoor.visible = keyDoor.position.y > keyDoor.y0 - 2.4;
      door?.move(S.open.final && S.st[L.by.end.i] !== 'active', dt);
    },
  };
}
