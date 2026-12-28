// The rows of free-sounds-test.html: every new sound beside the old one (js/data/freeSounds.js). old: null = there was none. volume = as the game plays both.
const walk = { times: 8, every: 242 };
export const ROWS = [
  ['His feet', [
    { id: 'stepGrass', old: null, name: 'Steps on grass', tell: 'Quiet on purpose. Eight steps at a run', ...walk }, { id: 'stepPath', old: null, name: 'Steps on a dirt path', tell: 'Not on your list. Most roads are dirt', ...walk },
    { id: 'stepWood', old: null, name: 'Steps on wood', tell: 'Piers, bridges, inside houses', ...walk }, { id: 'stepStone', old: null, name: 'Steps on stone', tell: 'The Keep, caves, streets', ...walk }, { id: 'stepSand', old: null, name: 'Steps on sand', tell: 'The beach', ...walk } ]],
  ['The fight', [
    { id: 'hitNew', old: 'hit', name: 'Sword hit', tell: 'The big thump recorded before still plays with it in the game' }, { id: 'critNew', old: 'crit', name: 'Critical hit', tell: 'Bigger, with more steel' }, { id: 'blockNew', old: 'block', name: 'Block', tell: 'Your hit lands on armor' },
    { id: 'swingNew', old: 'swing', name: 'Sword swing', tell: 'Only the air' }, { id: 'dodgeNew', old: 'quickDash', name: 'Dodge', tell: 'Cloth and air' }, { id: 'jumpNew', old: 'jump', name: 'Jump', tell: 'Cloth and a push off the ground', volume: .55 },
    { id: 'landSoft', old: 'land', name: 'Landing, small drop', tell: 'After every normal jump', volume: .4 }, { id: 'landBig', old: 'land', name: 'Landing, big drop', tell: 'After a long fall or a leap attack', volume: .9 } ]],
  ['Things', [
    { id: 'coinNew', old: 'coin', name: 'Coin', tell: 'Picked up from the ground' }, { id: 'coinsNew', old: 'coin', name: 'Buying and selling', tell: 'A handful of coins at a shop' }, { id: 'itemNew', old: 'pickup', name: 'Picking something up', tell: 'Weapons and potions' },
    { id: 'gearNew', old: 'pickup', name: 'Putting on gear', tell: 'A new weapon in your hand' }, { id: 'doorIn', old: null, name: 'Door, going in', tell: 'When you step into a house' }, { id: 'doorOut', old: null, name: 'Door, going out', tell: 'When you step out again' } ]],
  ['Menus', [
    { id: 'uiMove', old: 'cardTick', name: 'Moving over a button', tell: 'Very soft', volume: .55 }, { id: 'uiClick', old: 'ribbon', name: 'Click', tell: 'Every button' }, { id: 'uiOpen', old: 'turn', name: 'A window opens', tell: 'Most windows had no sound before' }, { id: 'uiClose', old: 'turn', name: 'A window closes', tell: 'Most windows had no sound before' },
    { id: 'uiBack', old: 'ribbon', name: 'Back', tell: 'The back button on the controller' }, { id: 'uiNo', old: 'block', name: 'Not allowed', tell: 'Bag full, not enough gold' } ]],
];
