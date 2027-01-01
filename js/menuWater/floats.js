// WATER MENUS, what floats: dandelion seeds, petals or leaves. On the water they lie still until a ring pushes them, on the title seeds fly by in the wind.
// Every kind is painted once on a small canvas. New kind = one function in PAINT and its name in js/data/menuLooks.js.
import * as THREE from 'three';
const S = 128, PAINT = {
  seed(g) {
    g.translate(64, 50); g.strokeStyle = '#fff'; g.lineWidth = 2.1; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 19; i++) { const a = -2.8 + i * .311, e = i % 2 ? 37 : 45; g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a) * e * .5, Math.sin(a) * e * .62, Math.cos(a) * e, Math.sin(a) * e); } g.stroke();
    g.strokeStyle = '#f3e3bd'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 46); g.stroke(); g.fillStyle = '#9a6b3c'; g.beginPath(); g.ellipse(0, 55, 4, 11, 0, 0, 7); g.fill();
  },
  petal(g) {
    g.translate(64, 64); const c = g.createLinearGradient(0, -44, 0, 44); c.addColorStop(0, '#fff3f7'); c.addColorStop(.6, '#ffc4d8'); c.addColorStop(1, '#f58fb4'); g.fillStyle = c; g.beginPath(); g.moveTo(0, 44); g.bezierCurveTo(-44, 20, -36, -34, -9, -42); g.quadraticCurveTo(-3, -34, 0, -30); g.quadraticCurveTo(4, -34, 11, -42); g.bezierCurveTo(38, -32, 42, 20, 0, 44); g.fill();
    g.strokeStyle = '#ffffff90'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 36); g.quadraticCurveTo(-5, 0, -2, -22); g.stroke();
  },
  leaf(g) {
    g.translate(64, 64); const c = g.createLinearGradient(-20, -40, 20, 40); c.addColorStop(0, '#d9ef8a'); c.addColorStop(1, '#5fae4e'); g.fillStyle = c; g.beginPath(); g.moveTo(0, 46); g.bezierCurveTo(-34, 18, -28, -26, 0, -50); g.bezierCurveTo(28, -26, 34, 18, 0, 46); g.fill();
    g.strokeStyle = '#f2ffd0b0'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, 56); g.lineTo(0, -38); for (const y of [20, 2, -16]) { g.moveTo(0, y); g.lineTo(-15, y - 13); g.moveTo(0, y); g.lineTo(15, y - 13); } g.stroke();
  },
};
const MOST = 32, VS = `uniform vec2 R; in vec3 position; in vec4 at; in vec2 how; out vec2 uv; out vec2 k; void main(){ uv=position.xy*.5+.5; k=how; float c=cos(at.w),s=sin(at.w); vec2 p=at.xy+mat2(c,s,-s,c)*position.xy*at.z; gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.); }`;
const FS = `precision highp float; uniform sampler2D map; in vec2 uv; in vec2 k; out vec4 o; void main(){ vec4 c=texture(map,uv); o=mix(c,vec4(vec3(.01,.16,.27)*c.a,c.a),k.y)*k.x; }`;          // k: how much of it, 1 = its shadow on the water
export function createFloats(look) {
  const maps = {}, map = kind => maps[kind] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = S; PAINT[kind](c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.premultiplyAlpha = true; t.flipY = false; return t; })();
  const geo = new THREE.InstancedBufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); geo.setIndex([0, 1, 2, 0, 2, 3]);
  const at = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4), how = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 2), 2); at.setUsage(THREE.DynamicDrawUsage); how.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('at', at); geo.setAttribute('how', how); geo.instanceCount = 1;
  const U = { R: { value: new THREE.Vector2(1, 1) }, map: { value: map('seed') } }, scene = new THREE.Scene(), mesh = new THREE.Mesh(geo, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: FS, uniforms: U, side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })); mesh.frustumCulled = false; scene.add(mesh);
  const R = Math.random, lie = Array.from({ length: look.floats }, () => ({ x: R(), y: R(), vx: 0, vy: 0, a: R() * 6.3, va: 0, s: .75 + R() * .6 })), fly = Array.from({ length: 16 }, (_, i) => ({ x: R(), y: R(), s: .35 + (i / 16) ** 2 * 1.3, p: R() * 6.3 }));
  let lying = false;
  return {
    /** a new screen: whatever would lie on its words lies somewhere else */
    scatter(box, { W, H }) { if (!box) return; for (const o of lie) for (let i = 0; i < 30; i++) { const x = o.x * W, y = o.y * H; if (x > box[2] + 40 || x < box[0] - 40 || y > box[3] + 40 || y < box[1] - 40) break; o.x = R(); o.y = R(); } },
    step(dt, s) {
      const { W, H, L, time: t, box, calm } = s; lying = s.b === 2;
      if (lying) for (const o of lie) {          // x and y are shares of the window, speeds are pixels
        let x = o.x * W, y = o.y * H;
        for (const d of s.drops) { const a = t - d.t, dx = x - d.x, dy = y - d.y, r = Math.hypot(dx, dy) + 1, f = r - a * L * .27; if (a < 3 && Math.abs(f) < L * .05) { const k = d.power * Math.exp(-a * 1.1) * 190 * dt / (1 + r / L); o.vx += dx / r * k; o.vy += dy / r * k; o.va += k * .012 * (dx > 0 ? 1 : -1); } }
        if (!calm) { o.vx += Math.sin(t * .3 + o.s * 9) * 2 * dt; o.vy += Math.cos(t * .23 + o.s * 7) * 2 * dt; }
        if (box && x > box[0] - 30 && x < box[2] + 20 && y > box[1] - 24 && y < box[3] + 20) { if (box[2] - x < Math.abs(box[3] - y) * 2) o.vx += 60 * dt; else o.vy += 60 * dt; }          // never under the words
        const q = Math.exp(-dt * .9); o.vx *= q; o.vy *= q; o.va *= q; x = (x + o.vx * dt + W + 80) % (W + 40) - 40; y = (y + o.vy * dt + H + 80) % (H + 40) - 40; o.x = x / W; o.y = y / H; o.a += (o.va + (calm ? 0 : .05)) * dt;
      } else if (!calm) for (const o of fly) { o.x += (.010 + .016 * o.s) * dt * (1 + .4 * Math.sin(t * .31 + o.p)); o.y += Math.sin(t * .5 + o.p) * .006 * dt - .0016 * dt; if (o.x > 1.06) { o.x = -.06; o.y = R(); } if (o.y < -.08) o.y = 1; }
    },
    draw(r, cam, s) {
      const { W, H, L, time: t, kind, show } = s; if (!kind || show <= 0) return; U.R.value.set(W, H); U.map.value = map(kind); let n = 0; const put = (x, y, z, a, k, dark) => { if (n >= MOST) return; at.setXYZW(n, x, y, z, a); how.setXY(n++, k, dark); };
      if (lying) { for (const o of lie) put(o.x * W + 3, o.y * H + L * .008, o.s * L * .047, o.a, show * .2, 1); for (const o of lie) put(o.x * W, o.y * H, o.s * L * .047, o.a, show * .94, 0); }
      else for (const o of fly) { const y = o.y * s.shore * H * .92; put(o.x * W, y, o.s * L * .03, Math.sin(t * .7 + o.p) * .35 + .2, show * Math.min(1, (s.shore * H - y) / (L * .08)) * .95, 0); }
      geo.instanceCount = Math.max(1, n); at.needsUpdate = how.needsUpdate = true; r.render(scene, cam);
    },
  };
}
