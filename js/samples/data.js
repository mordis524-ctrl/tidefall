// SAMPLES: what the three sample looks show. Real names, pictures, colors and rules from the game's data; the hero's numbers are
// the ones the game's own Bag showed for this hero (level 24 Gladiator with a legendary Greatsword).
import { RAR } from '../data/items.js';
import { DYES } from '../data/dyes.js';
import { SOULS } from '../data/souls.js';
import { STONES, ROMAN, parseKey, stoneText } from '../data/tidestones.js';
import { itemURL } from '../itemArt.js';
import { stonePicture } from '../stones/stoneArt.js';
import { icon } from '../ui/icons.js';

export const ART = 'assets/art/samples/';
export const HERO = { name: 'Marrow', title: 'Level 24 Gladiator', level: 24, hp: 775, xp: .62, gold: 1240, potions: 3 };
export const BOSS = { name: 'The Drowned Captain', hp: .64, phases: [.66, .33] };

// The bar: slot, key label, picture, seconds. Labels are the click-to-move ones (js/data/controls.js).
const sk = n => `assets/icons/skills/${n}.webp`;
export const ABILITIES = [
  { id: 'Q', key: 'Q', name: 'Cleave', img: sk('cleave'), cd: 5 },
  { id: 'W', key: 'W', name: 'Spin', img: sk('spin'), cd: 7 },
  { id: 'E', key: 'E', name: 'Jump', img: sk('jump'), cd: 8 },
  { id: 'R', key: 'R', name: 'War Cry', img: sk('warcry'), cd: 14, ult: true },
];
export const DODGE = { id: 'S', key: 'Space', name: 'Dodge', img: sk('dodge'), cd: 3 };
export const POTION = { id: 'P', key: '2', name: 'Potion', img: 'assets/icons/potion.png', cd: 1 };

export const STATS = [['Damage', '244', 'sword'], ['Health', '775', 'heart'], ['Speed', '+21%', 'wing'], ['Crit', '14%', 'claws'], ['Defense', '6%', 'shield'], ['Life steal', '2.5%', 'fangHeart']];

const w = (name, rar, dmg, as, stones) => ({ kind: 'weapon', name, rar, dmg, as, stones, color: RAR[rar].c, rarity: RAR[rar].n, img: itemURL(name) });
export const WEAPON = w('Drowned Greatsword', 'legendary', 111, 16, ['ember:3', 'storm:2', 'leech:2', null]);
export const BAG = [
  w('Starfall Warhammer', 'legendary', 111, 8, ['frost:3', 'bulwark:2', null, null]), w('Last Watch', 'named', 28, 5, ['tide:3', null, null]),
  w('Abyssal Cutlass', 'epic', 81, 6, ['swift:2', null, null]), w('Stormwake Sabre', 'rare', 63, 12, ['fury:1', null, null]),
  w('Brined Broadsword', 'magic', 48, 10, [null, null]), w('Stormwake Kris', 'rare', 101, -6, ['venom:2', null, null]),
  w('Maelstrom Moon Staff', 'legendary', 111, 8, ['echo:3', null, null, null]), w('Worn Dagger', 'common', 59, -10, [null]),
  w('Brined Crystal Staff', 'magic', 77, -8, ['tide:1', null]),
];
export const POUCH = ['ember:2', 'storm:1', 'tide:3', 'gold:4', 'frost:1', 'bloom:5'];

export const stoneInfo = key => { const { id, rank } = parseKey(key), d = STONES[id]; return { kind: 'stone', key, name: `${d.name} Stone ${ROMAN[rank]}`, color: d.color, rarity: 'Tidestone', text: stoneText(id, rank) }; };
export const stonePic = key => stonePicture(key, { pips: false });

const pic = (name, src, color, rarity, text) => ({ kind: 'misc', name, color, rarity, text, img: src });
const drawn = (name, ic, color, rarity, text) => ({ kind: 'misc', name, color, rarity, text, icon: ic });
export const TABS = [
  { id: 'bag', name: 'Bag', icon: 'chest', things: BAG },
  { id: 'skills', name: 'Skills', icon: 'bolt', things: [...ABILITIES, DODGE].map(a => pic(a.name, a.img, '#ffd98a', 'Ability', `Ready again in ${a.cd} seconds.`)).concat(
    [['Tidal Cleave', 'aw_tidalCleave'], ['Cyclone', 'aw_cyclone'], ['Earthshaker', 'aw_earthshaker'], ['Momentum', 'p_momentum']].map(([n, f]) => pic(n, sk(f), '#8fd3ff', 'Upgrade'))) },
  { id: 'souls', name: 'Souls', icon: 'essence', things: ['sailor', 'archer', 'crab', 'skeleton', 'frostTitan', 'captain', 'iceTroll', 'emberTyrant', 'heartOfTide'].map((k, i) =>
    drawn(SOULS[k].name, SOULS[k].icon, ['#7fd8ff', '#9ef0c8', '#ff9a7a', '#e3d6ff', '#a9dcff', '#ffb04a', '#8fe8ff', '#ff6a4a', '#ff8fb8'][i], 'Soul')) },
  { id: 'pets', name: 'Pets', icon: 'egg', things: ['Pip', 'Kip', 'Scoop', 'Folio', 'Raven'].map(n => pic(n, `assets/art/pets/thumbs/${n.toLowerCase()}.jpg`, '#ffc9e0', 'Pet')) },
  { id: 'minions', name: 'Minions', icon: 'skull', things: [['Raise Skeleton', 'raiseskeleton'], ['Army of the Dead', 'armyofthedead'], ['Bone Armor', 'bonearmor']].map(([n, f]) => pic(n, `assets/icons/${f}.png`, '#8fffc0', 'Minion')) },
  { id: 'looks', name: 'Looks', icon: 'sparkle', things: Object.values(DYES).slice(0, 9).map(d => ({ kind: 'misc', name: d.name, color: d.hex, rarity: 'Dye', swatch: d.hex })) },
];
export { icon, STONES, parseKey };
