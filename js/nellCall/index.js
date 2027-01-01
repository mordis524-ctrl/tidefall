// NELL COMES WHEN HE CALLS (switch `nellCall`, off; docs/SOUL_CALL.md). js/game/start.js makes it as G.nell right after the camera behind the hero, in every place where he fights. Nothing here thinks the ground is flat, and nobody follows him around.
//   rules.js   what her upgrades change, her flame (pure)      spirit.js  her body on real ground       water.js  her waves and what they do
//   hud.js     her place on the fight screen                    popup.js   the pop-up after she joined    meet.js   the boat beside the road           flame.js   the flame over her head
// The next soul: most of this is Nell's own. What every soul shares: rules.js (the flame), hud.js, popup.js, flame.js, meet.js. The buttons: BUTTONS in js/data/nellCall.js.
import * as THREE from 'three';
import { COMES, DONE, FLAME, HEAL, JOINS, PLACE, POPUP, SAVED, SAYS, SURGE } from '../data/nellCall.js';
import { FLAMES, SOULS, TEST } from '../data/soulBoard.js';
import { SWINGS } from '../data/openCombat.js';
import { join } from '../soulBoard/rules.js';
import { frameTime } from '../graphics/frameTime.js';
import { up as coverUp } from '../ui/loading.js';
import { peace } from '../places/calm.js';
import { nellSfx } from '../audio/nellSounds.js';
import { createSpirit } from './spirit.js';
import { createWater } from './water.js';
import { createHud } from './hud.js';
import { createFlame } from './flame.js';
import { openPopup } from './popup.js';
import { createFlame as createMeter, powersOf, withHim } from './rules.js';
import { healOf } from '../roundUp.js';

