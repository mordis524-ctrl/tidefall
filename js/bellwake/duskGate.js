// THE GATE OF LARKGLASS AND WHO GUARDS IT (switch `duskGuardian`): a sealed gate at the foot of the great tower, and Orren in front of it, a
// clock that stopped. js/bellwake/aviary.js runs Vessa's little quest and asks this file about him. Numbers and words: js/data/duskGuardian.js.
//   const dusk = duskGate(env, state);   dusk.update(t, dt, ready)   ready = his watch is beaten, so he may wake
//   The first time he wakes by himself. Once you have met him he only wakes if you want it: click him and choose, click twice to strike him, or hit him with an ability.
//   dusk.beaten   this hero has beaten him     dusk.again()   you fell: he waits for you, no watch before him     dusk.act(id)   the choice in the box
// The gate stays shut whatever happens. Four windows over it are lit. When he falls, somebody inside puts them out (dusk.lights, called by his
// last scene, js/boss/acts/orren.js), and they stay dark for this hero.
import * as T from 'three';
import { ORREN_PLACE as AT, ORREN_ROAD as ROAD, ORREN_LEVEL } from '../data/duskGuardian.js'; import { NEW_ORREN, ORREN_WORDS as SAY } from '../data/orrenNow.js';
import { lacquer as p } from '../data/larkglass.js';
import { spawnModel } from '../models.js';
import { orrenSkin as oldSkin } from '../fx/orrenSkin.js'; import { orrenLight } from '../fx/orrenCage.js'; const orrenSkin = NEW_ORREN ? orrenLight : oldSkin;   // THE NEW ORREN: he is dark while he sleeps, and it is night in his chest
import { duskPlane, set } from '../fx/orrenPaint.js';
import { carve, finish } from './carve.js';

const WINDOWS = [7.75, 9.15, 10.55, 11.95];   // how high they sit in the tower
function leaves() {
  const geo = carve((o, line) => {
    // the arch: two pillars, a stepped lintel, a keystone
    for (const s of [-1, 1]) {
      o('box', p.stone, s * 2.72, 3.1, .1, .86, 6.2, 1.1); o('box', p.mortar, s * 2.72, .36, .16, 1.12, .72, 1.3); o('box', p.gold, s * 2.72, .80, .16, 1.0, .12, 1.22); o('box', p.gold, s * 2.72, 5.9, .16, 1.0, .14, 1.22); o('box', p.ivory, s * 2.72, 6.16, .16, 1.14, .36, 1.3);
      for (let i = 0; i < 4; i++) o('gem', i % 2 ? p.glass : p.gold, s * 2.72, 1.6 + i * 1.15, .70, .16, .30, .10);
      // a leaf: dark lacquer planks in a gold frame, with bands across
      for (let i = 0; i < 4; i++) o('box', i % 2 ? p.eave : p.slate, s * (.30 + i * .56), 3.0 - i * .05, .05, .53, 6.0 - i * .22, .30);
      o('box', p.gold, s * .07, 3.0, .12, .12, 6.0, .34); o('box', p.gold, s * 2.22, 2.85, .12, .12, 5.6, .34);
      for (const y of [.42, 1.55, 4.9]) { o('box', p.base, s * 1.15, y, .22, 2.2, .34, .16); o('box', p.gold, s * 1.15, y + .19, .24, 2.2, .06, .18); o('box', p.gold, s * 1.15, y - .19, .24, 2.2, .06, .18); for (let i = 0; i < 4; i++) o('bud', p.sun, s * (.35 + i * .52), y, .33, .085); }
    }
    o('box', p.stone, 0, 6.62, .12, 6.5, .62, 1.24); o('box', p.gold, 0, 6.98, .14, 6.7, .12, 1.34); o('box', p.tile, 0, 7.16, .1, 6.3, .26, 1.16);
    // the seal over the seam: a dial without hands. Somebody took them off
    o('hoop', p.gold, 0, 3.25, .46, 1.5, 1.5, 1.2); o('hoop', p.sun, 0, 3.25, .50, 1.14, 1.14, .8); o('rod', p.base, 0, 3.25, .34, 1.34, .22, 1.34, Math.PI / 2);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r = 1.27; o('gem', i % 3 ? p.ivory : p.sun, Math.sin(a) * r, 3.25 + Math.cos(a) * r, .56, .075, i % 3 ? .15 : .22, .07, 0, 0, -a); }
    o('rod', p.gold, 0, 3.25, .50, .30, .22, .30, Math.PI / 2); o('rod', p.ink, 0, 3.25, .60, .15, .1, .15, Math.PI / 2);
    // chains from the seal to the pillars
    for (const s of [-1, 1]) for (const u of [-1, 1]) for (let i = 0; i < 6; i++) { const k = (i + .5) / 6; o('hoop', i % 2 ? p.gold : p.sun, s * (1.12 + 1.25 * k), 3.25 + u * (1.05 + 1.35 * k), .44, .17, .115, 1.1, 0, i % 2 ? .9 : 0, s * u * .82); }
    // a sill, worn in the middle
    for (const [y, w, d, c] of [[.07, 6.6, 2.3, p.mortar], [.19, 5.9, 1.8, p.stone]]) o('box', c, 0, y, .55, w, .14, d);
    // the four windows over the gate: frames only, the light is its own
    for (const y of WINDOWS) { o('box', p.eave, 0, y, -.12, 1.02, 1.12, .3); o('box', p.gold, 0, y - .62, -.06, 1.2, .12, .42); o('cap', p.gold, 0, y + .72, -.08, .58, .30, .3); }
  });
  // the same warm light in the shade as the rest of the castle (js/bellwake/larkglass.js)
  const c = geo.attributes.color; for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * 1.4, c.getY(i) * 1.4, c.getZ(i) * 1.4);
  const m = new T.Mesh(geo, finish); m.userData.painted = true; return m;
}

