// A PAST FOR THE TEST HERO of a ?play link, so a town can be looked at the way it will be later. Never used for a real hero.
//   &deeds=captain,crabs       these have happened and the town has heard of them (ids: js/data/fame.js)      &at=hoist.joan:hide    in the middle of this story (several with commas; no step = finished with the first ending)      &hour=22
import { deed, fameOf } from '../fame/rules.js';
import { choose, storyState } from '../story/facts.js';
import { questState } from '../quests/rules.js';
export function testPast(h, town, book, params) {
  storyState(h); questState(h); const f = fameOf(h), fact = s => { for (const f of [].concat(s?.fact || [])) h.story.done[f] = 1; }; h.playTime ??= 100;
  for (const id of (params.get('deeds') || '').split(',').filter(Boolean)) { const d = deed(id); if (!d) continue; if (d.count) f.counts[d.count[0]] = Math.max(f.counts[d.count[0]] || 0, d.count[1]); else { const w = d.when.any ? d.when.any[0] : d.when; if (w.beat) ((h.scaling ??= {}).beaten ??= {})[w.beat] = ['normal']; if (w.won) (h.worldBosses ??= {})[w.won] = 1; if (w.done) h.story.done[w.done] = 1; if (w.picked) { choose(h, ...w.picked); h.story.when[w.picked[0]] = (h.mornings || 0) - 1; } } f.deeds[id] ??= 0; (f.told[town] ??= {})[id] ??= 0; }
  for (const part of (params.get('at') || '').split(',').filter(Boolean)) {
    const [id, step] = part.split(':'), q = book.find(x => x.id === id); if (!q) continue; const names = Object.keys(q.steps), stop = q.steps[step] ? names.indexOf(step) : names.length - 1; for (const n of names.slice(0, stop + 1)) fact(q.steps[n]);
    const out = q.steps[step] ? null : q.end[step] ? step : Object.keys(q.end)[0]; h.quests[id] = { step: q.steps[step] ? step : names.at(-1), out, t: 1, was: names.slice(0, stop + 1) }; if (out) { fact(q.end[out]); if (q.end[out].pick) { choose(h, ...q.end[out].pick); h.story.when[q.end[out].pick[0]] = (h.mornings || 0) - 1; } } if (!out) h.questsTracked = id;
  }
}
