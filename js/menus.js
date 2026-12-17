// MENUS: title screen, hero creation, hero list, pause and settings.
// The game (js/main.js) passes in hooks; menus never touch game state directly.
import { listHeroes, lastHero, newHero, saveHero, deleteHero, exportSaves, importSaves, MAX_HEROES } from './save.js';
import { getVolume, setVolume, sfx } from './audio.js';

const $ = id => document.getElementById(id);
const SCREENS = ['title', 'create', 'select', 'pause', 'settings', 'confirm'];
const FULL = new Set(['title', 'create', 'select']);   // screens that hide the game HUD

// Class list: only the Warrior is playable for now.
const CLASSES = [
  { id: 'warrior', name: 'Warrior', note: 'Sword and steel' },
  { id: 'ranger', name: 'Ranger', note: 'Coming later', locked: true },
  { id: 'mage', name: 'Mage', note: 'Coming later', locked: true },
];
// Color choices for the hero (armor, trim, cape and plume).
export const PALETTE = {
  armor: ['#9fb0c8', '#c9d4e6', '#6c7a96', '#a8794f', '#6f9a86', '#8a6aa8'],
  trim: ['#e0a83a', '#c8ccd6', '#c0743a', '#6fd3e0', '#e87aa8'],
  cape: ['#c0304a', '#3a62c0', '#2f8a5a', '#7a3ab0', '#e07a2a', '#2e2a40'],
};

let hooks = null, current = null, back = 'title', draft = null, onConfirm = null;

function show(id) {
  for (const s of SCREENS) $(s).classList.toggle('on', s === id);
  current = id;
  document.body.classList.toggle('inMenu', FULL.has(id));
  hooks.preview(id === 'create' ? draft.colors : null);
}
function hideAll() { for (const s of SCREENS) $(s).classList.remove('on'); current = null; document.body.classList.remove('inMenu'); hooks.preview(null); }
const click = (id, fn) => $(id).addEventListener('click', () => { sfx('pickup'); fn(); });

// ---------- title ----------
function openTitle() {
  const last = lastHero(), any = listHeroes().length > 0;
  $('tContinue').style.display = last ? '' : 'none';
  if (last) $('tContinueWho').textContent = `${last.name} · Level ${last.lvl}`;
  $('tLoad').style.display = any ? '' : 'none';
  show('title');
}

// ---------- create ----------
function openCreate() {
  if (listHeroes().length >= MAX_HEROES) { openSelect(); hooks.toast(`You can have up to ${MAX_HEROES} heroes. Delete one to make room.`); return; }
  draft = { name: '', cls: 'warrior', colors: { armor: PALETTE.armor[0], trim: PALETTE.trim[0], cape: PALETTE.cape[0] } };
  $('cName').value = '';
  const cc = $('cClass'); cc.innerHTML = '';
  for (const c of CLASSES) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'cl' + (c.id === draft.cls ? ' on' : '');
    b.innerHTML = `${c.name}<small>${c.note}</small>`; b.disabled = !!c.locked;
    b.addEventListener('click', () => { draft.cls = c.id; for (const x of cc.children) x.classList.toggle('on', x === b); });
    cc.appendChild(b);
  }
  for (const part of ['armor', 'trim', 'cape']) {
    const box = $('c' + part[0].toUpperCase() + part.slice(1)); box.innerHTML = '';
    for (const col of PALETTE[part]) {
      const b = document.createElement('button'); b.type = 'button'; b.style.background = col; b.setAttribute('aria-label', part + ' color ' + col);
      b.classList.toggle('on', draft.colors[part] === col);
      b.addEventListener('click', () => { draft.colors[part] = col; for (const x of box.children) x.classList.toggle('on', x === b); hooks.preview(draft.colors); });
      box.appendChild(b);
    }
  }
  show('create');
  setTimeout(() => $('cName').focus(), 50);
}
function createHero() {
  const name = $('cName').value.trim();
  if (!name) { $('cName').focus(); $('cName').placeholder = 'Your hero needs a name'; return; }
  const hero = newHero({ name, cls: draft.cls, colors: { ...draft.colors } });
  saveHero(hero);
  play(hero);
}

