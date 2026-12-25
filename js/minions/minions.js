// MINIONS: the glue between the game (js/main.js) and the minion system.
//   js/data/minions.js          one definition per minion type + brain/aggro numbers
//   js/minions/minionRules.js   rules: roster, brain, aggro, damage (no Three.js; co-op ready)
//   js/minions/necroKit.js      Necromancer ability effects (raiseMinions, commandMinions, boneArmor, armyOfDead)
//   js/minions/minionView.js    looks only
// main.js makes one with createMinions({...}) and calls (all lines tagged `// MINIONS:`):
//   handles(effect) / cast(ability, aimPoint)   in cast()
//   aggro(enemy, dt)                            in the enemy loop: the minion this enemy goes for, or null = the hero
//   hurt(minion, damage, enemy)                 an enemy's melee blow that landed on a minion
//   aimAt(enemy)                                ranged enemies aim at their minion target (null = the hero)
//   shot(position, damage, enemy)               a flying shot hits the first minion in its way (true = stopped)
//   heroHit(enemy)                              the hero damaged this enemy: minions help on it
//   update(dt) / clear()
import { createMinionRules } from './minionRules.js';
import { createNecroKit } from './necroKit.js';
import { createMinionView } from './minionView.js';
import { LINE_RULES, CLASS_LINES } from '../data/classLines.js';
import { CLASSES } from '../data/classes.js';
import { MINIONS } from '../data/minions.js';
import { needModel } from '../models.js';

