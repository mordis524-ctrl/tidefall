// FINDING YOUR HERO IN A BIG CROWD, the game's side: how covered and surrounded he is, and everything that follows from it.
// Alone he looks as always. The more enemies stand around or in front of him, the stronger his line and ring get (js/fx/heroMark.js),
// the more the enemies beside him step back (js/graphics/actors.js), and the fewer bars and numbers hang in front of him.
// Bosses are never made see-through: he shows through them. Numbers: js/data/heroMark.js. Switch: `heroMark`.
import { HERO_MARK as M } from '../data/heroMark.js';
import { NEW } from '../data/newLooks.js';
import { createHeroMark } from '../fx/heroMark.js';
import { crowd as dimAt, heroLift } from '../graphics/actors.js';
import { graphics } from '../graphics/preferences.js';
import { overHero } from '../fx/giantFx.js';
import { MODELS } from '../models.js';
import { modelOf } from '../enemyPool.js';
import { camera, scene } from '../core.js';
import { ZONE, collide, groundY } from '../world.js';
import { coop } from '../coop/state.js';   // CO-OP
import * as THREE from 'three';
import { G, bossScene, enemies, heroModel, hpBg, nums, player, st, stage } from './index.js';

const on = !!NEW.heroMark, mine = on ? createHeroMark({ scene, colors: M.me }) : null; let friends = null;
const me = { k: 0, pile: 0, cover: 0, ask: 0, wall: false, mid: 0 }, him = { ...me }, v = new THREE.Vector3(), w = new THREE.Vector3(); let warm = false, lamp = null;
export const heroMark = { on, get k() { return me.k; }, get pile() { return me.pile; }, get cover() { return me.cover; }, get draws() { return (mine?.draws || 0) + (friends?.draws || 0); } };
const soft = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

const tall = new Map();   // how tall each kind of enemy stands (meters)
function heightOf(e) { if (e.def.tall) return e.def.tall * (e.elite?.scale || 1); const id = modelOf(e.type, e.def); let h = tall.get(id); if (!h) { h = MODELS[id]?.height || 0; if (h) tall.set(id, h); else h = 1.8 * (e.def.size || 1); } return h * (e.elite?.scale || 1); }
// Anything solid of the place close in front of him: then his shape may show through it (only where it really covers him)
const probe = { x: 0, z: 0 };
function behindSomething(p, S, dt) {
  if ((S.ask -= dt) > 0) return S.wall; S.ask = .12; S.wall = false;
  if (!M.shapeInTowns && (ZONE.kind === 'town' || ZONE.land?.regionAt?.(p.x, p.z)?.city)) return false;
  for (let d = .5; d < 6.6 && !S.wall; d += .55) { probe.x = p.x; probe.z = p.z + d; collide(probe, .3); S.wall = Math.abs(probe.x - p.x) + Math.abs(probe.z - p.z - d) > .01; }
  return S.wall;
}
function look(at, S, dt) {
  let n = 0, cover = 0, sx = 0, sz = 0, all = 0; const C = M.crowd, eye = NEW.openCamera ? { x: camera.position.x - at.x, z: camera.position.z - at.z } : null; if (eye) eye.l = Math.hypot(eye.x, eye.z) || 1;
  for (const e of enemies) {
    if (e.dead || e.dying || e.calm || e.spawn < .5 || e.away || e.giantPart || !e.g.visible) continue; const x = e.g.position.x - at.x, z = e.g.position.z - at.z, size = Math.max(.5, e.def.size || 1);
    if (Math.abs(x) > 9 || Math.abs(z) > 9) continue; const wide = .42 * size;
    { const d = Math.hypot(x, z) || 1, f = Math.max(0, Math.min(1, C.near + 1 + wide - d)); sx += x / d * f; sz += z / d * f; all += f; }
    n += Math.max(0, Math.min(1, C.near + wide - Math.hypot(x, z))) * Math.min(2, .5 + size * .5);
    if (eye) { const t = (x * eye.x + z * eye.z) / eye.l, s = Math.abs(x * eye.z - z * eye.x) / eye.l; if (t > .1 && t < eye.l) cover = Math.max(cover, Math.min(1, (M.cover.side + wide * 1.3 - s) / .3)); continue; }          // OPENCAM: covered = between him and the camera, wherever it stands
    if (z > .1 && z < heightOf(e) * M.cover.front + .35) cover = Math.max(cover, Math.min(1, (M.cover.side + wide - Math.abs(x)) / .3));
  }
  const go = 1 - Math.exp(-dt * M.ease), prop = !eye && cover < 1 && behindSomething(at, S, dt) ? 1 : 0;
  if (S === me) { if (overHero.v) cover = 1; overHero.v = 0; }   // a world boss says it himself: he is wide, and he moves in his own way
  S.pile += (soft((n - C.from) / (C.full - C.from)) - S.pile) * go; S.cover += (Math.max(cover, prop, S.pile > .3 ? 1 : 0) - S.cover) * go;
  S.mid += ((all ? soft(1.35 * (1 - Math.hypot(sx, sz) / all)) * S.pile : 0) - S.mid) * go;   // 1 = enemies on all sides, 0 = all on one side: he stands at the rim
  S.k += (Math.max(S.pile, soft(cover) * .9) - S.k) * go;
}
const foot = { own: null }, footAt = root => foot.own?.parent === root ? foot.own : foot.own = root.getObjectByName('footRing');

