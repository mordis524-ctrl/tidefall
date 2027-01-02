// A MOUTH FOR A LINE THAT NOBODY HAS RECORDED (switch `bigTalk`): it goes through the letters and opens, rounds and shuts as somebody would who says them, with short rests at commas and full stops. Pure, imports nothing.
//   const f = textMouth('Well, hey there!')      f(seconds since he began) -> [open 0..1, shape -1 round .. 1 wide], [0, 0] when he is done      f.long = seconds it takes
//   const m = createTextMouth(clock)             m.at(key, text) -> the same for the line that is being said now: a new key begins a new line. clock() = milliseconds
// For js/talk/stage/: big.mouth(() => m.at(key, text)), and as the `mouth` of createFollow. A recording always wins.
const VOWEL = { aw: [.85, -.45], au: [.85, -.45], oo: [.42, -1], ou: [.72, -.65], ow: [.75, -.6], oa: [.75, -.6], oi: [.7, -.3], oy: [.7, -.3], ee: [.34, 1], ea: [.42, .85], ai: [.55, .65], ay: [.55, .65], ie: [.6, .55], ew: [.38, -.9], ui: [.36, -.8], a: [.82, .25], e: [.5, .6], i: [.44, .7], o: [.78, -.5], u: [.55, -.35], y: [.38, .75] };
const SHUT = { m: [0, 0], b: [0, 0], p: [0, 0], f: [.07, .25], v: [.09, .25], w: [.2, -.95], q: [.2, -.8], r: [.24, -.35], l: [.28, .25], h: [.34, .1], k: [.26, .15], g: [.26, .1], j: [.2, -.35], n: [.18, .3], d: [.18, .35], t: [.16, .35], s: [.11, .55], z: [.12, .5], c: [.18, .3], x: [.14, .45] };
const LONG = { vowel: .125, cons: .060, lips: .075, word: .022, comma: .24, stop: .42 };
export function textMouth(text, pace = 1) {
  const L = [[0, 0, 0]]; let t = .06; const add = ([o, w], s) => { L.push([t + s * .5, o, w]); t += s; }, words = String(text).toLowerCase().replace(/[’']/g, '').match(/[a-z]+|[,;:—]|[.!?…]+/g) || [];
  words.forEach((w, n) => {
    if (/^[,;:—]/.test(w)) return add([0, 0], LONG.comma); if (/^[.!?…]/.test(w)) return add([0, 0], LONG.stop); const beat = .95 + .18 * Math.sin(n * 2.4 + w.length) + (w.length > 5 ? .08 : 0);          // no two words are opened equally wide
    for (let i = 0; i < w.length; i++) { const two = w.slice(i, i + 2), c = w[i]; if (c === 'e' && i === w.length - 1 && i > 1) continue; if (VOWEL[two]) { add([VOWEL[two][0] * beat, VOWEL[two][1]], LONG.vowel * 1.25); i++; } else if (VOWEL[c] && !(c === 'y' && !i)) add([VOWEL[c][0] * beat, VOWEL[c][1]], LONG.vowel); else if (c !== w[i - 1] && SHUT[c]) add(SHUT[c], SHUT[c][0] ? LONG.cons : LONG.lips); }
    t += LONG.word;
  }); L.push([t, 0, 0]); const long = t / pace; let at = 0;
  const f = s => { s *= pace; if (s >= t || s < 0) return [0, 0]; if (L[at][0] > s) at = 0; while (at < L.length - 2 && L[at + 1][0] <= s) at++; const a = L[at], b = L[at + 1], k = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0] || 1))), e = k * k * (3 - 2 * k); return [a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e]; }; f.long = long; return f;
}
export function createTextMouth(clock) { let key = null, f = null, from = 0; return { at(k, text) { if (k !== key) { key = k; f = textMouth(text); from = clock(); } return f((clock() - from) / 1000); }, get long() { return f?.long || 0; } }; }
