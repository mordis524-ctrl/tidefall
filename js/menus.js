// MENUS: title screen, hero creation, hero list, pause and settings.
// The game (js/main.js) passes in hooks; menus never touch game state directly.
import { listHeroes, lastHero, newHero, saveHero, deleteHero, exportSaves, importSaves, MAX_HEROES } from './save.js';
import { getVolume, setVolume, sfx } from './audio.js';
import { getMusicVolume, setMusicVolume, isMusicOn, setMusicOn } from './music.js';
import { OUTFITS, HAIR_COLORS } from './heroModel.js';

const $ = id => document.getElementById(id);
const SCREENS = ['title', 'classPick', 'create', 'select', 'pause', 'skills', 'pets', 'settings', 'confirm', 'stonecutter', 'souls'];   // STONES: + stonecutter · SOULS: + souls
const FULL = new Set(['title', 'classPick', 'create', 'select']);   // screens that hide the game HUD

// Class list: only the Warrior is playable for now.
import {CLASSES} from './data/classes.js';
let hooks = null, current = null, back = 'title', draft = null, onConfirm = null;

function show(id) {
  for (const s of SCREENS) $(s).classList.toggle('on', s === id);
  current = id;
  document.body.classList.toggle('inMenu', FULL.has(id));
  hooks.preview(id === 'create' ? draft : null);
}
function hideAll() { for (const s of SCREENS) $(s).classList.remove('on'); current = null; document.body.classList.remove('inMenu'); hooks.preview(null); }
const click = (id, fn) => $(id).addEventListener('click', () => { fn(); });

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
  draft = { name: '', cls: 'warrior', body: 'f', outfit: 'adventurer', hair: null };
  $('cName').value = '';
  const cc = $('cClass'); cc.innerHTML = '';
  for (const [id,c] of Object.entries(CLASSES)) {
    const b=document.createElement('button'),stats=c.startingStats;
    b.type='button';b.disabled=c.status!=='live';
    b.className=b.disabled?'cl':'cl on';
    b.innerHTML=`<b>${c.name} · ${b.disabled?'Coming soon':'Choose'}</b>
      <span>${c.role}</span><p>${c.identity}</p>
      <small>${stats.maxHp} HP · ${stats.dmg} damage · ${Math.round(stats.crit*100)}% crit<br>
      +${Math.round(stats.ms*100)}% speed · ${stats.regen} HP/s</small>`;
    b.onclick=()=>{
      if(c.status!=='live')return;
      draft.cls=id;
      $('chosenClass').textContent=c.name;
      show('create');$('cName').focus();
    };
    cc.append(b);
  }
  const choose = (boxId, opts, key) => {
    const box = $(boxId); box.innerHTML = '';
    for (const o of opts) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'cl' + (draft[key] === o.id ? ' on' : ''); b.textContent = o.name;
      b.addEventListener('click', () => { draft[key] = o.id; for (const x of box.children) x.classList.toggle('on', x === b); hooks.preview(draft); });
      box.appendChild(b);
    }
  };
  choose('cBody', [{ id: 'f', name: 'Female' }, { id: 'm', name: 'Male' }], 'body');
  choose('cOutfit', OUTFITS, 'outfit');
  const hb = $('cHair'); hb.innerHTML = '';
  for (const col of HAIR_COLORS) {
    const b = document.createElement('button'); b.type = 'button';
    if (col) { b.style.background = col; b.setAttribute('aria-label', 'hair color ' + col); }
    else { b.className = 'natural'; b.textContent = '✕'; b.title = 'Natural hair color'; b.setAttribute('aria-label', 'natural hair color'); }
    b.classList.toggle('on', draft.hair === col);
    b.addEventListener('click', () => { draft.hair = col; for (const x of hb.children) x.classList.toggle('on', x === b); hooks.preview(draft); });
    hb.appendChild(b);
  }
  show('classPick');
}
function createHero() {
  const name = $('cName').value.trim();
  if (!name) { $('cName').focus(); $('cName').placeholder = 'Your hero needs a name'; return; }
  const hero = newHero({ name, cls: draft.cls, body: draft.body, outfit: draft.outfit, hair: draft.hair });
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
    const cls = CLASSES[h.cls]?.name || 'Warrior';
    row.innerHTML = `<div class="dot" style="background:${h.outfit === 'robe' ? (h.body === 'f' ? '#6a2aa8' : '#2a5ab8') : '#e8dcc0'};border-color:${h.hair || (h.body === 'f' ? '#c2552a' : '#5a3418')}"></div>
      <div><b></b><span>${h.body === 'f' ? 'Female' : 'Male'} ${cls} · Level ${h.lvl} · ${h.gold} gold · played ${ago(h.played)}</span></div>
      <div class="acts"><button type="button" class="del">Delete</button><button type="button" class="go">Play</button></div>`;
    row.querySelector('b').textContent = h.name;
    row.querySelector('.go').addEventListener('click', () => { play(h); });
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
  const m = Math.round(getMusicVolume() * 100); $('musR').value = m; $('musV').textContent = m + '%';
  $('musMute').setAttribute('aria-pressed',isMusicOn()); $('musMute').textContent = isMusicOn() ? 'Music: on' : 'Music: off';
  show('settings');
}

