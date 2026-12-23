// Which places a hero has already been to, so the big title is shown once per hero. Rules only, plain data in and out:
// hero.titles = { v: 1, seen: { zoneId: true } }. It is also read straight from storage, before the game has loaded.
export const TITLES_VERSION = 1;
export const noTitles = () => ({ v: TITLES_VERSION, seen: {} });   // a brand-new hero

// Heroes from before the titles: every place they show signs of having visited counts as seen.
function known(h) {
  const seen = {}, add = id => { if (id) seen[id] = true; };
  add('applebellGreen'); add(h.zone);
  for (const id in h.worldMap || {}) add(id);                                                   // the map they have uncovered
  for (const id in h.scaling?.beaten || {}) if (h.scaling.beaten[id]?.length) add(id);          // bosses beaten
  return seen;
}
export function titlesState(h) {
  if (h.titles?.v !== TITLES_VERSION) h.titles = { v: TITLES_VERSION, seen: known(h) };
  h.titles.seen ??= {};
  return h.titles;
}
export const hasSeen = (h, zone) => !!(h.titles?.v === TITLES_VERSION ? h.titles.seen : known(h))?.[zone];
export function markSeen(h, zone) { const t = titlesState(h); if (t.seen[zone]) return false; t.seen[zone] = true; return true; }
