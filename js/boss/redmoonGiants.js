// WHO STANDS WHERE: brings the Redmoon giants into an open land, takes them out again, and pays for a win. Made in the pattern of
// js/boss/valeGiants.js, so any land that has its env can host them:
//   const giants = redmoonGiants(env);          env = what js/game/start.js hands to createVale / createLand. Optional: haven(x, z) = true where
//                                               no giant may follow, canStand(x, z), kill(e) (pays experience) if the land has its own
//   giants.update(dt)                            once per frame, after the hero moved
//   zoom = giants.frameScale(zoom)               the camera steps back near a giant (a factor, like G.vale.frameScale) · giants.lookout() = metres to look further north
//   giants.reset()                               when the hero dies or travels · giants.act('rematch:<id>') calls a beaten one back
// `G.vale` must be set (the land itself): that is what makes the game run a foe's own `valeThink`.
import * as T from 'three';
import { MODELS, needModel, spawnModel } from '../models.js';
import { redmoonGiants as LIST, giantRewards, GIANT_MODELS } from '../data/land/redmoonGiants.js';
import { collide, walkable } from '../world.js';
import { giveStone } from '../stones/stoneRules.js';
import { stoneName } from '../data/tidestones.js';
import { bareFoe, pick } from './giantKit.js';
import { createLonglegs } from './longlegsArch.js';
import { createVinegar } from './oldVinegar.js';
import { createShepherd } from './shepherd.js';
import { coop } from '../coop/state.js';   // CO-OP: the host's giant, on both screens (giantsTogether.js)
import * as two from './giantsTogether.js';

const BRAINS = { longlegs: createLonglegs, vinegar: createVinegar, shepherd: createShepherd };
for (const [k, m] of Object.entries(GIANT_MODELS)) MODELS['giant_' + k] ??= { url: m.url, height: m.height, alias: {} };
const infos = {}, infoOf = async k => infos[k] ??= await (await fetch(GIANT_MODELS[k].info)).json();

