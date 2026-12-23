// SOMETHING IN YOUR HANDS: one way of holding things for the whole land (trunks, crates, a box of lettuce, the end of a rope).
// While the hero holds something he's slow and can't fight. Any ability or a click on an enemy throws it, the dodge key puts it down.
//   hands.take({ name:'trunk', mesh, slow:.55, onThrow(x, z), onDown(), throws:true, puts:true })     hands.held     hands.drop()
// The game asks: G.vale.hands(key, at) in js/game/heroMoves.js (true = the key was used up here), G.vale.pace() in js/game/heroUpdate.js.
import * as THREE from 'three';
export function createHands({ scene, player, st, sfx }) {
  let held = null, clock = 0; const flying = [], slows = new Map();
  const over = p => p.set(player.position.x + Math.sin(player.rotation.y) * .55, 1.15 + Math.sin(clock * 5) * .02, player.position.z + Math.cos(player.rotation.y) * .55);
  function take(o) { if (held) return false; held = { slow: .55, throws: true, puts: true, ...o }; if (held.mesh) { scene.add(held.mesh); over(held.mesh.position); } st.target = null; sfx('land'); return true; }
  function drop(quiet) { const h = held; if (!h) return null; held = null; if (h.mesh) { h.mesh.position.y = 0; if (h.keep) h.keep(h.mesh); else h.mesh.removeFromParent(); } if (!quiet) { sfx('land'); h.onDown?.(player.position.x, player.position.z); } return h; }
  function toss(x, z) {
    const h = held; if (!h) return; if (!h.throws) return; held = null; const p = player.position, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz) || 1, far = Math.min(8, Math.max(2.5, d)); player.rotation.y = Math.atan2(dx, dz);
    st.swing = .25; sfx('swing'); flying.push({ h, t: 0, long: .24 + far * .045, from: [p.x, p.z], to: [p.x + dx / d * far, p.z + dz / d * far] });
  }
  return {
    get held() { return held; }, take, drop, toss,
    key(k, at) { if (!held) return false; if (k === 'S' || k === 'Space') { if (held.puts) drop(); return true; } if (at) toss(at.x, at.z); else toss(player.position.x + Math.sin(player.rotation.y) * 6, player.position.z + Math.cos(player.rotation.y) * 6); return true; },
    slow(id, share, seconds = Infinity) { if (share) slows.set(id, { share, t: seconds }); else slows.delete(id); },
    pace() { let k = held ? held.slow : 1; for (const s of slows.values()) k *= 1 - s.share; return Math.max(.3, k); },
    update(dt) {
      clock += dt; for (const [id, s] of slows) if ((s.t -= dt) <= 0) slows.delete(id);
      if (held) { if (st.dead) drop(true); else { if (held.mesh) { over(held.mesh.position); held.mesh.rotation.y = player.rotation.y; } if (st.target && held.throws) { const g = st.target.g.position; st.target = null; toss(g.x, g.z); } else st.target = null; } }
      for (let i = flying.length - 1; i >= 0; i--) { const f = flying[i], m = f.h.mesh; f.t += dt; const k = Math.min(1, f.t / f.long), x = f.from[0] + (f.to[0] - f.from[0]) * k, z = f.from[1] + (f.to[1] - f.from[1]) * k; if (m) { m.position.set(x, 1.15 * (1 - k) + Math.sin(k * Math.PI) * 1.3, z); m.rotation.x += dt * 9; }
        if (f.h.hits?.(x, z) || k >= 1) { flying.splice(i, 1); m?.removeFromParent(); f.h.onThrow?.(x, z); } }
    },
    clear() { drop(true); slows.clear(); for (const f of flying.splice(0)) f.h.mesh?.removeFromParent(); },
  };
}
