// GOOD EVENING: three members of Local 13 come up out of the floor behind three enemies, lean over, and say it.
import { back, bump, hash, mix, out3, sat, seg, smooth, spring } from '../paint.js';
export default K => {
  const C = K.F.colors, puddles = [0, 1, 2].map(() => K.mark(1.9, `float w = tex(p * .11 + vec2(t * .04, 0.)).r - .5, k = r / size; float edge = open * .9 + w * .2; float in_ = 1. - smoothstep(edge - .07, edge, k);
    float rings = pow(.5 + .5 * sin(r * 10. - t * 6. + w * 6.), 9.) * in_ * k; float rim = band(k, edge - .05, .035) * (.35 + .65 * smoothstep(-.6, .8, p.y / size));
    vec2 q = vec2(abs(p.x) - .3, (p.y + .1) / max(.05, eyes)); float eye = (1. - smoothstep(.10, .17, length(q * vec2(1., .72)))) * step(.04, eyes) * in_;
    return vec4(mainC * rim * .5 + hot * rings * .16 + hot * eye * 1.1 + mainC * in_ * .07, in_ * .93);`, { open: 0, eyes: 0 }));
  const rim = { color: '#8ff5dd', strength: .16, pulse: 1, lo: .75, hi: .95, rim: .22 }, bits = K.dots(150), who = [K.person('oswin', { scale: 1.5, tint: { glow: rim } }), K.person('doris', { scale: 1.45, tint: { glow: rim } }), K.person('agnes', { scale: 1.15, tint: { glow: rim } })];
  // Oswin put on a bow tie and a bowler for the occasion. Doris never goes anywhere without the cardigan. Agnes can't read the form without her glasses.
  who[0].carry(K.sculpt(s => { s.lathe(['#1d3550', '#33587a'], [0, 0, 0], [[.36, 0], [.38, .03], [.24, .05], [.24, .2], [.16, .3], [0, .33]]); s.cyl('#e0574f', [0, .08, 0], .247, .07, undefined, .247, 18); }), 'head', [0, .32, -.1]).rotation.x = -.4;
  who[0].carry(K.sculpt(s => { s.cone('#e0574f', [.13, 0, 0], .11, .2, [0, 0, 1.57]); s.cone('#e0574f', [-.13, 0, 0], .11, .2, [0, 0, -1.57]); s.ball('#ffd98a', [0, 0, .02], .06); }), 'spine', [0, .3, .3]);
  who[1].carry(K.sculpt(s => { for (const x of [-1, 1]) { s.ball(['#d8628c', '#ff9dbb'], [x * .2, 0, .02], [.19, .3, .22], [0, 0, x * .18]); s.ball('#ff9dbb', [x * .36, .13, 0], [.14, .13, .14]); } s.ball('#e8739b', [0, .02, -.1], [.3, .31, .18]); for (let i = 0; i < 3; i++) s.ball('#fff3d0', [.04, .16 - i * .15, .23], .035); }), 'spine', [0, .12, 0]);
  who[1].carry(K.sculpt(s => { s.ball(['#b9b2a8', '#efeae0'], [0, .12, -.1], [.21, .17, .2]); s.ball('#efeae0', [0, .3, -.14], .12); s.cyl('#ff9dbb', [.02, .3, -.14], .02, .42, [0, 0, 1.2]); }), 'head', [0, .16, 0]);
  who[2].carry(K.sculpt(s => { for (const x of [-1, 1]) { s.ring('#f2c566', [x * .13, 0, 0], .1, .022); s.ball('+#c8fff4', [x * .13, 0, -.01], [.085, .085, .012]); } s.cyl('#f2c566', [0, 0, 0], .016, .1, [0, 0, 1.57]); }), 'spine', [0, .72, .66]);
  const form = who[2].carry(K.sculpt(s => { s.box('#8a5a3a', [0, 0, 0], [.42, .56, .05]); s.box('#fff8e2', [0, -.02, .035], [.36, .46, .02]); for (let i = 0; i < 5; i++) s.box('#5a7a88', [-.02, .13 - i * .075, .05], [.24 - (i % 2) * .07, .018, .01]); s.box('#f2c566', [0, .26, .045], [.14, .07, .04]); }), 'L', [.05, .16, .18]);
  let at = [], said = [], told = false, sweat = 0;
  return {
    start(c) {
      const h = K.hero(); at = [0, 1, 2].map(i => { const e = c.foes[i]; if (!e) { const a = c.a + [2.2, -2.2, 3.1][i]; return { x: h.x + Math.sin(a) * 2.4, z: h.z + Math.cos(a) * 2.4, face: a + Math.PI, big: 1 }; }
        const x = e.g.position.x - c.x, z = e.g.position.z - c.z, a = Math.atan2(x - h.x, z - h.z), far = .7 + .45 * (e.def.size || 1), p = c.env.floor(c.x + x + Math.sin(a) * far, c.z + z + Math.cos(a) * far, c.x + x, c.z + z); return { x: p.x - c.x, z: p.z - c.z, face: a + Math.PI, e }; });
      // they turn on their heel and go sideways, not through you
      c.from = c.foes.map((e, i) => { const a = Math.atan2(e.g.position.x - c.x, e.g.position.z - c.z) + (i % 2 ? 1.15 : -1.15) * (i === 1 && c.foes.length > 2 ? .4 : 1); return { x: e.g.position.x - Math.sin(a), z: e.g.position.z - Math.cos(a) }; });
      who.forEach((p, i) => { p.g.position.set(at[i].x, -4, at[i].z); p.g.rotation.y = at[i].face; p.g.visible = true; p.play('idle'); p.pose({}); }); said = []; told = false; K.sfx('hush');
    },
    update(t, dt, c) {
      const B = c.B, h = K.hero(), dark = seg(t, 0, .3) * (1 - seg(t, B.blow + .9, B.blow + 1.7)), end = c.f.seconds; if (t < .05) K.sfx('hush'); if (t >= B.seep && !said.s) { said.s = 1; K.sfx('seep'); }
      K.dusk(.74 * dark, [{ x: h.x, z: h.z, r: 1.5, k: .7 }, ...at.map((p, i) => ({ x: p.x, z: p.z, y: 1.3, r: mix(.3, 2.6, seg(t, B.seep + i * .1, B.up + .3)), k: .95 }))]);
      const m = at.reduce((s, p) => [s[0] + p.x / 3, s[1] + p.z / 3], [0, 0]); if (t < B.blow + 1.4) K.look(m[0], m[1], t < B.blow ? mix(1, 1.1, smooth(t / B.blow)) : 1.05, .45); else if (t < B.leave) K.look(at[0].x, at[0].z, 1.04, .25);
      who.forEach((p, i) => {
        const a = at[i], late = i * .09, up = back(seg(t, B.up + late, B.up + .42 + late), 1.4), go = seg(t, B.leave + i * .12, B.leave + .55 + i * .12), loom = seg(t, B.up + .3, B.blow - .05), boo = t - B.blow;
        const open = out3(seg(t, B.seep + late, B.up + .1)) * (1 - seg(t, end - .5, end - .05)), P = puddles[i]; P.position.x = a.x; P.position.z = a.z; P.u.open.value = open * .92; P.u.eyes.value = seg(t, B.seep + .12 + late, B.seep + .2 + late) * (1 - seg(t, B.up - .02 + late, B.up + .06 + late)) * (Math.abs(t - B.seep - .24) < .03 ? .15 : 1); P.at(t + i * 3, K.fade * sat(open * 3));
        const jump = i === 0 && t > B.line ? Math.abs(Math.sin((t - B.line) * 8)) * .34 * (1 - seg(t, B.line + .9, B.line + 1.4)) : 0;
        p.g.position.set(a.x, mix(-p.tall * 1.25, 0, up) * 1 - out3(go) * p.tall * 1.3 * go + jump, a.z); p.g.visible = t > B.up + late - .02 && go < 1; { const d = Math.atan2(Math.sin(-a.face), Math.cos(-a.face)); p.g.rotation.y = a.face + d * .85 * smooth(seg(t, B.blow + .55 + late, B.blow + .95 + late)); }   // then they turn to the people in the good seats
        const pop = 1 + .16 * (boo > 0 ? bump(boo / .22) : 0) - .07 * bump(seg(t, B.blow - .22, B.blow)); p.g.scale.set(2 - pop, pop, 2 - pop);
        // arms up like a proper haunting; afterwards they remember their manners
        const wide = 1.05 + .25 * Math.sin(t * 9 + i); let q = {}, spine = 0;
        if (t < B.blow) { q = { RA: [-.8, .5 * loom, .7], RF: [-.35, 1, .5], LA: [.8, .5 * loom, .7], LF: [.35, 1, .5] }; spine = .42 * loom; } else if (boo < .75) { q = { RA: [-wide, .9, .25], RF: [-.5, 1, .55], LA: [wide, .9, .25], LF: [.5, 1, .55] }; spine = .5; }
        else if (i === 0 && K.F.look === 'hand' && t < B.leave) q = { RA: [-.25, -.1, 1], RF: [-.1, .12, 1] }; else if (i === 0 && t < B.line + 1.4) q = { RA: [-.5, 1, .1], RF: [-.1, 1, .1], LA: [.5, 1, .1], LF: [.1, 1, .1] };
        else if (i === 1 && t < B.leave) { const s = .22 * Math.sin(t * 15); q = { RA: [-.4, -.1, .8], RF: [.7 + s, .5, .6], LA: [.4, -.1, .8], LF: [-.7 - s, .5, .6] }; } if (t > B.leave - .35 && i !== 2) q = { RA: [-.9, .8, .1], RF: [-.5 * Math.sin(t * 13), 1, .1] };
        p.pose({ ...q, spine: [spine, 0, 0], head: [(boo > .6 ? -.5 : spine * .3) + (i === 2 ? 0 : .1 * Math.sin(t * 3 + i)), 0, 0] }, boo > 0 && boo < .3 ? 40 : 14);
        if (t >= B.up + late && !said['u' + i]) { said['u' + i] = 1; K.sfx('pop'); for (let n = 0; n < 9; n++) { const q2 = n / 9 * 6.28; bits.add({ at: [a.x + Math.sin(q2) * .8, .1, a.z + Math.cos(q2) * .8], v: [Math.sin(q2) * 1.4, 2.6 + K.rand() * 1.6, Math.cos(q2) * 1.4], g: 9, life: .6, size: [.26, .1], color: C.hot, c2: C.main, shape: 'drop', glow: .35, face: 1 }); } }
        const say = B.blow - .1 + [i === 0 && c.f.answer ? .16 : 0, 0, .08][i]; if (t >= say && !said['e' + i]) { said['e' + i] = 1; const title = K.title || 'Good evening.'; K.say(i ? 'Good evening.' : title, { over: p, loud: i === 0, seconds: 1.05, side: [0, -40, 40][i] * 0 }); }
      });
      if (t >= B.blow && !said.b) { said.b = 1; K.sfx('evening'); K.sfx('scamper'); K.feel({ shake: .3, punch: .045, hold: .05, light: 60, color: '#8ffff0', flash: .05 * K.soft }, m[0], m[1]);
        at.forEach((a, i) => { for (let n = 0; n < 12; n++) { const q = n / 12 * 6.28 + i; bits.add({ at: [a.x + Math.sin(q) * .9, 2.1 + Math.cos(q) * .9, a.z + .3], v: [Math.sin(q) * 6, Math.cos(q) * 6, 0], drag: 5, life: .38, size: [.7, .4], color: C.hot, shape: 'streak', glow: .4, turn: q, alpha: .9 }); } }); }
      if (t >= B.blow) for (const e of c.foes) { if (!c.sway.alive(e)) continue; const x = e.g.position.x - c.x, z = e.g.position.z - c.z, y = 2.15 * (e.def.size || 1) + (e.lift || 0); if (!e.g.userData.fvBang || e.g.userData.fvBang !== c) { e.g.userData.fvBang = c; bits.add({ at: [x, y + .55, z], v: [0, .5, 0], drag: 2, life: 1, size: [.3, 1.25], color: [1, .93, .55], shape: 'bang', soft: .05 }); } }
      if (t > B.blow + .25 && (sweat -= dt) < 0) { sweat = .11; for (const e of c.foes) if (c.sway.alive(e) && c.sway.list.some(x => x.e === e && x.kind === 'run')) { const x = e.g.position.x - c.x, z = e.g.position.z - c.z, s = K.rand() < .5 ? -1 : 1; bits.add({ at: [x, 1.8, z], v: [s * 1.6, 2.2, .3], g: 8, life: .5, size: [.3, .2], color: [.75, .95, 1.1], shape: 'drop', turn: -s * .8 }); bits.add({ at: [x, .15, z], v: [0, .5, 0], life: .55, size: [.35, .95], color: [.62, .62, .78], shape: 'puff', alpha: .55 }); } }
      if (c.P.faint && c.foes[0] && c.sway.fallen.includes(c.foes[0]) && hash(Math.floor(t * 6)) > .3 && Math.floor(t * 6) !== said.f) { said.f = Math.floor(t * 6); const e = c.foes[0].g.position; bits.add({ at: [e.x - c.x + (K.rand() - .5) * .8, .9, e.z - c.z - .6], v: [0, .9, 0], life: .9, size: [.3, .5], color: [1, .93, .55], shape: 'spiral', spin: 4 }); }
      if (t >= B.line && !told) { told = true; K.say(c.f.line, { over: who[0], voice: 'oswin', seconds: Math.min(2.4, c.f.seconds - B.line - .3) }); }
    },
  };
};