// ---------- bars, names and numbers ----------
const headOf = (x, y, z) => { v.set(x, y, z).project(camera); return v; };
let left = 0, right = 0, top = 0, low = 0;   // where he is on the screen (-1 to 1)
function whereIsHe(p) { const y = p.y; headOf(p.x - .5, y + 1, p.z); left = v.x; headOf(p.x + .5, y + 1, p.z); right = v.x; headOf(p.x, y + 2, p.z); top = v.y; headOf(p.x, y, p.z); low = v.y; }
const over = (x, y, half, z = 0) => x + half > left && x - half < right && y < top + z && y > low - z;
const list = [];
function quietBars(dt, off) {
  if (NEW.openCamera) return;          // OPENCAM: js/openCamera/screen.js has its own rules for the bars
  const p = player.position, k = off ? 0 : Math.max(me.pile, me.cover > .5 ? me.k * .6 : 0), busy = k > .12; list.length = 0;
  if (busy) whereIsHe(p);
  for (const e of enemies) {
    if (e.dead || e.def.boss || e.valeThink || !e.fg) continue; const tag = e.elite?.tag || e.rare?.tag;
    if (tag) { let o = 1; if (busy) { w.set(e.g.position.x, 0, e.g.position.z); headOf(w.x, e.g.position.y + tag.position.y, w.z); if (over(v.x, v.y, .16, .05)) o = .3;
        const q = e.elite?.glow; if (q && Math.abs(e.g.position.x - p.x) < 2.2 && Math.abs(e.g.position.z - p.z) < 3.4) q.material.opacity *= 1 - .75 * me.pile; }   // an elite's light shines behind him, not over the hero
      const m = tag.material; if (m.opacity !== o) m.opacity += (o - m.opacity) * Math.min(1, dt * 8); if (Math.abs(m.opacity - o) < .02) m.opacity = o; continue; }
    if (e.hp < (e.barHp ?? e.hp) - .5) e.barHit = G.t; e.barHp = e.hp; e.barGoal = 1;
    if (!busy) continue; const d = Math.hypot(e.g.position.x - p.x, e.g.position.z - p.z); if (d > M.bars.near) continue;
    e.barGoal = 0; const aimed = st.target === e; if (!aimed) { headOf(e.g.position.x, e.g.position.y + e.fg.position.y, e.g.position.z); if (over(v.x, v.y, .045)) continue; }
    const fresh = Math.max(0, 1 - (G.t - (e.barHit ?? -9)) / M.bars.hurt); e.barRank = aimed ? 9 : fresh > 0 ? 1 + fresh * .2 + (1 - e.hp / e.max) + (e.barK ?? 1) * .3 : 0; if (e.barRank > 0) list.push(e);
  }
  list.sort((a, b) => b.barRank - a.barRank); for (let i = 0; i < list.length && i < M.bars.most; i++) list[i].barGoal = 1;
  for (const e of enemies) {
    if (e.dead || e.barGoal === undefined || e.def.boss || e.elite || e.rare) continue; const was = e.barK ?? 1; if (was === e.barGoal) continue;
    e.barK = Math.abs(was - e.barGoal) < .04 ? e.barGoal : was + (e.barGoal - was) * Math.min(1, dt * 9); e.barBg ??= e.g.children.find(c => c.isSprite && c.material === hpBg);
    for (const [s, h] of [[e.fg, .1], [e.barBg, .12]]) if (s) { s.scale.y = h * Math.max(.01, e.barK); s.visible = e.barK > .05; }
  }
}
// A new number over somebody's head (js/game/effects.js). In a pile, hits that fall together become one number, and none stands on the hero.
// Gives back true when an older number has taken it in.
export function joinNumber(txt, pos, cls, style) {
  if (!on || style || Math.max(me.pile, me.k * .7) < .2) return false; const hurt = cls === 'hurt', n = /^-?\d+$/.test(txt) ? Math.abs(+txt) : 0; if (!n || (cls && !hurt && cls !== 'big')) return false;
  for (const q of nums) if (q.sum && q.hurt === hurt && q.t < M.numbers.join && (hurt || Math.hypot(q.at.x - pos.x, q.at.z - pos.z) < M.numbers.reach)) {
    q.sum += n; q.d.textContent = (hurt ? '-' : '') + q.sum; if (cls === 'big' && !q.d.classList.contains('big')) { q.d.classList.add('big'); q.d.style.fontSize = M.numbers.size + 4 + 'px'; } return true; }
  return false;
}
export function placeNumber(q, txt, pos, cls, style) {
  if (!on || Math.max(me.pile, me.k * .7) < .2) return; const p = player.position, hurt = cls === 'hurt', n = /^-?\d+$/.test(txt) ? Math.abs(+txt) : 0;
  if (n && !style) { q.sum = n; q.hurt = hurt; q.at = pos.clone(); } if (hurt) { q.p.set(p.x + 1.25, p.y + 1.75, p.z); return; }
  const x = q.p.x - p.x, z = q.p.z - p.z; if (Math.abs(x) < M.numbers.clear && z > -1.6 && z < 3.2) q.p.x = p.x + (x < 0 ? -1 : 1) * (M.numbers.clear + .25);
  if (!style) q.d.style.fontSize = M.numbers.size + (cls === 'big' ? 4 : 0) + 'px';
}

