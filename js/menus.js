// MENUS: title screen, hero creation, hero list, pause and settings.
// The game (js/main.js) passes in hooks; menus never touch game state directly.
import { CREATOR } from './data/creator.js';   // CREATOR MODE is off
import { listHeroes, lastHero, newHero, saveHero, deleteHero, exportSaves, importSaves, MAX_HEROES } from './save.js';
import { getVolume, setVolume, sfx } from './audio.js';
import { setVoiceLevel, voiceLevel } from './talk/level.js';
import { getMusicVolume, setMusicVolume, isMusicOn, setMusicOn } from './music.js';
import { HAIR_COLORS } from './heroModel.js';
import { MODELS, needModel } from './models.js';
import { DYES, STARTING_DYES } from './data/dyes.js';
import { CLASS_LINES, lineOf, formOf } from './data/classLines.js';
import { initTideGlass, tideGlassRefresh } from './ui/tideGlass.js';   // TIDEGLASS: water light, bubbles, ripples
import { titleBackdrop, disposeTitleScene } from './title/titleScene.js';   // TITLESCENE: living 3D backdrop
import { waterMenus } from './menuWater/index.js';   // WATERMENUS: title, pause and settings on water

const $ = id => document.getElementById(id);
const SCREENS = ['title', 'classPick', 'create', 'select', 'pause', 'skills', 'wardrobe', 'classMaster', 'pets', 'settings', 'confirm', 'stonecutter', 'souls', 'smith', 'gambler'];   // STONES + SOULS + LOOKS
const FULL = new Set(['title', 'classPick', 'create', 'select']);   // screens that hide the game HUD
const BACKDROP = new Set(['title', 'classPick', 'select']);   // TITLESCENE: screens shown over the 3D title scene (create shows the hero in the world)

// Class list (js/data/classes.js); each class is the start of a class line (js/data/classLines.js).
import { initGraphicsRow } from './graphics/settingsRow.js';   // GRAPHICS: the High / Low choice in Settings
import { initSizeRow } from './ui/size.js';   // INTERFACE SIZE: Small, Medium, Large in Settings
import { initFullScreen } from './ui/wholeScreen.js';   // FULL SCREEN: the button in Settings and in the pause menu
import { initControls } from './controls/controlsUi.js';   // WASD: the Movement choice in Settings
import {CLASSES} from './data/classes.js';
import {NEW} from './data/tonight.js';import {drawTiers} from './ui/difficulty.js';   // STORY
import {CLASS_WORDS} from './data/demo/classes.js';   // DEMO
import {openingFilm} from './evershore/openingFilm.js';   // OPENINGFILM
import {DAY} from './data/dayOne/story.js'; import {DEMO} from './data/evershore.js';   // EVERSHORE: one class, no class cards, no way to another town
import {leave} from './ui/loading.js';import {carryScheme} from './controls/scheme.js';const withScheme=p=>{carryScheme(p);return p;};   // DEMO: off to the beach
import {openReport} from './ui/report.js';   // REPORT: "Report a problem"
import {icon} from './ui/icons.js';   // ICONS: drawn glyphs (class cards, swatches)
// Each class card's drawn glyph (js/ui/icons.js).
const CLASS_ICON = { warrior: 'sword', rogue: 'daggers', ranger: 'bow', mage: 'staff', summoner: 'orb' };
import {classStatsAt} from './heroStats.js';import {GROWTH_TEXT} from './data/classStats.js';const growthOf=id=>GROWTH_TEXT[id]||'';   // BALANCE: class pick numbers
let hooks = null, current = null, back = 'title', draft = null, onConfirm = null;

