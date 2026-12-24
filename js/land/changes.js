// What comes and goes with the story (js/data/land/redmoonChanges.js): asks the hero's memory twice a second and shows, hides, blocks and frees.
// Looks: js/land/dress.js (hide) and the rooms. Rules: H.block (js/land/heights.js) and `loose` blocks of a room (js/land/spaces.js).
export function createChanges({ land, H, dress, rooms, knows, blocksOf, onWalk }) {
  const list = (land.changes || []).map(c => ({ ...c, was: null })), late = new Map(); let wait = 0;
  for (const p of land.dress || []) if (p.late) late.set(p.id, [...(late.get(p.id) || []), ...blocksOf(p)]);
  function check() {
    for (const c of list) {
      const on = knows(c.on);
      if (c.room) { const r = rooms?.room(c.room), s = land.rooms.list.find(q => q.id === c.room); if (!r || !s) continue; if (c.was !== on) (s.gone ||= new Set())[on ? 'delete' : 'add'](c.loose); for (const n of c.nodes) { const o = r.root?.getObjectByName(n); if (o) o.visible = on; (r.gone ||= new Set())[on ? 'delete' : 'add'](n); } c.was = on; continue; }
      if (c.was === on) continue; c.was = on; dress.hide(c.piece, !on);
      if (late.has(c.piece)) { H.block(c.piece, on ? late.get(c.piece) : null); onWalk?.(); }
    }
  }
  return { check, update(dt) { if ((wait -= dt) > 0) return; wait = .5; check(); } };
}
