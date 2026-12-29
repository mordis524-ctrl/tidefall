// THE GROTTO, the water itself as plain numbers: two loops of rushing noise. Nothing in here has a pitch: the first version had little bubbles that slid upward, and to the owner's ears that was a spaceship (Dec 28).
// spray = false: the deep steady rush. true: the hiss of drops on top, thousands of tiny bursts of noise, each a bit different. Pure, so tools/open/fallsound.mjs can measure it.
export const RATE = 32000;
export function fallNoise(seconds, spray, dice = Math.random) {
  const n = Math.round(seconds * RATE), over = RATE, out = [];          // the end is laid softly over the beginning for one second, so nobody hears where it starts again
  for (let ch = 0; ch < 2; ch++) {
    const d = new Float32Array(n + over), o = new Float32Array(n); let a = 0, b = 0, c = 0, low = 0, swell = 1, to = 1, left = 0;
    for (let i = 0; i < d.length; i++) { const w = dice() * 2 - 1; if (left-- <= 0) { left = RATE * (.25 + dice() * .6) | 0; to = .82 + .36 * dice(); } swell += (to - swell) * .00012;          // water never falls quite evenly
      a = .99765 * a + w * .0990460; b = .96300 * b + w * .2965164; c = .57000 * c + w * 1.0526913; low += (w - low) * .22; d[i] = (spray ? (w - low) * .55 : a + b * .9 + c * .35 + w * .06) * swell; }
    if (spray) for (let k = Math.round((seconds + 1) * 420); k > 0; k--) { const at = dice() * d.length | 0, long = (.004 + .030 * dice() ** 2) * RATE, end = Math.min(d.length, at + long * 5 | 0), v = .25 + 1.3 * dice() ** 4, cut = .15 + .6 * dice(); let e = 1, l = 0; const fall = Math.exp(-1 / long); for (let i = at; i < end; i++) { const w = dice() * 2 - 1; l += (w - l) * cut; e *= fall; d[i] += (w - l * .8) * v * e * Math.min(1, (i - at) / 40); } }
    let sum = 0; for (let i = 0; i < n; i++) { const k = i / over; o[i] = k < 1 ? d[i] * Math.sqrt(k) + d[n + i] * Math.sqrt(1 - k) : d[i]; sum += o[i] * o[i]; } const g = .25 / Math.sqrt(sum / n); for (let i = 0; i < n; i++) o[i] = Math.max(-1, Math.min(1, o[i] * g)); out.push(o);
  }
  return out;
}