// ---------- play / pause ----------
function play(hero) { hideAll(); hooks.play(hero); }
// TRAVEL: return-to-town shortcut only in a combat zone.
export function openPause() { if (current) return; hooks.setPaused(true); $('pTown').hidden = !hooks.canReturnTown(); $('pStone').hidden = hooks.canReturnTown(); show('pause'); }   // STONES: Stonecutter in town only
function resume() { hideAll(); hooks.setPaused(false); }
export function menuOpen() { return current !== null; }
export function toTitle() { openTitle(); }

// Esc inside menus: step back one screen.
function onEsc() {
  if (current === 'pause') resume();
  else if (current === 'pets' || current === 'skills' || current === 'stonecutter' || current === 'souls') show('pause');   // STONES + SOULS
  else if (current === 'settings' || current === 'confirm') (back === 'pause' ? show('pause') : back === 'select' ? openSelect() : openTitle());
  else if (current === 'create') show('classPick');
  else if (current === 'classPick' || current === 'select') openTitle();
}

export function initMenus(h) {
  hooks = h;
  document.addEventListener('click', e => {
    if (e.target.closest('.screen button:not(.coffer,.relic), #pastTreasure, #treasureBtn')) sfx('ribbon');
  }, true);
  click('tContinue', () => { const last = lastHero(); if (last) play(last); });
  click('tNew', openCreate);
  click('tLoad', openSelect);
  click('tSettings', () => openSettings('title'));
  click('tEdit', () => hooks.openEditor(true));   // from the title: open the New level window
  click('pEdit', () => { hooks.quit(); hooks.openEditor(); });
  click('classBack',openTitle);
  click('cBack',()=>show('classPick'));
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
  click('pauseClose', resume);
  // TRAVEL: travel owns the save and fade before leaving this pause screen.
  click('pTown', () => hooks.returnTown());
  click('pSkills',()=>{show('skills');hooks.skills();});
  click('skillsBack',()=>show('pause'));
  click('pPet', () => { show('pets'); hooks.renderPets(); });
  click('pPetsBack', () => show('pause'));
  click('pStone', () => { show('stonecutter'); hooks.stonecutter(); });   // STONES
  click('stoneBack', () => show('pause'));   // STONES
  click('pSouls', () => { show('souls'); hooks.souls?.(); });   // SOULS: Soul Altar / Spirit Medium / Codex
  click('soulsBack', () => show('pause'));
  click('pSettings', () => openSettings('pause'));
  click('pQuit', () => { hooks.quit(); openTitle(); });
  $('volR').addEventListener('input', e => { setVolume(e.target.value / 100); $('volV').textContent = e.target.value + '%'; hooks.volumeChanged(); });
  $('volR').addEventListener('change', () => sfx('coin'));
  $('musR').addEventListener('input', e => { setMusicVolume(e.target.value / 100); $('musV').textContent = e.target.value + '%'; });
  click('musMute', () => { setMusicOn(!isMusicOn()); $('musMute').setAttribute('aria-pressed',isMusicOn()); $('musMute').textContent = isMusicOn() ? 'Music: on' : 'Music: off'; });
  click('setBack', onEsc);
  click('cfNo', onEsc);
  click('cfYes', () => { const f = onConfirm; onConfirm = null; f && f(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && current && !$('bookAsk').open && !$('hatch').classList.contains('on')) { e.preventDefault(); e.stopImmediatePropagation(); onEsc(); } }, true);
}
