// HANK IN HIS CELL (switch `tessSword`), in the new Drowned Keep: behind the chapel, his door opens when the Captain has fallen (js/data/dungeons/newKeep.js `cells`). One talk, then he waits until the last fight is over.
// Words: CELL in js/data/tessSword.js. js/runs/deep/rules.js makes one and calls things() and update(). He is alone in there, so no town: his body, and the one talk window of the game.
import * as THREE from 'three';
import { camera } from '../core.js';
import { createBodies } from '../town/bodies.js';
import { createTalk } from '../quests/talk.js';
import { personLight } from '../quests/lights.js'; import { LIGHTS } from '../data/questLook.js';
import { PEOPLE } from '../data/town/hoist.js';
import { CELL, HANK as S } from '../data/tessSword.js';
import { has, mark } from './rules.js';
if (typeof document !== 'undefined' && !document.querySelector('link[href*="css/quests.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../../css/quests.css', import.meta.url).href; document.head.append(l); }
export function createHank({ deep, layout: L, game, sfx }) {
  const p = PEOPLE.find(p => p.id === 'hank'), room = L.by.cells, x = room.c[0] + S.at[0], z = room.c[1] + S.at[1], { G, st, player } = game, talk = createTalk({ sfx }), light = personLight(deep.root), v = new THREE.Vector3(), solid = { x, z, r: S.wide, y: room.y, tall: 1.9 }; let crew = null, me = null, left = 1, clock = 0, last = null;
  createBodies({ scene: deep.root, people: [{ id: 'hank', look: p.look, set: p.set, size: p.size }] }).then(c => { crew = c; me = c.get('hank'); me.root.position.set(x, room.y, z); me.root.rotation.y = S.face; }).catch(e => console.warn('hank:', e.message)).finally(() => { left = 0; });
  const D2 = () => Math.hypot(player.position.x - x, player.position.z - z), here = () => !!me && me.root.visible, level = () => Math.abs(L.me.y - room.y) < 3;
  const spot = () => { if (!me) return null; me.root.getWorldPosition(v); v.y += S.head; v.project(camera); return v.z > 1 ? null : [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  const hold = on => { G.moving = G.held = false; st.target = null; G.paused = on; G.running = !on && !!G.hero && !st.dead; };
  function say() {
    const lines = (has(G.hero, 'seen') ? CELL.slice(-1) : CELL).map(text => ({ who: 'hank', text })); const over = () => { talk.close(); hold(false); if (G.hero) { mark(G.hero, 'seen'); G.saveSoon = true; } };
    hold(true); const O = G.open; if (O) O.rig.look(S.view, 9);          /* along the row of cells, he stands beside its middle, so Nolan isn't in front of him */ me.look(player.position.x, player.position.z, 99); talk.open({ look: 'tide', side: 'right', who: () => ({ id: 'hank', name: p.name, job: p.job, color: p.color, voice: p.voice, spot }), scene: { id: 'sword.cell', lines, choices: [] }, onChoose: over, onOver: over, onLeave: over });
    (function alone() { if (!talk.on) return; if (performance.now() - clock > 5) api.update(0, last); requestAnimationFrame(alone); })();          // the dungeon stands still during a talk, he doesn't
  }
  const api = {
    solid, ready: () => !left, get talking() { return talk.on; }, get body() { return me; },
    *things() { if (here() && !talk.on && level() && D2() < S.far) yield { x, z, up: S.head, far: S.far, first: true, text: S.text, run: say }; },
    update(dt, S2) { last = S2;          // he goes home once the big gate is open
      const now = performance.now(), real = Math.min(.05, (now - clock) / 1000); clock = now; if (talk.on) dt = real;
      if (!me) return; me.root.visible = !S2?.flags.home && level() && D2() < 60; solid.x = me.root.visible ? x : 0; solid.z = me.root.visible ? z : 9999; if (talk.on) { const w = Math.atan2(x - player.position.x, z - player.position.z), d = w - player.rotation.y; player.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-dt * 9)); }
      me.say?.(talk.on); crew.update(dt, player.position); light.show(me.root.visible && !talk.on && !has(G.hero, 'seen') ? 'step' : null); light.update(dt, [x, room.y + S.head + .1 - LIGHTS.height, z], Math.max(0, Math.min(1, (18 - D2()) / 4)), talk.on, 1); talk.update(dt);
    },
  };
  return api;
}
