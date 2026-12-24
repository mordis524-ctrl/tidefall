// PINGS: "look here" without typing. Tap T: the enemy or the ground under the cursor (the middle mouse button does the same). Hold T: a small wheel,
// point at one of four words and let go. Both see a sign over the spot, a ring on the ground, and hear it; off the picture it waits on
// the edge and points there. The same signs show where your friend is when they are off your picture. Only draws and listens:
// js/game/coopGame.js sends and hears them. Numbers and words: COOP.ping in js/data/coop.js.
import * as THREE from 'three';
import { COOP } from '../data/coop.js';
import { EDGE_MARKS } from '../data/edgeMarks.js';
import { icon } from '../ui/icons.js';

const P = COOP.ping, KINDS = Object.keys(P.words), v = new THREE.Vector3();
const face = k => P.words[k].sign ? `<b class="cpSign">${P.words[k].sign}</b>` : icon(P.words[k].icon);

export function createPings({ scene, camera, groundY, sfx }) {
  const box = document.createElement('div'); box.id = 'coPings'; box.setAttribute('aria-hidden', 'true'); document.body.append(box);
  const badge = cls => { const d = document.createElement('div'); d.className = 'cping ' + cls; d.innerHTML = '<span class="cpHead"><i class="cpArrow"></i><span class="cpFace"></span></span><em></em>'; box.append(d); d.arrow = d.querySelector('.cpArrow'); d.face = d.querySelector('.cpFace'); d.say = d.querySelector('em'); return d; };
  const geo = new THREE.RingGeometry(.8, .98, 44).rotateX(-Math.PI / 2), free = [], list = [];
  const ring = () => free.pop() || (() => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); m.userData.keep = true; m.renderOrder = 1; scene.add(m); return m; })();
  const drop = p => { p.el.remove(); p.ring.visible = false; free.push(p.ring); };

  // Puts a badge over a point of the world, or on the edge of the picture with its arrow toward it. True = it is on the edge.
  function put(el, x, y, z) {
    const I = EDGE_MARKS.inset, W = innerWidth, H = innerHeight, w = W / 2, h = H / 2;
    v.set(x, y, z).applyMatrix4(camera.matrixWorldInverse); if (v.z > -.5) v.z = -.5; v.applyMatrix4(camera.projectionMatrix);
    const sx = v.x * w, sy = -v.y * h, side = w - 46, top = h - Math.min(I.top, H * .2), low = h - Math.min(I.bottom, H * .285);
    const s = Math.max(Math.abs(sx) / side, sy > 0 ? sy / low : -sy / top), edge = s > 1;
    el.classList.toggle('edge', edge);
    el.style.transform = edge ? `translate(${(w + sx / s).toFixed(1)}px,${(h + sy / s).toFixed(1)}px) translate(-50%,-50%)` : `translate(${(w + sx).toFixed(1)}px,${(h + sy).toFixed(1)}px) translate(-50%,-100%)`;
    el.classList.toggle('low', edge && sy > Math.abs(sx) * .35);   // pointing down: the words go on top, out of the arrow's way
    if (edge) el.arrow.style.transform = `rotate(${Math.atan2(sy, sx).toFixed(3)}rad)`;
    return edge;
  }

  const pal = badge('pal'); pal.hidden = true; let palKey = '';
  // ---------- the wheel ----------
  const wheel = document.createElement('div'); wheel.id = 'coWheel'; wheel.hidden = true;
  wheel.innerHTML = P.wheel.map((k, i) => `<div data-at="${i}">${face(k)}<em>${P.words[k].say}</em></div>`).join('') + '<u></u>'; document.body.append(wheel);
  const mouse = { x: innerWidth / 2, y: innerHeight / 2 }, from = { x: 0, y: 0 }; let held = -1, pick = -1;
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; if (!wheel.hidden) aim(); }, true);
  function aim() {
    const dx = mouse.x - from.x, dy = mouse.y - from.y; pick = Math.hypot(dx, dy) < P.dead ? -1 : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0;   // up, right, down, left
    [...wheel.children].forEach((n, i) => n.classList.toggle('on', i === pick));
  }

  return {
    list, put, get open() { return !wheel.hidden; },
    press() { if (held < 0) { held = 0; pick = -1; } },
    // Lets go: a word of the wheel, 'tap' for a short press, or null
    release() { if (held < 0) return null; const was = !wheel.hidden, k = pick; this.cancel(); return !was ? 'tap' : k < 0 ? null : P.wheel[k]; },
    cancel() { held = -1; pick = -1; wheel.hidden = true; },
    // at() = where it is right now: { x, z, up } (an enemy or a hero walks), or null when it is gone
    add(kind, at, mine, name) {
      if (!KINDS.includes(kind)) return; const same = list.filter(p => p.mine === mine);
      for (const old of same.slice(0, Math.max(0, same.length - P.most + 1))) { list.splice(list.indexOf(old), 1); drop(old); }
      const W = P.words[kind], el = badge(mine ? 'mine' : 'theirs'), r = ring(), p = { kind, at, mine, name, t: 0, el, ring: r, last: at() }; if (!p.last) { drop(p); return; }
      el.face.innerHTML = face(kind); el.say.textContent = mine ? W.say : name + ': ' + W.say; el.classList.add('k-' + kind);
      r.material.color.set(mine ? P.colors.mine : P.colors.theirs); r.visible = true; list.push(p); sfx(W.sound, { volume: mine ? P.volume.mine : P.volume.theirs });
    },
    // the friend: a small sign on the edge while they are off the picture. f = { name, x, y, z, dead } or null
    friend(f) {
      pal.hidden = !f; if (!f) return; const key = f.name + !!f.dead; if (key !== palKey) { palKey = key; pal.face.innerHTML = icon(f.dead ? 'heart' : 'shield'); pal.say.textContent = f.dead ? f.name + ' is down' : f.name; pal.classList.toggle('down', !!f.dead); }
      camera.updateMatrixWorld(); pal.hidden = !put(pal, f.x, f.y + 1.2, f.z);
    },
    update(dt) {
      if (held >= 0) { held += dt; if (wheel.hidden && held > P.hold) { from.x = mouse.x; from.y = mouse.y; wheel.hidden = false; wheel.style.transform = `translate(${from.x}px,${from.y}px)`; aim(); } }
      if (list.length) camera.updateMatrixWorld();
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i]; p.t += dt; p.last = p.at() || (p.kind === 'foe' ? null : p.last);
        if (!p.last || p.t > P.seconds) { list.splice(i, 1); drop(p); continue; }
        const { x, z, up = 1.1 } = p.last, y = groundY(x, z), a = Math.min(1, p.t * 6, (P.seconds - p.t) * 2.5), beat = (p.t * 1.1) % 1, big = p.last.size || 1;
        p.el.style.opacity = a.toFixed(2); put(p.el, x, y + up, z);
        p.ring.position.set(x, y + .06, z); p.ring.scale.setScalar(big * (.75 + beat * .7)); p.ring.material.opacity = a * .9 * (1 - beat * .85);
      }
    },
    clear() { for (const p of list.splice(0)) drop(p); this.cancel(); },
  };
}
