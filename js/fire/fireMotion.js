// FIRE MOTION: code-driven movement for the fire enemies that have no rig (rendering only).
//  rig 'scuttle' (Lava Beetle): fast low bob and side wiggle while it runs, a breathing swell when still, a forward
//    lunge with its head dipping when it bites.
//  rig 'float' (Flame Skull): hovers above the ground with a slow bob and drift, leans into its movement, and dives
//    forward at the hero when it attacks.
// animateFireBody(e, wind, hit, dt, time): e.mdl.body is moved inside the enemy's group (main.js owns e.g).
export function animateFireBody(e, wind, hit, dt, time) {
  const b = e.mdl?.body; if (!b) return;
  const rig = e.def?.rig, ph = e.ph || 0;
  const s = e.fm ??= { move: 0, lean: 0 };
  s.move += ((e.mv ? 1 : 0) - s.move) * Math.min(1, dt * 8);
  if (rig === 'scuttle') {
    const run = time * 22 + ph;
    b.position.y = s.move * Math.abs(Math.sin(run)) * .06;
    b.rotation.y = s.move * Math.sin(run * .5) * .12;                       // side to side as the legs work
    b.rotation.z = s.move * Math.sin(run) * .05;
    const breathe = 1 + (1 - s.move) * Math.sin(time * 2.2 + ph) * .025;
    b.scale.set(breathe, 1 / breathe, breathe);
    b.position.z = .35 * hit - .12 * wind;                                   // lunge
    b.rotation.x = .28 * hit - .18 * wind;                                   // head dips into the bite
  } else if (rig === 'float') {
    const hover = (e.def.hover ?? 1.05);
    b.position.y = hover + Math.sin(time * 2.1 + ph) * .14 - .35 * hit;
    b.position.x = Math.sin(time * 1.3 + ph * 2) * .08;
    s.lean += ((e.mv ? .32 : 0) - s.lean) * Math.min(1, dt * 4);
    b.rotation.x = s.lean + .55 * hit - .2 * wind;                           // leans in, then dives
    b.rotation.z = Math.sin(time * 1.7 + ph) * .1;
    b.rotation.y = Math.sin(time * .9 + ph) * .15;
    b.position.z = .7 * hit - .15 * wind;
  }
}