const soft = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export async function createNell(O, { saveNow, test = false }) {
  const { G, st, P, player, game } = O, { sfx } = game, spirit = await createSpirit(O), water = createWater(O), hud = createHud(O), meet = G.nellMeet || null, air = new THREE.Group(), light = createFlame(air, FLAMES[SOULS.find(s => s.id === 'nell').color]);
  air.name = 'nell:flame'; air.userData.tfLand = true; O.scene.add(air);          // true heights, like her: js/land/lift.js leaves it alone
  let kept = 0; try { kept = +sessionStorage.getItem(SAVED) || 0; } catch { /* storage blocked */ } const meter = createMeter(kept), HEADS = new THREE.Vector3(), EYES = new THREE.Vector3(), FROM = new THREE.Vector3();
  let rest = 0, wet = 0, guard = 0, guardBy = 0, out = null, want = null, wantT = 0, hits = 0, late = 0, came = false, quiet = 9, t = 0, saveT = 0, joining = null, pop = null, last = frameTime.now, started = false, warmed = 0; const cds = {};
  if (meet) meet.spirit = spirit; const board = () => G.hero?.soulBoard, mine = () => withHim(board()), powers = () => powersOf(board()), waiting = () => !!meet && !!G.hero && meet.there(G.hero) && !joining;

  // ---------- she comes, does one thing, and is gone ----------
  function come(x, z, face, seconds, what) { out = { t: 0, long: seconds, what }; spirit.sit = spirit.rise = 0; spirit.eyes = null; spirit.guard = true; spirit.put(x, z, face); spirit.show(true, COMES.in); water.light(x, 1, z, 12); for (let i = 0; i < 2; i++) water.bits.spray('drop', x, .1, z, 8, ['#e6ffff', '#8fe6f0'], { speed: 1.6, up: 5, size: .13, life: .5 }); }
  function heal(alone = false) {
    if (!mine() || st.dead || out && out.what === 'surge') return false; if (rest > 0) { if (!alone) { hud.no('heal'); sfx('denied|cardTick', { volume: .5 }); } return false; } const S = powers().heal; if (st.hp >= st.maxHp * HEAL.full && !S.percent && !S.guard) { hud.no('heal'); return false; }          // he is well: she keeps it
    rest = HEAL.rest; const a = player.rotation.y, x = P.x + Math.sin(a) * HEAL.ahead + Math.cos(a) * HEAL.aside, z = P.z + Math.cos(a) * HEAL.ahead - Math.sin(a) * HEAL.aside; come(x, z, a, HEAL.out, 'heal'); spirit.play('Sweep'); spirit.cape.kick(1);
    out.at = .42; out.go = () => water.heal(x, z, S, () => { if (st.dead) return; const h = healOf(st.maxHp * S.share, st.hp, st.maxHp); if (h >= 1) { st.hp = Math.min(st.maxHp, st.hp + h); game.num('+' + h, P, 'heal'); } if (S.guard) { guard = S.guard.sec; guardBy = S.guard.less; } }); return true;
  }
  function surge() {
    if (!mine() || st.dead || water.giant) return false; if (!meter.use()) { hud.no('ult'); sfx('denied|cardTick', { volume: .5 }); return false; } keep();
    const S = powers(), e = O.fight.locked, yaw = e ? Math.atan2(e.g.position.x - P.x, e.g.position.z - P.z) : player.rotation.y, U = SURGE;          // at the one he is locked on, else where he faces, never where the camera looks (the owner, Dec 31)
    O.fight.breakOff(); player.rotation.y = yaw;
    // she comes out of nowhere behind him, runs past his shoulder and stops right in front of him, facing the way he does. Behind him is a cliff or a wall: she starts closer
    const px = P.x, pz = P.z, at = (a, l) => [px + Math.sin(yaw) * a + Math.cos(yaw) * l, pz + Math.cos(yaw) * a - Math.sin(yaw) * l], floor = O.ground(P.x, P.z), back = [1, .66, .33].map(k => k * U.behind).find(b => Math.abs(O.ground(...at(-b, U.past)) - floor) < 1.2) ?? 0, [x0, z0] = at(-back, U.past); come(x0, z0, yaw, U.lead + U.seconds * .35 + U.out, 'surge'); Object.assign(out, { at2: at, back, yaw, begun: false });
    hud.says(SAYS.surge); O.body.play('light3', 2.6); out.raise = true;
    water.surge(px, pz, yaw, { ...S.surge }, () => { wet = S.wet.sec; O.body.play('light3', SWINGS.light3.long); if (O.hands.pad) G.pad?.rumble({ strong: .6, weak: .6, ms: 200 }); }); return true;
  }
  const keep = () => { try { sessionStorage.setItem(SAVED, meter.v.toFixed(3)); } catch { /* this page only */ } }, fill = kind => { if (!mine()) return; if (meter.add(kind)) { nellSfx('full'); keep(); } };
  // the buttons come here first (js/openCamera/hands.js). A press a moment too early is played as soon as it can be
  function press(what) { if (what !== 'soulUlt' && what !== 'soulHeal') return false; if (!mine() || joining) return true; want = what; wantT = .35; return true; }
  function wants(dt) { if (!want) return; if ((wantT -= dt) < 0) { want = null; return; } if (!O.playing || peace.on || st.jump || st.dodge || st.frozen > 0 || O.jump.air || O.fight.rushing) return; const w = want; want = null; w === 'soulUlt' ? surge() : heal(); }

  // ---------- what his hits do: they fill her flame, the third one splashes, and a soaked sword throws small waves ----------
  { const land = O.body.land; O.body.land = (name, stop) => {
    land(name, stop); if (!mine() || peace.on) return; const S = SWINGS[name]; fill(S.air ? 'air' : S.big ? 'big' : 'hit'); if (S.air) return; hits++; const W = powers(), e = O.fight.target, a = player.rotation.y, c = e && !e.dead ? e.g.position : { x: P.x + Math.sin(a) * 1.7, z: P.z + Math.cos(a) * 1.7 };
    if (W.splash.every === 2 ? hits % 2 === 0 : S.big) water.splash(c.x, c.z, W.splash); if (wet > 0 && S.big) water.wave(P.x, P.z, a, W.wet.percent);
  }; }
  { const pace = O.vale.pace; O.vale.pace = () => pace() * (out?.what === 'surge' && out.t < SURGE.lead + .15 ? SURGE.slow : 1); }
  O.souls = { press };

  // ---------- she gets up, turns into light and goes along with him. Then the pop-up ----------
  function joins(dt) {
    const J = joining; if (!J.t && !O.playing) return; J.t += dt; const rec = spirit.body.sits, T0 = JOINS.wait, UP = rec ? JOINS.stands : JOINS.rise, a = soft((J.t - T0) / UP), g = (J.t - T0 - UP) / JOINS.go, f = (J.t - T0 - UP - JOINS.go) / JOINS.fly, [x0, z0] = rec ? PLACE.real.at : PLACE.sit; let [x1, z1] = PLACE.step; spirit.eyes = EYES;
    if (!rec) { spirit.sit = 1 - a; spirit.move(x0 + (x1 - x0) * a, z0 + (z1 - z0) * a, Math.atan2(P.x - spirit.x, P.z - spirit.z)); }
    else {          // BENCHES: she stands up where she sits, turns to him while she does, and becomes light there
      const u = Math.min(1, Math.max(0, (J.t - T0) / UP)), way = J.way ??= PLACE.face + Math.max(-.9, Math.min(.9, wrap(Math.atan2(P.x - x0, P.z - z0) - PLACE.face))), face = PLACE.face + (way - PLACE.face) * soft((u - .45) / .55), on = rec.ahead; x1 = x0 + Math.sin(way) * on; z1 = z0 + Math.cos(way) * on;
      spirit.rise = u; spirit.sit = u < 1 ? 1 : 0; if (u < 1) spirit.move(x0, z0, face); else spirit.move(x1, z1, way);
    }
    if (g > 0 && !J.gone) { J.gone = true; spirit.show(false, JOINS.go); nellSfx('warm'); J.up = spirit.Y + 1.35; FROM.set(x1, 0, z1); water.light(x1, 1.1, z1, 26); }
    if (J.gone) { const k = soft(f), top = Math.sin(Math.min(1, Math.max(0, f)) * Math.PI) * 1.5; light.at(FROM.x + (P.x - FROM.x) * k, J.up + (O.lift.heroY - O.base + 1.25 - J.up) * k + top, FROM.z + (P.z - FROM.z) * k); light.size = FLAME.size * (1 + .5 * soft(g) - .75 * soft((f - .75) / .25)); if (dt > 0 && f > 0 && f < 1) water.light(light.m.position.x, 1.2 + top, light.m.position.z, 1); }
    if (f >= 1 && !J.in) { J.in = true; light.show(0); water.light(P.x, 1.2, P.z, 30); sfx('soulFirst|soulGet', { volume: .9 }); game.ringFx?.(P.x, P.z, .4, 3, new THREE.Color(.4, 1.3, 2.2), .7); saveNow(); }
    if (J.in && f >= 1 + JOINS.pop / JOINS.fly && !pop && O.playing && !O.jump.air && !O.near) { joining = null; spirit.gone(); hud.signs(); pop = openPopup({ G, st, sfx, pages: POPUP, done: () => { pop = null; } }); }
  }

  // ---------- once a frame while the world runs ----------
  function update(dt) {
    t += dt; if (!coverUp() && !water.rested && ++warmed > 2) { water.rest(); spirit.gone(); spirit.rest(); } if (!G.hero) return; if (meet && !started) { started = true; meet.begin(G.hero); }
    if (test && board() && !board().joined.length) { for (const s of SOULS) join(board(), s.id); board().memories = TEST.memories; ((G.hero.story ??= {}).done ??= {})[DONE] = 1; }          // ?soulTest, the same as on the board itself
    if (!joining && !pop && G.hero.story?.done?.[DONE] && board() && !board().joined.includes('nell')) { join(board(), 'nell'); if (meet && Math.hypot(P.x - PLACE.sit[0], P.z - PLACE.sit[1]) < 14) { joining = { t: 0 }; spirit.show(true); } saveNow(); }
    rest = Math.max(0, rest - dt); wet = Math.max(0, wet - dt); guard = Math.max(0, guard - dt); const l = O.fight.late; if (l > late + .2) fill('dodge'); late = l; for (const k of 'QWER') { if ((st.cd[k] || 0) > (cds[k] || 0) + .05 && O.near) fill('skill'); cds[k] = st.cd[k] || 0; }
    // once in a fight she comes by herself, when he is about to fall
    const fight = O.near > 0 || !!G.boss && !G.boss.dead; quiet = fight ? 0 : quiet + dt; if (quiet > 4) came = false; if (fight && !came && rest <= 0 && !out && !peace.on && O.playing && !st.dead && st.hp > 0 && st.hp < st.maxHp * HEAL.alone && mine() && heal(true)) came = true; wants(dt);
    if (out) {
      out.t += dt; if (out.what === 'surge') { const U = SURGE, u = Math.min(1, out.t / U.rush), k = u * (1.35 - .35 * u), a = -out.back + (U.ahead + out.back) * k; spirit.move(...out.at2(a, U.past + (U.aside - U.past) * soft(a / U.ahead)), out.yaw); if (!out.begun && out.t > U.throws) { out.begun = true; spirit.play('Throw', { rate: 1.05 / (U.lead - U.throws) }); spirit.cape.rise(U.lead - U.throws - .02, out.yaw, 2.4); } spirit.hot = out.t < SURGE.lead ? .8 : 0; if (out.t < SURGE.lead) { player.rotation.y += wrap(out.yaw - player.rotation.y) * Math.min(1, dt * 14); } }
      if (out.go && out.t >= out.at) { out.go(); out.go = null; } if (!out.leaves && out.t > out.long - COMES.out) { out.leaves = true; spirit.show(false, COMES.out); water.light(spirit.x, 1, spirit.z, 14); } if (out.t >= out.long) { out = null; spirit.guard = false; spirit.hot = 0; }
    }
    water.step(dt); if (wet > 0) water.drip(blade, dt); if ((saveT -= dt) < 0) { saveT = 3; keep(); }
    hud.ready(st, G.kit); hud.step(dt, { on: mine() && !joining && !pop && !peace.on, v: meter.v, rest, left: rest / HEAL.rest, wet: wet > 0 });
  }
  let sword = null, ofBody = null; function blade(v) { const b = game.heroModel.body; if (b !== ofBody) { ofBody = b; sword = null; b?.traverse(o => { if (o.isBone && /RightHand$/.test(o.name)) sword = o; }); } const h = sword?.children.find(c => c.userData.weapon && c.children.length); if (!h) return v.set(P.x, 1, P.z); h.updateWorldMatrix(true, false); return h.localToWorld(v.set(0, .25 + Math.random() * .75, 0)); }
  // ---------- every picture, also while a talk stands still ----------
  function frame(cam) {
    const now = frameTime.now; let dt = Math.min(.1, (now - last) / 1000); last = now; if (!water.rested && coverUp()) return; const real = dt; if (water.stopped) dt *= SURGE.land.crawl; EYES.set(P.x, O.lift.heroY - O.base + 1.62, P.z); const sits = waiting() && Math.hypot(P.x - PLACE.sit[0], P.z - PLACE.sit[1]) < 90;
    if (sits && !out) { if (!(spirit.a > 0)) { const on = spirit.body.sits ? PLACE.real : { at: PLACE.sit, seat: PLACE.seat }; spirit.put(...on.at, PLACE.face); spirit.seat = on.seat; spirit.sit = 1; spirit.rise = 0; } spirit.show(true, .3); spirit.guard = false; const d = Math.hypot(P.x - spirit.x, P.z - spirit.z); spirit.eyes = d < 11 ? EYES : null; } else if (!sits && !out && !joining && spirit.a > 0) spirit.show(false, .3);
    if (joining && G.running) joins(dt); spirit.frame(dt, cam);
    light.m.userData.ui = sits;/* PHOTO: a sign while she sits there, a part of her afterwards */ if (sits) { const h = spirit.head(HEADS); light.at(h.x, h.y + FLAME.up + Math.sin(now / 700) * FLAME.bob, h.z); light.size = FLAME.size; light.show(1); } else if (!joining) light.show(0); light.step(real, cam);
  }
  const part = { update, frame, waiting: () => false, warm() { water.warm(); spirit.warm(); return []; }, reset() { water.clear(); out = null; want = null; wet = guard = 0; spirit.guard = false; if (!waiting()) spirit.gone(); } }; O.vale.parts.push(part);
  const api = {
    part, still: dt => water.still(dt), spirit, water, hud, meter, press, get rest() { return rest; }, set rest(v) { rest = v; }, get safe() { return out?.what === 'surge' && out.t < SURGE.lead + SURGE.safe; }, get wet() { return wet; }, get out() { return out; }, get joining() { return joining; }, get popup() { return pop; }, powers,
    guard: d => guard > 0 ? Math.max(1, Math.round(d * (1 - guardBy))) : d, more: (e, d) => { const m = water.more(e); return m ? Math.round(d * (1 + m)) : d; },          // Safe Water, Hard Fall (js/game/combat.js)
  };
  globalThis.tfNell = api; return api;          // for automated checks
}
