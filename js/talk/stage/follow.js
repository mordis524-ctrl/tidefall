// BIG PEOPLE FOR A TALK THAT RUNS BY ITSELF (switch `bigTalk`): looks at the talk window (js/talk/window.js) in every picture and puts the right people on the screen (js/talk/stage/index.js). For talks that go through the quests: js/quests/world.js, `quests.big`.
//   const follow = createFollow({ big, lines, mouth })      every picture, after talk.update: follow.update(dt, talk.state, talk)
//   lines(scene id) -> { stage: { left, right }, lines: [...] } | null        null = this talk stays as it is. One entry for each line of the scene, with its place in the file as its index:
//     { who, left, right, moods: { who: mood }, blue: who | null, small: true = this line is said out in the land, nobody is big, shows: true = they are there already while the line still waits (`wait`) }
//   mouth(key, seconds | null, speaking) -> [open, shape] | null              key = 'scene.line'. What the mouth of whoever speaks does right now
//   follow.spot(who) = where his face is on the window, or null        follow.on = somebody is big right now
export function createFollow({ big, lines, mouth }) {
  let id = null, P = null, at = -1, shown = false, state = null;
  return {
    big, get on() { return big.on; }, spot: who => big.on ? big.spot(who) : null,
    update(dt, s, talk = null) {
      state = s; if (!s) { if (id !== null) { id = null; P = null; at = -1; shown = false; big.close(); } return big.update(dt); }
      if (s.scene !== id) { id = s.scene; P = lines(id); at = -1; if (!P && shown) { shown = false; big.rest(); } }
      const L = P?.lines[s.n], here = !!L && !L.small && (!s.hush || !!L.shows);
      if (!here) { if (shown) { shown = false; big.rest(); } at = -1; }
      else if (at !== s.n) { if (at < 0 || !shown) big.open(P.lines, P.stage, s.n); at = s.n; shown = true; big.line(at); talk?.restand(); const key = id + '.' + at; big.mouth(() => state && !state.hush ? mouth(key, state.heard, state.speaking) : null); }
      big.update(dt);
    },
  };
}
