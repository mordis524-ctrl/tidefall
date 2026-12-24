// DEMO: the three short stories (one file each in this folder). Why they are the way they are: docs/design/demo-stories.md. Spots: spots.js.
// Check: node tools/demo/check-stories.mjs plays every path of every story.
import * as A from './goodEnough.js';
import * as B from './grandfather.js';
import * as C from './indoorVoice.js';
const all=k=>[A,B,C].flatMap(s=>s[k]);
export const STORIES={PEOPLE:all('PEOPLE'),QUESTS:all('QUESTS'),SCENES:all('SCENES')};
export const STORY_CHOICES=Object.assign({},A.CHOICES,B.CHOICES,C.CHOICES);
export const STORY_LINES=all('LINES');       // said by people of the normal game; nobody can hear them without the demo's answers
