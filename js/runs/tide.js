// THE TIDE (a dungeon map's rule, numbers in the map file): low, a bell as warning, high, and down again. Rules only, no drawing.
// The host moves the clock (`S.tide` is shared); every browser moves the water by itself, so nobody sees it jump.
//   water.level         height of the sea now          water.deep(x, z)   how deep a spot is
export function createTide(T, floorAt, dryLevel) {
  let t = 0, level = T.low; const ease = k => k * k * (3 - 2 * k); let from = T.low, to = T.low, m = 1;
  return {
    get level() { return level; }, get rising() { return m < 1 && to > from; },
    // host, every frame. still = the water has to stay low now
    clock(S, dt, still) {
      if (!S.tide) return; if (still) { S.tide = 'low'; t = T.seconds.low * .6; return; }
      if ((t -= dt) > 0) return;
      S.tide = S.tide === 'low' ? 'warn' : S.tide === 'warn' ? 'high' : 'low'; t = T.seconds[S.tide];
    },
    start(S, quick) { S.tide = 'low'; t = quick; },
    left: () => t,
    // every browser: the water follows
    move(S, dt) {
      const goal = S.tide === 'high' ? T.high : T.low; if (goal !== to) { from = level; to = goal; m = 0; }
      if (m < 1) { m = Math.min(1, m + dt / T.moves); level = from + (to - from) * ease(m); }
    },
    deep(x, z) { const l = dryLevel(x, z); return (l ?? level) - floorAt(x, z); },
    reset() { t = 0; level = from = to = T.low; m = 1; },
  };
}
