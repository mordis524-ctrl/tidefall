// FLOOR PAINT (Dec 22, trim list): flat details that used to be small props, now painted into the ground.
// Each piece is one mesh with one picture: no colliders, nothing to trip over, and nothing that looks like a pickup.
//   keepFloorPaint  the Keep courtyard's puddles and cracked, sunken tiles
//   iceFloorPaint   cracks in the Ice Caverns hall's floor
//   petalPaint      drifts of fallen petals on the grass outside the town wall
import * as T from 'three';
import { makeTex, mulberry32 } from '../core.js';

const tau = Math.PI * 2;
// One see-through picture over a square floor. paint(g, px) draws in metres, (0, 0) = the middle, x right, z toward the camera.
function sheet(ctx, { half, y, size = 2048, part, paint, x = 0, z = 0 }) {
  const map = makeTex(size, (g, s) => { g.clearRect(0, 0, s, s); g.scale(s / (2 * half), s / (2 * half)); g.translate(half, half); paint(g); });
  const m = new T.Mesh(new T.PlaneGeometry(2 * half, 2 * half).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
  m.position.set(x, y, z); m.renderOrder = -1; m.userData.part = part;
  ctx.scene.add(m);
}
// A closed wobbly outline around (0, 0).
function blob(g, w, d, r, points = 11, rough = .13) {
  const p = Array.from({ length: points }, (_, i) => { const a = i / points * tau, k = 1 - rough + r() * rough * 2; return [Math.cos(a) * w * k, Math.sin(a) * d * k]; });
  g.beginPath();
  for (let i = 0; i <= points; i++) {
    const [a, b] = p[i % points], [c, e] = p[(i + 1) % points];
    if (i) g.quadraticCurveTo(a, b, (a + c) / 2, (b + e) / 2); else g.moveTo((a + c) / 2, (b + e) / 2);
  }
  g.closePath();
}
function crack(g, r, x, z, angle, length, width, color, forks = 2) {
  const n = Math.max(3, Math.round(length / .22)); let a = angle;
  g.strokeStyle = color; g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    a += (r() - .5) * 1.1; const u = x + Math.cos(a) * length / n, v = z + Math.sin(a) * length / n;
    g.lineWidth = width * (1 - i / n * .75); g.beginPath(); g.moveTo(x, z); g.lineTo(u, v); g.stroke();
    if (forks && i && r() < .4) crack(g, r, u, v, a + (r() < .5 ? -1 : 1) * (.6 + r() * .6), length * .4, width * .6, color, forks - 1);
    x = u; z = v;
  }
}

