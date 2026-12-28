// THE CLOCK OF A TOWN, for any town: one hour hand that everything follows, the light, the shops, who is where. Pure, no three.js.
//   const clock = createClock({ hour: 9, day: 1 });   clock.update(dt)   clock.hour (0 to 24)   clock.day
//   clock.hold(20.4, 21.2)     time runs up to the second number and waits there (a party that lasts until the story goes on)      clock.hold(null) = it goes on
//   clock.skip(20)             the hero sits down and waits: the hours fly by until then. clock.flying
export const DAY_SECONDS = 24 * 45;          // a whole day in seconds of playing: 18 minutes. Nights are short, see SPEED
const SPEED = h => h > 22.5 || h < 5 ? 2.2 : 1;          // deep in the night the hours pass more quickly
export function createClock({ hour = 9, day = 1 } = {}) {
  let held = null, to = null;
  const me = { hour, day, get flying() { return to !== null; }, get held() { return !!held; }, night: () => me.hour >= 20 || me.hour < 5.5,
    hold(from, until) { held = from === null ? null : [from, until]; if (held && !between(me.hour, from, until)) me.hour = from; },
    skip(h) { if (!held) to = h; },
    update(dt) {
      if (held && Math.abs(me.hour - held[1]) < .02) return; let by = dt * 24 / DAY_SECONDS * SPEED(me.hour);
      if (to !== null) { by = dt * 3.4; const left = ((to - me.hour) % 24 + 24) % 24; if (by >= left) { by = left; to = null; } }
      if (held) by = Math.min(by, Math.max(0, held[1] - me.hour)); me.hour += by; if (me.hour >= 24) { me.hour -= 24; me.day++; }
    } };
  return me;
}
export const between = (h, a, b) => a <= b ? h >= a && h < b : h >= a || h < b;
