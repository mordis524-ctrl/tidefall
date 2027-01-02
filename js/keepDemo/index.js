// THE SMALL DEMO (switch `keepDemo`, ?keepdemo; the owner, Jan 2, 2027; docs/KEEPDEMO.md): only the Drowned Keep. This file runs beside the dungeon and never changes its rules: the card with the
// controls, the lights and the line that show the way, a potion whenever a boss's fight changes, what he reached is remembered, and the thank-you at the end. Words and numbers: js/data/keepDemo.js.
import { END, GOALS, KEEP_DEMO as K, PHASE_POTION, START, SWORD_NOTE } from '../data/keepDemo.js';
import { keep, returning, score, startOver } from './hero.js';
import { endPage, pageOpen, startPage } from './pages.js';
import { createLights } from './lights.js';

const CSS = `#keepGoal{position:fixed;left:50%;top:calc(max(8px,.9vh) + env(safe-area-inset-top));transform:translateX(-50%);z-index:20;pointer-events:none;padding:.3em 1.4em;font:600 clamp(16px,min(1.25vw,2.3vh),30px)/1.3 Figtree,Nunito,sans-serif;color:#f3fbfb;text-align:center;text-shadow:0 0 3px #02121a,0 1px 8px #02121a,0 0 18px #02121acc;opacity:0;transition:opacity .5s}#keepGoal.on{opacity:1}
#pSkills,#pPet,#pSouls,#pWardrobe,#pEdit,#pMaster,#pStone,#pTown,#hubTabs,#gold,.gtGold,.gtPurse,#bossDrops,#inv .packTabs{display:none!important}`;
export function createKeepDemo({ game, zone, params, covered }) {
  const { G, st, player, enemies, dungeon, bossScene } = game, L = zone.layout, by = L.by, lights = createLights({ deep: zone.deep, layout: L, passable: p => dungeon.passable(p) }), skip = params.has('nocard') /* the test scripts */;
  const line = document.createElement('div'); line.id = 'keepGoal'; line.setAttribute('role', 'status'); document.body.append(line); { const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); document.getElementById('pQuit').textContent = START.again; }
  let shown = skip, was = false, phase = 1, owed = [], endT = 0, saveT = 0, now = '', noted = score.over;
  const hold = () => { G.running = false; G.paused = true; G.moving = G.held = false; }, go = () => { G.paused = false; G.running = !!G.hero && !st.dead; };
  const bye = () => { score.over = true; save(); const p = endPage({ hold, go, score, startOver }); return p; };
  const save = () => { game.heroSnapshot(); keep(G.hero); };
  // the first room he still needs, and whether its fight is on
  function goal(S) { for (const g of GOALS) { const s = S.st[by[g[0]].i]; if (s !== 'cleared') return { room: by[g[0]].i, text: g[s === 'active' ? 2 : 1] }; } return null; }
  const api = {
    get state() { return { shown, now, endT, lights: lights.spots.length, score }; },
    /** he walks out of the big gate: the same thank-you, and if he stays he stands inside again */
    wayOut() { const p = bye(), shut = p.close; p.close = () => { const g = by.seaGate.c; globalThis.tfRun.teleport(g[0], g[1], Math.PI / 2, 1); shut(); }; },
    update(dt) {
      const S = dungeon.info().S; if (!S || !G.hero) return; const free = G.running && !G.paused && !st.dead && !bossScene.active;
      if (!shown && free && !covered()) { shown = true; G.bannerT = .001; startPage({ hold, go, back: returning, startOver }); return; }
      if (st.dead && !was) { score.falls++; owed = []; } was = st.dead; line.classList.toggle('on', free && !!now && !G.boss);          // a boss has his bar up there
      const busy = S.st.includes('active'), g = goal(S); if (g?.text !== now && !st.dead) { now = g?.text || ''; if (now) line.textContent = now; }
      lights.update(Math.min(dt, .05), player.position, free && g && !busy ? g.room : -1);
      if (!free) return; if (!score.over) score.time += dt;
      // his fight changes: something falls out of him
      const b = G.boss; if (!b || b.dead || b.dying) { phase = 1; owed = []; } else if ((b.phase || 1) !== phase) { if (b.phase > phase) owed.push(PHASE_POTION.by); phase = b.phase || 1; }
      for (let i = owed.length - 1; i >= 0; i--) if ((owed[i] -= dt) <= 0) { owed.splice(i, 1); const p = b.g.position, a = Math.atan2(player.position.x - p.x, player.position.z - p.z), [x, z] = game.safeSpot(p.x + Math.sin(a) * PHASE_POTION.far, p.z + Math.cos(a) * PHASE_POTION.far, .4, .4); game.dropPotion(x, z); game.sfxOf('loot'); }
      if (!noted && st.inv.some(i => i.name === 'The Carving Knife')) { noted = true; game.toast(SWORD_NOTE.bag); G.toastT = 6; }
      if ((saveT += dt) > 4 && !busy) { saveT = 0; if (!enemies.some(e => !e.dead && e.engaged)) save(); }
      if (S.flags.home && !score.over && (endT += dt) > END.wait && !pageOpen()) bye();
    },
  };
  return api;
}