function show(id) {
  for (const s of SCREENS) $(s).classList.toggle('on', s === id);
  current = id;
  document.body.classList.toggle('inMenu', FULL.has(id));
  hooks.preview(id === 'create' ? draft : null);
  tideGlassRefresh();   // TIDEGLASS: light up the new screen's glass
  if (waterMenus.on) return waterMenus.screen(id, BACKDROP.has(id) || ((id === 'settings' || id === 'confirm') && back !== 'pause'));   // WATERMENUS
  titleBackdrop(BACKDROP.has(id) || ((id === 'settings' || id === 'confirm') && back !== 'pause'));   // TITLESCENE: the 3D dusk scene behind the front menus
}
function hideAll() { for (const s of SCREENS) $(s).classList.remove('on'); current = null; document.body.classList.remove('inMenu'); hooks.preview(null); tideGlassRefresh(); waterMenus.screen(null); disposeTitleScene(); }   // TIDEGLASS + TITLESCENE: a game is starting, free the backdrop
const click = (id, fn) => $(id).addEventListener('click', () => { fn(); });

// ---------- title ----------
function openTitle() {
  const last = lastHero(), any = listHeroes().length > 0;
  $('tContinue').style.display = last ? '' : 'none';
  if (last) $('tContinueWho').textContent = `${last.name} · Level ${last.lvl}`;
  $('tLoad').style.display = any ? '' : 'none'; if ($('tQuick')) $('tQuick').style.display = any ? '' : 'none';
  if (NEW.openingFilm && NEW.homeStart) openingFilm.ready(!any);   // OPENINGFILM
  show('title');
}

