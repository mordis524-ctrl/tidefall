// Three sword combos put together from the free move packs (Quaternius' Universal Animation Library 1 and 2, CC0), for the plain figure in pack-combos-test.html.
// NOT the Warrior: his chat may take what the owner likes. Player: js/packs/combos.js.
// A blow: clip, `keys` = [second in the blow, second in the clip] pairs: a wind-up that is held a moment, a cut in a few pictures, an end pose that is held.
// hit = when the blade meets somebody · next = when the following blow may begin · blend = how long the two poses melt into each other
export const FIGHT_MOVES = 'assets/models/packs/sword_moves.glb', FIGURE = 'assets/models/packs/test_figure.glb', SWORD = 'assets/models/armory/levy.glb';
export const COMBOS = [
  { id: 'quick', say: '1. Quick three', about: 'Up from below, back across, then a chop from above. The shortest, closest to what the Warrior does now.', blows: [
    { clip: 'cutA', keys: [[0, .06], [.09, .155], [.17, .30], [.34, .43]], hit: .14, next: .34, blend: .05 },
    { clip: 'cutB', keys: [[0, .08], [.10, .185], [.18, .31], [.36, .52]], hit: .15, next: .36, blend: .06 },
    { clip: 'cutC', keys: [[0, .42], [.13, .57], [.21, .72], [.46, .92], [.62, 1.12]], hit: .19, next: .62, blend: .08, big: true }] },
  { id: 'dash', say: '2. Dash through', about: 'He shoots forward three meters with the first cut, turns the blade around and finishes with a wide chop.', blows: [
    { clip: 'dash', keys: [[0, .06], [.13, .235], [.22, .37], [.40, .55]], hit: .19, next: .40, blend: .05, big: true },
    { clip: 'cutB', keys: [[0, .08], [.10, .185], [.18, .31], [.35, .50]], hit: .15, next: .35, blend: .09 },
    { clip: 'chop', keys: [[0, .14], [.15, .325], [.23, .47], [.46, .62], [.62, .80]], hit: .20, next: .62, blend: .09, big: true }] },
  { id: 'whirl', say: '3. Whirl and slam', about: 'Four blows that keep turning, the last one from a jump. The longest and the biggest.', blows: [
    { clip: 'heavy', keys: [[0, .22], [.12, .345], [.21, .50], [.33, .62]], hit: .17, next: .33, blend: .05 },
    { clip: 'heavy', keys: [[0, .92], [.13, 1.10], [.21, 1.27], [.33, 1.42]], hit: .18, next: .33, blend: .08 },
    { clip: 'heavy', keys: [[0, 1.58], [.12, 1.735], [.21, 1.92], [.33, 2.06]], hit: .16, next: .33, blend: .08 },
    { clip: 'heavy', keys: [[0, 2.22], [.22, 2.50], [.30, 2.66], [.60, 2.92], [.78, 3.30]], hit: .28, next: .78, blend: .08, big: true }] },
];
export const SINGLES = [['ready', 'Standing'], ['jog', 'Jog'], ['sprint', 'Sprint'], ['roll', 'Roll'], ['slide', 'Slide']];
export const SHOW = { rest: .55, smear: .28, quick: 9, stop: [.035, .08] };      // rest after a combo · the blade is drawn this much longer while its tip is faster than `quick` m/s · he stands still this long when a blow lands (small, big)
