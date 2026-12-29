// WHO LIVES WHERE ON HALFSTORM (the owner's plan, Dec 27: story document, "Monsters out in the world"). Creatures: foes.js. How a camp lives: js/land/camps.js.
// level = one fixed level, they don't grow with the hero. peaceful = they only fight if somebody hits them (js/land/newvale/grazing.js).
// notice = from how close they see you (small on purpose). lurks = they hide and jump out: no red claw over them beforehand. chief = the first one is an elite.
// Kept empty on purpose: the pier and the wreck beside it, the ground in front of the village gate, the Saffron Mill, the first stretch of forest, Mistralune's clearing,
// Brasscap's field, the falls (so somebody notices the way behind the water), the ground in front of the Keep.
export const NOTICE = { plain: 7.5, far: 9, lurk: 4.4, below: 4 };          // below = this many levels under the hero, and they leave him alone
const n = (kind, k) => Array(k).fill(kind);
export const CAMPS = [
  // ---------- the beach, 1 ----------
  { id: 'shoreA', at: [-38, 190], level: [1, 1], foes: n('pincher', 1), peaceful: true, r: 5 },
  { id: 'shoreB', at: [-78, 186], level: [1, 1], foes: n('pincher', 1), peaceful: true, r: 5 },
  { id: 'eastBeach', at: [130, 172], level: [1, 1], foes: [...n('pincher', 4), 'gullet'], notice: NOTICE.plain },
  // ---------- the cave beach in the west, 2: the crowded one, to level up. 18 crabs, two pelicans, and once in a while a pearl ----------
  { id: 'caveNorth', at: [-242, 86], level: [2, 2], foes: n('pincher', 4), notice: NOTICE.plain, again: 150 },
  { id: 'caveMiddle', at: [-254, 57], level: [2, 2], foes: [...n('pincher', 5), 'gullet'], notice: NOTICE.plain, again: 150, pearl: .14 },
  { id: 'caveSouth', at: [-258, 14], level: [2, 2], foes: n('pincher', 5), notice: NOTICE.plain, again: 150, pearl: .14 },
  { id: 'caveEnd', at: [-260, -14], level: [2, 2], foes: [...n('pincher', 4), 'gullet'], notice: NOTICE.plain, again: 150 },
  // ---------- the meadow, 2 to 3 ----------
  { id: 'grass', at: [-2, 86], level: [2, 2], foes: n('rammer', 3), peaceful: true, r: 9 },
  { id: 'fishers', at: [-112, 110], level: [2, 2], foes: n('gullet', 2), peaceful: true, r: 3.5 },
  { id: 'westRams', at: [-146, 56], level: [3, 3], foes: n('rammer', 4), notice: NOTICE.far },
  { id: 'grainThieves', at: [-188, 64], level: [3, 3], foes: [...n('snatcher', 3), 'gullet'], notice: NOTICE.far, camp: 'grain', name: 'The grain thieves’ camp', loot: { gold: [16, 24], stones: 1, potions: 1 } },
  // More of them, off the road (the owner, Dec 27, after his walk: "a little bit more packs around, so you have more things you're fighting")
  { id: 'eastMeadow', at: [77, 112], level: [2, 2], foes: [...n('snatcher', 3), 'gullet'], notice: NOTICE.far },
  { id: 'lowMeadow', at: [-31, 124], level: [2, 2], foes: [...n('rammer', 2), ...n('gullet', 2)], notice: NOTICE.far },
  { id: 'midMeadow', at: [55, 59], level: [3, 3], foes: [...n('rammer', 2), ...n('snatcher', 2)], notice: NOTICE.far },
  // ---------- the forest, 3 to 4. Whatever hides here is never far above you ----------
  { id: 'logOne', at: [188, 54], level: [3, 3], foes: n('rotjaw', 1), lurks: 'hidden', still: true, notice: NOTICE.lurk },
  { id: 'logTwo', at: [166, 46], level: [3, 3], foes: n('rotjaw', 1), lurks: 'hidden', still: true, notice: NOTICE.lurk },
  { id: 'behindTrees', at: [194, 18], level: [4, 4], foes: n('snatcher', 3), lurks: 'trees', still: true, notice: 6.5 },
  { id: 'logThree', at: [229, 84], level: [3, 3], foes: n('rotjaw', 2), lurks: 'hidden', still: true, notice: NOTICE.lurk },
  { id: 'deepWood', at: [179, -52], level: [4, 4], foes: [...n('snatcher', 3), 'gullet'], notice: NOTICE.far },
  { id: 'diggers', at: [174, 84], level: [3, 3], foes: n('rammer', 3), peaceful: true, r: 6 },
  { id: 'grottoWay', at: [194, -96], level: [4, 4], foes: ['rotjaw', ...n('snatcher', 2)], lurks: 'hidden', still: true, notice: 6 },
  // ---------- the high shelf, 4 to 5 ----------
  // no black dogs down here: they belong to the castle (his playtest, Dec 28)
  { id: 'roadThieves', at: [44, 4], level: [4, 4], foes: [...n('snatcher', 3), 'gullet'], notice: NOTICE.far },
  { id: 'shelfRoad', at: [8, -39], level: [5, 5], foes: [...n('snatcher', 2), ...n('rammer', 2)], notice: NOTICE.far },
  { id: 'shelfWest', at: [-183, -24], level: [5, 5], foes: [...n('rammer', 3), 'gullet'], notice: NOTICE.far },
  { id: 'shelfEast', at: [84, -16], level: [4, 4], foes: [...n('rammer', 3), 'snatcher'], notice: NOTICE.far },
  { id: 'eastRams', at: [92, -50], level: [4, 4], foes: n('rammer', 3), peaceful: true, r: 8 },
  { id: 'leader', at: [-148, -64], level: [5, 5], foes: ['snatcher', ...n('snatcher', 3), 'gullet'], chief: true, notice: NOTICE.far, camp: 'leader', name: 'The thieves’ camp', loot: { gold: [30, 44], stones: 1, potions: 1 } },
  // ---------- by the castle, 7 to 8: few, and dangerous ----------
  { id: 'castleEast', at: [70, -172], level: [7, 7], foes: n('cur', 3), notice: NOTICE.far },
  { id: 'castleWest', at: [-64, -156], level: [8, 8], foes: n('cur', 3), notice: NOTICE.far },
  { id: 'castleBack', at: [112, -194], level: [7, 7], foes: n('cur', 3), notice: NOTICE.far },
  { id: 'castleYard', at: [-108, -146], level: [7, 7], foes: n('cur', 3), notice: NOTICE.far },
  { id: 'castleEdge', at: [-136, -168], level: [8, 8], foes: n('cur', 2), notice: NOTICE.far },
];