export const FLOOR_PAINT = {
  // puddles: [x, z, width, depth, turn]; cracked: how many broken tiles; avoid: [[x, z, r]] keeps them off features
  keepFloorPaint(ctx, { half = 18, seed = 29, puddles = [], cracked = 12, area = 15, avoid = [] }) {
    const r = mulberry32(seed);
    sheet(ctx, { half, y: .034, part: 'paint', paint(g) {
      const done = []; let placed = 0, tries = 0;
      while (placed < cracked && tries++ < cracked * 30) {
        const x = (r() * 2 - 1) * area, z = (r() * 2 - 1) * area;
        if (avoid.some(([a, b, k]) => Math.hypot(x - a, z - b) < k)) continue;
        if (done.some(([a, b]) => Math.hypot(x - a, z - b) < 3.4)) continue;
        placed++; done.push([x, z]);
        const w = .62 + r() * .34, d = .42 + r() * .18;
        g.save(); g.translate(x, z); g.rotate((r() - .5) * .12);
        // a tile that sank: darker inside, shadow under its far and left edge, light along the near and right edge
        g.beginPath(); g.moveTo(-w, -d); g.lineTo(w * .94, -d * 1.04); g.lineTo(w, d * .95); g.lineTo(-w * .96, d); g.closePath();
        const shade = g.createLinearGradient(0, -d, 0, d); shade.addColorStop(0, 'rgba(24,22,54,.5)'); shade.addColorStop(.5, 'rgba(34,36,74,.3)'); shade.addColorStop(1, 'rgba(44,50,90,.16)');
        g.fillStyle = shade; g.fill();
        g.lineWidth = .07; g.lineJoin = 'round'; g.strokeStyle = 'rgba(20,18,44,.62)'; g.beginPath(); g.moveTo(-w * .96, d); g.lineTo(-w, -d); g.lineTo(w * .94, -d * 1.04); g.stroke();
        g.lineWidth = .045; g.strokeStyle = 'rgba(176,184,220,.42)'; g.beginPath(); g.moveTo(w * .94, -d * 1.04); g.lineTo(w, d * .95); g.lineTo(-w * .96, d); g.stroke();
        const cx = (r() - .5) * w * .7, cz = (r() - .5) * d * .5, a = r() * tau;
        for (let i = 0; i < 4; i++) crack(g, r, cx, cz, a + i * 1.57 + r() * .6, .55 + r() * .35, .05, 'rgba(18,16,40,.68)', 1);
        g.restore();
      }
      for (const [x, z, w, d, rot] of puddles) {
        g.save(); g.translate(x, z); g.rotate(-rot);
        const damp = g.createRadialGradient(0, 0, w * .3, 0, 0, w * .85); damp.addColorStop(0, 'rgba(14,20,48,.5)'); damp.addColorStop(1, 'rgba(14,20,48,0)');   // damp stone round it
        g.save(); g.scale(1, d / w); g.fillStyle = damp; g.beginPath(); g.arc(0, 0, w * .85, 0, tau); g.fill(); g.restore();
        const seedIn = r() * 1e6 | 0;
        blob(g, w * .5, d * .5, mulberry32(seedIn)); g.fillStyle = 'rgba(92,150,176,.5)'; g.fill();       // the wet lip
        g.save(); g.translate(0, .03); blob(g, w * .47, d * .455, mulberry32(seedIn));
        const water = g.createLinearGradient(0, -d * .5, 0, d * .5); water.addColorStop(0, 'rgba(52,104,134,.86)'); water.addColorStop(.45, 'rgba(24,58,92,.9)'); water.addColorStop(1, 'rgba(20,40,78,.88)');
        g.fillStyle = water; g.fill(); g.clip();
        g.fillStyle = 'rgba(170,220,236,.38)';                                                                // sky glints
        for (const [u, v, l] of [[-.12, -.2, .2], [.14, -.05, .13], [-.05, .16, .1]]) { g.beginPath(); g.ellipse(u * w, v * d, l * w, .03, 0, 0, tau); g.fill(); }
        g.fillStyle = 'rgba(255,184,116,.42)'; g.beginPath(); g.ellipse(.17 * w, .13 * d, .09 * w, .06, 0, 0, tau); g.fill();   // a warm lantern reflection
        g.restore(); g.restore();
      }
    } });
  },

  // spots: [x, z, turn, length]
  iceFloorPaint(ctx, { half = 18, seed = 61, spots = [] }) {
    const r = mulberry32(seed);
    sheet(ctx, { half, y: .05, part: 'paint', paint(g) {
      for (const [x, z, turn = 0, length = 4] of spots) {
        g.save(); g.translate(x, z); g.rotate(-turn);
        // frosty bruise under the ice, then the crack: a dark groove with a pale lip, no glow
        for (const [u, k] of [[-.28, .42], [.06, .5], [.33, .34]]) {
          const f = g.createRadialGradient(u * length, 0, 0, u * length, 0, k * length * .6);
          f.addColorStop(0, 'rgba(150,190,255,.26)'); f.addColorStop(1, 'rgba(150,190,255,0)'); g.fillStyle = f; g.fillRect(-length, -length, 2 * length, 2 * length);
        }
        const s = r() * 1e6 | 0;
        for (const [dz, width, color] of [[-.035, .12, 'rgba(24,26,92,.75)'], [.02, .06, 'rgba(190,222,255,.8)']]) {
          g.save(); g.translate(0, dz); const q = mulberry32(s);
          crack(g, q, 0, 0, Math.PI, length * .55, width, color, 2); crack(g, q, 0, 0, 0, length * .55, width, color, 2); crack(g, q, 0, 0, 1.3, length * .25, width * .8, color, 1);
          g.restore();
        }
        g.restore();
      }
    } });
  },

  // spots: [x, z]. One mesh for all of them, laid over the bumps of the ground.
  petalPaint(ctx, { spots = [], width = 7.6, depth = 4, seed = 83 }) {
    const nx = 10, nz = 6, pos = [], uv = [], index = [];
    spots.forEach(([x, z], k) => {
      const base = pos.length / 3, flip = k % 2 ? 1 : 0;
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
        const u = x + (i / nx - .5) * width, v = z + (j / nz - .5) * depth;
        pos.push(u, ctx.heightAt(u, v) + .07, v); uv.push(flip ? 1 - i / nx : i / nx, 1 - j / nz);
      }
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = base + j * (nx + 1) + i, b = a + nx + 1; index.push(a, b, a + 1, a + 1, b, b + 1); }
    });
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(index); geo.computeVertexNormals();
    const map = makeTex(1024, (g, s) => {
      const r = mulberry32(seed); g.clearRect(0, 0, s, s); g.scale(s / width, s / depth); g.translate(width / 2, depth / 2);
      const f = g.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(0, 'rgba(38,92,52,.34)'); f.addColorStop(1, 'rgba(38,92,52,0)');
      g.save(); g.scale(width * .48, depth * .46); g.fillStyle = f; g.beginPath(); g.arc(0, 0, 1, 0, tau); g.fill(); g.restore();
      const colors = ['#ff8fb4', '#ffb3c8', '#ffd9e2', '#f7e6ff', '#ffe08a'];
      for (let i = 0; i < 230; i++) {
        const a = r() * tau, q = r() ** .8, x = Math.cos(a) * q * width * .46, z = Math.sin(a) * q * depth * .44, k = .1 + r() * .07;
        g.save(); g.translate(x, z); g.rotate(r() * tau);
        g.fillStyle = 'rgba(30,60,50,.35)'; g.beginPath(); g.ellipse(.02, .035, k, k * .62, 0, 0, tau); g.fill();
        g.fillStyle = colors[Math.floor(r() ** 1.4 * colors.length)]; g.beginPath(); g.ellipse(0, 0, k, k * .6, 0, 0, tau); g.fill();
        g.fillStyle = 'rgba(214,60,116,.4)'; g.beginPath(); g.ellipse(-k * .6, 0, k * .3, k * .24, 0, 0, tau); g.fill();
        g.restore();
      }
    });
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
    m.renderOrder = -1; m.userData.part = 'petals'; ctx.scene.add(m);
  },
};
