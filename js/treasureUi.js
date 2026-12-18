import {TREASURE as t,CURRENCIES} from './data/treasure.js';
import {RAR,STAT} from './data/items.js';
import {sfx} from './audio.js';
import {ENEMIES} from './data/enemies.js';

export const wallet=h=>Object.entries(CURRENCIES).filter(([id])=>h.currency[id]).map(([id,name])=>name+' × '+h.currency[id]).join(' · ');

export function openTreasure(h,bag,town){
  const dialog=document.getElementById('treasure'),ledger=h.treasure;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  dialog.innerHTML=`<div class="panel wide"><h2>Expedition treasure</h2>
    <div class="chest">✦</div><button data-open>Open · Space</button>
    <div class="rewards"></div><p aria-live="polite"></p>
    <button data-all>Reveal all</button><button data-bag>Collect / View bag</button>
    <button data-town class="alt">Return to Applebell Green</button></div>`;
  const find=s=>dialog.querySelector(s);
  const cards=find('.rewards'),note=find('p');
  const list=[null,...ledger.items];
  let timer,index=0,opened=false;
  function draw(auto){
    clearTimeout(timer);
    opened=true;find('.chest').classList.add('opened');find('[data-open]').hidden=true;
    if(index===list.length){
      find('[data-all]').hidden=true;
      note.textContent=[(ledger.zoneName||ledger.zone)+' · '+(ENEMIES[ledger.enemy]?.name||ledger.enemy),ledger.eggs.length?'Eggs in Pets':'',h.overflow.length?h.overflow.length+' waiting for bag space':''].filter(Boolean).join(' · ');
      return;
    }
    const it=list[index++],card=document.createElement('button');
    if(it){
      card.dataset.rarity=it.rar;
      card.textContent=it.icon+' '+it.name;
      card.style.color=RAR[it.rar].c;
      card.onclick=()=>{note.textContent=Object.entries(it.stats).map(([k,v])=>STAT[k].f(v)+' '+STAT[k].n).join(' · ');};
    }else{
      card.textContent=ledger.gold+' gold · '+ledger.sigils+' Boss Sigils';
      sfx('coin');
    }
    cards.append(card);
    if(auto)timer=setTimeout(()=>draw(true),index===list.length?t.final:it&&t.order.indexOf(it.rar)>=t.order.indexOf('rare')?t.special:t.normal);
  }
  function reveal(){while(index<list.length)draw(false);draw(false);}
  function open(){
    if(opened)return;
    opened=true;find('.chest').classList.add('opened');sfx('pickup');
    timer=setTimeout(()=>draw(true),t.delay);
  }
  find('[data-all]').onclick=reveal;
  find('[data-open]').onclick=open;
  dialog.onkeydown=e=>{if(e.code==='Space'&&!opened){e.preventDefault();open();}};
  const leave=fn=>{clearTimeout(timer);dialog.close();fn();};
  find('[data-bag]').onclick=()=>leave(bag);
  find('[data-town]').onclick=()=>leave(town);
  dialog.oncancel=e=>{e.preventDefault();leave(bag);};
  dialog.showModal();
  if(reduced||ledger.seen)reveal();
  ledger.seen=true;
}
