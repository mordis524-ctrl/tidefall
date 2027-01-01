// WHO SITS AT THE CAPTAIN'S TABLE before the fight: his body without the boss, so one sees him from the door and from the Lookout above (the owner, Dec 26: "make sure people can see him when they
// look down into the room"). Gone the moment the real one is there. How he sits: js/boss/captainSeat.js.
import { CHAIR, LOW, sit, tip } from '../../boss/captainSeat.js';
import { chairFor } from '../../boss/captainHost.js';   // NEWCAPTAIN
import { loadFilm } from '../../boss/captainFilm.js';
import { NEW } from '../../data/newLooks.js';

export function createSeat({ deep, layout: L, game, sit: actor }) {
  const table = L.by.table, [x, z] = table.def.seat, yaw = -Math.PI / 2; let e = null, t = 0, was = null, asked = false;
  Object.assign(CHAIR, { mesh: deep.chair, home: table.def.seat, floor: table.y, solid: { x, z, r: 1.3, y: table.y, tall: 1.2 } }); deep.solids.push(CHAIR.solid); tip(0); if (NEW.newCaptain) chairFor(deep.chair, table.def.seat, table.y);
  return { update(dt, S) {
    const waits = !(game.G.photo && game.G.boss?.type === 'captain') /* PHOTO: clicked, so the real one is there */ && (S.st[table.i] === 'ahead' || S.st[table.i] === 'active' && !game.G.boss && !S.flags.mini), state = waits ? 'sits' : 'up'; if (state !== was) { was = state; if (waits) tip(0); else if (!game.bossScene.active) tip(1); }
    if (!waits) { if (e) e.g.visible = false; return; } if (NEW.newCaptain && !asked && game.G.running) { asked = true; if (!(game.G.hero?.metBosses?.captain > 0)) loadFilm(game.G); } e ??= actor.make(); if (!e) return; e.g.visible = deep.chair.visible; if (!e.g.visible) return;
    t += dt; e.g.position.x = x; e.g.position.z = z; e.lift = LOW; e.g.scale.setScalar(1); actor.pose(e, dt); e.g.rotation.y = yaw; sit(e, 1, yaw, t);
  } };
}
