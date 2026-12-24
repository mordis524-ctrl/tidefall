// WASD: the Movement choice and the Controls list in Settings, and the key names on the ability bar.
import { SCHEMES } from '../data/controls.js';
import { keyLabel, onPad, onScheme, padKeys, scheme, schemeId, setScheme } from './scheme.js';

const $ = id => document.getElementById(id);

export function renderControls() {
  for (const slot of ['Q', 'W', 'E', 'R', 'S']) $('a' + slot).querySelector('small').textContent = keyLabel(slot);
  for (const b of $('moveMode').children) b.setAttribute('aria-pressed', b.dataset.scheme === schemeId());
  $('keyList').replaceChildren(...(padKeys()?.help() ?? scheme().help).map(([what, key]) => {
    const row = document.createElement('div'), a = document.createElement('span'), b = document.createElement('b');
    a.textContent = what; b.textContent = key;
    row.append(a, b);
    return row;
  }));
}
export function initControls() {
  $('moveMode').replaceChildren(...Object.entries(SCHEMES).map(([id, s]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.scheme = id; b.textContent = s.name;
    b.addEventListener('click', () => setScheme(id));
    return b;
  }));
  onScheme(renderControls); onPad(renderControls);   // CONTROLLER: its pictures and its list, and back
  renderControls();
}
