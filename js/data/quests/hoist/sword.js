// "THE NIGHT AFTER" WITH TESS'S SWORD (switch `tessSword`): the same story, but the first night is a quiet supper, and Tess makes his sword that night. Words: js/data/tessSword.js. Trudy's scene stays exactly as it is.
//   start > party (supper) > trudy > tess (the ore) > sword (a dark moment, small taps, the sword: js/tessSword/forge.js) > arlo, in the morning > keep > hank
import { ARLO, DONE, FACTS, HOME, IKE, NOTES, PATTY, TESS } from '../../tessSword.js';
const says = (who, list) => list.map(text => ({ who, text }));
export function withSword({ QUESTS: [q], SCENES }) {
  const S = q.steps, { arlo, keep, hank, party, start, trudy } = S;
  const steps = {
    start, party: { ...party, note: NOTES.party }, trudy: { ...trudy, next: 'tess', meanwhile: {} },
    tess: { note: NOTES.tess, at: 'tess', talk: 'hw.tess', next: 'sword', zone: 'hoist' },
    sword: { note: NOTES.sword, at: 'tess', talk: 'hw.sword', next: 'arlo', zone: 'hoist' },
    arlo: { ...arlo, note: NOTES.arlo, next: 'keep', fact: ['hoist.party', FACTS.made] },
    keep: { ...keep, note: NOTES.keep, fact: 'hoist.boat', meanwhile: { tess: NOTES.waits } }, hank,
  };
  const lines = { 'hw.gate': says('ike', IKE), 'hw.party': says('patty', PATTY), 'hw.tess': says('tess', TESS), 'hw.home': HOME }, home = { beat: 'drownedKeep' };
  const scenes = SCENES.map(s => s.id === 'hw.arlo' ? { ...s, lines: [...s.lines.slice(0, -1), { who: 'arlo', text: ARLO.join(' '), when: { not: home } }, { who: 'arlo', text: ARLO[0], when: home }] } : lines[s.id] ? { ...s, lines: lines[s.id] } : s);
  return { QUESTS: [{ ...q, tale: NOTES.tale, steps }], SCENES: [...scenes, { id: 'hw.sword', lines: says('tess', DONE) }] };
}
