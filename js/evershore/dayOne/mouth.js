// THE MOUTH OF A RECORDED VOICE (switch `threeDays`): how far it is open and how it is shaped at every moment of a line, for whoever speaks. Made from the recordings themselves by tools/evershore/voices.py.
//   const mouth = createMouth();   mouth.at('d1.meet.1', seconds) -> [open 0..1, shape -1 round .. 1 wide], or null when that line has no recording.       Goes into faceOf(body).talk (js/looks/face.js)
const FPS = 25;
export function createMouth(url = new URL('../../../assets/audio/voices/homeIsland/mouth.json', import.meta.url).href) {
  let all = {}, left = 1; fetch(url).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(j => { all = j; }).catch(e => console.warn('day one, mouth:', e.message)).finally(() => { left = 0; });
  const read = (s, f) => { const i = Math.min(s.length - 1, Math.floor(f)), j = Math.min(s.length - 1, i + 1); return +s[i] + (+s[j] - s[i]) * (f - Math.floor(f)); };
  return { ready: () => !left, at(key, seconds) { const m = all[key]; if (!m || seconds === null) return null; const f = Math.max(0, seconds * FPS - .5); return f >= m[0].length ? [0, 0] : [read(m[0], f) / 9, (read(m[1], f) - 4.5) / 4.5]; } };
}
