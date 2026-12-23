// THE WAY AROUND THE FURNITURE: inside a room a click behind a counter, a bench or a person leads around it, as it does outside (paths.js).
// Pure: no page, no 3D. Rooms are small, so the whole way is looked for at once, on squares of a third of a meter.
//   indoorWay(from, to, { free(x, z, need) -> bool }) -> [[x,z],...]   from first, `to` (or the nearest spot he can get to) last
const S = .34, DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
export function indoorWay(from, to, { free, need = .42, most = 5200 }) {
  const X = i => from[0] + i * S, Z = j => from[1] + j * S, key = (i, j) => i * 4096 + j, gi = (to[0] - from[0]) / S, gj = (to[1] - from[1]) / S;
  // he may stand a little too close to something already: the first steps out of there are always allowed
  const ok = (i, j) => { const near = Math.hypot(i, j) * S < .7; return free(X(i), Z(j), near ? .12 : need); };
  const clear = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = .17; d < l; d += .17) { const x = a[0] + (b[0] - a[0]) * d / l, z = a[1] + (b[1] - a[1]) * d / l; if (!free(x, z, Math.hypot(x - from[0], z - from[1]) < .7 ? .12 : need - .04)) return false; } return true; };
  if (clear(from, to)) return [from, to];
  const cost = new Map([[key(0, 0), 0]]), back = new Map(), open = [[0, 0, 0]], shut = new Set(); let best = [0, 0], least = Math.hypot(gi, gj);
  for (let n = 0; open.length && n < most; n++) {
    let m = 0; for (let k = 1; k < open.length; k++) if (open[k][2] < open[m][2]) m = k; const [i, j] = open[m]; open[m] = open.at(-1); open.pop(); const at = key(i, j); if (shut.has(at)) continue; shut.add(at);
    const d = Math.hypot(gi - i, gj - j); if (d < least - 1e-6) { least = d; best = [i, j]; } if (d < 1.01) break;
    for (const [a, b] of DIRS) { const u = i + a, v = j + b, k = key(u, v); if (shut.has(k) || !ok(u, v) || a && b && !(ok(u, j) && ok(i, v))) continue; const c = cost.get(at) + Math.hypot(a, b); if (c < (cost.get(k) ?? 1e9)) { cost.set(k, c); back.set(k, [i, j]); open.push([u, v, c + Math.hypot(gi - u, gj - v)]); } }
  }
  const cells = []; for (let c = best; c; c = back.get(key(...c))) cells.unshift([X(c[0]), Z(c[1])]); cells[0] = from; if (least < 1.01 && free(...to, .1)) cells.push(to);
  const out = [from]; let i = 0; while (i < cells.length - 1) { let n = cells.length - 1; while (n > i + 1 && !clear(cells[i], cells[n])) n--; out.push(cells[n]); i = n; }      // pull the string tight
  return out;
}
