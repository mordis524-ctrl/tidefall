// CONTROLLER, the pure rules: sticks, presses, who he goes for, from one button to the next.   node tools/pad/rules.mjs   (a second, no browser)
import { createPad, createRepeat, stick } from '../../js/controls/pad.js';
import { createAim, spotFor, toward } from '../../js/controls/padAim.js';
import { nextTo } from '../../js/controls/padSpace.js';
import { BUTTONS, PLAY, SHOWN, STICK, AIM, HELP, SWAPS } from '../../js/data/controller.js';
import { NAMES } from '../../js/ui/padIcons.js';
let bad = 0; const ok = (name, yes, more = '') => { if (!yes) bad++; console.log((yes ? 'ok    ' : 'WRONG ') + name, yes ? '' : JSON.stringify(more)); };

ok('a trembling stick is at rest', stick(.15, -.12).far === 0); ok('the rim is 1, straight stays straight', Math.abs(stick(1, 0).far - 1) < 1e-9 && stick(1, 0).y === 0);
ok('no jump at the edge of the dead zone', stick(STICK.dead + .01, 0).far < .05);
const fake = { index: 0, connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }, press = (n, v) => { fake.buttons[BUTTONS[n]] = { pressed: v > .1, value: v }; };
const pad = createPad(() => [fake]); let s = pad.read(0); ok('nothing pressed, nothing told', !s.busy && !s.any);
press('south', 1); s = pad.read(.1); ok('a press is told once', s.hit.south && s.any === 'south' && s.busy); s = pad.read(.2); ok('and then only held', !s.hit.south && s.down.south); press('south', 0); s = pad.read(.3); ok('letting go is told', s.up.south);
press('r2', .3); s = pad.read(.4); ok('a trigger counts from half way', !s.down.r2); press('r2', .8); s = pad.read(.5); ok('and then it does', s.hit.r2); press('r2', 0); pad.read(.6);
fake.axes[1] = .9; const steps = []; for (let t = 1; t < 2; t += .02) if (pad.read(t).step) steps.push(+t.toFixed(2)); ok('holding the stick down walks on through a menu', steps.length >= 6 && steps[1] - steps[0] > .3 && steps[3] - steps[2] < .15, steps); fake.axes[1] = 0;
const empty = createPad(() => [null, null]); ok('no controller', empty.read(0) === null);
const r = createRepeat(); r('up', 0); ok('another way starts over', r('down', .01) === 'down');

const foe = (ref, x, z) => ({ ref, x, z, r: .5 }), hero = { x: 0, z: 0 }, N = { x: 0, z: -1 }, E = { x: 1, z: 0 }, none = { x: 0, z: 0, far: 0 };
let A = createAim(); const go = (foes, o = {}) => A.step({ hero, face: N, foes, right: none, dt: .016, ...o });
ok('who he looks at', go([foe('back', 0, 4), foe('front', 0, -5)]) === 'front'); A.clear();
ok('somebody right behind him comes before somebody far in front', go([foe('back', 0, 1.2), foe('front', 0, -10)]) === 'back'); A.clear();
ok('the closer of two in front', go([foe('far', .5, -9), foe('near', -.5, -4)]) === 'near'); A.clear();
ok('nobody that far away', go([foe('x', 0, -20)]) === null); A.clear();
go([foe('a', -1, -5), foe('b', 1.1, -5)]); let flips = 0, was = null; for (let i = 0; i < 40; i++) { const w = i % 2 ? .15 : -.15, l = Math.hypot(w, 1), t = go([foe('a', -1, -5), foe('b', 1.1, -5)], { face: { x: w / l, z: -1 / l } }); if (was && t !== was) flips++; was = t; } ok('he does not flicker between two', flips === 0, flips); A.clear();
const three = [foe('left', -4, -4), foe('mid', 0, -5), foe('right', 4, -4)]; ok('three in a row: the middle one', go(three) === 'mid');
ok('a flick to the right takes the next one over', go(three, { right: { x: 1, z: 0, far: 1 } }) === 'right' && A.locked); go(three); ok('and he stays with that one', go(three) === 'right');
go(three, { right: { x: -1, z: 0, far: 1 } }); go(three); ok('a flick back', go(three) === 'mid', A.locked);
for (let i = 0; i < 400; i++) go(three, { face: E }); ok('after a while without a blow, his eyes decide again', !A.locked);
A.clear(); go(three); for (let i = 0; i < 40; i++) go(three, { right: { x: 0, z: 1, far: 1 } }); ok('held where nobody stands: he aims there freely', !!A.free && A.free.z === 1);
A.clear(); go(three, { right: { x: 1, z: 0, far: 1 } }); ok('the chosen one falls: the next one comes by itself', go(three.slice(0, 2)) !== 'right');
ok('a spell goes to the enemy', spotFor({ hero, face: N, foe: { x: 3, z: 3 } }).x === 3); ok('nobody there: ahead of him', spotFor({ hero, face: N, reach: 9 }).z === -AIM.ahead);
ok('a jump with the stick held away from the enemy goes away', spotFor({ hero, face: N, foe: { x: 0, z: -4 }, left: { x: 0, z: 1 }, moves: true, reach: 5 }).z === 5);
ok('a jump toward the enemy lands on them', spotFor({ hero, face: N, foe: { x: 0, z: -4 }, left: { x: .3, z: -.95 }, moves: true, reach: 7 }).z === -4);
ok('toward: the straightest', toward(hero, E, three).ref === 'right');

const box = (x, y, w = 40, h = 40) => ({ left: x, top: y, right: x + w, bottom: y + h }), grid = []; for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) grid.push(box(x * 50, y * 50));
ok('grid: right, down, left, up', nextTo(grid[5], grid, 'right') === 6 && nextTo(grid[5], grid, 'down') === 9 && nextTo(grid[5], grid, 'left') === 4 && nextTo(grid[5], grid, 'up') === 1);
ok('grid: the edge is the edge', nextTo(grid[3], grid, 'right') === -1);
const mix = [box(0, 0, 400, 40), box(0, 60, 190, 40), box(210, 60, 190, 40), box(100, 120, 200, 40)]; ok('a wide row over two halves over a middle one', nextTo(mix[0], mix, 'down') > 0 && nextTo(mix[1], mix, 'right') === 2 && nextTo(mix[2], mix, 'down') === 3);

const wide = [box(824, 155, 84, 87), box(833, 117, 56, 28), box(262, 190, 180, 155)]; ok('sideways he stays in his row, over a gap too', nextTo(wide[0], wide, 'left') === 2);

ok('every action has a button that exists', Object.keys(PLAY).every(b => b in BUTTONS) && Object.values(SHOWN).every(b => b in BUTTONS));
ok('the buttons shown are the ones that do it', ['Q', 'W', 'E', 'R'].every(k => PLAY[SHOWN[k]] === k) && PLAY[SHOWN.S] === 'dodge' && PLAY[SHOWN.P] === 'potion' && PLAY[SHOWN.map] === 'map' && PLAY[SHOWN.bag] === 'bag');
const words = [...HELP.map(h => h[1]), ...SWAPS.map(x => x.to || '')].join(' '); ok('every picture in the words exists', [...words.matchAll(/\{(\w+)\}/g)].every(m => NAMES.includes(m[1])), words);
console.log(bad ? bad + ' WRONG' : 'all good'); process.exit(bad ? 1 : 0);
