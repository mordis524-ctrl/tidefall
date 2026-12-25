// A BOSS DIES, AND ONLY HE IS IN THE PICTURE (switch `bossDeaths`; owner, Dec 24): the hero, friend, pets, minions, auras, weapon flames and every
// effect of the fight are gone while his last scene plays, and come back after it. Rendering only: nothing here changes a rule.
//   begin() / end()     the scene starts / is over        act(f)   runs the scene itself: what it makes stays in the picture
//   hold()              once per frame, last thing before drawing (js/game/start.js)
// Whatever belongs to a hero has `userData.company = true` on its root, or is the player himself.
export function createDeathStage({ scene, player, fx }) {
  const hidden = new Map(), own = new WeakSet(); let on = false;
  const hers = o => o === player || o.userData.company || o.name === 'friend' || o.name === 'weaponLook' || o.name === 'turnMark';
  return {
    get on() { return on; },
    begin() { on = true; hidden.clear(); for (const f of fx) { f.life = Math.min(f.life, .001); f.mesh.visible = false; } },
    act(f) { if (!on) return f(); const was = new Set(fx); const r = f(); for (const x of fx) if (!was.has(x)) own.add(x); return r; },
    hold() {
      if (!on) return;
      for (const o of scene.children) if (hers(o)) { if (!hidden.has(o)) hidden.set(o, o.visible); else if (o.visible) hidden.set(o, true); o.visible = false; }
      for (const f of fx) if (!own.has(f)) { f.mesh.visible = false; f.life = Math.min(f.life, .001); }
    },
    end() { if (!on) return; on = false; for (const [o, v] of hidden) o.visible = v; hidden.clear(); },
  };
}
