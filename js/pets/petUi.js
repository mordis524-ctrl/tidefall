// The Pets screen (inside the pause menu) and the egg hatch popup. Screens only; the rules are in eggs.js.
import { PETS } from '../data/pets.js';
import { PET_ORDER, PET_NAMES, PET_RARITY, getDrops, describeSource } from '../data/eggDrops.js';
import { petState, hatch, equip } from './eggs.js';
import { passiveText } from './petBonuses.js';

const $ = id => document.getElementById(id);
const COLORS = { pip: ['#ff8439', '#fff2bf'], kip: ['#ff879a', '#68ffed'], scoop: ['#578def', '#86faff'], folio: ['#bc87ff', '#fff7ba'], raven: ['#7a2fc9', '#e6c9ff'] };
const thumb = id => `assets/art/pets/thumbs/${id}.jpg`;
const eggStyle = id => { const c = COLORS[id] || ['#ff8439', '#fff2bf']; return `--spot:${c[0]};--shell:${c[1]}`; };
const species = id => PET_NAMES[id] || (PETS[id] && PETS[id].name) || id;

// hooks: getHero(), equipPet(id|null), save(), setPaused(bool), toast(text)
export function createPetUi(hooks) {
  const queue = [];
  let hatching = false, fromMenu = false;   // fromMenu: the game is already paused by the pause menu

  // ---------- hatch popup ----------
  function popup() { return $('hatch'); }
  function closeHatch() {
    popup().classList.remove('on'); hatching = false; hooks.save();
    if (queue.length) showNext();
    else if (fromMenu) { fromMenu = false; render(); }
    else hooks.setPaused(false);
  }
  function showNext() {
    const id = queue.shift(); if (!id) return;
    hatching = true; if (!fromMenu) hooks.setPaused(true);
    const el = popup(), p = el.querySelector('.panel');
    p.innerHTML = `<h2>You found an egg!</h2><div class="petNote">Tap the egg to hatch it</div>
      <button class="eggBig" type="button" aria-label="Hatch the egg"><span class="eggShape" style="${eggStyle(id)}"></span></button>`;
    el.classList.add('on');
    const egg = p.querySelector('.eggBig');
    egg.addEventListener('click', () => {
      egg.classList.add('wobble');
      setTimeout(() => reveal(id), 900);
    }, { once: true });
  }
  function reveal(id) {
    const p = popup().querySelector('.panel');
    p.innerHTML = `<h2>It hatched!</h2><div class="reveal"><img src="${thumb(id)}" alt="${species(id)}">
      <div class="rar">${PET_RARITY[id] || ''} · ${species(id)}</div><div class="pas">${passiveText(id)}</div>
      <input type="text" maxlength="16" placeholder="Name it (optional)" aria-label="Pet name"></div>
      <div class="row"><button type="button" id="hEquip">Take it with me</button><button type="button" id="hKeep" class="alt">Keep for later</button></div>`;
    const done = equipIt => {
      const hero = hooks.getHero(); if (!hero) return closeHatch();
      const pet = hatch(hero, id, p.querySelector('input').value);
      if (pet && equipIt) hooks.equipPet(id);
      closeHatch();
    };
    $('hEquip').addEventListener('click', () => done(true));
    $('hKeep').addEventListener('click', () => done(false));
  }
  function hatchEggs(ids, menu = false) { if (!hatching) fromMenu = menu; queue.push(...ids); if (!hatching) showNext(); }
  function eggToast(ids) { hooks.toast(`You found ${ids.length > 1 ? 'eggs' : 'an egg'}! Open Pets in the pause menu to hatch ${ids.length > 1 ? 'them' : 'it'}.`); }

  // ---------- Pets screen ----------
  function hint(id) {
    const row = getDrops().find(r => r.pet === id);
    const where = row ? [...new Set(row.sources.map(describeSource))].join(' or ') : 'somewhere in the world';
    return `Could drop from ${where}`;
  }
  function render() {
    const hero = hooks.getHero(); if (!hero) return;
    const p = petState(hero), box = $('petsBody');
    const eggs = p.eggs.map((id, i) => `<button type="button" class="alt eggBtn" data-egg="${i}"><span class="eggShape" style="width:24px;height:32px;${eggStyle(id)}"></span>Hatch ${species(id)} egg</button>`).join('');
    const cards = PET_ORDER.map(id => {
      const own = p.owned.find(o => o.id === id);
      if (own) {
        const on = p.active === id;
        return `<div data-rarity="${PET_RARITY[id].toLowerCase()}" class="petCard${on ? ' active' : ''}"><img src="${thumb(id)}" alt=""><b>${own.name}</b><span class="rar">${PET_RARITY[id]} · ${species(id)}</span>
          <small>${passiveText(id)}</small><button type="button" data-equip="${id}"${on ? ' class="alt"' : ''}>${on ? 'Following you · put away' : 'Take with me'}</button></div>`;
      }
      const egg = p.eggs.includes(id);
      return `<div data-rarity="${PET_RARITY[id].toLowerCase()}" class="petCard locked"><img src="${thumb(id)}" alt=""><b>${egg ? 'An egg is waiting' : '???'}</b><span class="rar">${PET_RARITY[id]}</span><small>${egg ? 'Hatch it above' : hint(id)}</small></div>`;
    }).join('');
    box.innerHTML = `${eggs ? `<div class="petEggRow">${eggs}</div>` : ''}<div class="petGrid">${cards}</div>
      <div class="petNote">Only one pet follows you. Its small bonus works while it is out.</div>`;
    box.querySelectorAll('[data-equip]').forEach(b => b.addEventListener('click', () => { hooks.equipPet(p.active === b.dataset.equip ? null : b.dataset.equip); hooks.save(); render(); }));
    box.querySelectorAll('[data-egg]').forEach(b => b.addEventListener('click', () => {
      const id = p.eggs[+b.dataset.egg]; p.eggs.splice(+b.dataset.egg, 1); p.eggs.unshift(id);   // hatch the one tapped
      hatchEggs([id], true);
    }));
  }
  return { hatchEggs, eggToast, render };
}
