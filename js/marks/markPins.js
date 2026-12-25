// DANGER MARKS on the map: one hook for every land. js/map/atlas.js asks atlas.marks.pins(...) for the bosses this hero has seen (rows in
// js/data/bossMarks.js), js/map/render.js asks atlas.marks.draw(...) for the seal instead of an icon. Without the switch atlas.marks is not there.
import { SEAL } from '../data/bossMarks.js';
import { sealCanvas } from './markArt.js';
import { pin, pinsFor } from './markRules.js';
import { still } from '../hud/glassTide.js';

const CSS = `
.chartArea .tmHalo{position:absolute;width:62px;height:62px;margin:-31px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,#ffd75a00 0 38%,#ffe48acc 44%,#ffc83266 56%,#ffc83200 70%);animation:tmPulse 2.4s ease-in-out infinite}
@keyframes tmPulse{0%,100%{transform:scale(.82);opacity:.45}50%{transform:scale(1.12);opacity:1}}
.chartArea .tmHalo.still{animation:none}@media (prefers-reduced-motion:reduce){.chartArea .tmHalo{animation:none}}
#tfAtlas .chartList button canvas{position:static;width:34px;height:34px;flex:none;margin:-4px -5px -4px -5px}`;

export function createPins({ atlas, zone }) {
  const cache = new Map(), halos = []; let list = [], old = true, hero = null, level = 0, his = null, hisKey = '';
  const seal = (state, px) => { const k = state + px; if (!cache.has(k)) cache.set(k, sealCanvas('boss', state, px)); return cache.get(k); };
  if (atlas) {
    document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
    // a dungeon boss stands in the boss room of the floor as it lies today
    const spot = id => zone.lastBoss === id ? zone.lastSpawn : (zone.boss || 'captain') === id ? zone.bossSpawn : null;
    atlas.marks = {
      // pins = what the map shows already. A place pin with his name, and the skull of his room, make way for his seal.
      pins(who, pins, lvl) {
        if (old || who !== hero || lvl !== level) { hero = who; level = lvl; old = false; list = pinsFor(hero, zone.id, level, spot); }
        const mine = his ? [...list, his] : list; if (!mine.length) return pins;
        return [...pins.filter(q => q.bell != null || !mine.some(m => q.name === m.name || q.icon === 'skull' && Math.hypot(q.at[0] - m.at[0], q.at[1] - m.at[1]) < 2)), ...mine];
      },
      draw(g, q, x, y, r, hot, mini) {
        const size = r * (mini ? 2.9 : 3.1) * (hot ? 1.18 : 1) * (q.seal.state === 'ready' ? 1.18 : 1);
        if (q.seal.glows && mini) { const f = g.createRadialGradient(x, y, r * .6, x, y, r * 2.3); f.addColorStop(0, '#ffe48add'); f.addColorStop(.5, '#ffc83277'); f.addColorStop(1, '#ffc83200'); g.fillStyle = f; g.beginPath(); g.arc(x, y, r * 2.3, 0, 7); g.fill(); }
        else if (hot) { const f = g.createRadialGradient(x, y, r * .4, x, y, r * 2.2); f.addColorStop(0, SEAL[q.seal.state].body + 'aa'); f.addColorStop(1, SEAL[q.seal.state].body + '00'); g.fillStyle = f; g.beginPath(); g.arc(x, y, r * 2.2, 0, 7); g.fill(); }
        g.imageSmoothingQuality = 'high'; g.drawImage(seal(q.seal.state, mini ? 64 : 96), x - size / 2, y - size / 2, size, size);
      },
      chip: q => { const c = document.createElement('canvas'); c.width = c.height = 68; c.getContext('2d').drawImage(seal(q.seal.state, 68), 0, 0); return c; },
      // the big map: a soft ring that breathes behind the ones he is ready for (moved only when the map is drawn again)
      halo(area, hits) {
        let i = 0; for (const h of hits) if (h.p.seal?.glows) { const d = halos[i] ??= Object.assign(document.createElement('div'), { className: 'tmHalo' }); i++; d.classList.toggle('still', still()); d.style.left = h.x + 'px'; d.style.top = h.y + 'px'; if (d.parentNode !== area) area.append(d); d.hidden = false; }
        for (; i < halos.length; i++) halos[i].hidden = true;
      },
    };
  }
  return {
    stale() { old = true; },
    // SECRET BOSSES: a pin only while he is up, where he stands. null = nobody is
    secret(e, id, record, lvl) {
      if (!e) { his = null; hisKey = ''; return; } const key = id + lvl + e.def.level + record?.was; if (key !== hisKey) { hisKey = key; his = pin(id, e.def.name, [0, 0], e.def.level, record, lvl); }
      his.at[0] = e.g.position.x; his.at[1] = e.g.position.z;
    },
  };
}
