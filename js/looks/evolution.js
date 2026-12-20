// EVOLUTION SCREEN (Pokemon style), played at the Class Master when a hero picks or switches a branch (20+) or
// evolves (40+): the screen dims, the hero glows white, the silhouette flips between the old and the new form,
// faster and faster while the music swells, a burst of light, the new form is revealed and a title card says
// "Your Summoner became a Necromancer!". Until the burst the player can stop it (Esc or the Stop button) and come
// back later; nothing is committed until then. Rendering, sound and DOM only: commit() is the game's job.
//   const evo = playEvolution({ scene, texture, player, heroModel, toLook, from, to, lineName, sfx,
//                               commit, done, stopped });
//   evo.stop();   // same as pressing Stop
import * as THREE from 'three';
import { LOOK_FLASH } from './dye.js';
import { createPuppet } from './puppet.js';
import { article } from './classMaster.js';

const FLASH_IN = 1.2, FLIP_END = 5.4, END = 9;
let current = null;

function el(id) {
  let e = document.getElementById(id);
  if (!e) { e = document.createElement('div'); e.id = id; document.body.append(e); }
  return e;
}

// A burst of light at the hero's feet: pillar, expanding ring, ground glow and rising sparks (all additive).
export function lightBurst(scene, texture, at) {
  const g = new THREE.Group(); g.position.copy(at.position); scene.add(g);
  const gold = new THREE.Color(1.5, 1.15, .55), pale = new THREE.Color(1.3, 1.25, 1.1);
  const add = (geo, color, extra = {}) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide, ...extra }));
    m.frustumCulled = false; g.add(m); return m;
  };
  const pillar = add(new THREE.CylinderGeometry(.55, .75, 7, 24, 1, true).translate(0, 3.5, 0), pale, { map: texture });
  const ring = add(new THREE.RingGeometry(.8, 1, 64).rotateX(-Math.PI / 2), gold);
  const disc = add(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), gold, { map: texture });
  ring.position.y = disc.position.y = .05;
  const N = 40;
  const pts = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: gold, map: texture,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), N);
  pts.frustumCulled = false; g.add(pts);
  const seeds = Array.from({ length: N }, (_, i) => ({ a: i * 2.399, r: .3 + Math.random() * .9, v: 1.5 + Math.random() * 2.5, s: .1 + Math.random() * .14 }));
  const light = new THREE.PointLight('#ffd890', 0, 9, 2); light.position.y = 1.4; g.add(light);
  const o = new THREE.Object3D(), T = 2.6;
  let t = 0, last = performance.now(), raf = 0;
  const step = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    const k = t / T, fade = Math.max(0, 1 - k);
    g.position.copy(at.position);
    pillar.material.opacity = Math.min(1, t * 6) * fade ** 2 * .4; pillar.scale.set(1 + k * .6, 1, 1 + k * .6);
    ring.scale.setScalar(.4 + 5 * (1 - (1 - Math.min(1, k * 1.6)) ** 3)); ring.material.opacity = fade * .9;
    disc.scale.setScalar(1.6 + k * 1.4); disc.material.opacity = fade ** 3 * .3;
    light.intensity = 14 * fade ** 3;
    seeds.forEach((p, i) => {
      const r = p.r + t * .4;
      o.position.set(Math.sin(p.a + t) * r, .2 + p.v * t, Math.cos(p.a + t) * r);
      o.rotation.set(-1.1, 0, t * 3 + i); o.scale.setScalar(p.s * fade);
      o.updateMatrix(); pts.setMatrixAt(i, o.matrix);
    });
    pts.instanceMatrix.needsUpdate = true; pts.material.opacity = fade;
    if (t < T) raf = requestAnimationFrame(step); else end();
  };
  function end() {
    cancelAnimationFrame(raf);
    if (!g.parent) return;
    scene.remove(g); g.traverse(m => { if (m.isInstancedMesh) m.dispose(); m.material?.dispose?.(); m.geometry?.dispose?.(); });
  }
  raf = requestAnimationFrame(step);
  return end;
}

