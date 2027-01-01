// CONTROLS: the two ways to move, and every key each one uses. One definition: the game's input, the ability bar labels,
// the Skills tab, the Minions page and the Controls list in Settings all read from here. Rules: js/controls/.
// Ability slots keep their names (Q W E R, S = dodge) in saves, data and code; only the key that casts them changes.
// PHOTO: saves the picture on the screen as a file, without any sign in it (js/photo/shoot.js, docs/PHOTO.md). With Shift: the next shape. Works everywhere, told nowhere: it is the owner's tool.
export const PICTURE_KEY = 'F9';
const SHARED = [
  ['Dodge', 'Space'], ['Potion', '2'], ['Bag and gear', 'I'], ['Pick up loot', 'Click its name'], ['Zoom', 'Mouse wheel'],
  ['Map', 'Tab or M'], ['Sound volume', 'N'], ['Pause', 'Esc'],
];
const ABILITY_ROW = 'Cleave · Spin · Jump · War Cry';

// LAND: the pages of the journal, only where a land has stories (js/land/story.js). The same keys in both ways of moving.
export const PAGE_KEYS = { KeyJ: 'stories', KeyG: 'guilds' };
export const addHelp = () => { for (const s of Object.values(SCHEMES)) if (!s.help.some(h => h[0] === 'Journal')) s.help.push(['Journal', 'J'], ['Guilds and factions', 'G']); };

export const DEFAULT_SCHEME = 'click';
export const SCHEMES = {
  click: {
    name: 'Click to move',
    abilities: { q: 'Q', w: 'W', e: 'E', r: 'R', ' ': 'S' },   // the letter typed -> slot
    labels: { Q: 'Q', W: 'W', E: 'E', R: 'R', S: 'Space' },
    help: [['Move', 'Hold left click on the ground'], ['Attack', 'Click or hold on an enemy'], [ABILITY_ROW, 'Q · W · E · R'], ...SHARED],
  },
  wasd: {
    name: 'WASD',
    // Key positions (event.code), so movement and abilities sit under the same fingers on every keyboard layout.
    // [x, z] on the ground: the camera is fixed, so up the screen is -z.
    move: { KeyW: [0, -1], KeyA: [-1, 0], KeyS: [0, 1], KeyD: [1, 0], ArrowUp: [0, -1], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowRight: [1, 0] },
    abilities: { KeyQ: 'Q', KeyF: 'W', KeyE: 'E', KeyR: 'R', Space: 'S' },
    labels: { Q: 'Q', W: 'F', E: 'E', R: 'R', S: 'Space' },
    cursorReachM: 5,   // holding left click: enemies this close to the cursor count, plus any on the cursor's side of the hero
    clickSpotM: 1.6,   // how close to a chest or a villager a click must land to walk there
    help: [['Move', 'W A S D or arrow keys'], ['Attack', 'Hold left click toward an enemy'], [ABILITY_ROW, 'Q · F · E · R'],
      ['Walk to a chest or villager', 'Click it'], ...SHARED],
  },
};

// FAVORS: the keys that call the people who owe you one (first and second place), the same in both ways of moving. By key position, so
// every keyboard has them under the same finger. With Shift: the page where you pick them. The row below joins the Controls list in
// Settings once a hero has earned one (js/favors/slot.js).
export const FAVOR_KEYS = { KeyC: 0, KeyV: 1 };
export const FAVOR_LABELS = ['C', 'V'];
export const FAVOR_HELP = [['Call someone who owes you one', 'C · V'], ['Pick who comes along', 'Shift + C']];
