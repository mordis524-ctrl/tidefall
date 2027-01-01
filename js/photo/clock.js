// THE CLOCK OF PHOTO MODE. Everything that moves asks performance.now of this page or gets the browser's time through at(): both can stand still, run slowly, or be pushed on by hand.
export function createClock() {
  const real = performance.now.bind(performance); let from = real(), base = from, speed = 1, still = false;          // the page's time was `base` when the real one was `from`
  const now = (t = real()) => still ? base : base + (t - from) * speed, here = () => { base = now(); from = real(); };
  performance.now = () => now();
  return {
    real, at: t => still ? base : t ? Math.max(base, now(t)) : t,
    get still() { return still; }, freeze(on) { if (on === still) return; here(); still = on; }, get speed() { return speed; }, set speed(v) { here(); speed = v; },
    push(ms) { here(); base += ms; },          // on by so much, also while it stands still
  };
}
