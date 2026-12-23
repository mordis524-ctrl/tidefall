// node drive.mjs <out dir> <query> "cmd;;cmd" [w h]   commands: s:N steps undrawn, d:N drawn, shot:name, js:expr, until:expr, crop:name:x,y,w,h
import { open } from '/home/claude/work/harness.mjs';
const [, , out, q, cmds, w = 1600, h = 900] = process.argv, g = await open('/home/claude/tf-job14', q, { w: +w, h: +h, seed: +(process.env.SEED || 1) });
try {
  console.log('load', await g.load(90));
  for (const c of cmds.split(';;')) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
    if (k === 's') await g.step(+v, false); else if (k === 'd') await g.step(+v, true);
    else if (k === 'js') { const r = await g.p.evaluate(v); if (r !== undefined) console.log(v.slice(0, 60), '=>', JSON.stringify(r)); }
    else if (k === 'until') { let n = 0; while (!(await g.p.evaluate(v)) && n++ < 400) await g.step(1, false); if (n >= 400) console.log('NEVER', v); }
    else if (k === 'shot') { const r = (await g.step(2, true)).at(-1); await g.p.screenshot({ path: `${out}/${v}.jpg`, type: 'jpeg', quality: 90 }); console.log('shot', v, r.slice(0, 2).join(' ')); }
    else if (k === 'crop') { const [n, b] = v.split(':'), [x, y, ww, hh] = b.split(',').map(Number); await g.step(1, true); await g.p.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 92, clip: { x, y, width: ww, height: hh } }); }
  }
} catch (e) { console.log('FAIL', e.message.slice(0, 600)); await g.p.screenshot({ path: `${out}/fail.jpg`, type: 'jpeg' }).catch(() => {}); }
console.log('errors', [...new Set(g.errs)].filter(e => !/value of undefined/.test(e)).slice(0, 10).join('\n')); await g.close();
