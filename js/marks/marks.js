// DANGER MARKS in the game (switch `dangerMarks`): the seal at the left of a name, small and quiet in a fight, never too small to read from
// far away; the seal in the big boss bar; who has been seen; the healing after a level up; the pins on the map (js/marks/markPins.js).
// Numbers, words, colors, who stands where: js/data/bossMarks.js. Rules: markRules.js. Drawing: markArt.js. Made in js/game/start.js,
// update(dt) once per frame after the camera. Co-op: every browser does this for itself, with its own hero's level; nothing is sent.
// SPEED: all marks are one instanced picture (one draw), one texture made at the start, no new objects per frame.
import { uiOnly } from '../photo/ui.js';   // PHOTO: never in a saved picture
import * as THREE from 'three';
import { SIZES as Z, NEARBY as NB } from '../data/bossMarks.js';
import { NEW } from '../data/newLooks.js';
import { graphics } from '../graphics/preferences.js';
import { raise } from '../land/lift.js';
import { CELL, sealSheet } from './markArt.js';
import { awake, bossId, heal, isSecret, openBook, pin, placeOf, placesIn, see, stateOf, winsOver } from './markRules.js';
import { createMoment } from './markMoment.js';
import { createPins } from './markPins.js';
import { createSight } from './sight.js';
import { createLevels } from './levels.js';

const CSS = `
#bossBar[data-seal] .nm{position:relative;z-index:1}   /* the skull stands beside the name with his whole jaw above the bar, on every skin (the owner, Dec 29). His lower edge = vertical-align plus the margin below */
#bossBar[data-seal] .nm::before{content:'';display:inline-block;width:1.4em;height:1.4em;margin:-.5em .24em .16em -1.64em;vertical-align:-.42em;background:var(--tm-sheet) 0 0/400% 200% no-repeat}
#bossBar[data-seal=risky] .nm::before{background-position:33.333% 0}#bossBar[data-seal=crushing] .nm::before{background-position:66.667% 0}#bossBar[data-seal=ready] .nm::before{background-position:100% 0}
#bossBar.sealHeals .nm::before{animation:tmHeal .9s ease-out}
@keyframes tmHeal{0%{transform:scale(1)}30%{transform:scale(1.35);filter:brightness(1.7)}100%{transform:scale(1);filter:none}}
@media (prefers-reduced-motion:reduce){#bossBar.sealHeals .nm::before{animation:none}}`;

