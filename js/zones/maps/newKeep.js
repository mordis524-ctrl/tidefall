// THE NEW DROWNED KEEP as a zone (switch `newKeep`, off; docs/NEWKEEP.md). js/zones/maps/index.js hands over to this file; without the switch nobody loads it.
// The game itself stays flat (every hero, enemy and effect lives at height 0), like in the Dandledown: js/land/lift.js raises everything while a picture is drawn.
// So floorAt says 0, and the true heights are only in ZONE.deep. ZONE.deep.walk and ZONE.push are asked by js/world.js.
import * as T from 'three';
import { KIT } from '../../kit.js';
import { hemi, sky, sun } from '../../core.js';
import { CREW, NEWKEEP_MAP as PLAIN } from '../../data/dungeons/newKeep.js'; import { NEW } from '../../data/newLooks.js'; import { HALLS, SECRETS } from '../../data/keepDemo.js';
const NEWKEEP_MAP = NEW.keepCrew ? { ...PLAIN, share: CREW.share, places: PLAIN.places.map(p => ({ ...p, ...CREW.halls[p.id], ...NEW.keepDemo && mine(p) })) } : PLAIN;          // KEEPCREW: the Captain's crew in his own halls
// KEEPDEMO: more of them in the same halls, and other things in the three chests (js/data/keepDemo.js)
function mine(p) { if (p.id === 'tower') return { yaw: Math.atan2(Math.sin(160 * Math.PI / 180), -Math.cos(160 * Math.PI / 180)) }; /* he looks down the first stair */ const h = HALLS[p.id], loot = SECRETS[p.id]; return { ...Array.isArray(h) && { waves: h }, ...typeof h === 'number' && { groups: CREW.halls[p.id].groups.map(g => ({ ...g, count: h, ...g.spots && { spots: [...g.spots, [-g.spots[0][0], g.spots[0][1]], [-g.spots[2][0], -g.spots[2][1]]].slice(0, h) } })) }, ...loot && { loot } }; }
import { deepLayout, SIDE } from '../../runs/deep/floors.js';
import { solids } from '../../kit/deep/solids.js';
import { loadKeep, stones } from '../../kit/deep/stone.js';
import { life } from '../../kit/deep/life.js';
import { vista } from '../../kit/deep/vista.js';
import { ZONE_LOOKS } from '../../data/zoneLooks.js';
import { DEEP_AIR } from '../../data/deepLooks.js';
import { BOSS_KITS } from '../../data/bossKits.js';
import { ACTS } from '../../data/bossEntrances.js';
import { TIMES } from '../../boss/acts/captainHost.js';
import { runSeed } from '../../runs/runPicker.js';

