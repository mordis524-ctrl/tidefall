// WHAT EACH ROOM OF THE DROWNED KEEP DOES (the map: js/data/dungeons/drownedKeep.js, the director: js/runs/mapDirector.js).
//   host(dt, S, heroes)   the host decides: who turned the wheel, which rope was pulled... It only writes S.flags
//   flag(name, value, quiet)   both browsers: a flag changed. quiet = it was already so when this browser started looking
//   frame(dt, t, S)       both browsers, every frame: water that climbs, bells that hum
// Everything is done by standing at a thing, so the friend needs no messages of their own: the host sees where both heroes stand.
const hyp = Math.hypot;
function order(seed, n) { const a = [...Array(n).keys()]; let s = (seed * 2654435761) >>> 0; for (let i = n - 1; i > 0; i--) { s = (Math.imul(s ^ (s >>> 15), 2246822519) + 1) >>> 0; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

export function keepRules(D, looks, seed) {
  const { map: M, layout: L, hooks, by, say, tide } = D, K = M.lock, R = M.ropes, C = M.coat, B = M.bells, H = M.coin;
  const at = (id, [dx, dz]) => ({ x: by[id].c[0] + dx, z: by[id].c[1] + dz }), near = (h, p, d) => hyp(h.x - p.x, h.z - p.z) < d;
  const wheel = at('lock', [0, 0]), coat = at('drying', C.at), hand = at('unpaid', H.at), bells = B.spots.map(p => at('chapel', p)), sand = B.beach.map(p => at('beach', p)), piles = M.piles.map(p => at('unpaid', p));
  const ropes = Array.from({ length: R.count }, (_, k) => { const a = (k + .5) / R.count * 6.2832; return { k, x: by.ropes.c[0] + Math.sin(a) * R.ring, z: by.ropes.c[1] + Math.cos(a) * R.ring }; });
  const wet = new Set(order(seed + R.order, R.count).slice(0, R.right)), tune = order(seed + 3, 3), pilesOf = piles.length;
  const door = L.gates.find(g => g.path.id === 'final');
  let rung = 0, echoT = 0, echo = -1, stay = 0;
  let hold = {}, turnT = 0, washT = 0, west = K.empty, east = K.empty, up = -.3, humT = 4, hum = -1, seqT = 0, hintT = 0; const onBell = new Set();
  // stood next to a thing for `sec` seconds?
  const stood = (key, heroes, p, d, sec, dt) => { hold[key] = heroes.some(h => near(h, p, d)) ? (hold[key] || 0) + dt : 0; return hold[key] >= sec; };
  const bellsDone = S => !!S.open.altar, right = S => [...wet].filter(k => S.flags['rope:' + k]).length;
  // three coats that aren't empty: until they jump, all anybody sees is a coat
  const hung = by.drying.def.groups[0].spots.map(p => at('drying', p)), hide = S => { for (const e of hooks.foes()) if (e.type === 'sailor') { const k = hung.findIndex(p => Math.abs(e.g.position.x - p.x) < .2 && Math.abs(e.g.position.z - p.z) < .2); if (k >= 0) { e.hung = true; e.g.visible = !!S.flags['sprung:' + k]; } else if (e.hung) { e.hung = false; e.g.visible = true; } } };
  looks?.build?.({ hung, wheel, coat, hand, bells, sand, piles, ropes, wet, door });

  function host(dt, S, heroes) {
    const F = S.flags;
    // the stair on the Causeway: open at low water, and always for somebody who is down there
    const below = heroes.some(h => { const p = L.pathAt(h.x, h.z), r = L.roomAt(h.x, h.z); return r?.id === 'pocket' || (!r && p?.id === 'stair'); });
    F.stair = S.tide !== 'high' || below ? 1 : 0;
    // The Lock: the wheel, and what the water does
    if ((turnT -= dt) <= 0 && stood('wheel', heroes, wheel, K.reach, K.turn, dt)) { F.wheel = F.wheel ? 0 : 1; turnT = K.rest; hold.wheel = 0; }
    washT -= dt; const beat = washT <= 0; if (beat) washT = K.wash.every;
    for (const e of hooks.foes()) {
      if (e.dead || e.place !== by.lock.i || e.spawn < 1) continue; const p = e.g.position, deep = level(by.lock, p.x, p.z) - L.floorAt(p.x, p.z);
      if (e.type === 'crab') { if (deep < 0 && L.floorAt(p.x, p.z) < .3) { e.hold = .2; e.stranded = true; } else e.stranded = false; }
      else if (beat && deep > .2 && S.st[by.lock.i] === 'active') { hooks.splash(p.x, p.z); hooks.damage(e, e.max * K.wash.share); }
    }
    // Eleven Ropes
    if (S.st[by.ropes.i] === 'active') {
      hintT += dt; if (hintT > R.hint) F.drip = 1;
      for (const r of ropes) if (!F['rope:' + r.k] && stood('rope' + r.k, heroes, r, R.reach, R.pull, dt)) F['rope:' + r.k] = 1;
    }
    // a coat that fits
    if (!F.coat && stood('coat', heroes, coat, C.reach, C.seconds, dt)) F.coat = 1;
    // three bells
    if (!bellsDone(S)) {
      // a bell rings when somebody comes to it (not again while they stand there). The first bell of the tune always starts it anew
      seqT -= dt; bells.forEach((p, k) => {
        if (!heroes.some(h => near(h, p, B.reach))) { onBell.delete(k); return; } if (onBell.has(k) || seqT > 0) return; onBell.add(k); let s = [...(F.seq || []), k];
        if (s[s.length - 1] !== tune[s.length - 1]) { F.wrong = (F.wrong || 0) + 1; s = k === tune[0] ? [k] : []; if (!s.length) seqT = B.quiet; }
        F.seq = s; F.rang = [k, s.length + (F.wrong || 0) * 4]; if (s.length === 3) S.open.altar = 1;
      });
    }
    // the coins, and the one you leave
    piles.forEach((p, k) => { if (!F['pile:' + k] && heroes.some(h => near(h, p, .95))) F['pile:' + k] = 1; });
    if (!F.coin && hooks.gold() > 0 && stood('coin', heroes, hand, H.reach, H.seconds, dt)) F.coin = 1;
    // the great door: it opens to the last fight, or (nobody behind it yet) it stays shut and the way home opens
    if (F.mini && S.st[by.unpaid.i] === 'cleared' && D.last()) S.open.final = 1;
    else if (!F.home && S.st[by.unpaid.i] === 'cleared' && F.mini && heroes.some(h => near(h, door, 7))) F.home = 1;
  }

  function flag(name, v, quiet) {
    const [what, n] = name.split(':'); looks?.flag?.(name, v, quiet); if (what === 'coin') hooks.coin(!!v); if (quiet) { if (what === 'mini' && v) hooks.bossChest(...bossSpot()); if (what === 'home' && v) hooks.home(...homeSpot()); return; }
    if (what === 'wheel') { hooks.sfx('gateOpen'); hooks.sfx('wave'); hooks.toast(say.wheel); }
    else if (what === 'rope') { if (wet.has(+n)) { up = -.3; hooks.sfx('seaPull'); bell(.8); hooks.toast(say.rope); } else { hooks.sfx('uiNo|block'); hooks.toast(say.wrong); } }
    else if (what === 'drip') hooks.toast(say.drip);
    else if (what === 'coat') { hooks.dye(C.dye, say.coat); hooks.secret('coat'); }
    else if (what === 'rang') bell(.7); else if (what === 'wrong' && v) hooks.toast(say.bellsWrong);
    else if (what === 'pile') hooks.pile(piles[+n].x, piles[+n].z);
    else if (what === 'coin') { hooks.sfx('coinNew|coin'); if (near(D.me(), hand, H.reach + .6)) hooks.pay(1); hooks.toast(say.coin); }
    else if (what === 'mini') { bell(1); hooks.toast(say.mini); hooks.potions(0, 4); setTimeout(() => hooks.toast(say.barred), 2600); hooks.bossChest(...bossSpot()); }
    else if (what === 'home') { hooks.toast(say.home); hooks.home(...homeSpot()); }
  }
  const bossSpot = () => { const p = at('unpaid', by.unpaid.def.bossChest); return [p.x, p.z]; }, homeSpot = () => { const c = by.cross.c; return [c[0] + 5.6, c[1] - 4.4]; };
  // the far bell: louder the deeper you are
  function bell(volume) { hooks.sfx('markBell', { volume }); }
  function onTide(now) {
    if (now === 'warn') { const k = D.S.cur / 10; bell(.35 + .65 * k); looks?.hum?.(); if (L.roomAt(D.me().x, D.me().z)?.id !== 'drying') { if (++rung <= M.tide.tells) hooks.toast(say.warn); } D.looks.toll(D.me()); }
    if (now === 'high') { hooks.sfx('wave'); if (rung === 1) hooks.toast(say.first); } if (now === 'low' && L.roomAt(D.me().x, D.me().z)?.id === 'causeway') hooks.toast(say.stair);
  }

  // the water inside a room that has its own (see `dry` in the map)
  function level(r, x) { return r.id === 'lock' ? (x < r.c[0] ? west : east) : r.id === 'ropes' ? up : -9; }
  function frame(dt, t, S) {
    const go = (v, to, s) => v + Math.sign(to - v) * Math.min(Math.abs(to - v), dt * s), speed = (K.full - K.empty) / K.moves;
    west = go(west, S.flags.wheel ? K.empty : K.full, speed); east = go(east, S.flags.wheel ? K.full : K.empty, speed);
    const busy = S.st[by.ropes.i] === 'active' && right(S) < R.right; up = busy ? Math.min(R.top, up + dt * (R.top + .3) / R.climbs) : go(up, -.4, .35);
    hide(S);
    // the bells in the sand hum their tune (the order that opens the altar)
    const h = D.me(); if (hyp(h.x - by.beach.c[0], h.z - by.beach.c[1]) < 13) { if ((humT -= dt) <= 0) { hum++; if (hum > 2) { hum = -1; humT = B.every; } else { humT = .9; looks?.ring?.('sand', tune[hum]); bell(.3 + .1 * hum); if (!hum) hooks.toast(say.hum); } } }
    // nobody has the tune of the chapel after a while: its bells play it, very softly
    if (L.roomAt(h.x, h.z)?.id === 'chapel' && !bellsDone(S)) { stay += dt; if (stay > B.echo && !bells.some(p => near(h, p, 2.6)) && (echoT -= dt) <= 0) { if (++echo > 2) { echo = -1; echoT = B.every * .7; } else { if (!echo) hooks.toast(say.echo); echoT = .9; looks?.ring?.('bells', tune[echo]); bell(.16 + .05 * echo); } } }
    looks?.frame?.(dt, t, S, { west, east, up, right: right(S) });
  }
  // how fast a hero moves: slower in deep water, unless it is the Captain's own flood (he slows you himself, but not on the table)
  function moveScale(p) {
    if (hooks.flooded()) return L.floorAt(p.x, p.z) > .35 ? 1 / Math.max(.2, hooks.slow()) : 1;
    return tide.deep(p.x, p.z) >= M.tide.wades ? M.tide.slow : 1;
  }
  // a look-out stone: the camera leans toward something worth seeing. Returns [dx, dz] for the camera
  function look(p) { for (const r of L.rooms) { const q = r.def.look; if (q && near(p, { x: r.c[0] + q.at[0], z: r.c[1] + q.at[1] }, q.reach || 1.5)) return q.to; } return null; }
  const calm = () => { hold = {}; turnT = washT = seqT = hintT = 0; up = -.3; onBell.clear(); };
  return { host, flag, frame, tide: onTide, level, moveScale, look, sprung: k => { D.S.flags['sprung:' + k] = 1; }, shut: (id, S) => id === 'stair' && !S.flags.stair, reset(S) { calm(); rung = stay = echoT = 0; echo = -1; hooks.coin(!!S.flags.coin); S.flags.stair = 1; west = east = K.empty; humT = 4; hum = -1; looks?.reset?.(); },
    again(S) { calm(); hooks.coin(!!S.flags.coin); if (S.st[by.ropes.i] !== 'cleared') for (const k in S.flags) if (k.startsWith('rope:') || k === 'drip') delete S.flags[k]; looks?.reset?.(S); }, spots: { wheel, coat, hand, bells, sand, piles, ropes, wet, tune, door }, pilesOf };
}
