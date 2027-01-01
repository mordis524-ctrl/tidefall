// DANGER MARKS with the camera behind the hero (OPENCAM). From up there everybody in the picture was close and nothing stood in between. From here one looks across the
// whole land, and names are drawn on top of everything, so they shone through hills. This says how much of a name and its seal is seen: 0 = far away or behind a hill, 1 = there.
// With the old camera it answers 1 and touches nothing. Numbers: NEARBY in js/data/bossMarks.js.
import { NEW } from '../data/newLooks.js';
import { NEARBY as N } from '../data/bossMarks.js';

export function createSight({ G, camera, player, raise }) {
  const near = () => G.open;
  // does the ground rise above the line from the eye to (x, y, z)? The last steps before him don't count, he stands on that ground
  function hidden(x, y, z) {
    if (near()?.hidden) return !!near().hidden(x, y + (near().base || 0), z);          // a dungeon: its walls
    const H = near()?.H; if (!H?.groundAt) return false; const base = near().base || 0, ex = camera.position.x, ey = camera.position.y + base, ez = camera.position.z, dx = x - ex, dz = z - ez, L = Math.hypot(dx, dz); y += base;
    for (let d = 4; d < L - 2.5; d += d < 40 ? 2.5 : 5) { const k = d / L; if (H.groundAt(ex + dx * k, ez + dz * k) - N.hill > ey + (y - ey) * k) return true; } return false;
  }
  return {
    hidden,          // (x, y, z) in the picture's own heights. The names of drops ask too (js/game/hud.js)
    get bigger() { return near() ? N.bigger : 1; },
    // an ordinary enemy has no name to hang a seal on: it floats above his health bar
    plain(e) { if (!near() || e.lab || e.peace || !e.fg || !(e.def?.level > 0)) return null; return e.plainTag ??= { plain: true, visible: false, userData: {}, scale: { x: 0 }, position: { y: this.over(e) } }; },
    over: e => (e.def.tall ? e.def.tall * e.g.scale.x : e.fg?.position.y || 2) + (NEW.newScreens ? N.clear : N.over),          // how high over his feet the line with his level stands
    meant: e => near()?.fight?.locked === e || near()?.fight?.target === e,          // the one he is fighting or locked on
    of(e, tag, boss, dt) {
      if (!near()) return 1; const m = e.markSight ??= { now: 0, to: 0, ask: Math.random() * N.every, first: true }, p = e.g.position;
      if ((m.ask -= dt) <= 0) {
        m.ask = N.every; const [a, b] = tag.see || boss ? tag.see || N.boss : tag.plain ? N.plain : N.elite, d = Math.hypot(p.x - player.position.x, p.z - player.position.z);
        m.to = d > b ? 0 : hidden(p.x, p.y + raise(p.x, p.z) + tag.position.y * e.g.scale.x * .7, p.z) ? 0 : Math.min(1, (b - d) / (b - a)); if (m.first) { m.first = false; m.now = m.to; }
      }
      m.now += (m.to - m.now) * (1 - Math.exp(-dt * N.ease)); if (tag.material) { tag.userData.full ??= tag.material.opacity; tag.material.opacity = tag.userData.full * m.now; }
      return m.now;
    },
  };
}