const STONE = await loadKeep();          // behind the loading screen, this file is only asked for with the switch
const D = DEEP_AIR.shaft[0][1];          // the light up in the tower; js/openCamera/deepKeep.js changes it on the way down
export function newKeepZone(zone, startRoom) {
  const me = { y: 47, air: false }, L = deepLayout(NEWKEEP_MAP, me), map = L.map, end = L.by.end, from = p => [end.c[0] + p[0], end.c[1] + p[1]], first = L.entry(0), gates = [], look = ZONE_LOOKS.drownedKeep;
  Object.assign(BOSS_KITS.tollkeeper.arena, { x: end.c[0], z: end.c[1], half: map.last.half });          // his fight knows where his room is, before his brain is made
  Object.assign(ACTS.captain, { act: 'captainTable', seconds: 7.3, from: 2.7, again: 3.1, name: 4.35, pace: undefined });          // here he sits at his table and gets up (js/boss/acts/captainTable.js), there is no wall to climb over
  if (NEW.newCaptain) Object.assign(ACTS.captain, TIMES);          // NEWCAPTAIN: a longer entrance of his own (js/boss/acts/captainHost.js)
  ZONE_LOOKS.newKeep = { ...look, fog: { color: D.fog, density: D.density }, sun: { ...look.sun, color: D.sun, strength: D.sunStrength }, fill: { ...look.fill, sky: D.sky, ground: D.ground, strength: D.strength }, rays: 0 };
  // ---------- who may stand where. The hero is asked at his own height, everybody else on the lowest floor ----------
  const deep = { L, me, gates, hero: null, root: null, solids: [], hint: null,
    // fx, fz = where a step on foot starts; without them it is a leap or a blink from where the hero is
    walk(x, z, fx, fz, foe) {
      if (foe) { const s = L.lowest(x, z); if (!s || s.kind === 'stair' || s.open) return false; const h = s.h(x, z), a = fx === undefined ? h : L.lowest(fx, fz)?.h(fx, fz) ?? h; return Math.abs(h - a) < 1.6 && L.clear(x, z, h) >= SIDE; }
      const p = deep.hero, far = p ? Math.hypot(x - p.x, z - p.z) : 0, reach = me.air ? .9 : Math.min(2.6, .55 + 1.1 * far); return L.clear(x, z, me.y, reach) >= SIDE;
    },
    push(p, r) {
      // a body of its own (an enemy) stands on the lowest floor. A loose point is somebody asking for the hero: where would he end up?
      const hero = p === deep.hero, y = hero || !p.isVector3 && L.clear(p.x, p.z, me.y, 2.6) > -1 ? me.y : L.lowest(p.x, p.z)?.h(p.x, p.z) ?? 0;
      for (const c of gates) if (c.y === undefined || Math.abs(c.y - y) < 4.5) round(p, r, c); if (!L.inShaft(p.x, p.z)) for (const c of deep.solids) if (Math.abs(c.y - y) < 3) round(p, r, c);
      const want = Math.max(SIDE + .03, r + .05); for (let n = 0; n < 2; n++) {
        if (hero && me.air && L.inShaft(p.x, p.z)) { const dx = p.x - L.shaft.at[0], dz = p.z - L.shaft.at[1], d = Math.hypot(dx, dz), most = L.shaft.r - want; if (d > most && !L.list.some(s => s.kind === 'way' && s.inside(p.x, p.z) > .2 && Math.abs(me.y - s.h(p.x, p.z) - 2) < 4)) { p.x -= dx / d * (d - most); p.z -= dz / d * (d - most); } return; }          // in the air only the wall holds him
        const c = L.clear(p.x, p.z, y, 1.4); if (c >= want || c <= -1) return; const e = .2, gx = L.clear(p.x + e, p.z, y, 1.4) - L.clear(p.x - e, p.z, y, 1.4), gz = L.clear(p.x, p.z + e, y, 1.4) - L.clear(p.x, p.z - e, y, 1.4), l = Math.hypot(gx, gz); if (l < 1e-3) return; const m = Math.min(want - c, .5); p.x += gx / l * m; p.z += gz / l * m; }
    },
  };
  function round(p, r, c) { const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), m = c.r + r; if (d < m && d > 1e-4) { p.x = c.x + dx / d * m; p.z = c.z + dz / d * m; } }
  KIT.deepKeep = ctx => {
    const root = deep.root = new T.Group(), S = stones(STONE); root.name = 'deepKeep'; root.userData.keep = true; deep.solids = solids(L, STONE.things); deep.altar = S['chapel:slab']; root.add(...Object.values(S), ...life({ L, things: STONE.things })); ctx.scene.add(root);          // the altar's slab slides aside (js/runs/deep/rules.js)
root.add(...vista('table')); const outside = new T.Group(); outside.name = 'deepOutside'; sky.renderOrder = -20 /* first of all: it leaves no depth, so the evening over the sea lies on top of it */; outside.userData.deep = 'seaGate'; outside.add(...vista('seaGate')); root.add(outside); deep.seaGate = { left: S['seaGate:left'], right: S['seaGate:right'], crack: S['seaGate:crack'], outside }; deep.chair = S['table:chair'];
    hemi.color.set(D.sky); hemi.groundColor.set(D.ground); hemi.intensity = D.strength; sun.color.set(D.sun); sun.intensity = D.sunStrength;
  };
  const polys = [...L.shown.filter(r => r.id !== 'landing' && r.id !== 'tower'), L.by.cellar, L.by.crypt].map(r => r.poly);
  return { ...zone, map, layout: L, deep, look: 'newKeep', runSeed: runSeed(), shape: 'island', floorAt: () => 0, stand: L.stand, waterY: -6, playerStart: [first.x, first.z], arena: null,
    walk: L.by.table.poly, walkMore: [...polys.filter(P => P !== L.by.table.poly), ...L.corridors], push: deep.push, startRoom: v => startRoom(L, v), pieces: [{ type: 'deepKeep' }],
    tollRoom: { stones: map.last.stones.map(from), columns: map.last.columns.map(from) }, lastSpawn: from(map.last.at), lastBoss: map.last.boss, bossSpawn: L.by.table.def.seat };
}
