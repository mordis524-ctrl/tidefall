// Every line in the game, one file per place, so two people can write without getting in each other's way.
import {TWICEWELCOME} from './twicewelcome.js';
import {APPLEBELL} from './applebell.js';
export const LINES=[...TWICEWELCOME,...APPLEBELL];
// The choices of the game: id -> the answers it can have, and where it is asked.
export const CHOICES={'bellwake.else':{answers:['inn','road'],at:'js/bellwake/story.js'}};
