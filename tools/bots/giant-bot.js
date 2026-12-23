// A bot that plays a Redmoon giant in fast time, for redmoon-giants-test.html: paste into the page (or page.evaluate) and call giantBot({ seconds, skill }).
// It walks out of warnings (`skill` = chance to notice one), hits whatever part is open, and says what happened. No drawing, no sound.
globalThis.giantBot = async ({ seconds = 240, skill = .85, dps = null, dt = 1 / 30 } = {}) => {
  const { G, st, player, enemies, game, giants, get } = tfGiants, { inside } = await import('/js/fx/giantFx.js'), g = get(), h = player.position; G.running = false; G.godMode = false;
  const hit = st.dmg * (1 + st.crit * .8), beat = .8, log = [], acts = {}, seen = new WeakMap(); let t = 0, cool = 0, hurt = 0, last = st.hp, name = '', deaths = 0, open = 0, inReach = 0, big = 0, jump = 0; const speed = 6.5;
  while (t < seconds && g.state !== 'remains') {
    t += dt; const hp0 = st.hp; game.updateEnemies(dt); giants.update(dt); G.t += dt; st.invuln = 0; if (st.jump) { jump -= dt; if (jump <= 0) st.jump = null; }
    const lost = Math.max(0, hp0 - st.hp); if (lost) { hurt += lost; big = Math.max(big, lost); log.push([+t.toFixed(1), g.act?.name, Math.round(lost)]); } if (st.hp <= 0) { deaths++; st.hp = st.maxHp; st.dead = false; } st.hp = Math.min(st.maxHp, st.hp + st.regen * dt);
    if (g.act?.name && g.act.name !== name) { name = g.act.name; } acts[name] = +((acts[name] || 0) + dt).toFixed(2); if (g.e.exposed > 0) open += dt;
    // out of the way
    let mx = 0, mz = 0; const flee = g.marks.live.filter(m => m.share && (seen.get(m) ?? (seen.set(m, Math.random() < skill), seen.get(m))) && m.age > .22 && inside(m, h.x, h.z, .5));
    for (const m of flee) { if (m.jump && m.wind - m.age < .16 && !st.jump) { st.jump = { t: 0 }; jump = .4; } if (m.shape === 'field') { mx += (m.x - h.x) * 3; mz += (m.z - h.z) * 3; } else { let dx = h.x - m.x, dz = h.z - m.z; if (m.shape === 'cone') { dx += Math.cos(m.face) * 3; dz -= Math.sin(m.face) * 3; } const d = Math.hypot(dx, dz) || 1; mx += dx / d; mz += dz / d; } }
    const lane = g.marks.live.find(m => m.shape === 'lane' && (seen.get(m) ?? (seen.set(m, Math.random() < skill), seen.get(m))) && inside(m, h.x, h.z, .5)); if (lane) { const sd = (h.x - lane.x) * Math.cos(lane.face) - (h.z - lane.z) * Math.sin(lane.face) >= 0 ? 1 : -1; mx = Math.cos(lane.face) * sd; mz = -Math.sin(lane.face) * sd; }
    const safe = g.marks.live.filter(m => m.shape === 'safe' && m.age > .5).sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z))[0]; let hide = false; if (safe && (seen.get(safe) ?? (seen.set(safe, Math.random() < skill), seen.get(safe)))) { hide = true; mx = safe.x - h.x; mz = safe.z - h.z; if (Math.hypot(mx, mz) < .8) mx = mz = 0; }
    // to work
    let best = null, bd = 1e9; for (const p of enemies) if (p.giantPart && p.spawn >= .999 && !p.dead && g.parts.find(q => q.p === p)) { const d = Math.hypot(p.g.position.x - h.x, p.g.position.z - h.z) - (p.giantPart === 'face' || p.giantPart === 'tap' ? 3 : 0); const on = p.live ?? true; if (on && d < bd) { bd = d; best = p; } }
    const wait = !lane && !mx && !mz && best && g.marks.live.some(m => m.shape === 'lane' && inside(m, h.x + Math.sign(best.g.position.x - h.x) * .5, h.z + Math.sign(best.g.position.z - h.z) * .5, .5));
    if (!hide && !wait && !mx && !mz && best) { const dx = best.g.position.x - h.x, dz = best.g.position.z - h.z, d = Math.hypot(dx, dz), reach = 1.2 + .45 * best.def.size; if (d > reach) { mx = dx; mz = dz; } else { inReach += dt; cool -= dt; if (cool <= 0) { cool = beat; best.hp -= dps ? dps * beat : hit * (.9 + Math.random() * .2) * 1.35; } } }
    const l = Math.hypot(mx, mz); if (l > .01) { const x = h.x + mx / l * speed * dt, z = h.z + mz / l * speed * dt; if (tfGiants.canStand(x, z)) { h.x = x; h.z = z; } }
    if (g.state === 'asleep' && t > 1 && best) best.hp -= 10;
  }
  return { state: g.state, seconds: Math.round(t), left: +(g.hp / g.spec.hp).toFixed(2), phase: g.phase, hurt: Math.round(hurt), asLives: +(hurt / st.maxHp).toFixed(2), deaths, biggest: Math.round(big), maxHp: st.maxHp, openFor: Math.round(open), inReach: Math.round(inReach), acts, log: log.slice(0, 40) };
};
