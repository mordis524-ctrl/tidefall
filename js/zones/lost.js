// A PLACE THAT ISN'T OPEN. A link that asks for a land behind its lock (js/land/gate.js), a land whose switch is off, or a name nobody knows used to open the old Drowned Keep without a word
// (the owner, Dec 31, 11:27 pm). Now: a test link (?play) goes to Halfstorm as it is in the demo, a plain link to the demo's first page. A saved hero on his way, or two players, go to the town.
//   elsewhere(params, is)  -> the address to go to instead, or null. is = does this page know the place? (js/world.js asks before it builds anything)
const KEPT = ['pass', 'lvl', 'fps', 'cls'];
export function elsewhere(params, is) {
  const zone = params.get('zone'); if (!zone || is || params.has('travel') || params.has('coop') || params.has('edit')) return null;
  if (!params.has('play')) return '?evershore';
  const keep = KEPT.filter(k => params.has(k)).map(k => '&' + k + (params.get(k) ? '=' + encodeURIComponent(params.get(k)) : '')).join('');
  return '?play&zone=newBellwake&new=evershore&noarrival' + (params.has('lvl') ? '' : '&lvl=6') + keep;
}