// ---------- create ----------
// DEMO + OPENING: a new hero wakes on the beach (js/opening/), the way through the class cards stays for somebody who has seen it
const beach = NEW.demo && NEW.opening;
function newOne() {
  if ((NEW.threeDays || NEW.nellCall && NEW.evershore) && listHeroes().length < MAX_HEROES) { const hero = newHero({ name: DAY.name, cls: DEMO.cls, body: lineOf(DEMO.cls).gender }); const go = () => { saveHero(hero); play(hero); }; if (NEW.openingFilm && NEW.homeStart && !globalThis.tfNoOpeningFilm /* the test scripts */) { hideAll(); openingFilm.play(go); } else go(); return; }   // OPENINGFILM: saved after it, so who leaves in the middle sees it again. THREEDAYS: he is Nolan, and his colors are picked at the rain barrel
  if (!beach || listHeroes().length >= MAX_HEROES) return openCreate();   // full: openCreate says so
  leave('The Island'); location.replace('?' + withScheme(new URLSearchParams({ zone: 'startIsland', demo: '', new: 'opening' })));
}
function openCreate() {
  if (listHeroes().length >= MAX_HEROES) { openSelect(); hooks.toast(`You can have up to ${MAX_HEROES} heroes. Delete one to make room.`); return; }
  for (const id in CLASS_LINES) needModel(CLASS_LINES[id].start.model);   // the class bodies start loading while the player reads the cards
  // Gender comes from the class line in the alpha, so there is no separate male/female pick.
  draft = { name: '', cls: 'warrior', hair: null, hair2: null, dye: { main: null, trim: null, metal: null } };
  $('cName').value = '';
  const cc = $('cClass'); cc.innerHTML = '';
  for (const [id,c] of Object.entries(CLASSES)) {
    if (NEW.evershore && id !== DEMO.cls) continue;
    if (!CLASS_LINES[id] || c.status!=='live' && !NEW.demo/* DEMO: all five, the Mage too */) continue;   // POLISH: classes that aren't playable yet stay hidden (no "Coming soon" cards)
    const b=document.createElement('button'),stats=classStatsAt(id,1),/* BALANCE: same numbers as the game (js/data/classStats.js) */br=Object.values(lineOf(id).branches).map(x=>x.name).join(' or ');
    b.type='button';
    b.className='cl on';
    b.innerHTML=`<span class="clIcon">${icon(CLASS_ICON[id]||'sword')}</span><b>${c.name}</b>
      <span>${NEW.demo ? CLASS_WORDS[id][0] : c.role}</span><p>${NEW.demo ? CLASS_WORDS[id][1] : c.identity}</p>
      <small>${stats.maxHp} HP · ${stats.dmg} damage · ${Math.round(stats.crit*100)}% crit<br>
      +${Math.round(stats.ms*100)}% speed · ${stats.regen} HP/s${stats.dr?' · '+Math.round(stats.dr*100)+'% armor':''}<br>Grows: ${growthOf(id)}<br>Level 20 path: ${br}</small>`;
    b.onclick=()=>{
      draft.cls=id;draft.body=lineOf(id).gender;
      $('chosenClass').textContent=c.name;secondHair();hooks.preview(draft);
      show('create');$('cName').focus();
    };
    cc.append(b);
  }
  cc.style.setProperty('--cols', cc.children.length);   // POLISH: one row of equal cards, however many classes are open
  const db = $('cDye'); db.innerHTML = '';   // starting dye (main zone); more colors in the Wardrobe later
  for (const id of STARTING_DYES) {
    const b = document.createElement('button'); b.type = 'button';
    if (id) { b.style.background = DYES[id].hex; b.title = DYES[id].name; b.setAttribute('aria-label', 'dye ' + DYES[id].name); }
    else { b.className = 'natural'; b.innerHTML = icon('none'); b.title = 'Outfit colors'; b.setAttribute('aria-label', 'outfit colors'); }
    b.classList.toggle('on', draft.dye.main === id);
    b.addEventListener('click', () => { draft.dye = { ...draft.dye, main: id }; for (const x of db.children) x.classList.toggle('on', x === b); hooks.preview(draft); });
    db.appendChild(b);
  }
  hairRow($('cHair'), 'hair');
  // models with a second hair color (hair2 in js/models.js: the Mage's tips, the Rogue's streak) get their own row
  let h2 = $('cHair2');
  if (!h2) { $('cHair').insertAdjacentHTML('afterend', '<div class="lbl" id="cHair2Name"></div><div class="sw" id="cHair2"></div>'); h2 = $('cHair2'); }
  hairRow(h2, 'hair2');
  if (NEW.evershore) { cc.firstChild.onclick(); $('chosenClass').hidden = true; return; }
  show('classPick');
}
function secondHair() {
  const name = MODELS[formOf(draft).model]?.hair2;
  $('cHair2Name').textContent = name || ''; $('cHair2Name').style.display = $('cHair2').style.display = name ? '' : 'none';
  if (!name) draft.hair2 = null;
}
function hairRow(hb, key) {
  hb.innerHTML = '';
  for (const col of HAIR_COLORS) {
    const b = document.createElement('button'); b.type = 'button';
    if (col) { b.style.background = col; b.setAttribute('aria-label', 'hair color ' + col); }
    else { b.className = 'natural'; b.innerHTML = icon('none'); b.title = 'Natural hair color'; b.setAttribute('aria-label', 'natural hair color'); }
    b.classList.toggle('on', draft[key] === col);
    b.addEventListener('click', () => { draft[key] = col; for (const x of hb.children) x.classList.toggle('on', x === b); hooks.preview(draft); });
    hb.appendChild(b);
  }
}
function createHero() {
  const name = $('cName').value.trim() || (NEW.evershore ? DEMO.nobody : '');   // EVERSHORE: with only a controller nobody can type
  if (!name) { $('cName').focus(); $('cName').placeholder = 'Your hero needs a name'; return; }
  const hero = newHero({ name, cls: draft.cls, body: lineOf(draft.cls).gender, hair: draft.hair, hair2: draft.hair2 });
  hero.cosmetics.wardrobe.dye = { ...draft.dye };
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
    const cls = formOf(h).title, dye = DYES[h.cosmetics?.wardrobe?.dye?.main]?.hex;
    row.innerHTML = `<div class="dot" style="background:${dye || '#e8dcc0'};border-color:${h.hair || '#5a3418'}"></div>
      <div><b></b><span>${cls} · Level ${h.lvl} · ${h.gold} gold · played ${ago(h.played)}</span></div>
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
// STORY: the difficulty in the pause menu. In a town it can be changed at any time; elsewhere it only says what is on.
let tierBox = null, stories = null;   // STORIES: "Boss stories" (js/stories/storyScreen.js)
export function difficulty() {
  if (!NEW.storyMode) return; const d = hooks.difficulty?.();
  if (!tierBox) { tierBox = document.createElement('div'); tierBox.id = 'pTier'; $('pResume').after(tierBox); }
  tierBox.hidden = !d; if (d) drawTiers(tierBox, { ...d, pick: d.pick && (id => { d.pick(id); sfx('uiClick|pickup'); difficulty(); }) });
}
export function openPause() { if (current) return; atStall = false; hooks.setPaused(true); const town = hooks.canReturnTown(); $('pTown').hidden = !town || NEW.evershore; $('pStone').hidden = town || NEW.noStones; $('pMaster').hidden = town; difficulty(); stories?.refresh(); show('pause'); }   // STONES + LOOKS: Stonecutter and Class Master in town only
// LOOKS: the Class Master (walk up to them in town, or Pause -> Class Master in town).
export function openClassMaster() { if (current) return; hooks.setPaused(true); show('classMaster'); hooks.classMaster(); }
// SHOPS: click the blacksmith or the Gambler in town.
let atStall = false;   // LAND: the stonecutter of another land closes back into the world, not into the pause menu
export function openShop(id) { if (current) return; atStall = true; hooks.setPaused(true); show(id); hooks.shop(id); }
function resume() { hideAll(); hooks.setPaused(false); }
export function menuOpen() { return current !== null; }
// LOOKS: close any pause screen and resume (the class-up moment plays in the world).
export function closeMenus() { if (current && !FULL.has(current)) resume(); }
export function toTitle() { openTitle(); }

// Esc inside menus: step back one screen.
function onEsc() {
  if (current === 'settings' && waterMenus.back()) return;   // WATERMENUS: from his buttons back to the page Controls
  if (current === 'pause' || current === 'classMaster' || current === 'smith' || current === 'gambler' || atStall && current === 'stonecutter') resume();
  else if (current === 'pets' || current === 'skills' || current === 'wardrobe' || current === 'stonecutter' || current === 'souls' || current === 'bossStories') show('pause');   // STONES + SOULS + LOOKS
  else if (current === 'settings' || current === 'confirm') (back === 'pause' ? show('pause') : back === 'select' ? openSelect() : openTitle());
  else if (current === 'create') NEW.evershore ? openTitle() : show('classPick');
  else if (current === 'classPick' || current === 'select') openTitle();
}

export function initMenus(h) {
  hooks = h;
  initTideGlass();   // TIDEGLASS
  initGraphicsRow();
  if (NEW.demo) import('./demo/coopButtons.js').then(m => m.addFriendButtons(h));   // DEMO: "Play with a friend" on the title and in Applebell's pause menu
  if (NEW.bossStories) import('./stories/storyScreen.js').then(m => { stories = m.addStoryScreen({ screens: SCREENS, show, hero: () => hooks.hero?.() }); });   // STORIES
  initSizeRow();
  initFullScreen();
  initControls();   // WASD: Movement choice, controls list, ability bar key names
  document.addEventListener('click', e => {
    if (e.target.closest('.screen button:not(.coffer,.relic), #pastTreasure, #treasureBtn')) sfx('uiClick|ribbon');
  }, true);
  click('tContinue', () => { const last = lastHero(); if (last) play(last); });
  click('tNew', newOne);
  if (beach) { const b = document.createElement('button'); b.type = 'button'; b.id = 'tQuick'; b.className = 'alt'; b.textContent = 'New Hero, skip the beach'; $('tNew').after(b); b.addEventListener('click', openCreate); }
  click('tLoad', openSelect);
  click('tSettings', () => openSettings('title'));
  if (!CREATOR) for (const id of ['tEdit', 'pEdit']) $(id)?.remove();          // CREATOR MODE is off (js/data/creator.js)
  else {
  click('tEdit', () => hooks.openEditor(true));   // from the title: open the New level window
  click('pEdit', () => { hooks.quit(); hooks.openEditor(); }); }
  click('classBack',openTitle);
  click('cBack',()=>NEW.evershore?openTitle():show('classPick'));
  click('cGo', createHero);
  $('cName').addEventListener('keydown', e => { if (e.key === 'Enter') createHero(); e.stopPropagation(); });
  click('sBack', openTitle);
  click('sNew', newOne);
  click('sExport', exportSaves);
  click('sImport', () => $('sFile').click());
  $('sFile').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    try { const n = await importSaves(f); hooks.toast(`Loaded ${n} hero${n === 1 ? '' : 'es'} from the backup`); }
    catch (err) { hooks.toast('That file is not a Tidefall backup'); }
    e.target.value = ''; openSelect();
  });
  click('pResume', resume);
  $('pauseClose').innerHTML = icon('close', { cls: 'inherit' }); click('pauseClose', resume);
  // TRAVEL: travel owns the save and fade before leaving this pause screen.
  click('pTown', () => hooks.returnTown());
  click('pSkills',()=>{resume();hooks.openHub('skills');});   // HUB: opens the hub on its tab
  click('skillsBack',()=>show('pause'));
  click('pWardrobe',()=>{resume();hooks.openHub('looks');});
  click('wrBack',()=>show('pause'));
  click('pMaster',()=>{show('classMaster');hooks.classMaster();});
  click('pPet', () => { resume(); hooks.openHub('pets'); });
  click('pPetsBack', () => show('pause'));
  click('pStone', () => { show('stonecutter'); hooks.stonecutter(); });   // STONES
  click('smithBack', resume); click('gamblerBack', resume);   // SHOPS
  click('stoneBack', () => atStall ? resume() : show('pause'));   // STONES
  click('pSouls', () => { resume(); hooks.openHub('souls'); });   // SOULS: Soul Altar / Spirit Medium / Codex
  click('soulsBack', () => show('pause'));
  click('pSettings', () => openSettings('pause'));
  click('pReport', () => openReport()); click('setReport', () => openReport());   // REPORT
  click('pQuit', () => { if (NEW.keepDemo) { import('./keepDemo/hero.js').then(m => m.startOver()); return; } if (NEW.evershore) { hooks.keep?.(); leave(DEMO.title); location.replace('?' + DEMO.param); return; } hooks.quit(); openTitle(); });   // EVERSHORE: its title has a page of its own
  $('volR').addEventListener('input', e => { setVolume(e.target.value / 100); $('volV').textContent = e.target.value + '%'; hooks.volumeChanged(); });
  $('volR').addEventListener('change', () => sfx('coinNew|coin'));
  $('musR').addEventListener('input', e => { setMusicVolume(e.target.value / 100); $('musV').textContent = e.target.value + '%'; });
  $('voiR').value = Math.round(voiceLevel() * 100); $('voiV').textContent = $('voiR').value + '%';
  $('voiR').addEventListener('input', e => { setVoiceLevel(e.target.value / 100); $('voiV').textContent = e.target.value + '%'; });
  $('voiR').addEventListener('change', async () => { const { recorded } = await import('./quests/recorded.js'), f = await recorded.find(null, null, 0, 'redmoon/way.home.where.0.mp3'); if (f) recorded.play(f, ''); });   // a real voice, Old Wendell's "Where to?"
  click('musMute', () => { setMusicOn(!isMusicOn()); $('musMute').setAttribute('aria-pressed',isMusicOn()); $('musMute').textContent = isMusicOn() ? 'Music: on' : 'Music: off'; });
  click('setBack', onEsc);
  click('cfNo', onEsc);
  click('cfYes', () => { const f = onConfirm; onConfirm = null; f && f(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && current && !$('evoScreen')?.classList.contains('on') && !$('bookAsk').open && !$('hatch').classList.contains('on')) { e.preventDefault(); e.stopImmediatePropagation(); onEsc(); } }, true);
}
