// A STORY SCENE, BEAT BY BEAT. Pure rules: no picture, no sound, so it can be checked without a browser (tools/scenes/check.mjs).
//
// A scene (js/data/scenes/) = { id, beats: [...] }. fight: how fast a fight behind it goes on (0 = stands still, the usual). One beat, one thing. What a beat may hold:
//   {say:'linnet', text}             somebody speaks. The next beat waits until the line is over. {off:true} = not in the picture
//   {say:..., text, choices:[{text, go, pick:[id, answer]}]}   his answer: the conversation window opens for this line only
//   {shot:{on:'linnet', with:'hero', size:'close'}, seconds, cut}   the camera (js/scenes/camera.js)
//   {who:'linnet', walk:[x,z]}       walks there; {speed}. A place, or a person's id: up to them
//   {who:'linnet', face:'hero'}      turns to a person, a place [x,z], or a direction in radians
//   {who:'linnet', pose:'kneel'}     sit, floor, kneel, lie; null = gets up
//   {who:'linnet', do:'nod'}         a small move: nod, shake, down, up, away, flinch, reach, point, offer, shrug, wave, tired
//                                    {at:'hero'} = where the hand goes, {stay:true} = keeps it, {who, drop:true} = lets it go
//   {who:'linnet', look:'hero'}      only the head follows somebody or a place; null = straight ahead
//   {who:'linnet', put:[x,z]}        stands there at once (behind a cut or in the black)
//   {who:'linnet', show:false}       leaves the picture, or comes into it
//   {wait:1.2}                       silence. The most useful beat there is
//   {fade:1, seconds:.8}             1 = to black, 0 = back
//   {sfx:'turn'}  {world:'sail'}     a sound of the game; something in the world (the land answers)
//   {mark:'name'}  {go:'name'}       a place to jump to, and the jump
// Everything but say, wait and fade goes on at once with the next beat. hold:true = wait until it is done.
const WAITS = new Set(['say', 'wait', 'fade']);
export const kindOf = b => ['say', 'shot', 'wait', 'fade', 'sfx', 'world', 'mark', 'go'].find(k => k in b) || (b.who ? 'act' : null);

// What is wrong with a scene, in plain words. [] = fine.
export function faults(scene, people = null, moves = null) {
  const bad = [], marks = new Set(scene.beats.filter(b => 'mark' in b).map(b => b.mark)), known = id => id === 'hero' || !people || people.has(id);
  const say = (i, t) => bad.push(`${scene.id} beat ${i}: ${t}`);
  scene.beats.forEach((b, i) => {
    const k = kindOf(b); if (!k) return say(i, 'does nothing');
    if (k === 'say') { if (!b.text) say(i, 'has no words'); if (!known(b.say)) say(i, `nobody is called ${b.say}`); for (const c of b.choices || []) if (c.go && !marks.has(c.go)) say(i, `the answer "${c.text}" leads to ${c.go}, which is not there`); }
    if (k === 'act' && !known(b.who)) say(i, `nobody is called ${b.who}`);
    if (k === 'act' && b.do && moves && !moves.has(b.do)) say(i, `there is no move called ${b.do}`);
    if (k === 'act' && ['reach', 'point'].includes(b.do) && !b.at) say(i, `${b.do}: at what?`);
    if (k === 'go' && !marks.has(b.go) && b.go !== 'end') say(i, `jumps to ${b.go}, which is not there`);
    if (k === 'shot') for (const id of [b.shot.on, b.shot.with]) if (typeof id === 'string' && !known(id)) say(i, `the camera looks for ${id}`);
  });
  // two lines, then something happens (the writing rules): never more than three lines in a row without a picture, a step or a silence
  let row = 0; scene.beats.forEach((b, i) => { if (kindOf(b) === 'say') { if (++row === 4) say(i, 'the fourth line in a row and nothing has happened'); } else if (kindOf(b) !== 'mark') row = 0; if (b.choices) row = 0; });
  return bad;
}

// stage.begin(beat, kind) -> null (done at once) or { done() -> bool, cut() }     cut = be finished now
// stage.pick(answer)      an answer was given
export function createRun(scene, stage, onEnd) {
  let i = -1, now = null, t = 0, over = false, asking = false, rushing = false; const going = new Set();
  const markAt = n => n === 'end' ? scene.beats.length : scene.beats.findIndex(b => b.mark === n);
  function step() {
    for (let guard = 0; guard < 500 && !over; guard++) {
      if (++i >= scene.beats.length) return end();
      const b = scene.beats[i], k = kindOf(b); t = 0; now = null; asking = false;
      if (k === 'mark') continue;
      if (k === 'go') { i = markAt(b.go) - 1; continue; }
      if (k === 'wait') { if (rushing) continue; now = { done: () => t >= b.wait, cut() { t = 1e9; } }; return; }
      const job = stage.begin(b, k);
      if (b.choices) { asking = true; rushing = false; now = job || { done: () => false, cut() {} }; return; }
      if (!job) continue;
      if (rushing) { job.cut?.(); continue; }
      if (WAITS.has(k) || b.hold) { now = job; return; }
      going.add(job);
    }
  }
  function end() { if (over) return; over = true; now = null; for (const j of going) j.cut?.(); going.clear(); onEnd?.(); }
  return {
    start() { step(); },
    update(dt) { if (over) return; t += dt; for (const j of going) if (j.done()) going.delete(j); if (now && !asking && now.done()) step(); },
    // one press: this line, or this silence, is over
    next() { if (over || asking || !now) return; now.cut?.(); if (now?.done()) step(); },
    // the whole scene: straight to the next answer he has to give, or to the end. Everybody ends up where they belong
    skip() { if (over || asking) return; for (const j of going) j.cut?.(); going.clear(); rushing = true; now?.cut?.(); step(); },
    answer(n) { const c = asking && scene.beats[i].choices[n]; if (!c) return; stage.pick?.(c); asking = false; if (c.go) i = markAt(c.go) - 1; step(); },
    get beat() { return i; }, get asking() { return asking; }, get over() { return over; }
  };
}
