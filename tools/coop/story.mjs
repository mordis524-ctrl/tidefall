// STORY FOR TWO (switch storyMode): the host's difficulty counts for both, the friend sees it.   node tools/coop/story.mjs
import { openDuo, server } from './run.mjs';
let bad = 0; const ok = (n, y, m = '') => { if (!y) bad++; console.log((y ? 'ok    ' : 'WRONG ') + n, y ? '' : JSON.stringify(m).slice(0, 700)); };
const foes = async extra => {
  const d = await openDuo({ seed: 123, lag: 60, jitter: 30, ...extra });
  const r = await d.page.evaluate(async () => {
    await run(6, { bots: false }); const look = f => { const I = f.duo.I, d = f.document; f.tfMenus = null; return { tier: I.TIER(), foes: I.enemies.filter(e => !e.dead && e.nid).map(e => [e.nid, e.type, e.max, e.def.dmg, e.def.tier]).sort((a, b) => a[0] - b[0]),
      feed: [...d.querySelectorAll('.coFeed p')].map(p => p.textContent), corner: d.querySelector('.coFriend small').textContent }; };
    const o = { host: look(F.host), guest: look(F.guest) };
    for (const k of ['host', 'guest']) { const m = await new F[k].Function("return import('/js/menus.js')")(); m.openPause(); const row = F[k].document.querySelector('#pTier'); o[k].pause = row ? { text: row.innerText, can: [...row.querySelectorAll('button')].filter(b => !b.disabled).length } : null; }
    return o;
  });
  r.errors = [...new Set(d.errors)]; await d.close(); return r;
};
const N = await foes({ extra: '&new=storyMode', guestExtra: '&tier=hard' }), S = await foes({ extra: '&new=storyMode', hostExtra: '&tier=story' }), O = await foes({ hostExtra: '&tier=story' });
ok('Normal: both on Normal, whatever the friend’s own link says', N.host.tier === 'normal' && N.guest.tier === 'normal', N);
ok('Story by the host: both on Story', S.host.tier === 'story' && S.guest.tier === 'story', S);
const same = S.host.foes.filter(e => N.host.foes.some(n => n[0] === e[0] && n[1] === e[1])).map(e => [e, N.host.foes.find(n => n[0] === e[0])]);
ok('enemies hurt less than half as much and have less health', same.length && same.every(([s, n]) => s[3] < n[3] * .5 && s[2] < n[2] * .9), same);
ok('the friend’s browser has the very same numbers', JSON.stringify(S.host.foes.map(e => e.slice(2))) === JSON.stringify(S.guest.foes.map(e => e.slice(2))), [S.host.foes, S.guest.foes]);
ok('the friend is told, and sees it in the corner', S.guest.feed.some(t => t.includes('Mara plays on Story')) && S.guest.corner.includes('Story difficulty') && !N.guest.feed.some(t => t.includes('plays on')), S.guest);
ok('the pause menu says whose choice it is, and nobody changes it in a fight', S.guest.pause?.text.includes('Mara is hosting') && !S.guest.pause.can && !S.host.pause.can, [S.guest.pause, S.host.pause]);
ok('with the switch off there is no Story', O.host.tier === 'normal' && !O.host.pause && !O.guest.feed.some(t => t.includes('Story')), O);
ok('no page errors', ![N, S, O].some(x => x.errors.length), [N.errors, S.errors, O.errors]);
console.log(bad ? bad + ' wrong' : 'all good'); server.close(); process.exit(bad ? 1 : 0);