// ---------- select ----------
function ago(ms) {
  const m = Math.round((Date.now() - ms) / 60000);
  if (m < 1) return 'just now'; if (m < 60) return m + ' min ago';
  const h = Math.round(m / 60); if (h < 24) return h + (h === 1 ? ' hour ago' : ' hours ago');
  const d = Math.round(h / 24); return d + (d === 1 ? ' day ago' : ' days ago');
}
function openSelect() {
  const list = $('sList'); list.innerHTML = '';
  const heroes = listHeroes();
  if (!heroes.length) list.innerHTML = '<div class="empty">No heroes yet. Make your first one!</div>';
  for (const h of heroes) {
    const row = document.createElement('div'); row.className = 'hero';
    const cls = CLASSES.find(c => c.id === h.cls)?.name || h.cls;
    row.innerHTML = `<div class="dot" style="background:${h.colors.armor};border-color:${h.colors.cape}"></div>
      <div><b></b><span>${cls} · Level ${h.lvl} · ${h.gold} gold · played ${ago(h.played)}</span></div>
      <div class="acts"><button type="button" class="del">Delete</button><button type="button" class="go">Play</button></div>`;
    row.querySelector('b').textContent = h.name;
    row.querySelector('.go').addEventListener('click', () => { sfx('pickup'); play(h); });
    row.querySelector('.del').addEventListener('click', () => ask(`Delete ${h.name} forever? This can't be undone.`, () => { deleteHero(h.id); openSelect(); }));
    list.appendChild(row);
  }
  show('select');
}
function ask(text, yes) { $('cfText').textContent = text; onConfirm = yes; back = current; show('confirm'); }

// ---------- settings ----------
function openSettings(from) {
  back = from;
  const v = Math.round(getVolume() * 100); $('volR').value = v; $('volV').textContent = v + '%';
  show('settings');
}

// ---------- play / pause ----------
function play(hero) { hideAll(); hooks.play(hero); }
export function openPause() { if (current) return; hooks.setPaused(true); show('pause'); }
function resume() { hideAll(); hooks.setPaused(false); }
export function menuOpen() { return current !== null; }
export function toTitle() { openTitle(); }

// Esc inside menus: step back one screen.
function onEsc() {
  if (current === 'pause') resume();
  else if (current === 'settings' || current === 'confirm') (back === 'pause' ? show('pause') : back === 'select' ? openSelect() : openTitle());
  else if (current === 'create' || current === 'select') openTitle();
}

export function initMenus(h) {
  hooks = h;
  click('tContinue', () => { const last = lastHero(); if (last) play(last); });
  click('tNew', openCreate);
  click('tLoad', openSelect);
  click('tSettings', () => openSettings('title'));
  click('tEdit', () => hooks.openEditor());
  click('pEdit', () => { hooks.quit(); hooks.openEditor(); });
  click('cBack', openTitle);
  click('cGo', createHero);
  $('cName').addEventListener('keydown', e => { if (e.key === 'Enter') createHero(); e.stopPropagation(); });
  click('sBack', openTitle);
  click('sNew', openCreate);
  click('sExport', exportSaves);
  click('sImport', () => $('sFile').click());
  $('sFile').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    try { const n = await importSaves(f); hooks.toast(`Loaded ${n} hero${n === 1 ? '' : 'es'} from the backup`); }
    catch (err) { hooks.toast('That file is not a Tidefall backup'); }
    e.target.value = ''; openSelect();
  });
  click('pResume', resume);
  click('pSettings', () => openSettings('pause'));
  click('pQuit', () => { hooks.quit(); openTitle(); });
  $('volR').addEventListener('input', e => { setVolume(e.target.value / 100); $('volV').textContent = e.target.value + '%'; hooks.volumeChanged(); });
  $('volR').addEventListener('change', () => sfx('coin'));
  click('setBack', onEsc);
  click('cfNo', onEsc);
  click('cfYes', () => { const f = onConfirm; onConfirm = null; f && f(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && current) { e.preventDefault(); e.stopImmediatePropagation(); onEsc(); } }, true);
}
