// WHO AN ENEMY GOES FOR WHILE TWO HEROES PLAY (switch `coopAggro`; numbers and the owner's rules: COOP.aggro in js/data/coop.js;
// why: docs/research/16-two-player-fights.md). Rules only, no looks and no engine: tools/coop/aggro.mjs plays them through without a browser.
//   normal enemies   the closest hero, but a pack splits up when both heroes are near
//   elites, rares    the closest at first, then whoever hurt them clearly more in the last seconds
//   bosses           take turns: they only choose between two strings of attacks, and never stay on one hero for long
// e.prey: false = the host's hero, true = the friend. Nobody changes his mind with his weapon up: a blow always lands on the hero it was shown to.
const far = (e, h) => Math.hypot(e.g.position.x - h.x, e.g.position.z - h.z);

export function createAggro(A) {
  const swap = e => { e.prey = !e.prey; e.held = 0; if (e.turn) e.turn.n = 0; };
  const sore = e => !!e.hurtBy && e.hurtBy[0] + e.hurtBy[1] >= e.max * A.grudge.from;   // somebody really hurt it lately
  // the hero who hurt it clearly more lately: false, true, or null = no clear answer
  function grudge(e) {
    const b = e.hurtBy; if (!sore(e)) return null;
    return b[0] > b[1] * A.grudge.more ? false : b[1] > b[0] * A.grudge.more ? true : null;
  }
  const busy = e => e.up > 0 || e.aim > 0 || e.act;

  function pack(e, H, foes) {
    const d = [far(e, H[0]), far(e, H[1])], c = +e.prey, o = 1 - c, closer = d[o] < d[c] * A.closer;
    const both = Math.hypot(H[0].x - H[1].x, H[0].z - H[1].z) < A.pack.near;
    if (!both) { if (closer) swap(e); return; }
    const on = [0, 0], cost = d[o] - d[c]; let cheaper = 0;   // cheaper = how many on the same hero have less of a detour to the other one
    for (const f of foes) {
      if (f.dead || f.calm || f.def.boss || f.elite || f.rare || f.prey === undefined) continue;
      const a = far(f, H[0]), b = far(f, H[1]); if (Math.min(a, b) > A.pack.near) continue;
      on[+f.prey]++; if (f !== e && +f.prey === c && (c ? a - b : b - a) < cost) cheaper++;
    }
    const n = on[0] + on[1], most = n < A.pack.from ? n : Math.ceil(n * A.pack.share);
    if (closer ? on[o] < most : on[c] > most && cheaper < on[c] - most && d[o] < A.pack.near) swap(e);
  }

  function elite(e, H) {
    const d = [far(e, H[0]), far(e, H[1])], c = +e.prey, o = 1 - c, who = grudge(e);
    if (e.held < A.grudge.hold) return;
    if (d[c] > A.grudge.reach && d[o] < d[c] * A.closer) swap(e);          // it won't be led around the room by somebody it can't catch
    else if (who === null) { if (!sore(e) && d[o] < d[c] * A.closer) swap(e); }
    else if (who !== e.prey && d[o] <= A.grudge.reach) swap(e);
  }

  // e.more = his string goes on after this move (js/boss/strings.js)
  function boss(e, H, dt) {
    const T = e.turn ??= { n: 0, open: false, aimed: false, idle: 0 };
    if (e.act) { T.open = true; T.idle = 0; if (!A.boss.shared[e.type]?.includes(e.act.kind)) T.aimed = true; return; }
    const d = [far(e, H[0]), far(e, H[1])], c = +e.prey, o = 1 - c;
    if (!T.open) { if ((T.idle += dt) > A.boss.patience && d[o] < d[c] * A.closer) { swap(e); T.idle = 0; } return; }   // he can't get to you: he takes the one he can reach
    if (e.more) return;
    T.open = false; T.idle = 0; if (T.aimed) { T.n++; T.aimed = false; } else return;
    const who = grudge(e);
    if (T.n >= A.boss.strings || (who === null ? d[c] > A.boss.near && d[o] < d[c] * A.closer : who !== e.prey)) swap(e);
  }

  return {
    // d of damage by the host's hero (friend = false) or the friend's
    blame(e, d, friend) { if (e.elite || e.rare || e.def.boss) (e.hurtBy ??= [0, 0])[+friend] += d; },
    // H = [the host's hero, the friend], both on their feet. dt = 0: only asks.
    think(e, H, foes, dt) {
      if (e.prey === undefined) { e.prey = far(e, H[1]) < far(e, H[0]); e.held = 0; }
      if (!dt) return e.prey;
      e.held = (e.held || 0) + dt; if (e.hurtBy) { const k = Math.exp(-dt / A.grudge.fades); e.hurtBy[0] *= k; e.hurtBy[1] *= k; }
      if (e.def.boss) boss(e, H, dt);
      else if ((e.preyT = (e.preyT || 0) - dt) <= 0 && !busy(e)) { e.preyT = A.every; if (e.elite || e.rare) elite(e, H); else pack(e, H, foes); }
      return e.prey;
    },
  };
}
