// PET BATTLES: the mat. Round, woven, rolled out wherever two people want to battle. The ring of the six personalities is woven into its rim,
// so whoever forgets who annoys whom can look down: every sign has an arrow to the one it is strong against.
import * as T from 'three';
import { PERSONALITIES } from '../data/petBattles.js';
import { drawSign } from './signs.js';

export function matPicture(S = 1536) {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), R = S / 2, TAU = Math.PI * 2; g.translate(R, R); g.scale(R, R); let seed = 5; const rnd = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
  // the fringe
  for (let i = 0; i < 170; i++) { const a = i / 170 * TAU, b = a + (rnd() - .5) * .03; g.strokeStyle = ['#f3dfb4', '#e2c48a', '#fff0cf'][i % 3]; g.lineWidth = .011; g.lineCap = 'round'; g.beginPath(); g.moveTo(Math.cos(a) * .90, Math.sin(a) * .90); g.quadraticCurveTo(Math.cos(a) * .95, Math.sin(a) * .95, Math.cos(b) * (.972 + rnd() * .02), Math.sin(b) * (.972 + rnd() * .02)); g.stroke(); }
  const disc = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); }, band = (r, w, f) => { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); };
  disc(.918, '#2c1238'); disc(.905, '#7c1f3f'); band(.885, .016, '#ffcf73'); disc(.868, '#8e2847');
  for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; g.save(); g.rotate(a); g.translate(0, -.842); g.fillStyle = i % 2 ? '#ffcf73' : '#1c8a90'; g.beginPath(); g.moveTo(-.026, .018); g.lineTo(0, -.02); g.lineTo(.026, .018); g.closePath(); g.fill(); g.restore(); }
  band(.815, .01, '#ffcf73'); disc(.808, '#35205e'); band(.545, .010, '#ffcf73');
  // the ring of six, each with its way to the next
  const ring = []; for (let p = 'showoff'; !ring.includes(p); p = PERSONALITIES[p].beats) ring.push(p);
  ring.forEach((p, i) => {
    const a = i / 6 * TAU - Math.PI / 2, n = a + TAU / 6, r = .678; g.lineCap = 'round'; g.strokeStyle = '#1b0e34'; g.lineWidth = .052; g.beginPath(); g.arc(0, 0, r, a + .22, n - .28); g.stroke(); const q = g.createConicGradient(a, 0, 0); q.addColorStop(0, PERSONALITIES[p].color); q.addColorStop(1 / 6, PERSONALITIES[ring[(i + 1) % 6]].color); q.addColorStop(1, PERSONALITIES[p].color); g.strokeStyle = q; g.lineWidth = .030; g.stroke();
    const t = n - .25; g.save(); g.rotate(t); g.translate(r, 0); g.fillStyle = PERSONALITIES[ring[(i + 1) % 6]].color; g.strokeStyle = '#1b0e34'; g.lineWidth = .014; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-.05, -.03); g.lineTo(0, .042); g.lineTo(.05, -.03); g.closePath(); g.stroke(); g.fill(); g.restore();
    drawSign(g, p, Math.cos(a) * r, Math.sin(a) * r, .098, a + Math.PI / 2);
  });
  // the middle: a sun and a moon chasing each other in rays
  disc(.538, '#1c6d78'); for (let i = 0; i < 24; i++) { g.save(); g.rotate(i / 24 * TAU); g.fillStyle = i % 2 ? '#2a8c90' : '#175a6c'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-.07, -.53); g.lineTo(.07, -.53); g.closePath(); g.fill(); g.restore(); }
  band(.50, .008, '#ffe4a0'); disc(.33, '#f6dca6'); band(.33, .014, '#b9583c'); for (let i = 0; i < 16; i++) { g.save(); g.rotate(i / 16 * TAU); g.fillStyle = i % 2 ? '#ff9d5c' : '#ffcf73'; g.beginPath(); g.moveTo(-.035, -.345); g.quadraticCurveTo(0, -.48, .035, -.345); g.closePath(); g.fill(); g.restore(); }
  g.fillStyle = '#c8553f'; g.beginPath(); g.arc(0, 0, .25, 0, TAU); g.fill(); g.fillStyle = '#ffdf9a'; g.beginPath(); g.arc(.055, -.05, .19, 0, TAU); g.fill(); g.fillStyle = '#c8553f'; for (const [x, y] of [[-.03, -.06], [.13, -.06]]) { g.beginPath(); g.arc(x, y, .017, 0, TAU); g.fill(); } g.strokeStyle = '#c8553f'; g.lineWidth = .013; g.beginPath(); g.arc(.05, -.03, .07, .5, 2.6); g.stroke();
  // the weave over everything: short threads, light and dark
  g.globalCompositeOperation = 'soft-light'; for (let i = 0; i < 15000; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * .915; g.save(); g.rotate(a); g.translate(r, 0); g.fillStyle = rnd() < .5 ? '#ffffff55' : '#00000055'; g.fillRect(-.0032, -.012 - rnd() * .012, .0064, .022); g.restore(); }
  g.globalCompositeOperation = 'multiply'; for (let r = .02; r < .92; r += .0105) band(r, .0026, '#00000030'); g.globalCompositeOperation = 'source-over'; const q = g.createRadialGradient(0, 0, .3, 0, 0, .92); q.addColorStop(0, '#1a083000'); q.addColorStop(1, '#1a083055'); disc(.918, q);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function createMat(radius = 3.4) {
  const g = new T.CircleGeometry(radius, 64).rotateX(-Math.PI / 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, .012 + .010 * Math.sin(x * 2.1 + z) * Math.cos(z * 1.7)); }
  const m = new T.Mesh(g, new T.MeshLambertMaterial({ map: matPicture(), alphaTest: .4, emissive: '#ffffff', emissiveIntensity: .10 })); m.material.emissiveMap = m.material.map; m.receiveShadow = true; m.rotation.y = Math.PI * .5; m.name = 'mat'; return m;
}
