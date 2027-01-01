import {TREASURE as t,CURRENCIES} from './data/treasure.js';
import {RAR,STAT} from './data/items.js';
import {markName,markText} from './data/tidemarks.js';
import {keyLabel} from './controls/scheme.js';
import {sfx} from './audio.js';
import {ENEMIES} from './data/enemies.js';

export const wallet=h=>Object.entries(CURRENCIES).filter(([id])=>h.currency[id]).map(([id,name])=>name+' × '+h.currency[id]).join(' · ');

import {PET_NAMES,PET_RARITY} from './data/eggDrops.js';
import {picture} from './itemArt.js';
import {createChest,sparks} from './chestStage.js';
import {stonePicture,goldPicture} from './stones/stoneArt.js';
import {stoneText} from './data/tidestones.js';
import {createCardStage} from './items3d/cardStage.js';   // 3D CARDS: the real item floats out of the turned card (switch: js/data/itemShow.js)
import { NEW } from './data/newLooks.js';   // noStones
// Treasure cards: weapons, Tidestones (it.stone), eggs (it.egg) and the gold card (it.goldCard).
const art=it=>it.stone?stonePicture(it):it.goldCard?goldPicture():picture(it);

// Boss rolls go straight to Pets. This transient association leaves the saved
// treasure ledger and hatch queue alone. Spin eggs already belong to the ledger.
const bossEggs=new WeakMap();
export function showBossEggs(ledger,ids){
  if(ledger)bossEggs.set(ledger,ids.slice());
}
const rank=it=>t.order.indexOf(it.rar);
function eggReward(id){
  const label=PET_RARITY[id]||'Common';
  return {egg:id,name:(PET_NAMES[id]||id)+' egg',icon:'egg',label,
    rar:label==='Super rare'?'legendary':label==='Epic'?'named':label.toLowerCase()};   // 'named' is the purple Epic tier
}

