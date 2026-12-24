// THE GATE FOR TWO (coopTown): one of the two wants to go somewhere, both are asked, and only when both said yes do they go, together.
// The host's browser counts down and says when. js/game/coopGame.js makes it and passes on what the friend's browser says: gate(what, ...).
//   gate.ask(zone)     one of us stands in the portal, or pressed the button        gate.on     the question is on the screen
import { READY } from '../data/ready.js';
import { createReady, wordsFor } from '../ui/ready.js';
import { coop } from './state.js';

export function createGate({ sfx, say, hold, leave }) {
  const win = createReady({ sfx }); let S = null;   // S = { zone, me, they, mine: we asked, left, count }
  const friend = () => coop.friend?.name || coop.friendName || 'Your friend', fill = t => t.replaceAll('{friend}', friend()).replace('{code}', coop.code);
  function draw() {
    if (!S) return; const W = wordsFor(S.zone), alone = !coop.friend, counting = S.count >= 0;
    win.show({ title: W.title, text: fill(alone ? READY.alone : S.mine ? W.asks : W.asked), people: alone ? [] : [{ name: coop.name, ok: S.me }, { name: friend(), ok: S.they }],
      count: counting ? S.count : null, yes: S.me ? null : yes, no: S.count === 0 ? null : no, labels: { no: counting || S.me ? READY.stop : READY.no } });
  }
  function open(zone, mine) { S = { zone, me: false, they: false, mine, left: READY.wait, count: -1 }; hold(true); draw(); }
  function close(text) { if (!S) return; S = null; win.close(); hold(false); if (text) say(fill(text)); }
  function yes() { if (!S || S.me) return; S.me = true; coop.tell('gate', 'yes'); start(); draw(); }
  function no() { if (!S || S.count === 0) return; const was = S.me || S.count >= 0; coop.tell('gate', 'no', was); close(READY.youNo); }
  function start() { if (coop.host && S.me && (S.they || !coop.friend) && S.count < 0) { S.count = READY.count; coop.tell('gate', 'count', S.count); } }
  return {
    get on() { return !!S; }, window: win, state: () => S && { ...S, window: win.state() },
    ask(zone) {
      if (S || coop.moving || !coop.live) return false;
      if (coop.guest && !coop.friend) { say(READY.hostGone); return false; }
      open(zone, true); coop.tell('gate', 'ask', zone); return true;
    },
    hear(what, a, b) {
      if (what === 'go') { S = null; win.close(); leave(a, b); return; }
      if (what === 'ask') { if (!S) open(a, false); else if (S.zone !== a && coop.guest) { S.zone = a; S.mine = false; S.me = false; draw(); } return; }   // both asked at once: the host's question counts
      if (!S) return;
      if (what === 'yes') { S.they = true; start(); } else if (what === 'no') { close(a ? READY.stopped : READY.friendNo); return; } else if (what === 'late') { close(READY.late); return; } else if (what === 'count') S.count = a;
      draw();
    },
    lost() { if (!S) return; if (coop.guest || !S.mine) close(); else { S.they = false; if (S.count > 0 || S.me) { S.count = -1; S.me = false; } draw(); } },   // the friend is gone: nobody is dragged along; the host may still go in alone
    update(dt) {
      if (!S) return;
      if (S.count > 0) { S.count = Math.max(0, S.count - dt); if (S.count === 0 && coop.host) { const zone = S.zone, seed = Math.floor(Math.random() * 1e9); coop.tell('gate', 'go', zone, seed); draw(); S = null; win.close(); leave(zone, seed); return; } }
      else if (S.count < 0 && coop.host && coop.friend && (S.left -= dt) <= 0) { coop.tell('gate', 'late'); close(READY.late); return; }
      draw();
    },
  };
}
