// DEMO: plays the three short stories in the real game, from the first talk to the ending and the lines after the Captain, and takes pictures.
//   node tools/demo/play-stories.mjs <goodEnough|grandfather|quiet> <0|1 = which of the two big answers> <folder/prefix> [--shots all|few]
// It walks by jumping close and clicking the person, takes the answers named below, and prints every scene it saw.
import { open } from '../speed/harness.mjs';
const [, , story, side, out] = process.argv, k = +side, root = new URL('../..', import.meta.url).pathname, ALL = process.argv.includes('all');
const WANT = {   // words to look for in the answers, tried in this order; else the first one not taken yet
  goodEnough: ['What was Gert', 'Where did it come', 'Look at the line', 'Turn the top', 'Take the spoon', 'want to be told', k ? 'Say nothing' : 'Show her', 'Where do I find', 'Another time'],
  grandfather: ['Deal me in', 'middle one', 'other two', 'under the table', 'old man', 'Pull it', 'like it out', 'What do YOU', k ? 'turned his chair' : 'packed a bag', 'Point at', 'And if I', 'Another time'],
  quiet: ['Not one word', 'boots', 'Look around', 'Blow out', 'Keep quiet', k ? 'Whisper' : 'Go and get', 'What would June', k ? 'Keep it safe' : 'Say good night']
}[story], ID = { goodEnough: 'demo.goodEnough', grandfather: 'demo.grandfather', quiet: 'demo.quiet' }[story], FIRST = { goodEnough: 'demo.roz', grandfather: 'demo.merry', quiet: 'demo.harlan' }[story];
let hero = { id: 'demo1', name: 'Robin', cls: 'ranger', created: 1, played: 1, lvl: 2, titles: { v: 1, seen: { applebellGreen: 1, bellwake: 1 } } };
async function visit(zone, work) {
  const init = `if(!localStorage.getItem('__made')){localStorage.setItem('__made','1');localStorage.setItem('tf_demo_v1',${JSON.stringify(JSON.stringify({ version: 1, last: 'demo1', heroes: { demo1: { ...hero, zone } } }))});}`;
  const g = await open(root, `?demo&zone=${zone}&travel=demo1`, { w: 1280, h: 720, init }); g.p.on('response', r => { if (r.status() === 404) console.log('404', r.url()); }); await g.load(300);
  await g.p.evaluate(async () => { window.I = await import('/js/game/index.js'); I.G.godMode = true; });
  const shot = async n => { await g.step(2, true); await g.p.screenshot({ path: out + n + '.jpg', type: 'jpeg', quality: 86 }); };
  const at = (x, z) => g.p.evaluate(([x, z]) => { const p = I.player.position; C.camera.position.x += x - p.x; C.camera.position.z += z - p.z; p.set(x, p.y, z); I.st.target = null; I.G.moving = false; }, [x, z]);
  const state = () => g.p.evaluate(() => { const Q = I.G.demo.quests, s = Q.state(); return { on: Q.talk.on, talk: s.talk, q: s.quests, answers: Q.talk.on ? [...document.querySelectorAll('#qTalk .qAnswer .qWords')].map(e => e.textContent) : [], goal: Q.goal(), who: document.querySelector('#qTalk .qName')?.textContent, line: Q.talk.on ? [...document.querySelectorAll('.qHeard')].map(e => e.textContent).find(t => t) || '' : '', foes: I.enemies.filter(e => !e.dead && !e.calm).length }; });
  const talkTo = async id => { const [x, z] = await g.p.evaluate(id => I.G.demo.quests.where(id), id); await at(x + 1.4, z + 2.2); await g.step(40, false); await g.p.evaluate(id => I.G.demo.quests.talkTo(id), id); };
  const used = {};
  // through the talk that is open; a picture of every scene (or only those with answers)
  const talk = async name => {
    let seen = '', n = 0;
    for (let i = 0; i < 220; i++) {
      const s = await state(); if (process.argv.includes('-v')) console.log(JSON.stringify([s.on, s.talk, s.line])); if (!s.on) break; const sc = s.talk?.scene || 'words';
      if (s.answers.length) {
        if (sc !== seen) { await g.step(36, false); }
        const j = [...WANT.map(w => s.answers.findIndex((a, m) => a.includes(w) && !used[sc + a])).filter(x => x >= 0), s.answers.findIndex(a => !used[sc + a]), 0].find(x => x >= 0);
        if (ALL || /meet|house|lid$|ned\.why|cards\.last|quiet\.do|town|look|mile$|won|lost|none/.test(sc)) await shot(`${name}_${String(++n).padStart(2, '0')}_${sc}`);
        console.log(`  ${sc}: ${s.answers.join(' | ')}  => ${s.answers[j]}`); used[sc + s.answers[j]] = 1; await g.p.evaluate(j => I.G.demo.quests.talk.pick(j), j); await g.step(30, false); seen = sc;
      } else { if (s.line && s.line !== talk.last && (/said|both|say$|keep$|night|words|win|lost/.test(sc))) { talk.last = s.line; await g.step(50, false); await shot(`${name}_${String(++n).padStart(2, '0')}_${sc}`); console.log('  “' + s.line + '”'); } await g.p.evaluate(() => I.G.demo.quests.talk.next()); await g.step(4, false); }
      await g.p.waitForTimeout(10);
    }
    await g.step(50, false);
  };
  await work({ g, shot, at, state, talkTo, talk });
  hero = await g.p.evaluate(() => { I.heroSnapshot(); return JSON.parse(JSON.stringify(I.G.hero)); });
  const errs = [...new Set(g.errs)].filter(e => !/parameter 'color'/.test(e)); if (errs.length) console.log('ERRORS', errs.slice(0, 5).join('\n')); await g.close();
}
const step = () => { const r = hero.quests?.[ID]; return r ? r.out || r.step : 'new'; };
await visit('bellwake', async v => {
  await v.g.step(400, false); await v.talkTo(FIRST); await v.g.step(10, false); await v.talk('v1');
  for (let i = 2; i < 9; i++) {
    const s = await v.state(), r = s.q[ID]; console.log('step', r?.out || r?.step); if (!r || r.out) break; const goal = s.goal; if (!goal || r.step === 'town') break;
    if (goal.person) { const who = { back: 'demo.roz', ned: 'demo.ned', table: 'demo.merry', fetch: 'demo.harlan', after: 'demo.harlan' }[r.step]; await v.at(goal.at[0] + 2, goal.at[1] + 5); await v.g.step(150, false); await v.shot(`v${i}_0`); await v.talkTo(who); } else { await v.at(goal.at[0] + .2, goal.at[1] + .6); }
    await v.g.step(12, false); await v.talk('v' + i);
  }
  const here = { goodEnough: [6.6, -2], grandfather: [-73.5, 50.6], quiet: [12.1, 53.2] }[story]; await v.at(...here); await v.g.step(240, false); await v.shot('v_after');
});
console.log('after the Vale:', step(), JSON.stringify(hero.story.picks));
if (step() === 'town') await visit('applebellGreen', async v => { await v.talkTo({ goodEnough: 'demo.rozTown', grandfather: 'demo.merryTown' }[story]); await v.g.step(12, false); await v.talk('t1'); await v.g.step(120, false); await v.shot('t_after'); });
console.log('ending:', step());
hero.scaling ??= {}; hero.scaling.beaten = { ...hero.scaling.beaten, drownedKeep: ['normal'] };
const late = { goodEnough: ['applebellGreen', ['demo.rozTown', 'demo.gert', 'demo.gert']], grandfather: k ? ['bellwake', ['demo.otisHome', 'demo.ned']] : ['applebellGreen', ['demo.merryTown', 'demo.otisTown']], quiet: ['bellwake', ['demo.harlan', 'demo.pickle']] }[story];
await visit(late[0], async v => { let n = 0; await v.g.step(300, false); for (const id of late[1]) { await v.talkTo(id); await v.g.step(12, false); await v.talk('z' + ++n); } });
