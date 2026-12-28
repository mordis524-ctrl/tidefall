// WHAT PEOPLE SAY IN PASSING: a few words over a head, never more than two at once, gone by themselves. For any town.
//   const says = createBubbles({ camera })      says.say(id, text, () => [x, y, z], { long, hush })      says.update(dt, hidden)      says.busy(id)
import * as THREE from 'three';
const MOST = 2, css = document.createElement('style');
css.textContent = `.townSay{position:fixed;left:0;top:0;z-index:9;max-width:min(24em,38vw);padding:.42em .85em .5em;border-radius:1.1em;pointer-events:none;color:#f6fbff;font-size:var(--t,20px);line-height:1.28;text-align:center;text-wrap:balance;
background:linear-gradient(180deg,#143f5ee8,#0a1f44ee);box-shadow:0 0 0 2px #8fe6de55,0 6px 18px #04102088;opacity:0;transition:opacity .22s;will-change:transform}.townSay.on{opacity:1}.townSay::after{content:'';position:absolute;left:50%;bottom:-.42em;width:.8em;height:.8em;margin-left:-.4em;background:#0a1f44;transform:rotate(45deg);border-radius:.15em}
.townSay.warm{box-shadow:0 0 0 2px #ffd59a77,0 6px 18px #04102088}.townSay.cold{box-shadow:0 0 0 2px #a9b4d466,0 6px 18px #04102088}`;
document.head.append(css);
export function createBubbles({ camera }) {
  const live = new Map(), v = new THREE.Vector3();
  function drop(b) { b.t = Math.min(b.t, .01); }
  return {
    get size() { return live.size; }, busy: id => live.has(id),
    say(id, text, spot, { long, mood = '', loud = false } = {}) {
      if (live.has(id)) { live.get(id).el.remove(); live.delete(id); } const open = [...live.values()].filter(b => b.t > .01); if (open.length >= MOST) { if (!loud) return false; drop(open.sort((a, b) => a.t - b.t)[0]); }
      const el = document.createElement('div'); el.className = 'townSay ' + mood; el.textContent = text; document.body.append(el); live.set(id, { el, spot, t: long || Math.min(6.5, 1.7 + text.length * .055), id, far: false }); return true;
    },
    hush(id) { if (id === undefined) for (const b of live.values()) drop(b); else if (live.has(id)) drop(live.get(id)); },
    update(dt, hidden) {
      const boxes = []; for (const [id, b] of live) {
        b.t -= dt; const p = b.spot(); if (b.t < -.3 || !p) { b.el.remove(); live.delete(id); continue; }
        v.set(...p).project(camera); const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight, seen = v.z < 1 && x > -40 && x < innerWidth + 40 && y > 0 && y < innerHeight + 60; b.el.classList.toggle('on', b.t > 0 && seen && !hidden); if (!seen) continue;
        const w = b.w ||= b.el.offsetWidth, h = b.h ||= b.el.offsetHeight; let X = Math.max(12, Math.min(innerWidth - w - 12, x - w / 2)), Y = Math.max(70, y - h - 14); for (const o of boxes) if (X < o[0] + o[2] && X + w > o[0] && Y < o[1] + o[3] && Y + h > o[1]) Y = o[1] - h - 10; boxes.push([X, Y, w, h]); b.el.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`;
      }
    },
  };
}
