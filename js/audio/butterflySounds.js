// THE BUTTERFLY'S OWN SOUNDS, made in code. Its warning is a sound of its own: nothing else in the game rises and shivers like this.
export const butterflySounds = ({ tone, noise, boom, vary }) => {
  const glass = (f, delay, dur, peak) => { tone({ type: 'sine', f, dur, a: .004, peak, delay }); tone({ type: 'sine', f: f * 2.76, dur: dur * .45, a: .003, peak: peak * .28, delay }); tone({ type: 'triangle', f: f * 1.006, dur: dur * .8, a: .006, peak: peak * .3, delay }); };
  const wings = (delay, n, f) => { for (let i = 0; i < n; i++) noise({ dur: .035, a: .008, peak: .05, f: f + (i % 2) * 500, q: 1.6, delay: delay + i * .045 }); };
  return {
    // three glassy notes that climb and don't resolve, twice, over something low that wakes up
    flutterDanger: () => { [0, .52].forEach((d, k) => { [988, 1175, 1397].forEach((f, i) => glass(f * (k ? 1.0595 : 1), d + i * .085, .5 + (i === 2 ? .35 : 0), .085 + i * .015)); wings(d + .1, 8, 2300); }); boom(73, 49, 1.1, .32, .05); tone({ type: 'sawtooth', f: 73, f2: 78, dur: 1.1, a: .35, peak: .035 }); },
    flutterHello: () => { wings(0, 5, 2700); glass(vary(1568, .02), .06, .4, .04); glass(vary(2093, .02), .16, .5, .035); },
  };
};
export const BUTTERFLY_WISHES = wish => ({
  flutterDanger: wish('flutter_danger', 1.3, .8, 'A small glass butterfly in alarm: three quick high notes that climb and stay open, twice, wings shivering, one low breath of something big under it.', { echo: .35, big: true, duck: 1.2, code: 2.6, pitch: 0 }),
  flutterHello: wish('flutter_hello', .6, .4, 'Tiny wings and two soft glass notes, friendly.', { echo: .25, code: 2.4 }),
});
