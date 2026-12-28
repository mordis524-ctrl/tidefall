// The picture page of the Redmoon creatures (redmoon-creatures-test.html?look): no game, only bodies, the game's camera and the land's light.
//   await look.show({ state: 'wind:.8', kinds: [...], secs: 1, face: .3, f: {} })     from a script: sets the pose without waiting for the clock
import * as T from 'three';
import { scene, camera, renderer, sun, sunDir, makeTex } from '../../core.js';
import { newZoneContext } from '../../kit.js';
import { lightZone, paintGroup } from '../../graphics/materials.js';
import { gamePost } from '../../graphics/post.js';
import { ZONE_LOOKS } from '../../data/zoneLooks.js';
import { REDMOON_LOOK } from '../../data/redmoonLook.js';
import { needModel, spawnModel, MODELS } from '../../models.js';
import { body, warm } from './bodies.js';
const HALF = /halfstorm/.test(location.pathname)/* VALELIFE: halfstorm-creatures-test.html */, VALE = /bellwake/.test(location.pathname)/* PEACE: bellwake-creatures-test.html */, BLOOM = HALF || VALE || /bloomland/.test(location.pathname);   // BLOOM: the same page for the creatures of the flower hills (bloomland-creatures-test.html)
const q = new URLSearchParams(location.search), ink = q.has('ink'), mood = q.get('mood') || (BLOOM ? 'meadow' : 'moor');
ZONE_LOOKS.redmoonKit = BLOOM ? (await import('./meadow.js')).MEADOW_LOOK : REDMOON_LOOK; const ctx = newZoneContext({ id: 'redmoonKit', size: 40, pieces: [] }, { scene, heightAt: () => 0, shoreZ: () => 999, waterY: -1 });
const GRASS = { moor: ['#4a3f66', '#5c4a78', '#3a4a5e', '#6a4a72', '#46606a'], vines: ['#6f8a4e', '#8aa35a', '#5d7a52', '#a08a5a', '#7a9a62'], meadow: ['#86c452', '#9fd65a', '#c9dc6a', '#6fb558', '#b6e070'] }[mood];
const map = makeTex(1024, (g, s) => { let k = 9; const R = () => (k = (k * 16807) % 2147483647) / 2147483647; g.fillStyle = GRASS[0]; g.fillRect(0, 0, s, s); for (let i = 0; i < 1500; i++) { g.fillStyle = GRASS[i % 5] + (i % 3 ? '66' : 'aa'); g.beginPath(); g.ellipse(R() * s, R() * s, 6 + R() * 40, 3 + R() * 14, R() * 3, 0, 7); g.fill(); } }, 8);
const floor = new T.Mesh(new T.CircleGeometry(45, 48).rotateX(-Math.PI / 2), ink ? new T.MeshBasicMaterial({ color: '#e8d8c0', fog: false }) : new T.MeshToonMaterial({ map })); floor.receiveShadow = true; floor.userData.finish = 'floor'; scene.add(floor); if (!ink) paintGroup(ctx, floor, { type: 'street' });
lightZone(scene, ctx.look); sun.position.copy(sunDir).multiplyScalar(70); scene.add(sun.target);
const KINDS = (q.get('kinds') || (HALF ? 'pincher,pearl,gullet,rammer,snatcher,rotjaw,cur' : VALE ? 'meadowback,tiptoe,tiptoe,tiptoe' : BLOOM ? 'blowball,twolip,looseKite,haymaker' : 'sourGrapes,strawBoss,downspout,strayGate,stack,goodCoat')).split(','), WIDE = { pincher: 2.5, pearl: 2, gullet: 2.1, rammer: 3.4, snatcher: 1.9, rotjaw: 2.2, cur: 2.4, meadowback: 4.2, tiptoe: 1.7, sourGrapes: 2.1, strawBoss: 2.8, downspout: 2.5, strayGate: 2.6, stack: 2.2, goodCoat: 3, blowball: 2.4, twolip: 2.5, looseKite: 2.9, haymaker: 4, tableBoy: 2.3, cook: 2.6, harpooner: 2.8, hauler: 3.4 }; let list = [], now = {}, clock = 0; const black = new T.MeshBasicMaterial({ color: '#050308', fog: false });
const composer = gamePost(renderer, scene, camera, ctx.look); composer.setSize(); if (ink) scene.fog = null;
const look = window.look = { ready: false, still: false, T, scene, camera, get list() { return list; },
  async show(o = {}) {
    for (const b of list) b.root.removeFromParent(); const ks = o.kinds || KINDS, st = [].concat(o.state ?? (q.get('state') || 'idle').split(',')), gap = +(o.gap ?? 1); let x = -ks.reduce((a, c) => a + (WIDE[c] || 1.5) * gap, 0) / 2; now = o; clock = 0;
    list = ks.map((c, i) => { const b = body(c), w = (WIDE[c] || 1.5) * gap; [b.s, b.k = 1] = String(st[i % st.length]).split(':'); b.root.position.set(x + w / 2, 0, 0); b.root.rotation.y = [].concat(o.face ?? (q.has('face') ? +q.get('face') : .25))[i % [].concat(o.face ?? .25).length]; x += w; scene.add(b.root); if (ink) b.root.traverse(m => { if (m.isMesh) { m.visible = m.material.name !== 'ray' && !m.material.transparent; m.material = black; } }); return b; });
    for (let i = 0; i < (o.secs ?? 1.2) / .02; i++) play(.02); return look.draw();
  },
  draw(o = now) { aim(o); composer.render(); composer.render(); return renderer.info.render.triangles; } };
function play(dt) { clock += dt; for (const b of list) { if (b.s === 'fall') b.fall(clock >= +b.k ? +b.k : clock); else b.pose?.(b.s, +b.k, /walk|run/.test(b.s) ? 1 : 0, clock + 2, now.f || (q.has('lit') ? { lit: 1 } : {})); } }
function aim(o) { const v = o.view || q.get('view') || 'game', at = o.at || [0, 1, 0], z = o.zoom || +(q.get('zoom') || 1); if (v === 'game') camera.position.set(at[0], 12.5 * z, at[2] + 9.5 * z); else { const d = z * 6; camera.position.set(at[0] + ({ side: .8 }[v] || 0) * d, at[1] + ({ front: .12, close: .55, side: .4 }[v] ?? .5) * d, at[2] + d * (v === 'side' ? .7 : 1)); } camera.lookAt(...at); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
(async () => {
  await warm(HALF ? 'newBellwake' : VALE ? 'bellwake' : BLOOM ? 'bloomland' : 'redmoon'); if (!q.has('nohero') && !ink) { needModel('heroWarrior'); while (!MODELS.heroWarrior.ready && !MODELS.heroWarrior.failed) await new Promise(r => setTimeout(r, 100)); const w = spawnModel('heroWarrior'); if (w) { w.body.traverse(o => { if (o.isMesh) o.castShadow = true; }); const g = new T.Group(); g.add(w.body); g.position.set(0, 0, 3.2); g.rotation.y = Math.PI; scene.add(g); } }
  await look.show(); look.ready = true; const c = new T.Clock(); if (!q.has('hold')) renderer.setAnimationLoop(() => { if (look.still) return; play(Math.min(.05, c.getDelta())); aim(now); composer.render(); });
})();
