// PET BATTLES: everything small that flies. One mesh, one painted sheet, up to MAX little cards that always face the camera.
//   const bits = createBits(scene);   bits.add({ kind:'petal', at:[x,y,z], v:[x,y,z], size:.2, color:'#fff', life:2, ... })   bits.update(dt, camera)
//   burst(kind, at, n, {...}) throws many at once: speed, up, spread (radius of the start), colors, sizes, life, and the same fields as add.
// Fields: g gravity · drag · spin · flutter (falls like a leaf) · glow 0..1 (1 = pure light) · grow [from,to] · fade [in,out] in shares of life ·
//         to:[x,y,z] + pull (flies home) · wait (seconds before it shows) · swirl (turns round `to` or its start) · floor (stops there).
import * as T from 'three';

const MAX = 1500, CELLS = ['spark', 'star', 'petal', 'leaf', 'heart', 'bubble', 'puff', 'drop', 'note', 'zed', 'flower', 'ring', 'streak', 'lantern', 'bee', 'moon'];
const INK = '#2a1440';
function sheet() {
  const c = document.createElement('canvas'), S = 256; c.width = c.height = S * 4; const g = c.getContext('2d'), TAU = 6.2832;
  const rad = (r, ...s) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); s.forEach(([a, b]) => q.addColorStop(a, b)); return q; }, disc = (x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const path = d => new Path2D(d), body = (p, a, b, w = 13) => { const q = g.createLinearGradient(-50, -80, 40, 90); q.addColorStop(0, a); q.addColorStop(1, b); g.lineJoin = 'round'; g.strokeStyle = INK; g.globalAlpha = .55; g.lineWidth = w; g.stroke(p); g.globalAlpha = 1; g.fillStyle = q; g.fill(p); };
  const draw = {
    spark() { disc(0, 0, 120, rad(120, [0, '#fff'], [.10, '#ffffffee'], [.24, '#ffffff66'], [.5, '#ffffff1c'], [1, '#fff0'])); },
    star() { const p = new Path2D(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10, r = i % 2 ? 46 : 96; p[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, -Math.cos(a) * r); } p.closePath(); g.lineJoin = 'round'; g.strokeStyle = INK; g.globalAlpha = .5; g.lineWidth = 34; g.stroke(p); g.globalAlpha = 1; g.strokeStyle = '#e9e2f4'; g.lineWidth = 18; g.stroke(p); g.fillStyle = '#fff'; g.fill(p); },
    petal() { const p = path('M0 104C-70 60 -84 -30 -22 -98Q0 -78 22 -98C84 -30 70 60 0 104Z'); body(p, '#ffffff', '#cdb0c4', 6); g.strokeStyle = '#a8789a55'; g.lineWidth = 5; g.stroke(path('M0 92Q-6 0 0 -66M0 70Q-30 10 -34 -40M0 70Q30 10 34 -40')); },
    leaf() { const p = path('M0 112C-14 92 -10 84 -40 76C-70 70 -44 50 -66 34C-92 18 -56 6 -70 -20C-84 -48 -46 -40 -44 -62C-40 -92 -14 -76 0 -112C14 -76 40 -92 44 -62C46 -40 84 -48 70 -20C56 6 92 18 66 34C44 50 70 70 40 76C10 84 14 92 0 112Z'); body(p, '#ffffff', '#b59a8c', 8); g.strokeStyle = '#7a543a88'; g.lineWidth = 6; g.lineCap = 'round'; g.stroke(path('M0 108V-84M0 60L-38 40M0 60L38 40M0 10L-42 -12M0 10L42 -12M0 -34L-24 -54M0 -34L24 -54')); },
    heart() { const p = path('M0 98C-120 10 -96 -84 -42 -84C-16 -84 -4 -66 0 -52C4 -66 16 -84 42 -84C96 -84 120 10 0 98Z'); body(p, '#ffffff', '#d8b4cc'); g.fillStyle = '#ffffffcc'; g.beginPath(); g.ellipse(-46, -46, 15, 24, .6, 0, TAU); g.fill(); },
    bubble() { disc(0, 0, 100, rad(100, [0, '#ffffff08'], [.72, '#ffffff14'], [.9, '#ffffff55'], [.97, '#ffffffee'], [1, '#fff0'])); g.lineCap = 'round'; g.strokeStyle = '#ffffffee'; g.lineWidth = 14; g.beginPath(); g.arc(0, 0, 72, 3.5, 4.4); g.stroke(); disc(42, 46, 11, '#ffffffbb'); g.globalCompositeOperation = 'source-atop'; const q = g.createLinearGradient(-90, -60, 90, 80); q.addColorStop(0, '#ff9ad855'); q.addColorStop(.5, '#9af0ff44'); q.addColorStop(1, '#ffe48a66'); g.fillStyle = q; g.fillRect(-128, -128, 256, 256); g.globalCompositeOperation = 'source-over'; },
    puff() { for (const [x, y, r, a] of [[-34, 18, 62, .8], [36, 22, 58, .8], [0, -24, 66, .9], [0, 30, 60, .8]]) { g.globalAlpha = a; disc(x, y, r, rad(120, [0, '#efe6fb'], [.5, '#cdbbe2'], [1, '#a48fc400'])); } g.globalAlpha = 1; },
    drop() { const p = path('M0 -100C22 -44 62 -8 62 38A62 62 0 0 1 -62 38C-62 -8 -22 -44 0 -100Z'); body(p, '#ffffff', '#a8d8e8', 8); g.fillStyle = '#ffffffdd'; g.beginPath(); g.ellipse(-24, 36, 11, 24, .3, 0, TAU); g.fill(); },
    note() { g.lineCap = 'round'; for (const [w, c2] of [[40, INK], [22, '#fff']]) { g.strokeStyle = g.fillStyle = c2; g.lineWidth = w; g.stroke(path('M22 60V-74Q66 -62 62 -18')); g.beginPath(); g.ellipse(-10, 66, 34 + (w - 22) * .5, 24 + (w - 22) * .5, -.4, 0, TAU); g.fill(); } },
    zed() { g.font = '900 210px Fraunces,Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 34; g.strokeText('z', 0, -8); g.fillStyle = '#fff'; g.fillText('z', 0, -8); },
    flower() { for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * TAU / 6 + k * .5); const p = path('M0 -10C-44 -30 -46 -96 0 -108C46 -96 44 -30 0 -10Z'); g.scale(k ? .62 : 1, k ? .62 : 1); body(p, '#ffffff', '#c9a4c0', 6); g.restore(); } disc(0, 0, 25, '#8a4a1a'); disc(-2, -3, 20, '#ffd65a'); disc(-7, -9, 6, '#fff6c8'); },
    ring() { g.strokeStyle = '#fff'; for (const [w, a] of [[26, .18], [14, .5], [6, 1]]) { g.globalAlpha = a; g.lineWidth = w; g.beginPath(); g.arc(0, 0, 98, 0, TAU); g.stroke(); } },
    streak() { const q = g.createLinearGradient(0, -120, 0, 120); q.addColorStop(0, '#fff0'); q.addColorStop(.8, '#fff'); q.addColorStop(1, '#fff0'); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, 15, 118, 0, 0, TAU); g.fill(); },
    lantern() { disc(0, 0, 126, rad(126, [0, '#ffd98acc'], [.5, '#ff9a4055'], [1, '#ff803000'])); const p = path('M-44 -48Q0 -66 44 -48Q66 8 34 58Q0 70 -34 58Q-66 8 -44 -48Z'); const q = g.createRadialGradient(0, 22, 4, 0, 6, 80); q.addColorStop(0, '#fffbe0'); q.addColorStop(.4, '#ffd27a'); q.addColorStop(1, '#ff8a3c'); g.fillStyle = q; g.fill(p); g.strokeStyle = '#b8482a88'; g.lineWidth = 4; g.stroke(path('M-18 -58Q-30 6 -14 64M18 -58Q30 6 14 64')); g.fillStyle = '#5a2a3a'; g.fillRect(-30, -62, 60, 10); g.fillRect(-26, 58, 52, 9); },
    bee() { g.fillStyle = '#e8f4ffcc'; for (const s of [-1, 1]) { g.save(); g.rotate(s * .5); g.beginPath(); g.ellipse(s * 12, -52, 26, 48, s * .5, 0, TAU); g.fill(); g.restore(); } const p = path('M-70 14A70 46 0 1 0 70 14A70 46 0 1 0 -70 14Z'); body(p, '#ffe27a', '#f09a20'); g.save(); g.clip(p); g.fillStyle = '#4a1f6a'; for (const x of [-36, 4, 42]) g.fillRect(x, -60, 18, 130); g.restore(); disc(-52, 6, 7, INK); },
    moon() { const p = path('M30 -96A100 100 0 1 0 96 40A80 80 0 1 1 30 -96Z'); body(p, '#ffffff', '#b8c4f0'); },
  };
  CELLS.forEach((k, i) => { g.save(); g.translate((i % 4 + .5) * S, ((i >> 2) + .5) * S); g.beginPath(); g.rect(-S / 2, -S / 2, S, S); g.clip(); draw[k](); g.restore(); });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
