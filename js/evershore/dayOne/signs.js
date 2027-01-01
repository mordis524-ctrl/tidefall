// THE SIGNS OF THE FIRST FIGHT (switch `threeDays`): one line with its button, high in the middle of the screen, that says what to do right now. Words and when: SIGNS in js/data/dayOne/story.js
import { SIGNS } from '../../data/dayOne/story.js'; import { KEYS, PAD } from '../../data/openCamera.js'; import { keyWord, of, real } from '../../openCamera/buttons.js'; import { padKeys } from '../../controls/scheme.js'; import { padIcon } from '../../ui/padIcons.js'; import { mouse } from '../../ui/stillSigns.js';
export function createSigns() {
  const box = document.createElement('div'), words = document.createElement('span'); box.className = 'daySign'; box.hidden = true; box.setAttribute('role', 'status'); document.body.append(box); let shown = '';
  const key = k => { if (padKeys()) return padIcon(real(of(PAD, k))); const c = of(KEYS, k); return k === 'light' && (!c || /mouse/i.test(c)) ? mouse(0) : `<kbd>${keyWord(c)}</kbd>`; };
  return { show(state) { const s = SIGNS.find(x => x.when === state) || null, id = s ? s.when + !!padKeys() : ''; if (id === shown) return; shown = id; if (!s) { box.classList.remove('on'); return; } box.hidden = false; box.innerHTML = key(s.key); words.textContent = s.text; box.append(words); box.classList.toggle('now', s.when !== 'walk'); box.classList.remove('on'); void box.offsetWidth; box.classList.add('on'); } };
}
