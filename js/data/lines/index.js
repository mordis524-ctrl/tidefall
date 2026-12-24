// Every line in the game, one file per place, so two people can write without getting in each other's way.
import {TWICEWELCOME} from './twicewelcome.js';
import {APPLEBELL} from './applebell.js';
import {STORY_CHOICES,STORY_LINES} from '../demo/stories/index.js';   // DEMO: only somebody who played the demo's stories can hear these
export const LINES=[...TWICEWELCOME,...APPLEBELL,...STORY_LINES];
// The choices of the game: id -> the answers it can have, and where it is asked.
export const CHOICES={'bellwake.else':{answers:['inn','road'],at:'js/bellwake/story.js'},...STORY_CHOICES};
