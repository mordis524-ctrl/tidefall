// WHAT THE DEMO ADDS TO THE STORIES (switch `evershore`): one small guide from the pier to the village, and where on Halfstorm "The Night After" goes on. Nobody talks in it, it is only the line in the corner.
// Words: AHEAD in js/data/evershore.js. Rules: js/quests/rules.js. A quest is begun here by hand, because nobody gives it.
import { AHEAD, KEEPDOOR, TESS as OLD } from '../data/evershore.js';
import { GATE } from '../data/tessSword.js'; import { settle } from '../tessSword/rules.js';          // TESSSWORD
import { NEW } from '../data/newLooks.js'; import { DONE as MET, NOTE as BOAT, PLACE as ROAD } from '../data/nellCall.js';          // NELLCALL
import { questState } from '../quests/rules.js'; import { personLight } from '../quests/lights.js'; import { LIGHTS } from '../data/questLook.js';

const TESS = NEW.tessSword ? GATE : OLD, ID = 'evershore.ashore', HERE = NEW.tessAtGate;          // HERE: Tess waits by the drawbridge
export const ashore = {
  id: ID, name: AHEAD.name, giver: null, land: 'newBellwake', kind: 'main', level: 1, needs: {}, tale: AHEAD.tale,
  steps: {
    ...(NEW.nellCall ? { nell: { note: BOAT, lead: ROAD.sit, when: { any: [{ done: MET }, { done: 'hoist.gate' }] }, next: 'start' } } : {}),          // NELLCALL: the first thing he hears of: she helps in every fight after that
    start: { note: AHEAD.look, when: { any: [{ level: AHEAD.level }, { done: 'hoist.gate' }] }, next: 'village' },
    village: { note: AHEAD.village, lead: AHEAD.gate, when: { done: 'hoist.gate' }, next: HERE ? 'tess' : 'inside' },
    ...(HERE ? { tess: { note: AHEAD.tess, at: 'tess', talk: 'ev.tess', next: 'inside' } } : {}),
    inside: { note: AHEAD.inside, lead: AHEAD.door, when: { not: { quest: ['hoist.welcome', 'new'] } }, next: 'there' },          // `entered` ends it as soon as he is in the village
  },
  end: { there: { memory: AHEAD.memory } },
};
// out on Halfstorm the light stands at the Keep's door while Hank is still in there, and at the way into the village whenever a story goes on behind it
const leads = { keep: KEEPDOOR.at };
export const outside = quests => !NEW.evershore ? quests : [ashore, ...quests.map(q => q.id !== KEEPDOOR.quest ? q : { ...q, steps: Object.fromEntries(Object.entries(q.steps).map(([k, s]) => [k, leads[k] ? { ...s, lead: leads[k] } : s])) })];
export const scenes = list => NEW.evershore && HERE ? [...list, { id: 'ev.tess', lines: TESS.scene.map(text => ({ who: 'tess', text })) }] : list;
// the people out there, and Tess among them: `tess` = how she is in the village (js/data/town/hoist.js), `spot` = [x, z], face = where she looks
export const neighbors = (town, tess, spot, face) => !NEW.evershore || !HERE ? town : { ...town, places: { ...town.places, tessGate: { at: spot, face } },
  people: [...town.people, { ...tess, still: true, spots: [], when: { done: 'hoist.gate', quest: [ID, 'on'] }, day: [[0, 'tessGate']], lines: [TESS.after] }] };
// A new hero begins it on the pier. Whoever has won the fight but never talked to Ike gets the way in again, also in a save from before Dec 29
export function begin(h) {
  questState(h); settle(h); if (h.quests['hoist.welcome']) return; const r = h.quests[ID]; if (r && !r.out) { h.questsTracked = ID; return; } const won = h.story.done['hoist.gate']; if (r && !won) return;
  const step = !won ? NEW.nellCall && !h.story.done[MET] ? 'nell' : 'start' : !HERE || r?.was?.includes('tess') ? 'inside' : 'tess'; h.quests[ID] = { step, out: null, t: r?.t || 0, was: [...new Set([...(r?.was || []), step])] }; h.questsTracked = ID;
}
// The star in the open gate while the way in is what comes next
export function gateStar({ scene, player, lift, hero, quiet }) {
  const S = AHEAD.star, star = personLight(scene), P = player.position; return { update(dt) { const r = hero()?.quests?.[ID], on = !!r && !r.out && r.step === 'inside', d = Math.hypot(P.x - S.at[0], P.z - S.at[1]);
    star.show(on ? 'step' : null); star.update(dt, [S.at[0], lift.raise(...S.at) + S.up - LIGHTS.height, S.at[1]], Math.max(0, Math.min(1, (d - S.from) / 3)), quiet(), 1, S.grow); } };
}
// He is in the village: from here on its own stories lead him (js/town/town.js calls it before it looks what is open)
export function entered(h) { questState(h); const r = h.quests[ID]; if (r && !r.out) r.out = 'there'; if (h.questsTracked === ID) h.questsTracked = null; }