export function openTreasure(h,bag,town){
  const dialog=document.getElementById('treasure'),ledger=h.treasure;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Opened again later: show only the gear still waiting to go in the bag (eggs already wait in Pets).
  const again=!!ledger.seen;
  const eggs=again?new Set():new Set([...ledger.eggs,...(bossEggs.get(ledger)||[])]);
  const list=again?[...(h.overflow||[])]:[...ledger.items,...Array.from(eggs,eggReward)];
  const best=Math.max(0,...list.map(rank));
  const chest=createChest(RAR[t.order[best]].c);
  const timers=new Set();
  const later=(fn,ms)=>{
    if(!ms||reduced)return fn();
    const id=setTimeout(()=>{timers.delete(id);fn();},ms);
    timers.add(id);
  };
  dialog.innerHTML=`<header><h2 id="prizeTitle">${again?'Treasure waiting':'Expedition treasure'}</h2>
    <div class="tally"></div></header>
    <section class="vault"><div class="spread"></div>
    <aside hidden aria-live="polite"></aside></section>
    <footer><button data-open>Open chest · Space</button>
    <button hidden data-all>Reveal all · Space</button>
    <button hidden data-bag>Collect to bag</button>
    <button hidden data-town class="alt">Return to Applebell Green</button></footer>`;
  dialog.setAttribute('aria-labelledby','prizeTitle');
  const find=s=>dialog.querySelector(s);
  const spread=find('.spread'),detail=find('aside'),all=find('[data-all]');
  find('.vault').prepend(chest.element);
  find('.tally').textContent=[ledger.zoneName||ledger.zone,ENEMIES[ledger.enemy]?.name||ledger.enemy,
    ledger.gold+' gold',ledger.sigils+' Boss Sigils'].filter(Boolean).join('  ·  ');
  let phase='closed',remaining=list.length,selected,auto=false;
  const cards=[];
  let show=null;   // 3D CARDS: made when the cards are dealt
  function inspect(b,it){
    selected?.classList.remove('inspecting');
    selected=b;b.classList.add('inspecting');
    detail.hidden=false;detail.style.setProperty('--glint',RAR[it.rar].c);
    detail.replaceChildren();
    const line=(tag,value)=>{
      const el=document.createElement(tag);el.textContent=value;detail.append(el);
    };
    line('strong',it.label||RAR[it.rar].n);
    line('h3',it.name);
    if(it.egg)line('p',h.pets.owned.some(p=>p.id===it.egg)?'Hatched · View in Pets':'Open Pets to hatch this egg.');
    else if(it.goldCard)line('p','Added to your purse');
    else if(it.stone){line('p',stoneText(it.stone,it.rank));line('em','Tidestone · in your stone pouch (Bag)');}
    else{if(it.ilvl)line('p','Item level '+it.ilvl);/* SCALING: item level */for(const [k,v] of Object.entries(it.stats))line('p',STAT[k].f(v)+' '+STAT[k].n);}
    if(it.slot==='weapon'&&NEW.noStones){if(it.powerName)line('p',it.powerName+': '+it.powerText);}else if(it.slot==='weapon'&&it.sockets)line('p',it.sockets+' socket'+(it.sockets>1?'s':'')+(it.powerName?'. '+it.powerName+': '+it.powerText:''));
    for(const m of it.marks||[])line('p',(m.deep?'Deep ':'')+markName(m,keyLabel)+': '+markText(m,keyLabel));   // TIDEMARKS
    if(it.flavor)line('em',it.flavor);
  }
  function finish(){
    phase='done';all.hidden=true;
    find('[data-bag]').hidden=find('[data-town]').hidden=false;
  }
  function card(it,i){
    const b=document.createElement('button'),r=rank(it);
    const offset=i-(list.length-1)/2;
    b.className='relic';b.dataset.rarity=it.rar;
    b.style.setProperty('--glint',RAR[it.rar].c);
    b.style.setProperty('--lean',Math.max(-7,Math.min(7,offset*3))+'deg');
    b.style.setProperty('--deal',Math.min(i,8)*48+'ms');
    b.setAttribute('aria-label','Reveal '+(it.label||RAR[it.rar].n)+' '+(it.egg?'egg':it.goldCard?'gold':it.stone?'Tidestone':it.slot));
    b.innerHTML=`<span class="tilt"><span class="turn">
      <span class="face veil"></span><span class="face front"></span>
      </span></span>${sparks()}`;
    for(const face of b.querySelectorAll('.face'))face.append(art(it));
    const tilt=b.querySelector('.tilt');
    let state='down';
    b.onpointermove=e=>{
      if(reduced)return;
      const box=b.getBoundingClientRect();
      show?.lean(b,(e.clientX-box.left)/box.width-.5,(e.clientY-box.top)/box.height-.5);
      tilt.style.transform='rotateY('+((e.clientX-box.left)/box.width-.5)*12+'deg) rotateX('+
        (.5-(e.clientY-box.top)/box.height)*10+'deg)';
    };
    b.onpointerleave=()=>{tilt.style.transform='';show?.lean(b,0,0);};
    b.onpointerenter=()=>{sfx('cardTick');if(state==='up')inspect(b,it);};
    b.onfocus=()=>{if(state==='up')inspect(b,it);};
    function flip(instant=false){
      if(state==='up'){inspect(b,it);return;}
      if(state!=='down')return;
      state='turning';
      if(r>=2&&!instant)b.classList.add('charging');
      later(()=>{
        b.classList.remove('charging');b.classList.add('flipped');show?.reveal(b,instant);
        if(!instant)sfx('turn');
        later(()=>{
          state='up';b.setAttribute('aria-label',it.name);
          if(!instant){
            if(r>=3&&(!auto||remaining===1)){b.classList.add('brilliant');sfx('sparkles');}
            if(!auto||remaining===1)sfx('reveal'+(auto?best:r));
          }
          if(!auto||!selected||r>=rank(list[Number(selected.dataset.index)]))inspect(b,it);
          if(!--remaining)finish();
        },instant?0:210);
      },instant?0:r>=3?370:r===2?210:0);
    }
    b.dataset.index=i;
    b.onclick=()=>flip();
    spread.append(b);cards.push({flip,b});show?.add(b,it);
  }
  function revealAll(instant=false){
    auto=true;
    cards.forEach(({flip,b},i)=>{
      if(!b.classList.contains('flipped'))later(()=>flip(instant),instant?0:Math.min(i,8)*75);
    });
  }
  // skip = the chest in the world already opened (owner, Dec 20): no second chest here, the cards deal straight away
  function open(instant=false,skip=false){
    if(phase!=='closed')return;
    phase='opening';find('[data-open]').hidden=true;
    if(skip)chest.element.hidden=true;
    if(!instant&&!skip){
      chest.open();sfx('creak');
      later(()=>sfx('sparkles'),340);
    }
    later(()=>{
      phase='cards';chest.dispose();spread.classList.add('dealt');
      if(list.length>4)spread.classList.add('many');
      if(list.length>4&&list.length<=8)spread.classList.add('rows2');
      if(!instant)sfx('fan');
      try{show=createCardStage(dialog,{reduced});}catch(err){console.warn('3D cards are off:',err);}
      list.forEach(card);all.hidden=false;
      balanceRows();
      if(!instant&&!reduced){
        // Read layout once after dealing. The vault is the offset parent.
        const vault=find('.vault'),cx=vault.clientWidth/2,cy=vault.clientHeight/2;
        const origins=cards.map(({b})=>[cx-b.offsetLeft-b.offsetWidth/2,cy-b.offsetTop-b.offsetHeight/2]);
        cards.forEach(({b},i)=>{
          b.style.setProperty('--origin-x',origins[i][0]+'px');
          b.style.setProperty('--origin-y',origins[i][1]+'px');
        });
        spread.classList.add('dealing');
      }
      if(!list.length)finish();
      else if(auto||instant)revealAll(instant);
      else all.focus();
    },instant?0:skip?120:740);
  }
  // 5 to 8 cards: two even rows (4 + 3, not 6 + 1). Padding narrows the row so it wraps where we want.
  function balanceRows(){
    spread.style.paddingInline='';
    if(list.length<=4||!cards.length)return;
    const rows=list.length<=8?2:Math.ceil(list.length/5),cols=Math.ceil(list.length/rows);
    const w=cards[0].b.offsetWidth,gap=parseFloat(getComputedStyle(spread).columnGap)||0;
    const full=spread.getBoundingClientRect().width,rowW=cols*w+(cols-1)*gap;
    spread.style.boxSizing='border-box';
    spread.style.paddingInline=Math.max(0,(full-rowW)/2-2)+'px';
  }
  // Collect: the cards fly into the Bag before the screen closes, so it's clear where they went.
  function flyToBag(done){
    const target=document.getElementById('bag')?.getBoundingClientRect();
    if(reduced||!cards.length||!target?.width)return done();
    const tx=target.left+target.width/2,ty=target.top+target.height/2;
    dialog.querySelectorAll('footer button').forEach(b=>b.disabled=true);
    detail.hidden=true;
    cards.forEach(({b},i)=>{
      const r=b.getBoundingClientRect();
      b.style.setProperty('--fly-x',(tx-r.left-r.width/2)+'px');
      b.style.setProperty('--fly-y',(ty-r.top-r.height/2)+'px');
      b.style.setProperty('--fly-delay',Math.min(i,10)*55+'ms');
      b.classList.add('flying');
    });
    sfx('fan');
    later(done,560+Math.min(cards.length,10)*55);
  }
  function advance(){
    if(phase==='closed')open();
    else if(phase==='opening')auto=true;
    else if(phase==='cards'&&!auto)revealAll();
  }
  chest.element.onclick=find('[data-open]').onclick=all.onclick=advance;
  dialog.onkeydown=e=>{
    if(e.code==='Space'&&phase!=='done'){e.preventDefault();if(!e.repeat)advance();}
  };
  const leave=fn=>{
    timers.forEach(clearTimeout);chest.dispose();show?.dispose();show=null;dialog.close();dialog.replaceChildren();fn();
  };
  find('[data-bag]').onclick=()=>flyToBag(()=>leave(bag));
  find('[data-town]').onclick=()=>leave(town);
  dialog.oncancel=e=>{e.preventDefault();leave(bag);};
  dialog.showModal();
  if(ledger.seen)open(true);else open(false,true);   // BOSSCHEST: the world chest was the opening; go straight to the loot
  ledger.seen=true;
}