export function playEvolution({ scene, texture, player, heroModel, toLook, from, to, lineName, sfx, commit, done, stopped }) {
  current?.stop(true);
  const screen = el('evoScreen'), card = el('classUpCard');
  screen.innerHTML = `<p class="evoLine"></p><button type="button" class="evoStop">Stop evolving <small>(Esc)</small></button>`;
  const line = screen.querySelector('.evoLine'), stopBtn = screen.querySelector('.evoStop');
  line.textContent = `What? Your ${from.title} is evolving!`;
  screen.classList.remove('done', 'gone'); screen.classList.add('on');
  card.classList.remove('go');
  const puppet = createPuppet(toLook); puppet.root.visible = false; scene.add(puppet.root);
  let t = 0, last = performance.now(), raf = 0, nextFlip = FLASH_IN, gap = .55, showNew = false, phase = 'glow', waited = 0, swelled = false, burstEnd = null;
  const heroBody = () => heroModel.body;
  const show = which => { showNew = which; puppet.root.visible = which; const b = heroBody(); if (b) b.visible = !which; };
  sfx?.('evolveStart');
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    puppet.root.position.copy(player.position); puppet.root.rotation.y = player.rotation.y;
    puppet.update(dt);
    if (phase === 'glow' && !puppet.ready && waited < 4 && t >= FLASH_IN - .01) { waited += dt; raf = requestAnimationFrame(frame); return; }   // wait for the new model file
    t += dt;
    if (phase === 'glow' || phase === 'flip') {
      LOOK_FLASH.value = Math.min(1, t / FLASH_IN);
      if (t >= FLASH_IN) phase = 'flip';
      if (phase === 'flip' && t >= nextFlip) {
        show(!showNew); sfx?.('evolveTick');
        gap = Math.max(.05, gap * .84); nextFlip = t + gap;
      }
      if (!swelled && t > FLASH_IN + 1.6) { swelled = true; sfx?.('evolveSwell'); }
      if (t >= FLIP_END) reveal();
    } else if (phase === 'reveal') {
      LOOK_FLASH.value = Math.max(0, 1 - (t - FLIP_END) / .9);
      if (t >= END) finish();
    }
    if (phase !== 'over') raf = requestAnimationFrame(frame);
  }
  function reveal() {
    phase = 'reveal'; stopBtn.hidden = true;
    commit?.();                              // the hero is now the new form (the game swaps the model)
    puppet.dispose(); show(false);
    const b = heroBody(); if (b) b.visible = true;
    sfx?.('evolveBurst');
    burstEnd = lightBurst(scene, texture, player);
    screen.classList.add('done');
    line.textContent = '';
    card.innerHTML = '<small></small><b></b><span></span>';
    card.querySelector('small').textContent = 'Congratulations!';
    card.querySelector('b').textContent = to.title;
    card.querySelector('span').textContent = `Your ${from.title} became ${article(to.title)} ${to.title}!`;
    void card.offsetWidth; card.classList.add('go');
    card.dataset.line = lineName || '';
  }
  function cleanup() {
    cancelAnimationFrame(raf); phase = 'over';
    LOOK_FLASH.value = 0; puppet.dispose();
    const b = heroBody(); if (b) b.visible = true;
    removeEventListener('keydown', onKey, true);
    if (current === api) current = null;
  }
  function finish() {
    cleanup();
    screen.classList.add('gone'); setTimeout(() => screen.classList.remove('on', 'done', 'gone'), 500);
    done?.();
  }
  function stop(quiet = false) {
    if (phase === 'over') return;
    if (phase === 'reveal') { burstEnd?.(); card.classList.remove('go'); cleanup(); screen.classList.remove('on', 'done', 'gone'); return; }
    cleanup();
    if (!quiet) sfx?.('evolveStop');
    line.textContent = `Your ${from.title} stopped evolving. Come back any time.`;
    stopBtn.hidden = true;
    setTimeout(() => { screen.classList.add('gone'); setTimeout(() => screen.classList.remove('on', 'done', 'gone'), 500); }, quiet ? 0 : 1400);
    stopped?.();
  }
  const onKey = e => { if (e.key !== 'Escape') return; e.preventDefault(); e.stopImmediatePropagation(); if (phase !== 'reveal') stop(); };
  addEventListener('keydown', onKey, true);
  stopBtn.onclick = () => stop();
  const api = { stop, get phase() { return phase; } };
  current = api;
  raf = requestAnimationFrame(frame);
  return api;
}
