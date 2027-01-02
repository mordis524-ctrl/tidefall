// BIG PEOPLE ON THE SCREEN WHILE SOMEBODY TALKS (switch `bigTalk`, a test on one scene: Wendell's arrival on day three). Code: js/talk/stage/. All numbers. Pure, imports nothing.
// Who can stand there. body = who makes him (js/talk/stage/bodies.js). pose = the moment of his standing clip he is held in (seconds). breath = [seconds a breath takes, how deep]. turn = degrees he is turned to the one across from him.
// chin = degrees he lifts his head, for somebody who stoops: he looks at people, not at their belts. up = meters he stands higher or lower in the picture than he really is. size = bigger or smaller than he really is
export const CAST = {
  hero: { body: 'nolan', pose: 0, breath: [4.0, 1], turn: 26, up: 0, size: 1 },
  minnow: { body: 'minnow', pose: 0, breath: [3.5, .85], turn: 24, up: .03, size: 1 },
  wendell: { body: 'pack', look: 'wendell', set: 0, clip: 'stand', pose: 0, breath: [4.6, 1.1], turn: 26, up: .02, size: 1, chin: 11 },
};
// The picture of one person: from `low` meters over his soles, `tall` meters high, `wide` times as wide as it is high. fov = degrees: small = no bent faces
export const FRAME = { low: .90, tall: 1.14, wide: 1.12, fov: 17 };
// On the screen: where the middle of each side is (share of the width; narrow windows push them outward by themselves), how big and bright whoever talks and whoever listens is, seconds from one to the other
export const PLACE = { left: .235, right: .765 }, TALKS = { size: 1, light: 1, color: 1 }, LISTENS = { size: .90, light: .56, color: .74 }, EASE = { bright: .26, come: .42, go: .24, slide: .055 };
export const VEIL = .30;          // how much darker the picture behind them gets
// The light on them. key = from the middle, in front and above. mix = how much of the land's own color is in it. Brightness doesn't follow the hour: a face has to be read at night too
export const LIGHT = { key: 2.5, fill: 1.35, mix: .35, from: [1.1, 1.5, 2.1], sky: .45 };
export const BREATH = { chest: 1.3, neck: .9, lift: .0055, shoulders: .0035 };          // degrees, degrees, meters, meters

// ---------- who stands where (the same rule for every scene) ----------
// scene = { left, right } at the beginning. Each line may say `left` or `right` of its own: that one stands there from now on. Whoever speaks and isn't there takes the side he had before, or the side of whoever was quiet longest.
export function sidesOf(lines, scene = {}) {
  let now = { left: scene.left || null, right: scene.right || null }; const had = {}, said = { left: -1, right: -1 };
  return lines.map((l, i) => {
    now = { ...now }; for (const s of ['left', 'right']) if (l[s] !== undefined) { now[s] = l[s]; if (l[s] && now[s === 'left' ? 'right' : 'left'] === l[s]) now[s === 'left' ? 'right' : 'left'] = null; }
    if (l.who && now.left !== l.who && now.right !== l.who) { const s = had[l.who] && l[had[l.who]] === undefined ? had[l.who] : !now.left ? 'left' : !now.right ? 'right' : said.left <= said.right ? 'left' : 'right'; now[s] = l.who; }
    for (const s of ['left', 'right']) if (now[s]) { had[now[s]] = s; if (now[s] === l.who) said[s] = i; } return { ...now };
  });
}
