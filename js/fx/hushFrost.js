// SILENCE, on the glass: frost ferns grow in from the edges of the screen while there is no sound left, and melt when it comes back.
// One picture, painted once, over the game and under the bars.   frost.set(0 to 1)   frost.update(dt)
let cv = null, now = 0, goal = 0, speed = 1;
function paint() {
  cv = document.createElement('canvas'); cv.id = 'hushFrostGlass'; cv.width = 1280; cv.height = 720; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;opacity:0;display:none'; const g = cv.getContext('2d'); let a = 11; const R = (x = 0, y = 1) => { a = (a * 16807) % 2147483647; return x + (y - x) * a / 2147483647; };
  // the cold light at the rim, uneven
  for (let i = 0; i < 90; i++) { const side = i % 4, u = R(), x = side < 2 ? u * 1280 : side === 2 ? 0 : 1280, y = side < 2 ? side * 720 : u * 720, r = R(90, 210), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(206,234,255,.34)'); q.addColorStop(.6, 'rgba(160,206,255,.12)'); q.addColorStop(1, 'rgba(160,206,255,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  g.lineCap = 'round'; const fern = (x, y, dir, L, w, deep) => { const n = Math.max(4, Math.round(L / 13)); let px = x, py = y, d = dir; const bend = R(-.05, .05); for (let i = 1; i <= n; i++) { d += bend; const X = px + Math.cos(d) * L / n, Y = py + Math.sin(d) * L / n; g.strokeStyle = `rgba(${R() < .7 ? '240,250,255' : '176,216,255'},${(.92 - .6 * i / n).toFixed(2)})`; g.lineWidth = Math.max(.7, w * (1 - i / n * .8)); g.beginPath(); g.moveTo(px, py); g.lineTo(X, Y); g.stroke(); if (deep) for (const s of [-1, 1]) fern(X, Y, d + s * R(.7, 1.0), L * .36 * (1 - i / n * .8), w * .55, deep - 1); px = X; py = Y; } };
  for (let i = 0; i < 46; i++) { const side = i % 4, u = (Math.floor(i / 4) + R(.1, .9)) / 11.5, x = side < 2 ? u * 1280 : side === 2 ? -6 : 1286, y = side < 2 ? (side ? 726 : -6) : u * 720, inn = Math.atan2(360 - y, 640 - x), corner = Math.min(1, Math.hypot((x - 640) / 640, (y - 360) / 360) / 1.41); fern(x, y, inn + R(-.5, .5), R(60, 120) + 130 * corner ** 5, R(2.4, 4.2), 2); }
  for (let i = 0; i < 260; i++) { const x = R(0, 1280), y = R(0, 720), e = Math.min(x, 1280 - x, y, 720 - y); if (e > 90 * R()) continue; g.fillStyle = `rgba(255,255,255,${R(.3, .9).toFixed(2)})`; g.beginPath(); g.arc(x, y, R(.6, 2.2), 0, 7); g.fill(); }
  const game = document.getElementById('game') || document.querySelector('canvas'); game.after(cv);   // over the picture, under the bars
}
export const hushFrost = {
  warm() { if (!cv) paint(); },
  set(k, seconds = 1) { if (!cv) paint(); goal = k; speed = 1 / Math.max(.05, seconds); },
  clear() { goal = now = 0; if (cv) cv.style.display = 'none'; },
  update(dt) { if (!cv || (now === goal && !goal)) return; now += Math.max(-speed * dt, Math.min(speed * dt, goal - now)); cv.style.display = now > .003 ? 'block' : 'none'; cv.style.opacity = (now * .55).toFixed(3); cv.style.transform = `scale(${(1.16 - .16 * now).toFixed(3)})`; },
};