// ---------- once a frame, after the camera ----------
const feet = p => st.jump ? groundY(p.x, p.z) : p.y - .02;
export function updateHeroMark(dt) {
  if (!on) return; const p = player.position, off = !warm && (bossScene.active || stage.on || st.dead || !!G.showcase || !G.hero);
  if (off) { me.k = me.pile = me.cover = 0; mine.hide(); } else {
    look(p, me, dt); mine.update({ body: heroModel.body, x: p.x, y: feet(p), z: p.z, k: warm ? 1 : me.k, cover: warm ? 1 : me.cover, far: camera.position.distanceTo(p), size: warm ? 1 : me.mid, late: !(st.spin > 0) /* the Warrior's spin looks as it always did */ }, graphics.reduceFlash ? 0 : G.t % 600, dt); }
  const ring = footAt(player); if (ring && ring.material.isMeshBasicMaterial) { if (!ring.userData.hm) { ring.userData.hm = true; ring.material.color.set(M.me.foot); } ring.material.opacity = .6 * (1 - Math.min(1, me.k * 1.6)); }
  if (lamp ??= player.children.find(o => o.isPointLight)) { lamp.userData.full ??= lamp.intensity; lamp.intensity = lamp.userData.full * (1 - .8 * me.k); }   // the blue light he carries would tint him
  camera.updateMatrixWorld(); v.set(p.x, p.y + .95, p.z).applyMatrix4(camera.matrixWorldInverse); dimAt.value.set(v.x, v.y, v.z, me.pile); heroLift.value = M.lift * me.k;
  if (coop.on) {   // CO-OP: the friend has the same, in the friend's own color
    const b = coop.friendBody?.(), f = coop.friend; if (b?.parent && f && !f.dead && !off) { friends ??= createHeroMark({ scene, colors: M.friend, bit: 3, order: 880 }); const at = b.parent.position; look(at, him, dt); friends.update({ body: b, x: at.x, y: groundY(at.x, at.z), z: at.z, k: him.k, cover: him.cover, far: camera.position.distanceTo(at), size: him.mid, late: !f.spin }, graphics.reduceFlash ? 0 : G.t % 600, dt); }
    else friends?.hide();
  }
  quietBars(dt, off);
}
// Drawn once behind the loading screen (js/game/warmFight.js)
export const warmHeroMark = yes => { warm = on && yes; };
globalThis.tfHeroMark = heroMark;   // for automated checks
