// PHOTO MODE, the link: ?photo is enough, or ?photo&zone=bloomland. Loaded by index.html only when ?photo is there, before everything else:
// it writes out the switches each place needs, the same ones as in the demo. A throwaway hero, nothing is saved.
(() => {
  const p = new URLSearchParams(location.search), zone = p.get('zone') || 'newBellwake', set = (k, v) => { if (!p.has(k)) p.set(k, v); };
  for (const k of ['evershore', 'coop', 'edit', 'demo']) p.delete(k);
  p.set('zone', zone); set('play', ''); set('lvl', zone === 'bloomland' ? '18' : /^fire/.test(zone) ? '1' : '10'); set('noarrival', ''); set('raid', 'off');
  set('new', zone === 'bloomland' ? 'nearAll,packHits,lowBlade,softCliffs' : /^fire/.test(zone) ? 'fireIsland,nearAll,packHits,lowBlade' : 'evershore');
  history.replaceState(null, '', '?' + p.toString().replace(/=(?=&|$)/g, '').replace(/%2C/g, ','));
})();