function nameTag(spec) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 64; const c = cv.getContext('2d'); c.fillStyle = '#23103ccc'; c.beginPath(); c.roundRect(2, 2, 508, 60, 22); c.fill();
  c.font = 'bold 36px Georgia'; c.textAlign = 'center'; c.fillStyle = '#ffdf9c'; c.fillText('Lv ' + spec.level + '  ·  ' + spec.name, 256, 44, 478);
  const map = new T.CanvasTexture(cv); map.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map, depthTest: false, depthWrite: false, toneMapped: false, transparent: true })); s.scale.set(6, .75, 1); s.position.y = spec.tag; s.renderOrder = 14; return s;
}
export function redmoonGiants(land, { only = null, at = null } = {}) {
  const env = { canStand: (x, z) => { const p = { x, z }; collide(p, .45); return Math.abs(p.x - x) < 1e-3 && Math.abs(p.z - z) < 1e-3 && walkable(x, z); }, kill: e => import('../game/index.js').then(m => m.killEnemy(e)), ...land };
  const live = new Map(), called = new Set(), remains = []; const specs = LIST.filter(s => BRAINS[s.model] && (!only || only.includes(s.id))).map(s => at ? { ...s, at } : s);
  const wins = s => env.hero()?.worldBosses?.[s.id] || 0, dist = s => two.heroDist(s.at[0], s.at[1], env.player.position);
  if (coop.on) two.setUp({ playback: () => coop.playback, wins: () => env.hero()?.worldBosses || {}, rematch: id => { const s = specs.find(o => o.id === id); if (s && !live.has(s)) called.add(s); } });
  function make(spec) {
    const mdl = spawnModel('giant_' + spec.model), info = infos[spec.model]; if (!mdl || !info) return;
    const e = bareFoe(env, spec.base, { name: spec.name, hp: spec.hp, xp: spec.xp, size: -9 /* its own parts must not crowd it away */, level: spec.level, giant: true, bar: spec.bar }, 'giant:' + spec.id); e.g.position.set(spec.at[0], 0, spec.at[1]); e.g.add(mdl.body); const tag = nameTag(spec); e.g.add(tag);
    const own = coop.on ? { ...spec } : spec, G = BRAINS[spec.model](env, own, e, mdl, info); e.valeThink = G.think; e.brain = G; { const wake = G.wake; G.wake = hit => { if (hit || !env.asleep?.(spec.id)) wake(hit); }; }   /* a story may need him quiet */ G.tag = tag; live.set(spec, G); if (coop.on) two.enter(spec.id, G);
    G.fell = () => { called.delete(spec); reward(spec, e, G); };
  }
  function drop(spec) { const G = live.get(spec); if (!G) return; two.exit(spec.id, G); G.dispose(); G.e.dead = 1; const i = env.enemies.indexOf(G.e); if (i >= 0) env.enemies.splice(i, 1); G.g.removeFromParent(); live.delete(spec); }
  function reward(spec, e, G) {
    if (coop.on) { if (!coop.near({ x: e.g.position.x, z: e.g.position.z })) return; coop.rise(); }   // he was somewhere else: no pay. He was down: he gets up for it
    const h = env.hero(), { x, z } = e.g.position, first = !wins(spec), R = first ? giantRewards.first : giantRewards.again, rank = first ? spec.rank : Math.max(1, spec.rank - 1), [dx, dz] = G.at(5, 5); if (!h) return;
    (h.worldBosses ??= {})[spec.id] = wins(spec) + 1; giveStone(h, { stone: spec.stone, rank }); env.paid({ level: spec.level, tier: 'normal' }); env.kill?.(bareFoe(env, spec.base, { name: spec.name, hp: 1, xp: spec.xp, level: spec.level }, 'xp')); env.reward({ gold: R.gold, potions: R.potions, stones: R.stones, weapon: null, soul: false }, dx, dz);
    const w = pick(R.weapon, Math.random()); if (w) env.weapon(w, spec.level, dx + 1.6, dz + 1); env.landWeapon?.('redmoon', spec.id, spec.level, dx - 1.6, dz + 1); env.save(); if (coop.on) coop.tellWins(); env.sfx('victory'); env.toast('Added to pouch · ' + stoneName(spec.stone, rank));
  }
  // CO-OP, the guest: he is there because the host says so, and goes when the host has stopped talking about him
  const gone = new Map(), missing = (spec, G, dt) => { const t = two.listed(spec.id) || !['asleep', 'stirring', 'waking', 'fight', 'home'].includes(G.state) ? 0 : (gone.get(spec) || 0) + dt; gone.set(spec, t); return t > 1.5; };
  function update(dt) {
    if (coop.guest) coop.sawGiants();
    for (const spec of specs) {
      const G = live.get(spec), d = dist(spec); needModelNear(spec, d);
      if (G) { G.update(dt); G.tag.visible = G.state === 'waking' || G.state === 'home' || (G.state === 'asleep' && wins(spec) > 0);   // in a fight the big bar says it; the first time nothing gives the ruin away
        if (d > spec.near + 14 && G.state !== 'fight' || env.st.dead && G.state === 'remains' && !coop.on || coop.guest && missing(spec, G, dt)) drop(spec); continue; }
      if (coop.guest) { if (d < spec.near && two.listed(spec.id)) make(spec); continue; }
      if (d < spec.near && (!wins(spec) || coop.on && coop.friend && !two.friendWins(spec.id) || called.has(spec) || env.again)) make(spec);
    }
  }
  function needModelNear(spec, d) { if (d < spec.near + 30 && !spec.asked) { spec.asked = true; needModel('giant_' + spec.model); infoOf(spec.model); } }
  const near = () => { let best = null, bd = 1e9; for (const [s, G] of live) { if (G.state === 'remains') continue; const d = G.far(); if (d < bd) { bd = d; best = G; } } return best && bd < 24 ? [best, 1 - T.MathUtils.smoothstep(bd, 15, 24)] : null; };
  return { update, reset() { for (const s of specs) { drop(s); s.asked = false; } called.clear(); }, brains: () => [...live.values()], get: id => [...live.values()].find(G => G.spec.id === id),
    act(id) { const s = specs.find(o => 'rematch:' + o.id === id); if (!s) return false; if (coop.guest) { coop.tell('giant', s.id, 'rematch'); return true; } drop(s); called.add(s); return true; },
    frameScale(zoom) { const n = near(); return n ? T.MathUtils.lerp(zoom, Math.max(zoom, n[0].cam().zoom), n[1]) / zoom : 1; }, lookout() { const n = near(); if (!n) return 0; const up = env.player.position.z - n[0].g.position.z; return n[0].cam().north * n[1] * T.MathUtils.clamp(up / 9, -.9, 1)/* he stands south of you: look south, or he is behind the ability bar */; } };
}
