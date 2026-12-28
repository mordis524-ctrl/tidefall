// WHAT THE DEMO ADDS TO THE STORIES (switch `evershore`): one small guide from the pier to the village, and where on Halfstorm "The Night After" goes on. Nobody talks in it, it is only the line in the corner.
// Words: AHEAD in js/data/evershore.js. Rules: js/quests/rules.js. A quest is begun here by hand, because nobody gives it.
import { AHEAD, KEEPDOOR } from '../data/evershore.js';
import { NEW } from '../data/newLooks.js';
import { questState } from '../quests/rules.js';

const ID = 'evershore.ashore';
export const ashore = {
  id: ID, name: AHEAD.name, giver: null, land: 'newBellwake', kind: 'main', level: 1, needs: {}, tale: AHEAD.tale,
  steps: { start: { note: AHEAD.look, when: { any: [{ level: AHEAD.level }, { done: 'hoist.gate' }] }, next: 'village' }, village: { note: AHEAD.village, lead: AHEAD.gate, when: { done: 'hoist.gate' }, next: 'there' } },
  end: { there: { memory: AHEAD.memory } },
};
// out on Halfstorm the light stands at the Keep's door while Hank is still in there, and at the way into the village whenever a story goes on behind it
const leads = { keep: KEEPDOOR.at };
export const outside = quests => !NEW.evershore ? quests : [ashore, ...quests.map(q => q.id !== KEEPDOOR.quest ? q : { ...q, steps: Object.fromEntries(Object.entries(q.steps).map(([k, s]) => [k, leads[k] ? { ...s, lead: leads[k] } : s])) })];
export function begin(h) { questState(h); if (h.quests[ID] || h.story.done['hoist.gate']) return; h.quests[ID] = { step: 'start', out: null, t: 0, was: ['start'] }; h.questsTracked = ID; }