export function createMinions({ scene, spawnModel, MODELS, groundY, collide, walkable, sfx, player, st, enemies, damageEnemy, wards, toast, isTown, draw = null, kit: heroKit = () => ({}), blocked = () => false }) {
  const V = (x, z) => ({ x, y: 0, z, clone() { return this; } });
  const foes = () => enemies.filter(e => !e.dead && !e.calm && e.spawn >= 1).map(e => ({ ref: e, x: e.g.position.x, z: e.g.position.z,
    r: .45 * ((e.def && e.def.size) || 1), boss: !!e.def?.boss, ranged: !!e.def?.ranged, aiming: e.aim > 0 && !e.mt }));
  const free = (x, z) => { const p = { x, z }; collide(p, .35); return Math.abs(p.x - x) < 1e-3 && Math.abs(p.z - z) < 1e-3 && walkable(x, z); };
  const rules = createMinionRules({
    targets: foes,
    alive: e => !!e && !e.dead,
    hero: () => ({ x: player.position.x, z: player.position.z, face: player.rotation.y, target: st.target && !st.target.dead ? st.target : null, dead: !!st.dead }),
    hit: (e, amt, from, kb = 0) => damageEnemy(e, amt, from ? V(from.x, from.z) : null, kb, 0, true),   // petHit: pet power, no crits/on-hit procs
    move: (x, z, nx, nz, r) => {
      const p = { x: nx, z: nz }; collide(p, r);
      if (walkable(p.x, p.z)) return [p.x, p.z];
      if (walkable(p.x, z)) return [p.x, z];
      if (walkable(x, p.z)) return [x, p.z];
      return [x, z];
    },
    free,
    blocked,   // the wrong side of a sealed dungeon gate
  });
  const view = createMinionView({ scene, spawnModel, MODELS, groundY, sfx, player, draw,
    enemyPos: e => (e && !e.dead ? e.g.position : null) });
  const kit = createNecroKit({
    rules, targets: foes, free,
    shieldHero(amount, seconds) {
      const w = wards(), cap = Math.round(st.maxHp * LINE_RULES.shieldCap);
      const other = Object.entries(w).reduce((s, [k, v]) => s + (k === 'E' ? 0 : v.shield || 0), 0);
      w.E = { shield: Math.max(0, Math.min(cap - other, Math.max(amount, w.E?.shield || 0))), time: seconds };
    },
    say: t => toast(t),
    look: (type, d) => view.look(type, d),
  });

  // HUD: "2/3" on the ability button that raises minions (live count / cap), like Diablo's minion counter
  let badge = null, badgeTxt = '';
  function countBadge() {
    const k = heroKit(), key = Object.keys(k).find(x => k[x]?.effect === 'raiseMinions');
    const btn = key && document.getElementById('a' + key);
    if (!btn) { if (badge) { badge.remove(); badge = null; badgeTxt = ''; } return; }
    if (!badge || badge.parentNode !== btn) { badge?.remove(); badge = document.createElement('span'); badge.className = 'cnt';
      badge.style.cssText = 'color:#b8ffcf;font-size:12px;right:auto;left:50%;transform:translateX(-50%);bottom:2px'; btn.append(badge); badgeTxt = ''; }
    const t = rules.count('q') + '/' + (k[key].maxMinions ?? '?');
    if (t !== badgeTxt) { badge.textContent = t; badgeTxt = t; }
  }
  // SPEED: which kinds this hero can call (js/game/warmFight.js draws one of each under the loading screen)
  const mine = () => { const keys = new Set(Object.values(heroKit()).map(a => a?.effect)); return keys.has('raiseMinions') || keys.has('armyOfDead') || keys.has('boneArmor') ? Object.values(MINIONS) : []; };
  const api = {
    waiting: () => mine().some(d => { needModel(d.model); const M = MODELS[d.model]; return M && !M.ready && !M.failed; }),
    warm: () => view.warm(mine()),
    rules, view, wards,
    handles: eff => kit.handles(eff),
    // SKILLTREE: Stand Together (Guardian Leap Apex) shields every living minion
    shieldAll(amount, seconds) { for (const m of rules.list) if (!m.dead) { m.shield = Math.max(m.shield || 0, amount); m.shieldT = Math.max(m.shieldT || 0, seconds); } },
    cast(a, aim) {
      if (isTown()) { toast('No raising the dead in town'); return false; }
      return kit.cast(a, { x: player.position.x, z: player.position.z, dmg: st.dmg, level: (a.rank || 0) + 1, lvl: st.lvl || 1,
        maxHp: st.maxHp, petMul: st.petMul || 1 }, { x: aim.x, z: aim.z });
    },
    aggro(e, dt) {
      if (e.lab || e.def?.boss || !rules.list.length) { e.mt = null; return null; }
      const m = rules.aggroFor(e, e.g.position.x, e.g.position.z, dt, player.position.x, player.position.z);
      e.mt = m; return m;
    },
    hurt: (m, d, src) => rules.hurt(m, d, src),
    aimAt: e => (e.mt && !e.mt.dead ? e.mt : null),
    shot: (pos, d, src) => !!rules.blockShot(pos.x, pos.z, .7, d, src),
    heroHit: e => rules.heroHit(e),
    update(dt) {
      if (!isTown()) rules.update(dt);
      countBadge();
      view.update(rules, dt, { shieldUp: (wards().E?.shield || 0) > 0 });
    },
    clear() { rules.clear(); view.clear(); },
  };
  globalThis.tfMinions = api;   // for automated checks
  return api;
}

// TEST SHORTCUT: ?cls= also takes a branch form id (necromancer, lichKing, gladiator, ...). Returns the hero fields:
// { cls, line, lvl } (lvl = the level that form needs, unless ?lvl= says otherwise), or null if it is not a form id.
export function testForm(id) {
  if (!id || CLASSES[id]) return null;
  for (const [cls, line] of Object.entries(CLASS_LINES))
    for (const [branch, b] of Object.entries(line.branches)) {
      if (b.advanced.id === id) return { cls, line: { branch, stage: 1 }, lvl: LINE_RULES.advanceLevel };
      if (b.evolved.id === id) return { cls, line: { branch, stage: 2 }, lvl: LINE_RULES.evolveLevel };
    }
  return null;
}
