// SPEED (Dec 29): one time for one picture. The game used to ask the clock in the middle of its work, so a step of the world was as long as the browser had been busy just then: now a little too long, now a little
// too short, and running looked uneven even at a high FPS. The browser tells every picture the moment it belongs to (what requestAnimationFrame hands over). Everything that moves in the picture steps by that,
// and the land with its hero's height (js/land/*/index.js, vista) by the very same step as the hero.
//   tick(t)            once at the start of a picture, js/game/start.js. t = the browser's time, or 0 when nobody draws (co-op in a hidden tab)
//   frameTime.now      milliseconds       frameTime.dt      seconds since the picture before
export const frameTime = { now: performance.now(), dt: 0 };
export function tick(t) {
  const real = performance.now(), was = frameTime.now, now = t > 0 && real - t < 250 && real - t > -50 ? Math.max(t, was) : Math.max(real, was);
  frameTime.dt = (now - was) / 1000; frameTime.now = now;
}