export function createMarks({ G, st, scene, camera, renderer, enemies, player, atlas, sfx, zone, bossScene, menuOpen, busy = () => false }) {
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
  // ---------- one picture with every seal on it, for the world and for the page ----------
  const sheet = sealSheet(256), tex = new THREE.CanvasTexture(sheet); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; renderer.initTexture(tex);
  let keep = null; sheet.toBlob(b => { const url = URL.createObjectURL(b); keep = new Image(); keep.src = url; keep.decode?.().catch(() => {}); document.documentElement.style.setProperty('--tm-sheet', `url(${url})`); });
  const geo = new THREE.InstancedBufferGeometry(); { const q = new THREE.PlaneGeometry(1, 1); geo.index = q.index; geo.attributes.position = q.attributes.position; geo.attributes.uv = q.attributes.uv; }
  const attr = (name, n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(Z.most * n), n); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, a); return a; };
  const at = attr('spot', 3), off = attr('off', 4), cell = attr('cell', 4);   // where · to the left, up, size, how solid · picture, next picture, how far between them, light
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t: { value: tex } },
    // it never uses the object's own place, so js/land/lift.js leaves it alone and the heights are added in put()
    vertexShader: `attribute vec3 spot;attribute vec4 off,cell;varying vec2 a,b;varying vec3 k;
      vec2 inSheet(float c){return (vec2(mod(c,4.),c<3.5?1.:0.)+uv)/vec2(4.,2.);}
      void main(){vec4 v=viewMatrix*vec4(spot,1.);v.xy+=off.xy+position.xy*off.z;gl_Position=projectionMatrix*v;a=inSheet(cell.x);b=inSheet(cell.y);k=vec3(cell.z,cell.w,off.w);}`,
    fragmentShader: `uniform sampler2D t;varying vec2 a,b;varying vec3 k;
      void main(){vec4 c=mix(texture2D(t,a),texture2D(t,b),k.x);c.rgb=mix(c.rgb,vec3(1.25,1.08,.62),k.y);c.a*=k.z;if(c.a<.01)discard;gl_FragColor=c;
      #include <colorspace_fragment>
      }` }));
  mesh.name = 'dangerMarks'; mesh.frustumCulled = false; mesh.renderOrder = 15; mesh.userData.painted = true; geo.instanceCount = 1; scene.add(uiOnly(mesh));   // one empty mark is drawn under the loading screen, so its program and picture are ready

  const $bar = document.getElementById('bossBar'), moment = createMoment({ sfx }), pins = createPins({ atlas, zone });
  const p = new THREE.Vector3(), sats = x => Math.max(0, Math.min(1, x));
  const stands = [];   // somebody who stands there but is no enemy yet (Orren, a clock that stopped: js/bellwake/duskGate.js). Looks like an enemy: { type, g, def: { name, level }, nameTag }
  const sight = createSight({ G, camera, player, raise });   // OPENCAM: from behind the hero hills hide people, and one sees very far
  const levels = createLevels({ G, scene, camera, player, enemies, raise, sight }); G.levels = levels;   // LEVELS
  let n = 0, hero = null, level = 0, look = 0, barState = '', barFoe = null, clear = true, ask = 0, tall = 1, warm = 0;

  // ---------- the hero's book ----------
  function open() {
    hero = G.hero; level = 0; moment.clear(); if (!hero) return; openBook(hero);
    // heroes from before the marks: a boss the map already knew, they have seen
    for (const q of placesIn(zone.id)) if (!hero.bossMarks[q.id] && hero.worldMap?.[q.zone]?.marks?.[q.id] && q.level) see(hero.bossMarks, q.id, q.zone, q.level, st.lvl);
  }
  function grown() {
    const first = !level; level = st.lvl;
    const healed = heal(hero.bossMarks, level, id => winsOver(hero, id) > 0); pins.stale(); if (!healed.length) return;
    G.saveSoon = true; moment.add(healed.map(h => ({ name: placeOf(h.id)?.name || secretName(h.id) })).filter(h => h.name));
    if (first) return;   // he came in with it: no light on the marks, only the moment
  }
  const secretName = id => { for (const e of enemies) if (isSecret(e) && bossId(e) === id) return e.def.name; return names[id] || ''; }, names = {};

  // ---------- the marks in the world ----------
  const tagOf = e => e.elite?.tag || e.rare?.tag || e.nameTag || e.brain?.tag || null;
  const attacks = e => e.swing > 0 || e.aim > 0 || !!e.act || e.valeThink && e.def.giant && e.brain?.state === 'fight';
  // m = what this enemy's mark remembers: its size now, the state it shows, the one before and how long ago it changed
  function put(e, id, boss, dt) {
    const tag = tagOf(e) || sight.plain(e); if (tag?.plain) { const w = levels.half(e); tag.visible = w > 0; tag.userData.half = w / (e.g.scale.x || 1); }/* LEVELS: his seal stands beside the number */ if (!tag || e.def.boss && e === G.boss || G.open && e === G.barFoe) return;   // a boss with the big bar has it there
    const seen = sight.of(e, tag, boss, dt); if (seen < .01) return;
    const pos = e.g.position, k = e.g.scale.x, m = e.dangerMark ??= { state: '', was: '', t: 9, quiet: 0, low: 0, shown: 0 };
    p.set(pos.x, pos.y + raise(pos.x, pos.z) + tag.position.y * k, pos.z); const x = p.x, y = p.y, z = p.z;
    p.applyMatrix4(camera.matrixWorldInverse); const deep = -p.z; if (deep < 1) return;
    p.applyMatrix4(camera.projectionMatrix); const high = p.y; let low = false;
    // a tall boss whose name is above the picture: as long as you see him, his seal stays at the top edge. Only from above: behind the hero it came down off his head (the owner, Dec 29), it stays with his name there
    if (boss && !G.open && tag.visible && high > .93) { p.set(x, pos.y + raise(pos.x, pos.z) + 1, z).applyMatrix4(camera.matrixWorldInverse); p.applyMatrix4(camera.projectionMatrix); low = p.y < .97; }
    if (Math.abs(p.x) > 1.25 || Math.abs(high) > 1.25 && !low) return;
    const state = stateOf(id ? hero.bossMarks[id] : null, e.def.level, level); if (tag.plain && !NEW.newScreens/* SCREENS: everybody has one */ && (state === 'fair' || state !== 'crushing' && !sight.meant(e))) return; if (m.state !== state) { m.was = m.state || state; m.t = m.state ? 0 : 9; m.state = state; } m.t += dt;
    const near = Math.hypot(player.position.x - pos.x, player.position.z - pos.z), S = boss ? G.open ? NB.giant : Z.boss : tag.plain ? state === 'fair' ? Z.fair : Z.plain : Z.elite, ease = 1 - Math.exp(-dt * Z.ease);
    m.low += ((low ? 1 : 0) - m.low) * ease; m.quiet += (((near < Z.near && !stands.includes(e)) || attacks(e) ? 1 : 0) - m.quiet) * ease; m.shown += ((e.g.visible ? 1 : 0) - m.shown) * Math.min(1, ease * 1.5);
    const view = 2 * deep * tall; if (boss && G.open && tag.isSprite) { const T = tag.userData, b = T.base ??= { w: tag.scale.x, h: tag.scale.y, half: T.half ?? tag.scale.x / 2 }, f = Math.max(1, view * NB.name / (b.h * k)); tag.scale.set(b.w * f, b.h * f, 1); T.half = b.half * f; }          // OPENCAM: his name is still words from far away
    const size = Math.max(S.meters + (S.quiet - S.meters) * m.quiet, view * (S.least + (S.quietLeast - S.least) * m.quiet)) * (state === 'ready' ? 1.18 : 1) * (tag.plain || boss ? 1 : sight.bigger);   // the gold one has its rays around it
    const hop = m.t < .7 ? 1 + .55 * Math.sin(Math.PI * m.t / .7) : 1, i = n++, u = tag.userData, words = tag.visible, drop = words ? m.low : 0, left = words ? -((u.half ?? tag.scale.x / 2) * k + Z.gap + size * .53) : 0, spots = at.array, o = off.array, c = cell.array;
    spots[i * 3] = x; spots[i * 3 + 1] = y; spots[i * 3 + 2] = z;
    // left of the name while the name is there, else over the head, or beside him if his head is above the picture
    o[i * 4] = left; o[i * 4 + 1] = words ? (u.line || 0) * k - drop * Math.max(0, high - Z.edge) * deep * tall : 0; o[i * 4 + 2] = size * hop * 1.1; o[i * 4 + 3] = (1 - (1 - Z.quietAlpha) * m.quiet) * m.shown * seen * sats(k * 1.4 - .3);
    const cells = CELL[boss ? 'boss' : 'elite']; c[i * 4] = cells[m.was]; c[i * 4 + 1] = cells[state]; c[i * 4 + 2] = m.t < .7 ? sats((m.t - .15) / .25) : 1; c[i * 4 + 3] = m.t < .7 ? (graphics.reduceFlash ? .15 : .7) * Math.sin(Math.PI * sats(m.t / .7)) : state === 'ready' ? .1 + .1 * Math.sin(G.t * 2.4) : 0;
  }
  // On your screen and close enough: now you have seen him
  function notice(e, id) {
    const pos = e.g.position; if (Math.hypot(player.position.x - pos.x, player.position.z - pos.z) > Z.seen || !e.g.visible) return;
    if (e !== G.boss && e !== G.barFoe) {   // whoever has the big bar, you have met
      p.set(pos.x, pos.y + raise(pos.x, pos.z) + 1.2, pos.z).applyMatrix4(camera.matrixWorldInverse); if (p.z > -1) return; p.applyMatrix4(camera.projectionMatrix); if (Math.abs(p.x) > .97 || Math.abs(p.y) > .97) return;
    }
    names[id] = e.def.name; if (see(hero.bossMarks, id, zone.id, e.def.level, level)) { G.saveSoon = true; pins.stale(); }
  }
  function bar() {
    const foe = G.boss || G.barFoe, on = foe && !foe.dead && foe.def?.level && awake(foe), state = on ? stateOf(hero.bossMarks[bossId(foe)], foe.def.level, level) : '';
    if (foe === barFoe && state === barState) return; const healed = foe === barFoe && barState && state === 'ready';
    if (state) $bar.dataset.seal = state; else delete $bar.dataset.seal; $bar.classList.toggle('sealHeals', !!healed); barFoe = foe; barState = state;
  }
  const doc = document.documentElement.classList, body = document.body;
  // Nothing in the way of the moment: no scene, no window, no talk, no big title. Asked eight times a second at most.
  function isFree(dt) {
    if ((ask -= dt) > 0) return clear; ask = .12;
    return clear = G.running && !G.paused && !st.dead && !bossScene.active && !menuOpen() && !busy() && !atlas?.isOpen() && !(moment.now === null && G.bannerT > .5) && !doc.contains('qTalking') && !doc.contains('landFilmOn') && !body.classList.contains('editing') && !document.querySelector('dialog[open],#inv.open,.screen.on');
  }

  return {
    stand(e, on) { const i = stands.indexOf(e); if (on && i < 0) stands.push(e); else if (!on && i >= 0) stands.splice(i, 1); },
    moment, mesh, pins, count: () => n, get hero() { return hero; }, see: (id, lv) => { see(hero.bossMarks, id, zone.id, lv, level); pins.stale(); },   // for checks
    update(dt) {
      if (G.hero !== hero) open(); if (!hero) return; hero.bossMarks ??= openBook(hero); if (st.lvl !== level) grown();
      n = 0; tall = Math.tan(camera.fov * Math.PI / 360); const hide = bossScene.active || G.film, eyes = (look -= dt) <= 0; if (eyes) look = .25; if (G.open) camera.updateMatrixWorld(); levels.update(dt, level, hide);
      if (!hide) { camera.updateMatrixWorld(); let secrets = 0;
        for (let i = 0; i < enemies.length + stands.length; i++) {
          const e = i < enemies.length ? enemies[i] : stands[i - enemies.length]; if (e.dead || e.away || !e.def || e.def.giantPart) continue;
          const special = e.elite || e.rare, id = special ? null : e.markFor === undefined ? e.markFor = bossId(e) : e.markFor; if (!special && !id && !e.nameTag && !sight.plain(e)) continue;
          if (id && !awake(e)) continue;
          if (id && eyes && G.running) notice(e, id); if (id && isSecret(e)) { pins.secret(e, id, hero.bossMarks[id], level); secrets++; }
          if (n < Z.most) put(e, id, !!id, dt);
        }
        if (!secrets) pins.secret(null);
      }
      if (warm < 1) { if (G.warm) warm++; } else mesh.visible = n > 0;   // stays drawn until the loading screen is done
      if (!n && warm < 1) { off.array.fill(0, 0, 4); geo.instanceCount = 1; } else geo.instanceCount = n; if (n) at.needsUpdate = off.needsUpdate = cell.needsUpdate = true;
      bar(); if (moment.busy) moment.update(G.running && !G.paused ? dt : 0, isFree(dt));
    },
  };
}
