// PET BATTLES in the land: a mat on the quay, somebody beside it, one of their pets asleep on it, and the talk that starts a battle. A battle
// never starts by itself. While it lasts the land stands still and js/game/start.js draws the battle's own stage instead (G.petBattle.frame).
// Test links: ?play&zone=redmoon&battle=winnie starts one right away · &mypets=pip,kip,zip plays with your own instead of the lent ones
//   const pets = createCorner({ env, story, renderer, scene, player, sky: () => sky });    pets.update(dt)    pets.start('winnie')
import * as T from 'three';
import { CORNERS, HANDLERS } from '../data/petHandlers.js';
import { heard } from '../story/facts.js';
import { duckMusic } from '../music.js';
import { coop } from '../coop/state.js';

export function createCorner({ env, story, renderer, scene, player, sky }) {
  const { G } = env.game, NEAR = 34, corners = Object.entries(CORNERS).map(([id, c]) => ({ id, ...c, root: null, asked: false })); let after = null, was = false, B = null, busy = false, asked = new URLSearchParams(location.search), first = asked.get('battle');
  const book = h => (h.petBattles ??= { played: 0, won: 0, seen: [], met: {} });
  async function furnish(c) {
    c.asked = true; const [{ createMat }, { createActor }] = await Promise.all([import('./mat.js'), import('./actor.js')]); const root = c.root = new T.Group(); root.name = 'petCorner:' + c.id; const mat = createMat(1.7); mat.position.y = .03; root.add(mat); root.position.set(c.mat[0], 0, c.mat[1]); scene.add(root);
    const him = HANDLERS[c.id].team.at(-1), a = await createActor(him.id, { hue: him.coat }); a.place([c.mat[0] - .1, .03, c.mat[1] + .1], .5); Object.assign(a.pose, { curl: 1, lid: 1, cap: .7, nod: .3, tall: .8, wag: .3 }); scene.add(a.root); c.sleeper = a;
  }
  const talk = { greet(p, asking) { const c = CORNERS[p.id]; if (!c || !HANDLERS[p.id] || asking) return null; const h = G.hero, m = book(h); heard(h, { ...p.lines[0], who: p.id }); if (!m.met[p.id]) { m.met[p.id] = 1; return `pets.${p.id}.first`; } return m.last === false ? `pets.${p.id}.lost` : `pets.${p.id}.again`; }, hear(e) { if (e.type === 'signal' && /^pets\./.test(e.name)) after = e.name.slice(5); } };
  async function start(id = 'winnie') {
    // with a friend in the game his fight would stand still
    if (busy || !G.hero) return null; if (coop.on) { env.toast('Winnie only has one mat. Come back when you’re on your own.'); return null; } busy = true; const h = G.hero, m = book(h), p0 = [player.position.x, player.position.z]; G.paused = true; G.running = false; G.moving = G.held = false; let r = null;
    try {
      const [b, { bringPeople }] = await Promise.all([import('./battle.js'), import('./people.js')]); B = b.petBattle; const resize = () => B.size(); addEventListener('resize', resize); const pets = asked.get('mypets') ? asked.get('mypets').split(',').map(id => ({ id, name: id[0].toUpperCase() + id.slice(1) })) : (h.pets?.owned || []).map(p => ({ id: p.id, name: p.name, friend: (p.hearts || 0) >= 5, active: h.pets.active === p.id })).sort((x, y) => y.active - x.active);
      do { r = await B.start({ renderer, handler: id, hero: { name: h.name, pets, lost: m.played - m.won }, sky: sky(), seen: m.seen, duck: () => duckMusic(1.5, .06), dressUp: S => bringPeople(S, { handler: id, hero: player }) }); m.seen = r.seen; if (r.won !== null) { m.played++; if (r.won) m.won++; m.last = r.won; } env.save(); } while (r.again); removeEventListener('resize', resize);
    } catch (e) { console.warn('pet battle:', e); env.toast('The mat won’t unroll. Try again in a moment.'); document.getElementById('pbShade')?.remove(); document.documentElement.classList.remove('petBattleOn'); }
    env.travelTo?.(...p0); G.paused = false; G.running = !!G.hero; busy = false; return r;
  }
  const api = { ...talk, start, get on() { return !!B?.on; }, frame(dt) { if (!B?.on) return false; B.frame(dt); return true; },
    update(dt, cam) {
      const P = player.position; for (const c of corners) { const d = Math.hypot(P.x - c.mat[0], P.z - c.mat[1]); if (!c.asked && d < NEAR) furnish(c).catch(e => console.warn('pet corner', e)); if (c.root) c.root.visible = d < NEAR + 6; if (c.sleeper) { c.sleeper.root.visible = d < NEAR + 6; if (d < NEAR) { c.sleeper.update(dt, cam.position); c.sleeper.root.updateMatrixWorld(); } } }
      if (first && G.running && !document.getElementById('load') && HANDLERS[first]) { const id = first; first = null; env.travelTo(CORNERS[id].at[0] + 1.6, CORNERS[id].at[1] + 1.4); book(G.hero).met[id] = 1; start(id); return; }
      const now = !!story.quests?.talking; if (was && !now && after) { const id = after; after = null; start(id); } was = now;
    } };
  G.petBattle = api; return api;
}
