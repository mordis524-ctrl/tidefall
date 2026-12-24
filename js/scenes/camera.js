// WHERE THE CAMERA STANDS IN A STORY SCENE. A shot names people, not numbers, so it still fits when somebody is moved.
//   {on:'linnet', size:'close'}                 her face                 sizes: close, mid, wide
//   {on:'linnet', with:'hero', size:'over'}     over the hero's shoulder at her
//   {on:'linnet', with:'hero', size:'two'}      both of them, from the side
//   {from:[x,y,z], to:[x,y,z]}                  a fixed place, true heights
//   angle: the side of the world the camera stands on, in radians (0 = south of them), for a place where only one side works
//   Careful: the check for walls knows houses, but not towers, stairs or trees. Look at every shot once; if it is wrong, give it an angle.
//   side: 1 or -1, low: lower than the eyes (big and strong) as a number of meters, back: how much farther away (1 = as usual)
// framing(shot, find, clear) -> {from, to}      find(id) -> {x, z, y (the ground), eyes (how high), yaw}      clear(from, to) -> nothing in between
const FAR = { close: 1.9, mid: 2.7, wide: 8.5, over: 2.1, two: 4.2 };
export function framing(shot, find, clear = () => true) {
  if (shot.from) return { from: shot.from, to: shot.to };
  const a = find(shot.on), b = shot.with ? find(shot.with) : null, size = shot.size || (b ? 'two' : 'mid'), far = FAR[size] * (shot.back || 1), low = shot.low || 0;
  const eye = a.y + a.eyes, tries = [], first = shot.side || 1;
  const to = size === 'wide' ? [a.x, a.y + a.eyes * .6, a.z] : size === 'mid' ? [a.x, eye - .22, a.z] : [a.x, eye - .04, a.z];
  if (shot.angle !== undefined) return { from: [to[0] + Math.sin(shot.angle) * far, eye + (size === 'wide' ? 1.6 : .1) - low, to[2] + Math.cos(shot.angle) * far], to };
  if (size === 'over' && b) {
    const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l;
    to[0] += uz * .5 * first; to[2] -= ux * .5 * first;   // she stands left of the middle: the answers need the right side
    for (const s of [first, -first]) for (const k of [1, .7, .45]) tries.push([b.x + ux * far * .55 * k - uz * .62 * s, Math.max(b.y + b.eyes, eye) + .14 - low, b.z + uz * far * .55 * k + ux * .62 * s]);
  } else if (size === 'two' && b) {
    const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, dx = b.x - a.x, dz = b.z - a.z, gap = Math.hypot(dx, dz) || 1, out = Math.max(far, gap * 1.25 + 1.6);
    to[0] = mx; to[2] = mz; to[1] = (eye + b.y + b.eyes) / 2 - .25;
    for (const s of [first, -first]) for (const lean of [0, .35, -.35]) { const px = -dz / gap * s + dx / gap * lean, pz = dx / gap * s + dz / gap * lean, l = Math.hypot(px, pz); tries.push([mx + px / l * out, to[1] + .35 - low, mz + pz / l * out]); }
  } else for (const turn of [.42 * first, -.42 * first, .95 * first, -.95 * first, 1.5 * first, -1.5 * first]) tries.push([a.x + Math.sin(a.yaw + turn) * far, eye + (size === 'wide' ? 1.6 : .06) - low, a.z + Math.cos(a.yaw + turn) * far]);
  return { from: tries.find(p => clear(p, to)) || tries[0], to };
}
