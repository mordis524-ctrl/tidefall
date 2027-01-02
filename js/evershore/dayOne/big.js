// DAY ONE WITH THE BIG PEOPLE (switches `threeDays` and `bigTalk`): what the picture does before and behind a talk. While they talk it is one calm picture with the small ones in it, their backs to us, and nobody out there acts (docs/NORTHLAND.md "The talking test").
// Which talk has which of these: BIG in js/data/dayOne/story.js. Everything else of the day: index.js, which hands over `c` = the things it works with.
import * as T from 'three';
import { createTalkStage } from '../../talk/stage/index.js'; import { createFollow } from '../../talk/stage/follow.js'; import { AT, bigScene, SCENES } from '../../data/dayOne/story.js'; import { renderer } from '../../core.js';
const S = Math.sin, C = Math.cos, yawTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
export const bigScenes = SCENES.map(bigScene);
const OF = new Map(bigScenes.filter(s => s.big).map(s => [s.id, { stage: s.big, lines: s.lines }]));

export function createBig({ scene, mouth }) {
  const big = createTalkStage({ renderer, scene }); big.need(['hero', 'minnow']);
  return createFollow({ big, lines: id => OF.get(id) || null, mouth: (key, heard, speaking) => mouth.at(key, heard) ?? (speaking ? null : [0, 0]) });
}

export function bigCues(c) {
  const { kid, blue, him, wait, sfx, hold, herAt, shot, onBeach, byRow, fireCam, onHer, shoulder, player, B, F, WAKES, OLD, eyeSea } = c, still = () => { kid.eyes = null; kid.folded = false; };
  // the two at the edge of the water, seen from the grass: [from, at]
  const BEACH = [[10.9, 1.95, 50.3], [10.55, 1.15, 58]], ROW = [[-18.2, 2.3, 45.2], [-18.1, .9, 54]], FIRE = [[-5.6, 2.3, -5.4], [-5.6, .9, 3]], SEATS = [[-5.9, 2.2, -5.2], [-6.5, .9, 3]];
  const stands = (his, hers) => { hold(11.3, 55.0, his); him.off(); herAt('stand', [9.9, 55.2], hers); still(); };
  const beach = o => onBeach(...BEACH, { drift: .012, s: 2, ...o }), fire = (c = FIRE) => fireCam(...c, { drift: .012, s: 2 });
  return {
    // at the barrel, in the morning
    bigBarrel() { const w = AT.look.at; hold(...w, .25); him.off(); shot([w[0] + 1.2, 2.0, w[1] - 4.3], [w[0] + .45, 1.5, w[1] + 6], { drift: .012, s: 2 }); },
    // he runs up to her and goes down on one knee beside her
    bigFinds() { OLD.kneels(); beach(); },
    // her eyes open, from close by. Then the calm picture again, and both stand. She is never shown sitting on the ground: her head hangs there (the owner, Jan 1, 2027: "Exorcist Neck")
    bigWakes() { onBeach([10.75, .42, 57.0], [10.35, .10, 55.5], { to: [10.7, .40, 56.85], s: 2.4 }); wait(.7, () => { kid.shut = .45; sfx('wave', { volume: .3, pitch: 1.3 }); }); wait(.95, () => { kid.shut = .9; }); wait(1.3, () => { kid.shut = 0; kid.eyes = player; }); wait(1.1, () => c.named());
      wait(2.5, () => { kid.shut = null; stands(-.30, .34); onHer(true); beach(); }); },
    // Blue shoots off her shoulder and races around Nolan's head; then both look at the water, and he is between them
    bigBlueUp() { const k = AT.kneel, sh = kid.bone('LA', new T.Vector3()); hold(...k, yawTo(k, [12.3, 56.2])); him.off(); herAt('stand', [12.3, 54.6], yawTo([12.3, 54.6], k)); onBeach([11.0, 1.40, 57.0], [k[0] - .15, 1.42, k[1]], { to: [11.1, 1.45, 57.15], s: 2 }); blue.go(() => { const q = c.head(); return B.set(q.x, Math.max(1.1, q.y + .22), q.z); }, { wide: .46, spin: 7.5, speed: 7, fast: true, tail: true, snap: true, from: sh }); sfx('blueAlarm', { volume: .9 }); wait(1.45, () => sfx('blueAlarm', { volume: .9, pitch: 1.08 }));
      wait(2.6, () => { stands(.02, .10); blue.go(() => B.set(10.6, 2.0, 57.0), { wide: .26, spin: 6, speed: 7, fast: true, tail: true, snap: true, from: new T.Vector3(10.4, 2.0, 56.5) }); blue.wipe(); beach(); }); },
    // it climbs out of the water, and it wants her
    bigCrab() { OLD.crabComes(5.0); wait(5.01, () => { const n = [11.5, 54.9], h = [10.0, 54.6]; hold(...n, yawTo(n, AT.crab.sand)); herAt('stand', h, yawTo(h, AT.crab.sand)); still(); onBeach([9.7, 2.0, 49.9], [12.2, .95, 58], { drift: .012, s: 2 }); }); },
    bigWon() { const n = [11.1, 53.9], h = [9.8, 54.2]; hold(...n, .05); him.off(); herAt('stand', h, .12); still(); blue.go(shoulder('him', 'RA'), { sit: () => player.rotation.y, snap: true, from: new T.Vector3(8.2, 4.8, 57.2), speed: 3.6 }); blue.root.visible = true; onBeach([10.75, 1.95, 49.2], [10.5, 1.15, 58], { drift: .012, s: 2 }); },
    bigFire() { const n = AT.stands; hold(...n, .55); kid.eyes = null; fire(); },
    bigDusk() { kid.eyes = null; fireCam(...WAKES, { to: [-4.7, .58, 2.35], s: 2.2 }); wait(.5, () => { kid.shut = .45; }); wait(.75, () => { kid.shut = .9; }); wait(1.1, () => { kid.shut = 0; }); wait(1.9, () => { kid.shut = null; herAt('sit', AT.hers.slice(0, 2), AT.hers[2]); hold(...AT.stands, .55); still(); fire(); }); },          // she has sat down on her log
    bigStare() { OLD.stares(); wait(9.31, () => { const n = [-17.5, 50.0], h = [-18.8, 50.2]; hold(...n, -.06); herAt('stand', h, .04); still(); byRow(...ROW, { drift: .012, s: 2 }); }); },
    bigWave(s) { OLD.wave(s); wait(s - .4, () => { herAt('stand', [-20.5, 52.3], .05); still(); byRow([-19.5, 2.1, 47.4], [-19.6, .9, 56], { drift: .012, s: 2 }); }); },
    // he holds her half out to her, then they sit there and look at the sea
    bigHalf(s) { OLD.half(); wait(s - .05, () => { c.rests(); kid.eyes = null; fire(SEATS); }); },
    bigFireLow(s) { OLD.fireLow(); wait(s - .3, () => { kid.eyes = null; fire(SEATS); }); },
  };
}