let map = null;
export const picture = () => map ||= sheet(), cell = k => { const i = CELLS.indexOf(k); return [(i % 4) / 4, (3 - (i >> 2)) / 4]; };   // for whoever needs thousands (js/battles/grands.js)
const roll = (a, b) => a + (b - a) * Math.random(), col = new T.Color();
export function createBits(scene) {
  map ||= sheet(); const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1); g.index = q.index; g.attributes.position = q.attributes.position; g.attributes.uv = q.attributes.uv; g.instanceCount = 0;
  const A = (n, name) => { const a = new T.InstancedBufferAttribute(new Float32Array(MAX * n), n); a.setUsage(T.DynamicDrawUsage); g.setAttribute(name, a); return a; };
  const at = A(4, 'at'), tint = A(4, 'tint'), how = A(4, 'how');                              // place+size · color+strength · turn, flip, cell, glow
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { map: { value: map } },
    vertexShader: `attribute vec4 at,tint,how;varying vec4 vC;varying vec2 vU;varying float vG;void main(){vC=tint;vG=how.w;float c=how.z;vU=(vec2(mod(c,4.),3.-floor(c/4.))+uv)/4.;
      vec2 p=position.xy*at.w*vec2(how.y,1.);float s=sin(how.x),k=cos(how.x);p=vec2(p.x*k-p.y*s,p.x*s+p.y*k);vec4 e=viewMatrix*vec4(at.xyz,1.);e.xy+=p;gl_Position=projectionMatrix*e;}`,
    fragmentShader: `uniform sampler2D map;varying vec4 vC;varying vec2 vU;varying float vG;void main(){vec4 t=texture2D(map,vU);float a=t.a*vC.a;if(a<.004)discard;vec3 c=t.rgb*vC.rgb;if(vG>.5)c=mix(c*mix(vC.rgb,vec3(1.,.9,.7),.4),c,smoothstep(.55,1.,t.a));gl_FragColor=vec4(c*a*(1.+vG*.15),a*(1.-vG));
      #include <colorspace_fragment>
    }`, toneMapped: false });
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 20; mesh.name = 'bits'; scene.add(mesh); const L = [];
  function add(o) {
    if (L.length >= MAX) L.splice(0, 40); const p = { kind: CELLS.indexOf(o.kind), x: o.at[0], y: o.at[1], z: o.at[2], vx: o.v?.[0] || 0, vy: o.v?.[1] || 0, vz: o.v?.[2] || 0, size: o.size ?? .2, life: o.life ?? 1.5, t: -(o.wait || 0), g: o.g ?? 0, drag: o.drag ?? 0, rot: o.rot ?? Math.random() * 6.28, spin: o.spin ?? 0, flutter: o.flutter ?? 0, glow: o.glow ?? 0, grow: o.grow || null, fade: o.fade || [.08, .35], alpha: o.alpha ?? 1, to: o.to || null, pull: o.pull ?? 0, swirl: o.swirl ?? 0, floor: o.floor ?? null, seed: Math.random() * 60, cx: o.at[0], cz: o.at[2], blink: o.blink || 0 };
    col.set(o.color || '#fff'); p.r = col.r; p.gr = col.g; p.b = col.b; L.push(p); return p;
  }
  const one = v => Array.isArray(v) ? roll(v[0], v[1]) : v;
  function burst(kind, c, n, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, e = o.flat ? 0 : Math.acos(roll(o.cone ?? -1, 1)) - Math.PI / 2, s = one(o.speed ?? 1), r = o.spread ? Math.sqrt(Math.random()) * one(o.spread) : 0, b = Math.random() * 6.283;
      add({ ...o, kind: Array.isArray(kind) ? kind[i % kind.length] : kind, at: [c[0] + Math.cos(b) * r, c[1] + (o.tall ? Math.random() * o.tall : 0), c[2] + Math.sin(b) * r], v: [Math.cos(a) * Math.cos(e) * s + (o.push?.[0] || 0), -Math.sin(e) * s + one(o.up ?? 0) + (o.push?.[1] || 0), Math.sin(a) * Math.cos(e) * s + (o.push?.[2] || 0)],
        size: one(o.sizes ?? o.size ?? .2), life: one(o.life ?? 1.5), wait: o.over ? Math.random() * o.over : o.wait, spin: o.spin ? (Math.random() < .5 ? -1 : 1) * one(o.spin) : 0, color: o.colors ? o.colors[Math.floor(Math.random() * o.colors.length)] : o.color });
    }
  }
  function update(dt) {
    let n = 0;
    for (let i = L.length - 1; i >= 0; i--) {
      const p = L[i]; p.t += dt; if (p.t < 0) continue; if (p.t > p.life) { L[i] = L[L.length - 1]; L.pop(); continue; }
      const k = p.t / p.life, d = Math.exp(-p.drag * dt); p.vx *= d; p.vy = p.vy * d - p.g * dt; p.vz *= d;
      if (p.to) { const f = p.pull * dt * (.3 + k * 2.2); p.x += (p.to[0] - p.x) * f; p.y += (p.to[1] - p.y) * f; p.z += (p.to[2] - p.z) * f; }
      let ox = 0, oz = 0; if (p.flutter) { ox = Math.sin(p.t * 2.3 + p.seed) * p.flutter; oz = Math.cos(p.t * 1.7 + p.seed) * p.flutter * .6; }
      if (p.swirl) { const cx = p.to ? p.to[0] : p.cx, cz = p.to ? p.to[2] : p.cz, a = p.swirl * dt, x = p.x - cx, z = p.z - cz; p.x = cx + x * Math.cos(a) - z * Math.sin(a); p.z = cz + x * Math.sin(a) + z * Math.cos(a); }
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.spin * dt; if (p.floor !== null && p.y < p.floor) { p.y = p.floor; p.vx = p.vy = p.vz = 0; p.spin = 0; p.flutter *= Math.exp(-dt * 12); }
      if (n >= MAX) continue; const f = Math.min(1, k / (p.fade[0] || 1e-3)) * Math.min(1, (1 - k) / (p.fade[1] || 1e-3)), s = p.size * (p.grow ? p.grow[0] + (p.grow[1] - p.grow[0]) * (1 - (1 - k) ** 2) : 1), al = f * p.alpha * (p.blink ? .55 + .45 * Math.sin(p.t * p.blink + p.seed * 9) : 1);
      at.setXYZW(n, p.x + ox, p.y, p.z + oz, s); tint.setXYZW(n, p.r, p.gr, p.b, al); how.setXYZW(n, p.rot + (p.flutter ? Math.sin(p.t * 1.9 + p.seed) * .7 : 0), p.flutter ? .35 + .65 * Math.abs(Math.cos(p.t * 2.6 + p.seed)) : 1, p.kind, p.glow); n++;
    }
    g.instanceCount = n; mesh.visible = n > 0; if (n) for (const a of [at, tint, how]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true; }
  }
  return { mesh, add, burst, update, clear() { L.length = 0; }, get count() { return L.length; }, dispose() { g.dispose(); m.dispose(); mesh.removeFromParent(); } };
}
