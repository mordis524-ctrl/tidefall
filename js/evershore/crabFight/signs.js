// THE SIGNS that teach (switch `rockCrab`): one at a time, big, with the button as the player has set it, on a controller or on the keys. Words: SIGNS in js/data/rockCrab.js.
//   sign.goal(id | null)      where he has to go: small, at the top, until it is taken away. It makes room while a big sign stands there
//   sign.show(id, seconds = until hide(id))      sign.hide(id?)      sign.id = what stands there now
import { KEYS, PAD } from '../../data/openCamera.js'; import { SIGNS } from '../../data/rockCrab.js';
import { keyWord, of, real } from '../../openCamera/buttons.js'; import { padKeys } from '../../controls/scheme.js'; import { brand, padIcon } from '../../ui/padIcons.js';
export function createSigns() {
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../../css/crabFight.css', import.meta.url).href; document.head.append(css);
  const box = document.createElement('div'), head = document.createElement('b'), line = document.createElement('span'); box.id = 'crabSign'; box.append(head, line); document.body.append(box); const goal = document.createElement('div'); goal.id = 'crabGoal'; document.body.append(goal); let id = null, left = 0, drawn = '';
  const button = what => padKeys() ? padIcon(real(of(PAD, what)) || 'east') : `<kbd>${keyWord(of(KEYS, what))}</kbd>`;
  function draw() { const now = id + '|' + !!padKeys() + brand() + of(PAD, 'dodge') + of(KEYS, 'dodge'); if (now === drawn) return; drawn = now; const [a, b = ''] = SIGNS[id]; head.innerHTML = a.replace(/\{(\w+)\}/g, (_, w) => button(w)); line.textContent = b; }
  return {
    get id() { return id; }, goal(what) { const t = what ? SIGNS[what][0] : ''; if (t && goal.textContent !== t) goal.textContent = t; goal.classList.toggle('on', !!t && id !== what); }, show(what, s = Infinity) { id = what; left = s; draw(); box.classList.add('on'); }, hide(what = id) { if (!id || id !== what) return; id = null; box.classList.remove('on'); },
    update(dt) { if (!id) return; draw(); if ((left -= dt) <= 0) this.hide(); },
  };
}
