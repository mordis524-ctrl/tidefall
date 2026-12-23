// Small pictures drawn once: a storm cloud, the sword and sun on War Cry's banner, and a spirit's face for Army of the Dead.
import * as T from 'three';
const once = draw => { let map = null; return () => { if (map) return map; const c = document.createElement('canvas'); c.width = 256; c.height = 384; draw(c.getContext('2d')); map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4; return map; }; };

export const bannerSign = once(g => {
  g.canvas.height = 256; g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
  for (let i = 0; i < 16; i++) { g.save(); g.rotate(i * Math.PI / 8); const L = i % 2 ? 96 : 122; g.beginPath(); g.moveTo(-11, -66); g.lineTo(0, -L); g.lineTo(11, -66); g.closePath(); g.fill(); g.restore(); }
  g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 56, 0, 7); g.stroke();
  g.fillStyle = '#000'; g.beginPath(); g.moveTo(-17, 96); g.lineTo(-17, -92); g.lineTo(0, -122); g.lineTo(17, -92); g.lineTo(17, 96); g.fill(); g.fillRect(-52, 38, 104, 30);   // room around the sword
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-9, 46); g.lineTo(-9, -88); g.lineTo(0, -110); g.lineTo(9, -88); g.lineTo(9, 46); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(-44, 46); g.quadraticCurveTo(0, 58, 44, 46); g.lineTo(44, 59); g.quadraticCurveTo(0, 70, -44, 59); g.closePath(); g.fill(); g.fillRect(-5, 60, 10, 32); g.beginPath(); g.arc(0, 100, 11, 0, 7); g.fill();
});
export const spiritSign = once(g => {
  const body = grow => { g.beginPath(); g.moveTo(128, 34 - grow); g.bezierCurveTo(216 + grow, 34 - grow, 226 + grow, 130, 206 + grow, 188); g.bezierCurveTo(196 + grow, 246, 226 + grow, 290, 188 + grow, 372); g.bezierCurveTo(172, 320, 154, 318, 142, 380); g.bezierCurveTo(124, 318, 100, 322, 84 - grow, 362); g.bezierCurveTo(52 - grow, 286, 66 - grow, 240, 50 - grow, 188); g.bezierCurveTo(30 - grow, 130, 40 - grow, 34 - grow, 128, 34 - grow); };
  // a dark ink edge, then the pale body with a green shadow on one side, and black eyes
  g.filter = 'blur(2px)'; g.fillStyle = '#04261f'; body(15); g.fill(); g.filter = 'blur(1px)'; const w = g.createLinearGradient(40, 40, 215, 330); w.addColorStop(0, '#f1fff0'); w.addColorStop(.4, '#a9f5c6'); w.addColorStop(1, '#2f9a72'); g.fillStyle = w; body(0); g.fill();
  g.save(); body(0); g.clip(); g.filter = 'blur(7px)'; g.strokeStyle = 'rgba(14,96,74,.85)'; g.lineWidth = 20; g.beginPath(); g.moveTo(222, 70); g.bezierCurveTo(236, 180, 200, 230, 214, 380); g.stroke(); g.restore();
  g.fillStyle = '#04261f'; for (const x of [-1, 1]) { g.beginPath(); g.ellipse(128 + x * 36, 122, 21, 29, x * .25, 0, 7); g.fill(); } g.beginPath(); g.moveTo(128, 152); g.lineTo(119, 172); g.lineTo(137, 172); g.fill(); g.beginPath(); g.ellipse(128, 206, 19, 27, 0, 0, 7); g.fill();
  g.globalCompositeOperation = 'destination-out'; const f = g.createLinearGradient(0, 240, 0, 384); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,.85)'); g.fillStyle = f; g.fillRect(0, 0, 256, 384);
});
// One storybook thunderhead in four flat tones, bright on top and deep violet below.
export const cloudSign = once(g => {
  g.canvas.height = 200;
  const puffs = [[58, 132, 36], [198, 134, 36], [128, 142, 42], [94, 98, 42], [166, 96, 44], [130, 70, 40], [34, 148, 20], [226, 150, 18], [96, 150, 32], [162, 152, 32]];
  for (const [tone, dx, dy, k, low, soft] of [['#2a1a5e', 0, 0, 1, 999, 2], ['#4a3494', -3, -9, .9, 150, 4], ['#7159bd', -7, -17, .72, 140, 5], ['#a391e2', -10, -24, .46, 110, 6]]) {
    g.filter = `blur(${soft}px)`; g.fillStyle = tone; g.beginPath(); for (const [x, y, r] of puffs) if (y < low) { g.moveTo(x + dx + r * k, y + dy); g.arc(x + dx, y + dy, r * k, 0, 7); } g.fill(); }
});
