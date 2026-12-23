// THE REDMOON COAST FOR TWO, one side of the check (loaded into both copies by tools/coop/redmoon.mjs): reaches into the running game.
import * as I from '/js/game/index.js';
import { coop } from '/js/coop/state.js';
import * as U from '/js/data/coop.js';
const { G, st, player, enemies } = I, r2 = v => Math.round(v * 100) / 100;
export { I, coop, U };
export const land = () => G.vale, giants = () => G.vale.giants;
export const go = (x, z, under) => globalThis.tfLand.go(x, z, under);
export const at = () => [r2(player.position.x), r2(player.position.z)];
export const height = () => r2(G.vale.lift.heroY);                                  // where I stand, in the land's own heights
// where the friend is DRAWN: the lift only raises things while a frame is drawn, so this asks the same follower the drawing asks
let shown = null; const scene = () => coop.friend?.root?.parent;
export function watch() { const s = scene(), was = s.onAfterRender; s.onAfterRender = function (...a) { let m = null; coop.friend?.root?.traverse(o => { if (!m && o.isSkinnedMesh) m = o; }); const up = m?.matrixWorld.elements[13]; was.apply(this, a); if (m && s === a[1]) shown = r2(up - m.matrixWorld.elements[13] + G.vale.lift.base); }; }
export const friendDrawn = () => shown;
export const foes = () => enemies.filter(e => !e.dead && !e.own).map(e => ({ n: e.nid, t: e.type, hp: Math.round(e.hp), max: e.max, lvl: e.def.level, x: r2(e.g.position.x), z: r2(e.g.position.z), calm: !!e.calm, el: !!e.elite, ra: !!e.rare, prey: !!e.prey, duel: e.duel?.who }));
export function giant(id) { const g = G.vale.giants.get(id); return g && { state: g.state, phase: g.phase, hp: Math.round(g.hp), max: Math.round(g.spec.hp), act: g.act?.name || null, x: r2(g.g.position.x), z: r2(g.g.position.z), face: r2(g.face), exposed: r2(g.e.exposed || 0), aim: [r2(g.aim.x), r2(g.aim.z)], marks: g.marks.list ? g.marks.list.length : undefined }; }
export const me = () => ({ x: r2(player.position.x), z: r2(player.position.z), hp: Math.round(st.hp), max: st.maxHp, lvl: st.lvl, xp: Math.round(st.xp), gold: st.gold, dead: st.dead, live: coop.live, room: G.vale.rooms?.here?.id || null, stones: JSON.stringify(G.hero?.stones || G.hero?.pouch || {}).length, bosses: { ...(G.hero?.worldBosses || {}) }, inv: st.inv.length,
  friend: coop.friend && { x: r2(coop.friend.x), z: r2(coop.friend.z), dead: !!coop.friend.dead, hp: coop.friend.hp, under: !!coop.friend.under, doing: coop.friend.doing || '', place: coop.friend.place || '' }, card: document.querySelector('.coCard:not([hidden]) h2')?.textContent || null, feed: [...document.querySelectorAll('.coFeed p')].map(p => p.textContent), toast: document.getElementById('toast')?.textContent, banner: document.getElementById('banner')?.textContent });
export function heal() { st.hp = st.maxHp; st.invuln = 0; }
export const hit = (e, d) => I.damageEnemy(e, d, null, 0, 0, true);
