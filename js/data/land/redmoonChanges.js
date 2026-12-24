// WHAT COMES AND GOES WITH THE STORY on the Redmoon Coast: pieces, parts of pieces and parts of rooms. js/land/changes.js reads it.
//   piece  'long_table' (all copies of it) or 'forge/chain' (one node of it)     on = the words that must be true to see it (js/story/facts.js)
//   room   the id of a room and `nodes` in it; loose = the blocks of that name in the room's file go away with them
// Blocks and lamplight of a whole piece follow by themselves when it is placed with late:true (js/data/land/redmoonDress.js).
const R = 'redmoon.', q = (id, ...s) => ({ any: s.map(x => ({ quest: [R + id, x] })) }), not = w => ({ not: w }), both = (...w) => not({ any: w.map(not) }), picked = a => ({ picked: [R + 'cook', a] });
const wellOpen = q('knot', 'shaft', 'foreman', 'tell', 'wedge', 'done'), chainGone = q('holdUntil', 'iron', 'done'), knotGone = q('sayWhen', 'hitch', 'loop', 'ask', 'free', 'hold', 'boats', 'turned', 'bell', 'done');
export const CHANGES = [
  // main 3: the old well beside the bell tower
  { piece: 'old_well/lid_on', on: not(wellOpen) }, { piece: 'old_well/lid_off', on: wellOpen }, { piece: 'old_well/deep', on: wellOpen },
  { piece: 'old_well/sash', on: { any: [{ quest: [R + 'knot', 'morning'] }, { quest: [R + 'knot', 'truth'] }] } }, { piece: 'old_well/claw', on: q('sayWhen', 'start', 'well') },
  // main 5: the chain sleeps behind the forge until she takes it apart
  { piece: 'forge/chain', on: not(chainGone) }, { piece: 'forge/last_link', on: not(chainGone) }, { piece: 'forge/loose_links', on: chainGone },
  // main 6: supper. The table stays for good
  { piece: 'long_table', on: q('supper', 'table', 'cut', 'boat', 'back', 'done') },
  { piece: 'long_table/food_constance', on: { any: [picked('constance'), not({ any: [picked('corvin'), picked('all')] })] } }, { piece: 'long_table/food_corvin', on: picked('corvin') }, { piece: 'long_table/food_all', on: picked('all') },
  { piece: 'forty_cups', on: q('holdUntil', 'done') }, { piece: 'frayed_rope', on: both(q('supper', 'cut', 'boat', 'back', 'done'), not(q('sayWhen', 'free', 'boats', 'hold', 'turned', 'bell', 'done'))) },
  // main 7: the knot has gone up
  { room: 'underBell', nodes: ['knot', 'first_loop', 'rope_down', 'rope_low'], loose: 'knot', on: not(knotGone) },
];
