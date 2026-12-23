// co-op with the big title in both windows: both see it, and the fight starts only after both are gone.   node t4.mjs   (BOT_MODULES and BOT_CHROME as for tools/coop)
import fs from 'node:fs'; import { openDuo, server } from '../../../tools/coop/run.mjs';
const OUT = process.env.OUT || '/home/claude/work/job7/shots'; fs.mkdirSync(OUT, { recursive: true });
const tries = { 'both with &title=1': '&title=1' };
for (const [name, extra] of Object.entries(tries)) {
  const d = await openDuo({ seed: 123, lag: 60, jitter: 30, w: 640, h: 360, extra }), P = d.page;      // openDuo itself runs until both are in the game, so what happened is written down by a watcher in the page
  const log = await P.evaluate(() => ({ now: Object.fromEntries(Object.entries(F).map(([k, f]) => [k, { title: f.tfZoneTitle?.state(), live: f.duo.coop.live }])), log: Object.fromEntries(Object.entries(F).map(([k, f]) => [k, f.__titles])) }));
  console.log(name, JSON.stringify(log.now)); await P.screenshot({ path: `${OUT}/coop_title.png` });
  const r = await P.evaluate(async () => { const seen = []; let last = ''; await run(14, { bots: false, every: (a, b, t) => { const s = Object.entries(F).map(([k, f]) => k + ' ' + (f.tfZoneTitle.state()?.kind || '-') + ' ' + (f.tfZoneTitle.state()?.state || 'gone') + (f.duo.coop.live ? ' LIVE' : '')).join(' | '); if (s !== last) { last = s; seen.push(t.toFixed(2) + ': ' + s); } } }); return seen; });
  console.log(r.join('\n')); console.log('enemies', JSON.stringify(await P.evaluate(() => Object.entries(F).map(([k, f]) => [k, f.duo.I.enemies.length])))); console.log('errors', d.errors.length ? d.errors.slice(0, 4).join('\n') : 'none'); await d.close();
}
server.close(); process.exit(0);
