// BIG PEOPLE IN THE TALKS OF A TOWN (switch `townTalk`; docs/NORTHLAND.md "The talking test"): every quest talk of a town or land, without touching one line of it. Nolan stands on the left, whoever talks to him on the right, two of them if two are talking.
// Nothing has to be recorded: the mouths go by the letters (textMouth.js), a recording wins as soon as there is one. Behind them one calm picture (js/quests/world.js `frame`, TALK.calm), and the small ones just stand there (js/town/town.js).
//   const big = createTownTalk({ scene, renderer, people, scenes, only })      people = the town's list, scenes = its talks, only = null or [scene ids]: a land that isn't moved over yet, except these      guests = { id: what CAST calls him }
//   big.ready()   big.waiting() until everybody was drawn once behind the loading screen      big.update(dt, talk.state, talk, hero's body)      quests.big = big
import { createTalkStage } from './index.js'; import { createFollow } from './follow.js'; import { createTextMouth } from './textMouth.js'; import { townsman } from '../../data/talkStage.js'; import { frameTime } from '../../graphics/frameTime.js'; import { wears } from '../../town/bodies.js'; import { LIPS, LIPS_FPS } from '../../data/lips.js'; import { wearNecklace } from '../../looks/necklace.js'; import { NEW } from '../../data/newLooks.js';
export function createTownTalk({ scene, renderer, people, scenes, only = null, cast = {} }) {
  const stage = createTalkStage({ renderer, scene }), book = new Map(scenes.filter(s => !only || only.includes(s.id)).map(s => [s.id, s])), folk = new Map(people.map(p => [p.id, p])), plans = new Map(), mouth = createTextMouth(() => frameTime.now), can = id => id in cast || !!folk.get(id)?.pack;
  const talkers = new Set(); for (const s of book.values()) for (const l of s.lines) if (l.who && l.who !== 'hero' && !l.off && can(l.who)) talkers.add(l.who);
  for (const id of talkers) if (!cast[id]) stage.cast(id, townsman(wears({ ...folk.get(id), look: folk.get(id).pack }))); stage.need(['hero', ...talkers]); if (NEW.dayThree) stage.prep(on => wearNecklace(stage.who('hero').body, on));
  // who stands on the right with each line: whoever speaks, and beside him whoever spoke before him, each in the place he had
  function plan(id) {
    if (plans.has(id)) return plans.get(id); const s = book.get(id), others = [...new Set((s?.lines || []).filter(l => l.who !== 'hero' && talkers.has(l.who) && !l.off).map(l => l.who))]; let P = null;
    if (others.length) { const two = others.length > 1; let right = others.slice(0, 1), last = {}; P = { stage: { left: 'hero', right }, lines: s.lines.map((l, i) => { const w = !l.off && talkers.has(l.who) ? l.who : null; if (w && !right.includes(w)) right = right.length < 2 && two ? [...right, w] : right.map(q => (last[q] ?? -1) <= Math.min(...right.map(r => last[r] ?? -1)) ? w : q).filter((q, n, a) => a.indexOf(q) === n); if (w) last[w] = i; return { who: w || (l.who === 'hero' ? 'hero' : null), left: 'hero', right: [...right], text: l.text, sound: l.sound ? String(l.sound).split('/').at(-1).replace(/\.mp3$/, '') : null }; }) }; }
    plans.set(id, P); return P;
  }
  const digit = (w, x) => { const i = Math.floor(x); return i < w.length ? w.charCodeAt(i) - 48 : 0; };
  const big = createFollow({ big: stage, lines: plan, mouth(key, heard, speaking) {
    const n = key.lastIndexOf('.'), L = plans.get(key.slice(0, n))?.lines[+key.slice(n + 1)]; if (!L) return null; const lips = L.sound && LIPS[L.sound];
    if (heard !== null && lips) return [digit(lips[0], (heard + .05) * LIPS_FPS) / 9, (digit(lips[1], (heard + .05) * LIPS_FPS) - 5) / 4.5]; return mouth.at(key, L.text);
  } });
  const was = big.update; return Object.assign(big, { calm: true, stage, covers: id => !!plan(id), ready: () => stage.ready(), waiting: () => !stage.warm(), update(dt, s, talk, body) { if (s && !stage.on) { const he = stage.who('hero'); he?.like(body); if (he?.body) wearNecklace(he.body, !!body?.getObjectByName('necklace')?.visible); } was.call(big, dt, s, talk); } });
}
