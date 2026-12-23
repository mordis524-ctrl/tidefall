import {eggArt} from '../eggArt.js';
import { GLASS } from '../hud/glassTide.js';
import { creature } from '../hud/glassBag.js';
import {icon} from '../ui/icons.js';   // ICONS: hearts and sparkles
import {askStory} from '../storyDialog.js';
// The Pets screen (inside the pause menu) and the egg hatch popup. Screens only; the rules are in eggs.js.
import { PETS, PET_RULES } from '../data/pets.js';
import { PET_ORDER, PET_NAMES, PET_RARITY, getDrops, describeSource } from '../data/eggDrops.js';
import {describeActive} from './petCombat.js';
import {stages,feed,canEvolve,changeForm} from './petProgress.js';
import {FRUIT} from '../data/fruitDrops.js';
import { petState, hatch, rename } from './eggs.js';
import { passiveText } from './petBonuses.js';

const $ = id => document.getElementById(id);
const thumb = id => `assets/art/pets/thumbs/${id}.jpg`;
const species = id => PET_NAMES[id] || (PETS[id] && PETS[id].name) || id;

// hooks: getHero(), equipPet(id|null), save(), setPaused(bool), toast(text)
export function createPetUi(hooks) {
  let selected;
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
      <button class="eggBig" type="button" aria-label="Hatch the egg"><img class="eggShape" alt="" src="${eggArt(id)}"></button>`;
    el.classList.add('on');
    const egg = p.querySelector('.eggBig');
    egg.addEventListener('click', () => {
      egg.classList.add('wobble');
      setTimeout(() => reveal(id), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 900);
    }, { once: true });
  }
  function reveal(id) {
    const p = popup().querySelector('.panel');
    p.innerHTML = `<h2>Meet ${stages(id)[0]}!</h2><div class="reveal"><img src="${thumb(id)}" alt="${species(id)}">
      <div class="rar">${PET_RARITY[id] || ''} · ${species(id)}</div><div class="pas">${passiveText(id)}</div>
      <input type="text" maxlength="16" placeholder="Name it (optional)" aria-label="Pet name"></div>
      <div class="row"><button type="button" id="hEquip">Take it with me</button><button type="button" id="hKeep" class="alt">Keep for later</button></div>`;
    const done = equipIt => {
      const hero = hooks.getHero(); if (!hero) return closeHatch();
      const pet = hatch(hero, id, p.querySelector('input').value);
      if(pet)selected=id;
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
  function render(effect) {
    const hero = hooks.getHero(); if (!hero) return;
    const p = petState(hero), box = $('petsBody');
    const eggs = p.eggs.map((id, i) => `<button type="button" class="alt eggBtn" data-egg="${i}"><img class="eggShape" alt="" src="${eggArt(id)}">Hatch ${species(id)} egg</button>`).join('');
    const pet=p.owned.find(o=>o.id===selected)||p.owned.find(o=>o.id===p.active)||p.owned[0];
    selected=pet?.id;
    hooks.preview(pet,effect);
    const cards=PET_ORDER.map(id=>{
      const own=p.owned.find(o=>o.id===id);

      return `<div data-rarity="${PET_RARITY[id].toLowerCase()}" class="petCard ${own ? (id===selected?'active':''):'locked'}">
        <img src="${GLASS ? creature(id) : thumb(id)}" alt="">${own?`<button data-id="${id}">${PETS[id]?.name||'Raven'}</button>`:''}<small></small></div>`;
    }).join('');
    box.innerHTML=`<div class="petEggRow">${eggs}</div><div class="petGrid">${cards}</div>`;
    PET_ORDER.forEach((id,i)=>{
      const card=box.querySelectorAll('.petCard')[i], btn=card.querySelector('button');
      card.querySelector('small').textContent=btn?(p.active===id?'Following':PET_RARITY[id]):p.eggs.includes(id)?'Egg ready':hint(id);
      if(btn)card.onclick=()=>{selected=id;render();};
    });
    if(pet){
    const d=document.createElement('section');
    d.className='petDetail';
    d.innerHTML=`<strong></strong> · ${species(selected)} · Lv ${pet.lvl??1}
      <progress max="${PET_RULES.xpPerLevel}" value="${pet.xp||0}"></progress>
      ${pet.lvl===PET_RULES.levelCap?'MAX':pet.xp+' XP'} · ${icon('heart')} ${pet.hearts||0}/${PET_RULES.hearts}
      <p>${passiveText(selected)}<br>${describeActive(pet,hooks.damage())}</p>
      <div class="row"><button>${p.active===selected?'Put away':'Equip'}</button><button data-rename>Rename</button>
      <button data-feed ${hero.fruit<FRUIT.cost||pet.lvl===PET_RULES.levelCap?'disabled':''}>Feed</button>
      <button data-form ${canEvolve(pet)?'':'disabled'}>${pet.evolved?(pet.form==='adult'?'Hatchling':'Adult'):'Evolve'}</button></div>`;
    d.querySelector('strong').textContent=pet.name;
    d.querySelector('button').onclick=()=>{hooks.equipPet(p.active===selected?null:selected);hooks.save();render();};
    const note=document.createElement('p');
    note.textContent=`Sunapple Fruit × ${hero.fruit} · +${FRUIT.xp} XP each`+(pet.evolved?'':` · Evolve at Lv ${PET_RULES.evolveLevel} and ${PET_RULES.hearts} hearts`);
    d.append(note);
    d.querySelector('[data-rename]').onclick=async()=>{
      const name=await askStory('Pet name','Rename',pet.name);
      if(name!==null){rename(hero,selected,name);hooks.save();render();}
    };
    d.querySelector('[data-feed]').onclick=()=>{
      const before=pet.lvl;
      if(feed(hero,pet)){hooks.save();render(pet.lvl>before?'level':'fed');}
    };
    d.querySelector('[data-form]').onclick=()=>{if(changeForm(pet)){hooks.save();render('form');}};
    if(effect){
      const fx=document.createElement('span');fx.className='petJoy';const h=icon('heart'),sp=icon('sparkle');
      fx.innerHTML=effect==='level'?h+' Level up '+h:effect==='form'?sp+sp+sp:h+h+h;   // effect: 'level' | 'fed' | 'form'
      fx.onanimationend=()=>fx.remove();d.append(fx);
    }
    box.append(d);
    }
    box.querySelectorAll('[data-egg]').forEach(b => b.addEventListener('click', () => {
      const id = p.eggs[+b.dataset.egg]; p.eggs.splice(+b.dataset.egg, 1); p.eggs.unshift(id);   // hatch the one tapped
      hatchEggs([id], true);
    }));
  }
  return { hatchEggs, eggToast, render };
}
