// GLASS TIDE: the boss bar. The game still writes the old #bossBar element (name, phase marks, shown or not); this draws over it.
// What is inside the glass comes from a skin: js/data/bossBars.js. Here: health easing, recent hits, phases, marks.
import { BOSS_BAR as B, BOSS_BARS, barFor } from '../data/bossBars.js';
import { tube } from './water.js';
import { bossUnit } from '../ui/size.js';
import { surface, pace, still } from './glassTide.js';

export function createBossBar() {
  const box = document.getElementById('bossBar'), S = surface(B.w, B.h, 'gtBoss', bossUnit), ready = pace(), T = tube(B.tube), old = box.querySelector('.bb');
  box.append(S.canvas);
  const forced = BOSS_BARS[new URLSearchParams(location.search).get('bar')];
  let b = null;
  function begin(foe) {
    const skin = forced || barFor(foe), hp = Math.max(0, foe.hp / foe.max);
    b = { foe, skin, T, C: { ...skin.colors, ...foe.def?.barColors }, hp, lag: hp, hit: 0, last: hp, cuts: [], marks: [], phase: 1, phaseTime: 0, t: 0, dt: 0, still: false, mem: {} };
  }
  const tag = on => { if (b?.foe.nameTag) b.foe.nameTag.visible = on; };   // a world boss's floating name: the bar already says it
  function marks(g) {
    for (const m of b.marks) {
      const x = T.at(m), y = T.mid(x), r = T.r(x) + 5, past = b.hp < m;
      g.lineCap = 'round'; g.strokeStyle = b.C.ink; g.lineWidth = 10; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x, y + r); g.stroke();
      g.strokeStyle = past ? B.markPast : B.mark; g.lineWidth = 4.5; g.stroke();
    }
  }
  return {
    /** foe = the boss (or a world boss that borrowed the bar), or null */
    update(foe, dt) {
      if (!foe || box.style.display === 'none') { tag(true); b = null; return; }
      if (b?.foe !== foe) { tag(true); begin(foe); } tag(false);
      const now = Math.max(0, Math.min(1, foe.hp / foe.max || 0));
      if (now < b.last - .0005) { const c = b.cuts.at(-1); if (c && c.age < .12) c.from = now; else b.cuts.push({ from: now, to: b.last, age: 0 }); b.hit = 1; } else if (now > b.last + .2) b.lag = now;   // healed or respawned
      b.last = now; b.hp += (now - b.hp) * (1 - Math.exp(-dt * 14)); if (Math.abs(now - b.hp) < .0005) b.hp = now;
      b.lag = Math.max(b.hp, b.lag - dt * (b.hit > .4 ? .02 : .22)); b.hit = Math.max(0, b.hit - dt * 2);
      for (const c of b.cuts) c.age += dt; while (b.cuts.length && (b.cuts[0].age > 3 || b.cuts.length > 24)) b.cuts.shift();
      b.marks = [...old.querySelectorAll('b')].map(m => parseFloat(m.style.left) / 100).filter(m => m > 0 && m < 1);
      const phase = 1 + b.marks.filter(m => now <= m).length; if (phase !== b.phase) { b.phase = phase; b.phaseTime = 0; } b.phaseTime += dt;
      b.still = still();
      const d = ready(dt, b.hp.toFixed(4) + b.lag.toFixed(3) + phase + b.marks, b.cuts.length > 0 || b.phaseTime < 3); if (!d) return;
      b.dt = d; if (!b.still) b.t += d;
      const g = S.begin(); g.save(); b.skin.draw(g, b); g.restore(); marks(g);
    },
    get state() { return b; },   // for automated checks
  };
}
