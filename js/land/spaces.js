// THE INSIDES OF A LAND, the rules side: floors, walls and furniture of rooms that stand far away from the land (js/data/land/redmoonRooms.js).
// Pure: no three.js, no page. js/land/heights.js asks here for every spot that isn't on the land. Drawing and doors: js/land/rooms.js.
export function createSpaces(rooms, shapes, first, apart) {
  const place = {}, list = rooms.map(r => { const row = r.row || 0, i = place[row] = (place[row] ?? -1) + 1; return { ...r, row, x: first[0] + i * apart, z: first[1] + row * apart, shape: r.shape || shapes[r.piece] }; }).filter(r => r.shape);
  const at = (x, z) => { if (z < first[1] - 40 || x < first[0] - 40) return null; const X = first[0] + Math.round((x - first[0]) / apart) * apart, Z = first[1] + Math.round((z - first[1]) / apart) * apart; return list.find(r => r.x === X && r.z === Z) || null; };
  function ground(x, z) {
    const r = at(x, z); if (!r?.shape.heights) return 0;
    for (const h of r.shape.heights) if (!h.shape || (h.shape === 'circle' && Math.hypot(x - r.x - h.at[0], z - r.z - h.at[1]) <= h.r) || (h.shape === 'box' && Math.abs(x - r.x - h.at[0]) <= h.w / 2 && Math.abs(z - r.z - h.at[1]) <= h.d / 2)) return h.y;
    return 0;
  }
  // meters to the nearest wall, table or rope; below 0 = inside it
  function clear(x, z) {
    const r = at(x, z); if (!r) return -4;
    const u = x - r.x, v = z - r.z, [a, b, c, d] = r.shape.walk; let m = r.shape.round ? r.shape.round - Math.hypot(u, v) : Math.min(u - a, c - u, v - b, d - v);
    if (r.shape.hall) { const [e, f, g, h] = r.shape.hall; m = Math.max(m, Math.min(u - e, g - u, v - f, h - v)); }       // a way that leads out of a round room
    for (const [bx, bz, w, h, loose] of r.shape.blocks) { if (loose && r.gone?.has(loose)) continue; const p = Math.abs(u - bx) - w / 2, q = Math.abs(v - bz) - h / 2; m = Math.min(m, Math.min(Math.max(p, q), 0) + Math.hypot(Math.max(p, 0), Math.max(q, 0)) - .1); }
    const g = r.shape.ring; if (g && Math.hypot(u - g.gap[0], v - g.gap[1]) > g.gap[2] / 2) m = Math.min(m, Math.abs(Math.hypot(u - g.at[0], v - g.at[1]) - g.fence) - .16);
    return m;
  }
  // where a named spot of a room is in the world: [x, z, turn]. n picks one of many (seats, crowd)
  const spot = (id, name, n = 0) => { const r = list.find(q => q.id === id); let s = r?.shape.spots[name]; if (Array.isArray(s?.[0])) s = s[n]; return s ? [+(r.x + s[0]).toFixed(2), +(r.z + s[1]).toFixed(2), s[2] || 0] : null; };
  return { list, at, ground, clear, spot };
}
