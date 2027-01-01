// CONTROLLER (switch `controller`), the hero's side: what the buttons do in the world, who he goes for, the mark under that enemy, what is close
// enough to use, the trembling in the hands. Reading and menus: js/controls/padRun.js. Rules: js/controls/padAim.js. Numbers: js/data/controller.js.
// js/game/start.js makes it as G.pad after everything else (null without the switch). Hooks in other files are marked CONTROLLER.
import { uiOnly } from '../photo/ui.js';   // PHOTO: never in a saved picture
import { peace } from '../places/calm.js';   // TOWNCALM
import { hide } from '../ui/say.js';   // SPEED
import * as THREE from 'three';
import { $, camera, renderer, scene } from '../core.js';
import { sfx } from '../audio.js';
import { groundY } from '../world.js';
import { raise } from '../land/lift.js';
import { openPause } from '../menus.js';
import { coop } from '../coop/state.js';
import { COOP } from '../data/coop.js';
import { AIM, MARK, MOVES, PLAY, RUMBLE, USE, WORDS } from '../data/controller.js';
import { brand, padIcon, glyph } from '../ui/padIcons.js';
import { createAim, spotFor } from '../controls/padAim.js';
import { moveDir, setStick } from '../controls/moveKeys.js';
import { pickInReach } from '../controls/reach.js';
import { key, padRun } from '../controls/padRun.js';
import { holds as titleHolds } from '../zoneTitle/zoneTitle.js';
import { G, basicAttack, bossChest, bossScene, cast, dropSteer, drink, enemies, folk, gLoot, hubKey, looks, moveTo, pickUp, player, showSkills, st, zoom } from './index.js';

