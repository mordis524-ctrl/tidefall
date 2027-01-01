// WENDELL'S BOAT TRIP: click the boat, walk over, a word with him, step on board, and off you go. Places and words: js/data/boat.js.
// The boat itself is js/island/life.js. js/game/start.js makes one of these where he is (boatHere) and calls update every frame.
import * as T from 'three';
import { BOAT, WENDELL } from '../data/boat.js';
import { createTalk } from '../talk/window.js';
import { personLight } from '../quests/lights.js';
import { LIGHTS } from '../data/questLook.js';
import { boat, makeBoat } from './life.js';
import { time, ready } from './paint.js';
import { mixers } from './props.js';
import { hullSpeed } from './sea.js';

if (!document.querySelector('link[href*="css/quests.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../../css/quests.css', import.meta.url).href; document.head.append(l); }
const ease = t => t * t * (3 - 2 * t);

export function createBoatTrip({ zone, scene, player, camera, G, st, moveTo, travel, sfx, coop, groundY }) {
  const S = { ...BOAT, ...BOAT[zone] }, W = WENDELL[zone], own = !!S.berth, sway = own ? makeBoat({ scene }, S.berth) : null;
  const talk = createTalk(), light = personLight(scene), at = new T.Vector3(), from = new T.Vector3(), v = new T.Vector3();
  let going = false, still = 0, phase = '', t = 0, clock = 0, sent = false, base = null, lean = 0;
  const rides = () => G.hero?.boatRides || 0;
  const far = () => Math.hypot(player.position.x - S.step[0], player.position.z - S.step[1]);
  const face = () => boat.face(v);
  const spot = () => { if (!face()) return null; v.project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  const hold = on => { G.moving = G.held = false; st.target = st.pick = null; G.heroWalk = false; G.paused = on; G.running = !on && !!G.hero && !st.dead; };

  function say(texts, choices, then) {
    const p = spot();
    talk.open({ who: () => ({ id: 'wendell', name: WENDELL.name, color: WENDELL.color, voice: WENDELL.voice, spot }),
      scene: { id: null, lines: texts.map(text => ({ who: 'wendell', text })), choices: choices.map((text, i) => ({ i, text, open: true, ask: null })) }, onChoose: then, onOver: () => then(-1), onLeave: () => then(-1) });
  }
  function greet() {
    going = false; hold(true);
    say(rides() > (zone === 'startIsland' ? 0 : 1) ? W.again : W.first, [W.yes, W.no], i => {
      talk.close(); if (i === 0) return board();
      if (i === 1) return say([W.wait], [], () => { talk.close(); hold(false); });
      hold(false);
    });
  }
  function board() { phase = 'hop'; t = 0; from.copy(player.position); boat.play('sail'); sfx('dodge'); }
  const seat = out => out.set(...S.seat).applyMatrix4(boat.root.matrixWorld);
  function back() { phase = ''; hullSpeed.value = 0; boat.move(0, 0, 0); boat.play('idle_bob'); player.position.copy(from); hold(false); }

  const api = {
    get busy() { return talk.on || !!phase; },
    spot: () => boat.root && G.hero && !api.busy ? [S.step[0], S.step[1], WENDELL.name] : null,   // CONTROLLER
    // a click: a ray from the camera. true = it was for the boat
    clickAt(ray) {
      if (api.busy) return true; if (ray && !boat.touches(ray)) return false;   // CONTROLLER: no ray = he stands next to it
      if (coop.on) return false;   // two players: the boat waits until both can go together
      if (far() < S.near) greet(); else { going = true; still = 0; st.target = null; moveTo.set(S.step[0], 0, S.step[1]); G.moving = true; } return true;
    },
    update(dt) {
      clock += dt; if (own) { time.value = clock; for (const m of mixers) m.update(dt); sway(clock); }
      if (!boat.root) return;
      if (going) { still = G.moving ? 0 : still + dt; if (far() < S.near) greet(); else if (still > .25) { going = false; if (far() < 1.9) greet(); } }
      if (talk.on && face()) { const w = Math.atan2(v.x - player.position.x, v.z - player.position.z); let d = w - player.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); player.rotation.y += d * (1 - Math.exp(-dt * 9)); }
      light.show(rides() || coop.on ? null : 'blue'); if (face()) light.update(dt, [v.x, v.y - 1.3, v.z], Math.min(1, Math.max(0, (24 - far()) / 6)), api.busy || !G.hero, 1 + 1.75 / LIGHTS.height);   // its glow lies on the deck, the sign floats over his hat
      // his answers stand on the right, so the whole picture slides over until Wendell and the hero stand on the left
      const was = lean; lean += ((talk.on ? 1 : 0) - lean) * (1 - Math.exp(-dt * 5)); if (lean < .004) lean = 0;
      if (lean) camera.setViewOffset(innerWidth, innerHeight, Math.round(innerWidth * .22 * lean), 0, innerWidth, innerHeight); else if (was) camera.clearViewOffset();
      talk.update(dt);
      if (!phase) return; t += dt;
      boat.root.updateWorldMatrix(true, false);
      if (phase === 'hop') {
        const k = Math.min(1, t / S.hop), q = ease(k); seat(at); player.position.lerpVectors(from, at, q); player.position.y += Math.sin(k * Math.PI) * .75;
        if (k >= 1) { phase = 'sail'; t = 0; sfx('wave'); }
      } else {
        hullSpeed.value = Math.min(1, t / S.sail * 2.2); const k = t / S.sail, q = k * k * (1.6 - .6 * Math.min(k, 1)), [a, b, c] = S.away; boat.move(a * q * q, b * q, c * ease(Math.min(1, k)));
        boat.root.updateWorldMatrix(true, false); seat(at); player.position.copy(at); player.rotation.y = boat.root.rotation.y;
        if (!sent && k > .72) { sent = true; if (G.hero) G.hero.boatRides = rides() + 1; if (!travel.go(S.to)) { if (G.hero) G.hero.boatRides = rides() - 1; sent = false; back(); } }
      }
    },
    ready, state: () => ({ phase, talk: talk.state, far: far(), rides: rides() }),
  };
  globalThis.tfBoat = api; return api;
}