// bare (VALELIFE): the castle there has a gate of its own, so only he stands here
export function duskGate(env, state, { bare = false } = {}) {
  const { scene, player, st, sfx, toast, circles } = env, scenes = env.bossScene, root = new T.Group(); root.position.set(AT.gate[0], 0, AT.gate[1]); scene.add(root); if (!bare) root.add(leaves());
  const wins = () => env.hero()?.worldBosses?.orren || 0, met = () => env.hero()?.metBosses?.orren || 0, range = (x, z) => Math.hypot(player.position.x - x, player.position.z - z);
  // the light of the rooms behind: four panes and the line under the gate
  const on = new T.Color(p.lamp).multiplyScalar(2.4), off = new T.Color('#1c1436'), panes = WINDOWS.map(y => { const m = new T.Mesh(new T.PlaneGeometry(.72, .86), new T.MeshBasicMaterial({ color: on.clone(), toneMapped: false })); m.position.set(0, y, .06); m.userData.painted = true; if (!bare) root.add(m); return { m, k: 1, to: 1 }; });
  const under = duskPlane(4.6, 1.5, 'float x=abs(p.x)/2.3, z=(p.y+.75)/1.5; float walk=1.-.75*smoothstep(.20,.05,abs(p.x/2.3-sin(t*.23)*1.7)); c=mix(d_gold,d_light,.3); a=smoothstep(1.,.55,x)*pow(1.-z,2.2)*(.62+.08*sin(t*2.1))*walk;', {}, { order: 2, y: .30 }); under.position.z = 1.5; if (!bare) root.add(under);
  let statue = null, solid = false, busy = false, gone = false, t = 0, light = 4, called = false, test = new URLSearchParams(location.search).get('bossTest') === 'orren'; const sure = test;   // sure = his test page: there he wakes by himself every time
  // his name and level over his head while he sleeps, like every world boss. DANGER MARKS (js/marks/marks.js) put the seal beside it
  let plate = null, told = 0, stand = null; const G0 = () => env.game?.G;
  function name(yes) {
    const level = Math.max(ORREN_LEVEL, st.lvl), M = G0()?.dangerMarks;
    if (yes && told !== level) { told = level; const cv = plate?.material.map.image || Object.assign(document.createElement('canvas'), { width: 640, height: 64 }), g = cv.getContext('2d'); g.clearRect(0, 0, 640, 64); g.fillStyle = p.ink; g.beginPath(); g.roundRect(2, 2, 636, 60, 22); g.fill(); g.font = 'bold 38px Georgia'; g.textAlign = 'center'; g.fillStyle = p.sun; g.fillText('Lv ' + level + '  ' + scenes.nameOf('orren'), 320, 45, 610);
      if (!plate) { const map = new T.CanvasTexture(cv); map.colorSpace = T.SRGBColorSpace; plate = new T.Sprite(new T.SpriteMaterial({ map, depthTest: false, depthWrite: false, toneMapped: false })); plate.scale.set(7.4, .74, 1); plate.position.y = 7.15; plate.renderOrder = 14; const g2 = new T.Group(); g2.position.set(AT.spot[0], 0, AT.spot[1]); g2.add(plate); g2.userData.ui = true; scene.add(g2); stand = { type: 'orren', g: g2, def: { name: scenes.nameOf('orren'), level, boss: true }, nameTag: plate, swing: 0, aim: 0 }; } else plate.material.map.needsUpdate = true; stand.def.level = level; }
    if (stand) { stand.g.visible = yes; M?.stand(stand, yes); }
  }
  // THE ROAD TO HIM: the camera steps back until all of him is in the picture, and comes home before he can wake (js/bellwake/vale.js reads `view`)
  const sm = T.MathUtils.smoothstep, onRoad = () => player.position.z > AT.spot[1] ? 1 - sm(Math.abs(player.position.x - AT.spot[0]), ...ROAD.side) : 0;
  let view = 0, tickIn = .4, tock = false;
  function road(dt, there) {
    const d = range(...AT.spot), want = there && !env.enemies.some(e => !e.dead && !e.calm && Math.hypot(e.g.position.x - player.position.x, e.g.position.z - player.position.z) < 15) ? onRoad() * (1 - sm(d, ROAD.opens[1], ROAD.opens[0])) * sm(d, ROAD.closes[1], ROAD.closes[0]) : 0; view += (want - view) * (1 - Math.exp(-dt * ROAD.ease)); if (view < .001) view = 0;
    const K = ROAD.tick; if (!there || d > K.from) { tickIn = Math.min(tickIn, .4); return; } if ((tickIn -= dt) > 0) return; tickIn = K.every; tock = !tock;
    const k = 1 - Math.max(0, Math.min(1, (d - K.near) / (K.from - K.near))); if (NEW_ORREN) { tickIn = 3.2 + 2.6 * Math.random(); sfx(tock ? 'ornCreak' : 'ornStir', { volume: .8 * (K.soft + (K.loud - K.soft) * k * k) }); } else sfx(tock && d < K.heavy ? 'orrenTock' : 'orrenTick', { volume: K.soft + (K.loud - K.soft) * k * k });
  }
  // WAKING HIM BY HAND
  const ray = new T.Raycaster(), foot = new T.Vector3(AT.spot[0], .4, AT.spot[1]), crown = new T.Vector3(AT.spot[0], 6.6, AT.spot[1]), known = () => wins() > 0 || met() > 0 && !sure;
  let picked = 0, strike = false, idle = 0; const reach = () => Math.max(3.1, Math.min(7.5, env.reach?.() || 0));
  const guards = () => env.enemies.some(e => !e.dead && !e.calm); let hint = 0;
  const sleeps = () => !!statue?.body.visible && !busy && !gone && known() && !scenes.active && !env.boss() && !st.dead, canWake = () => sleeps() && !guards();   // his guards first: they'd stand in the middle of his scene
  function rouse() { if (!canWake()) return false; called = true; strike = false; picked = 0; if (range(...AT.center) < AT.near + 6 && !st.jump && !st.dodge) { called = false; wake(); } return true; }   // in the air: he wakes when you land
  // a click on him, anywhere on his body: the first one walks up to him (the choice opens by itself), the second one means it
  function clickAt(e) {
    if (!sleeps() || !e || range(...AT.spot) > 26) return false; ray.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2 }, env.camera); if (ray.ray.distanceSqToSegment(foot, crown) > 1.9) { picked = 0; strike = false; return false; }
    if (guards()) { if (t > hint) { hint = t + 9; toast(SAY.guards); } picked = 0; strike = false; return false; }   // the click goes on to whoever is there
    if (picked > 0) { strike = true; } else { sfx(NEW_ORREN ? 'ornDraw' : 'orrenDraw'); toast(SAY.picked); } picked = 8; idle = 0; st.target = null; const a = Math.atan2(player.position.x - AT.spot[0], player.position.z - AT.spot[1]); env.game.moveTo.set(AT.spot[0] + Math.sin(a) * 2.6, 0, AT.spot[1] + Math.cos(a) * 2.6); env.game.G.moving = true; env.game.G.held = false; return true;
  }
  function hand(dt) {
    if (picked > 0) picked -= dt; if (!strike) return; idle = env.game.G.moving ? 0 : idle + dt;
    if (range(...AT.spot) < reach()) { player.rotation.y = Math.atan2(AT.spot[0] - player.position.x, AT.spot[1] - player.position.z); st.swing = .25; sfx('swing'); sfx('block'); env.game.G.moving = false; rouse(); } else if (idle > .4) strike = false;
  }
  const post = { x: AT.spot[0], z: AT.spot[1], r: 1.35 };
  function wall(yes) { if (yes === solid) return; solid = yes; if (yes) circles.push(post); else { const i = circles.indexOf(post); if (i >= 0) circles.splice(i, 1); } }
  function show(yes) {   // he stands there, stopped, with his own body (the fight has another copy of it)
    if (yes && !statue) { const m = spawnModel('bossOrrenDusk'); if (!m) return; m.mixer.stopAllAction(); m.acts.asleep.reset().play(); m.mixer.update(0); m.body.position.set(AT.spot[0], 0, AT.spot[1]); scene.add(m.body); statue = m; }
    if (statue) statue.body.visible = yes; wall(yes); name(yes && !scenes.active);
  }
  const lights = (n, now) => { light = n; panes.forEach((w, i) => { w.to = i >= 4 - n ? 1 : 0; if (now) w.k = w.to; }); };   // they go out from the gate upward: whoever does it is climbing
  function reset() { busy = false; gone = false; called = false; lights(wins() ? 0 : 4, true); }
  function wake(quiet) { if (busy) return; busy = true; show(false); scenes.wakeOrren(quiet === true); }          // quiet = he simply stands there, without his entrance (js/photo/acts/)
  const near = () => range(...AT.spot) < 4.2, self = { prop: true, hit() { rouse(); } };
  function update(time, dt, ready) {
    t += dt; road(dt, !!statue?.body.visible && !busy && !gone && !scenes.active && !st.dead); hand(dt); const far = range(...AT.gate), G = env.boss(), his = G?.type === 'orren', close = far < 62; if (his) state.shut = true; else if (busy) state.shut = false; root.visible = close; if (!close) { if (!his && !scenes.active) gone = false; show(false); return; }
    for (const w of panes) { w.k += Math.sign(w.to - w.k) * Math.min(Math.abs(w.to - w.k), dt * 5); w.m.material.color.lerpColors(off, on, w.k * (.93 + .07 * Math.sin(t * 5 + w.m.position.y * 9))); }
    set(under, { t, fade: light ? 1 : Math.max(0, under.material.uniforms.fade.value - dt * .8) });
    if (test && !G && !scenes.active && !gone) { test = false; wake(); return; }
    if (busy) { if (!his && !scenes.active) { busy = false; if (st.dead) return; gone = true; } return; }   // he fell: his place stays empty until you have been away
    if (gone) { if (light && wins()) lights(0); if (range(...AT.center) > 40) gone = false; return; }
    show(true); if (statue) orrenSkin.force(.10);
    if (st.dead || scenes.active || G) return;
    if ((known() ? called : ready) && !st.jump && !st.dodge && range(...AT.center) < AT.near && !env.enemies.some(e => !e.dead && !e.calm)) { called = false; wake(); return; }
    if (near() && !state.reading && !env.enemies.some(e => !e.dead && !e.calm)) state.reading = wins() ? [scenes.nameOf('orren'), SAY.later, [[SAY.again.text, SAY.again.id]]] : known() ? [scenes.nameOf('orren'), SAY.sleeps, [[SAY.wake.text, SAY.wake.id]]] : ready ? null : [scenes.nameOf('orren'), SAY.asleep, []];
  }
  reset();
  return {
    update, reset, lights, wake,
    rouse() { called = true; if (!busy && !scenes.active && !st.dead && !guards()) { called = false; wake(); } },   // VALELIFE: the button beside him
    get stand() { return stand?.g.visible ? stand : null; },   // FLUTTER: he stands there and is no enemy yet
    get beaten() { return wins() > 0; }, get met() { return met() > 0; }, get fighting() { return busy; }, get gone() { return gone; },
    // you fell: he waits. Beaten before and called back = he wakes again as well
    again() { busy = false; gone = false; called = false; show(true); },
    act(id) { if (id !== SAY.again.id && id !== SAY.wake.id || !near() || busy) return false; sfx(NEW_ORREN ? 'ornCreak' : 'orrenWind'); return rouse(); },
    clickAt, get view() { return view; },
    // an ability that reaches him counts as hitting him: `struck` for everything the ability engine flies (js/game/systems.js), `cast` for the Warrior's own
    struck: () => canWake() ? [{ ref: self, x: AT.spot[0], z: AT.spot[1], r: 1.5 }] : [], cast(slot) { if (slot !== 'S' && slot !== 'P' && canWake() && range(...AT.spot) < 5.2) rouse(); },
    fell() { toast(SAY.won); setTimeout(() => toast(SAY.sealed), 3400); },
    warm: () => { show(true); const b = statue?.body; if (b) b.visible = true; return []; },
  };
}