export function createPadPlay() {
  const aimer = createAim(), v = new THREE.Vector3(), to = new THREE.Vector3(), W = WORDS.use, dist = (x, z) => Math.hypot(x - player.position.x, z - player.position.z);
  let on = false, attack = false, look = { x: 0, z: -1 }, busyT = 0, hp = 0, shake = 0, useT = 0, use = null, held = {}, wheel = null;

  // ---------- the mark under the chosen enemy: four short arcs that turn slowly ----------
  const arc = new THREE.RingGeometry(.82, 1, 14, 1, -.46, .92).rotateX(-Math.PI / 2), mat = new THREE.MeshBasicMaterial({ color: MARK.color, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), mark = new THREE.Group();
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(arc, mat); m.rotation.y = i * Math.PI / 2; m.renderOrder = 2; m.userData.painted = true; mark.add(m); } mark.visible = false; mark.userData.keep = true; scene.add(uiOnly(mark));
  function showMark(dt) {
    const e = aimer.target; if (!e || !G.running) { mark.visible = false; return; }
    const p = e.g.position, r = Math.max(.75, (e.def.size || 1) * (e.scale || 1) * (e.def.boss ? .95 : .72)); mark.visible = true; mark.position.set(p.x, groundY(p.x, p.z) + raise(p.x, p.z) + MARK.height, p.z);
    mark.scale.setScalar(mark.scale.x + (r - mark.scale.x) * Math.min(1, dt * 16)); mark.rotation.y += dt * MARK.turn; mat.color.set(aimer.locked ? MARK.locked : MARK.color); mat.opacity += (MARK.opacity * (attack ? 1 : .72) - mat.opacity) * Math.min(1, dt * 12);
  }

  // ---------- who and where ----------
  const foes = () => enemies.filter(e => !e.dead && !e.peace/* PEACE */ && !(e.spawn < 1) && !e.away && !e.entering).map(e => ({ x: e.g.position.x, z: e.g.position.z, r: .5 * (e.def.size || 1), ref: e }));
  const quiet = () => !enemies.some(e => !e.dead && !e.calm && !(e.spawn < 1) && dist(e.g.position.x, e.g.position.z) < USE.quiet);
  function place(a) {   // where an ability goes
    const e = aimer.target, reach = a ? Math.max(2.5, Math.min(12, a.rangeM || a.castRangeM || AIM.ahead)) : AIM.ahead;
    const s = spotFor({ hero: player.position, face: look, foe: e && !e.dead ? e.g.position : null, left: moveDir(), free: aimer.free, moves: MOVES.includes(a?.effect), reach }); return to.set(s.x, 0, s.z);
  }
  function ability(k) { busyT = .5; cast(k, place(G.kit[k])); }

  // ---------- what stands close enough to use ----------
  // Every way the mouse has of clicking on something in the world, by name: { x, z, up, d, icon?, text, run }
  const walk = (x, z) => { st.target = null; moveTo.set(x, 0, z); G.moving = true; };
  function* near() {
    if (G.open) yield* G.open.things();   // OPENCAM
    for (const gi of gLoot) { const p = gi.g.position; yield { x: p.x, z: p.z, up: 1, loot: gi, text: W.loot.replace('{what}', gi.it.name), run() { if (dist(p.x, p.z) < 1.5) pickUp(gi); else { st.pick = gi; walk(p.x, p.z); } } }; }
    if (bossChest.waiting) { const c = bossChest.spot; yield { x: c.x, z: c.z, far: 4, text: W.chest, run() { bossChest.clickAt(c); walk(c.x, c.z); } }; }
    if (coop.friend?.dead && !st.dead) { const f = coop.friend; yield { x: f.x, z: f.z, far: 4, first: true, text: W.raise.replace('{what}', f.name || 'your friend'), run() { coop.clickAt({ x: f.x, z: f.z }); } }; }
    for (const p of folk?.people || []) { const r = p.root.position; yield { x: r.x, z: r.z, far: 3.4, text: W.talk.replace('{what}', p.f.name), run() { folk.clickAt(-9, -9, camera, r); walk(r.x, r.z); } }; }
    const n = looks.npcSpot?.(); if (n) yield { x: n.x, z: n.z, far: 3.4, text: W.talk.replace('{what}', 'the Class Master'), run() { if (looks.clickAt(-9, -9, camera, n)) walk(n.x, n.z); } };
    for (const q of [G.demo?.quests, G.vale?.story?.quests]) { const p = q?.near?.(3.6); if (p) yield { x: p.x, z: p.z, far: 3.6, text: W.talk.replace('{what}', p.name), run() { q.clickAt({ x: p.x, z: p.z }); } }; }
    if (G.demo && !G.demo.quests && G.demo.people) for (const p of G.demo.people) if (p.at && !p.root) yield { x: p.at[0], z: p.at[1], far: 3.4, text: W.talk.replace('{what}', p.name), run() { v.set(p.at[0], groundY(...p.at) + (p.look?.scale || 1), p.at[1]).project(camera); G.demo.clickAt(null, { clientX: (v.x + 1) / 2 * innerWidth, clientY: (1 - v.y) / 2 * innerHeight }); } };
    const b = !coop.on && G.boatTrip?.spot?.(); if (b) yield { x: b[0], z: b[1], far: 3.4, text: W.boat.replace('{what}', b[2]), run() { G.boatTrip.clickAt(null); } };
    const kid = G.opening?.pad?.kid; if (kid) yield { x: kid[0], z: kid[1], far: 3.4, text: W.talk.replace('{what}', kid[2]), run() { G.opening.pad.chat(); } };
    for (const l of globalThis.tfFinds?.live || []) if (l.part.click && !l.known && l.part.root.visible) yield { x: l.site.at[0], z: l.site.at[1], far: 3, text: W.find, run() { l.part.click({ x: l.site.at[0], z: l.site.at[1] }); } };
  }
  const button = () => ['doorAsk', 'demoLook', 'treasureBtn'].map($).find(b => b && !b.hidden && b.checkVisibility());   // these have a sign of their own
  const line = document.createElement('div'); line.id = 'padUse'; line.hidden = true; document.body.append(line); let said = '', lit = null;
  function lookAround(dt) {
    if ((useT -= dt) < 0) {
      useT = .08; let best = null, least = 1e9; if (G.running && !st.dead && !st.jump && !st.dodge) for (const u of near()) { u.d = dist(u.x, u.z); if (u.d > (u.far || USE.reach)) continue; const s = u.d - (u.first ? 9 : 0) - (u.loot && u.loot === use?.loot ? .35 : 0); if (s < least) { least = s; best = u; } }
      use = best && (best.first || quiet()) ? best : null;
      if (lit !== (use?.loot?.l || null)) { lit?.classList.remove('padNear'); lit = use?.loot?.l || null; lit?.classList.add('padNear'); }
    }
    hide(line, !use || !!button()); if (line.hidden) return;
    if (use.text + brand() !== said) { said = use.text + brand(); line.innerHTML = G.open ? G.open.useKey/* OPENCAM */ : padIcon(PLAY.south === 'attack' ? 'south' : 'south'); line.append(use.text); }
    v.set(use.x, groundY(use.x, use.z) + raise(use.x, use.z) + (use.up ?? -.1), use.z).project(camera); const w = line.offsetWidth / 2 + 8;
    line.style.transform = `translate(${Math.max(w, Math.min(innerWidth - w, (v.x + 1) / 2 * innerWidth)).toFixed(1)}px,${Math.max(30, Math.min(innerHeight * .74, (1 - v.y) / 2 * innerHeight)).toFixed(1)}px) translate(-50%,${use.up ? '-50%' : '20%'})`;
  }

  // ---------- the buttons ----------
  const DO = {
    attack(s) {
      if (peace.on) return;   // TOWNCALM
      const b = button(); if (b && quiet()) { b.click(); return; } if (use) { use.run(); useT = 0; return; }
      attack = true; const B = basicAttack(), t = aimer.target;
      if (!B.bolt && st.atkCd <= 0 && st.spin <= 0 && !st.dodge && !st.jump && (!t || dist(t.g.position.x, t.g.position.z) > AIM.chase)) { st.atkCd = B.intervalSeconds * .7; st.swing = .25; sfx('swingNew|swing', { volume: .6 }); }   // nobody there: he swings all the same, so the button always answers
    },
    dodge: () => { if (st.spin <= 0 || G.kit.S) cast('S', place(G.kit.S)); }, potion: drink,
    pause: () => { if (!st.dead || coop.on) openPause(); }, map: () => key('Tab', 'Tab', {}, document.body), bag: () => hubKey('bag'), journal: () => key('KeyJ', 'j', {}, document.body),
    zoom() { const list = [1, .78, 1.35], i = list.findIndex(z => Math.abs(z - zoom) < .08), z = list[(i + 1) % list.length]; renderer.domElement.dispatchEvent(new WheelEvent('wheel', { deltaY: (z / zoom - 1) / .0012, cancelable: true })); },
    point() { if (!coop.on || !coop.pointAt) { aimer.clear(); return; } v.copy(player.position).project(camera); wheel = [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; dispatchEvent(new PointerEvent('pointermove', { clientX: wheel[0], clientY: wheel[1], pointerType: 'pad' })); key(COOP.ping.key, 't', {}, document.body); },
  };
  const favor = (n, more) => key(['KeyC', 'KeyV'][n], 'cv'[n], more, document.body);

  const api = {
    coop: coop.on, sfx, quiet,
    // the frame's buttons, only while no window lies on top
    step(s, dt) {
      on = true;
      const O = G.opening?.pad; if (O?.own) { api.idle(true); if (s.any && !api.scene(s)) { if (O.clickable || !O.picking) key('Enter', 'Enter', {}, document.body); } return; }
      if (bossScene.scenes?.active && !G.film) { api.idle(true); bossScene.padHold(!!s.down.south); return; } bossScene.padHold(null);
      if (!G.hero || bossScene.scenes?.active || titleHolds() || !G.running && !st.dead) { api.idle(true); if (s.any) key('Enter', 'Enter', {}, document.body); return; }
      if (st.dead) { api.idle(true); return; }
      if (G.open) { G.open.pad(s, dt); if (G.running) { lookAround(dt); feel(); } return; }   // OPENCAM: its own buttons
      const f = s.left.far; setStick(f > 0 ? { x: s.left.x / f, z: s.left.y / f } : null);
      const d = moveDir(); look = d ? { x: d.x, z: d.z } : { x: Math.sin(player.rotation.y), z: Math.cos(player.rotation.y) };
      const right = wheel ? { x: 0, z: 0, far: 0 } : { x: s.right.x, z: s.right.y, far: s.right.far };
      aimer.target = aimer.step({ hero: player.position, face: look, foes: foes(), right, busy: attack || busyT > 0, dt }); busyT -= dt;
      for (const [b, what] of Object.entries(PLAY)) {
        if (G.kit[what] && what !== 'S') { if (s.hit[b] || s.down[b] && what !== 'R' && (held[b] = (held[b] || 0) + dt) > .25 && st.cd[what] <= 0) { held[b] = 0; ability(what); } if (!s.down[b]) held[b] = 0; }
        else if (what.startsWith('favor')) { const n = +what.at(-1) - 1; if (s.hit[b]) held[b] = 1e-4; else if (held[b] && s.down[b] && (held[b] += dt) > .5) { held[b] = 0; favor(n, { shiftKey: true }); } else if (held[b] && s.up[b]) { held[b] = 0; favor(n); } }
        else if (s.hit[b]) DO[what]?.(s);
      }
      if (attack && !s.down.south) attack = false;
      if (wheel) { if (s.down.r3) dispatchEvent(new PointerEvent('pointermove', { clientX: wheel[0] + s.right.x * 130, clientY: wheel[1] + s.right.y * 130, pointerType: 'pad' })); else { wheel = null; dispatchEvent(new KeyboardEvent('keyup', { code: COOP.ping.key, key: 't', bubbles: true })); } }
      if (!G.running) return; G.held = attack; showMark(dt); lookAround(dt); feel();
    },
    // One frame of the hero, called by wasdStep (js/game/wasd.js): the stick's direction or null, and who the basic attack goes for
    walk() {
      const keys = moveDir(), p = player.position, e = aimer.target, reach = basicAttack().rangeM;
      if (keys) { G.moving = false; looks.cancelTalk?.(); folk?.cancel(); if (st.pick) st.pick = null; }
      if (!attack) { st.target = null; return keys; }
      const d = e && !e.dead ? dist(e.g.position.x, e.g.position.z) : 1e9; G.moving = false;
      if (d <= reach || !keys && d <= AIM.chase) st.target = e;                       // stick at rest: he walks up to them, like with a click
      else st.target = pickInReach(enemies, p, place(null), reach, 99) || null;       // on the run: whoever he can reach on the way
      return keys;
    },
    aim(out) { if (!on || !padRun.on) return false; out.copy(place(null)); return true; },   // what the mouse would point at (js/game/input.js)
    idle(soft) { attack = false; if (padRun.on) { setStick(null); if (!wheel) G.held = false; } if (wheel) { wheel = null; dispatchEvent(new KeyboardEvent('keyup', { code: COOP.ping.key, key: 't', bubbles: true })); } mark.visible = false; line.hidden = true; useT = 0; if (!soft) held = {}; },
    // The first hour's own places: weapons to choose from
    scene(s, win) {
      const O = G.opening?.pad; if (!O?.picking || win && !win.el.matches('.opCard')) return false; const by = s.hit.l1 || s.step === 'left' ? -1 : s.hit.r1 || s.step === 'right' ? 1 : 0;
      if (!by && (win || !s.any)) return false; const n = O.chosen < 0 ? 2 : (O.chosen + by + 5) % 5; key('Digit' + (n + 1), String(n + 1), {}, document.body); return true;
    },
    used(yes) {
      dropSteer(); G.held = false; attack = false; aimer.clear(); aimer.target = null; if (!yes) { on = false; api.idle(); lit?.classList.remove('padNear'); lit = null; use = null; st.target = null; }
      if (G.hub?.tab === 'skills' && G.hero) showSkills(); hp = st.hp; shake = G.shake;
    },
    lost() { api.idle(); const pause = G.running && !st.dead && !coop.on; if (pause) openPause(); padRun.say(coop.on || !pause ? WORDS.lostTogether : WORDS.lost, 7); },
    do: DO, around: lookAround, rumble: r => padRun.rumble(r), useIt() { const b = button(); if (b && quiet()) { b.click(); return true; } if (!use) return false; use.run(); useT = 0; return true; },   // OPENCAM
    tryRumble() { padRun.rumble(RUMBLE.try); },
    get target() { return aimer.target; }, get use() { return use; },   // for automated checks
  };
  // the hands feel what the picture shows: a hit he takes, a heavy blow, going down
  function feel() {
    if (st.hp < hp - st.maxHp * RUMBLE.hurt.from) { const k = Math.min(1, (hp - st.hp) / st.maxHp * 5); padRun.rumble({ ...RUMBLE.hurt, strong: RUMBLE.hurt.strong * (.4 + .6 * k), weak: RUMBLE.hurt.weak * (.5 + .5 * k) }); }
    else if (G.shake > shake + RUMBLE.heavy.from) padRun.rumble(RUMBLE.heavy);
    hp = st.hp; shake = G.shake;
  }
  api.signs = () => { for (const [k, v] of [['--pad-use', glyph('south') + ' '], ['--pad-l1', glyph('l1')], ['--pad-r1', glyph('r1')]]) document.documentElement.style.setProperty(k, `"${v}"`); }; api.signs();          // for the signs that stand in the style sheets
  return api;
}
