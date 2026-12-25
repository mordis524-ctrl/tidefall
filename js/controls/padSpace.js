// CONTROLLER, from one thing on the screen to the next. Pure: boxes { left, top, right, bottom } in, the number of the next one out.
const mid = b => [(b.left + b.right) / 2, (b.top + b.bottom) / 2];
// How far apart two stretches are; 0 when they overlap
const gap = (a0, a1, b0, b1) => Math.max(0, b0 - a1, a0 - b1);

// Sideways he stays in his row as long as anything stands there, however far away
const sameRow = (a, b) => Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > Math.min(a.bottom - a.top, b.bottom - b.top) * .25;

export function nextTo(from, list, way) {
  const flat = way === 'left' || way === 'right', sign = way === 'right' || way === 'down' ? 1 : -1, [fx, fy] = mid(from); let best = -1, least = Infinity;
  list.forEach((b, i) => {
    if (!b || b === from) return; const [x, y] = mid(b), along = (flat ? x - fx : y - fy) * sign; if (along < 3) return;
    const edge = flat ? gap(from.left, from.right, b.left, b.right) : gap(from.top, from.bottom, b.top, b.bottom), side = flat ? gap(from.top, from.bottom, b.top, b.bottom) : gap(from.left, from.right, b.left, b.right);
    const slip = Math.abs(flat ? y - fy : x - fx);
    // beside each other in the other direction too (a wide row over a small button): fine; far off to the side: last choice
    if (side > 0 && side > along * 2.6) return;
    const score = edge + along * .22 + side * 2.4 + Math.min(slip, 400) * (side > 0 ? .3 : .12) + (flat && !sameRow(from, b) ? 5000 : 0); if (score < least) { least = score; best = i; }
  });
  return best;
}
// The closest one to where the last one stood (after a window has drawn itself again)
export function closest(from, list) {
  const [fx, fy] = mid(from); let best = -1, least = Infinity;
  list.forEach((b, i) => { const [x, y] = mid(b), d = Math.hypot(x - fx, y - fy); if (d < least) { least = d; best = i; } }); return best;
}
