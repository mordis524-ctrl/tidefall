// THE HIDDEN CHEST OF HOIST: in the hollow behind the last house of the upper street (HOLLOW in shape.js). Nobody points at it. Same shape as js/data/land/newvale/chests.js, which says what the words mean.
import { HOLLOW } from './shape.js';
const [x, z] = HOLLOW.heart;
export const CHESTS = [{ id: 'hoistHollow', at: [x + .3, z + 1.9], face: Math.PI, loot: { gold: [40, 54], stones: 1, potions: 1 }, weapon: ['rare', 4] }];
