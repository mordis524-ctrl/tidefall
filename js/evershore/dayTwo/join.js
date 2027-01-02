// DAY THREE BEHIND DAY TWO (switches `dayTwo` and `dayThree`): it stands ready from the loading screen on, but it does nothing, paints nothing and nobody of it is seen before day two is over.
// Everything about day three itself: js/evershore/dayThree/, docs/NORTHLAND.md "Joining the three days".
export function joinDayThree({ env, root, day, day2, day3 }) {
  let awake = false, hidden = false; const lamps = root.children.filter(o => o.isPointLight && o.distance === 12), lamp = lamps.at(-1), one = day.night.lamp; if (lamp) lamp.visible = false;          // one camp fire, one lamp: a second one would make every picture of the island slower
  function hide() { day3.she.root.visible = false; day3.old.show(false); day3.stuff.fire.show(false); day3.stuff.glass(false); day3.blue.hide(); day3.boat.visible = false; day3.stuff.wrecked(false); }
  function wake() { awake = true; day3.she.root.visible = true; day2.clear(); for (const o of [day.stuff.rod, day.stuff.line, ...day.stuff.logs]) o.visible = false; day2.raftGone(); }
  const me = {
    // the storm is at its loudest and the picture is black: the morning begins
    begin() { const h = env.hero(); wake(); day2.storm.off(3.2); day2.daylight(); day3.light.frame(0); day3.begin(); day2.stage.dark(0, .01); h.questsTracked = null; },
    // is this hero in it, or right before it? Then it goes on by itself (put)
    on: h => !!h?.dayThree || !!h?.story?.done?.['dayTwo.over'] && !h.story.done['dayThree.over'],
    put() { const h = env.hero(); if (!h || env.game.G.quickHero || !me.on(h)) return false; h.dayThree ||= 'morning'; wake(); return day3.put(); },
    still: () => awake, ready: () => day3.ready(), waiting: () => day3.waiting(), warm: () => day3.warm(), *things() { if (awake) yield* day3.things(); }, reset() { awake = false; day3.reset(); hidden = false; if (lamp) lamp.visible = false; },
    update(dt) { if (!hidden && day3.ready()) { hidden = true; if (!awake) hide(); } if (awake) day3.update(dt); },
    frame(v, dt) { if (!awake) return; day3.frame(v, dt); if (lamp) { one.intensity = lamp.intensity; one.position.copy(lamp.position); } },
  };
  return me;
}
