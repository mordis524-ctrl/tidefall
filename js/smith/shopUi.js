// THE SHOP SCREENS: the blacksmith (break down, raise, wake, move a power) and the Gambler's three cards. Rules: js/smith/smithRules.js.
//   renderSmith(box, ctx)   renderGambler(box, ctx)   renderStall(box, ctx, who) = the small goods of a market stall (js/data/stalls.js), in the smith's own layout
// ctx = { hero(), kinds, changed(), toast(t), sfx(n), tip: { weapon(it, e), stone(key, e), hide() }, rng }
import {RAR} from '../data/items.js';
import {SMITH} from '../data/smith.js';
import {GAMBLER} from '../data/gambler.js';
import {stoneName,stoneItem,STONES,parseKey} from '../data/tidestones.js';
import {picture} from '../itemArt.js';
import {stonePicture} from '../stones/stoneArt.js';
import {buy,goodsOf,had} from './stallRules.js';   // LAND
import {breakDown,spares,scrapFor,raise,raisePrice,deedOf,wake,canMove,movePower,deal,pick} from './smithRules.js';
import { NEW } from '../data/newLooks.js';   // noStones

const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
const button=(text,act,cls='cut',off=false)=>{const b=el('button',cls,text);b.type='button';b.disabled=off;b.onclick=act;return b;};
let chosen=null,target=null,mode='raise';
// a weapon's sockets as a row of their own, so nothing lies over its picture
function sockets(it){const row=el('div','shopSockets');if(NEW.noStones){row.hidden=true;return row;}for(let i=0;i<(it.sockets||0);i++){const s=it.stones?.[i]&&parseKey(it.stones[i]),d=el('i',s?'on':'');if(s)d.style.setProperty('--g',STONES[s.id]?.color||'#ffe08a');row.append(d);}row.setAttribute('aria-label',`${it.sockets||0} sockets`);return row;}
// one job at the anvil: what it is and what it costs on top, its buttons always in the same line under it
function job(title,text,buttons,cls=''){const row=el('div','smithRow '+cls),line=el('p','');line.append(el('b','',title),' ',el('span','',text));row.append(line);const b=buttons.filter(Boolean);if(b.length){const k=el('div','smithKeys');k.append(...b);row.append(k);}return row;}
function tile(it,ctx,{on,act}={}){
  const b=el('button','slot smithTile'+(on?' on':''));b.type='button';b.dataset.rarity=it.rar;const c=RAR[it.rar].c;b.style.setProperty('--glint',c);b.style.borderColor=c;b.append(picture(it));b.setAttribute('aria-label',it.name);
  if(it.kept)b.append(el('i','keep','kept'));if(it.deed||it.awake)b.append(el('i','awake',it.awake?'awake':'ready'));
  b.onclick=act;b.onpointerenter=e=>ctx.tip.weapon(it,e);b.onpointerleave=()=>ctx.tip.hide();return b;
}
export function renderSmith(box,ctx){
  const h=ctx.hero(),worn=h.eq?.weapon,all=[worn,...h.inv].filter(it=>it?.slot==='weapon');if(!all.includes(chosen))chosen=all.find(w=>w.deed)||worn||all[0]||null;if(!all.includes(target))target=null;
  const again=()=>{ctx.tip.hide();renderSmith(box,ctx);},done=()=>{ctx.changed();again();};
  box.replaceChildren();
  const purse=el('p','purse2');purse.append(el('b','',String(h.scrap||0)),' scrap',el('span','gap'),el('b','',String(h.gold||0)),' gold');box.append(purse);
  const cols=el('div','smithCols'),left=el('section','smithBench'),right=el('section','smithRack');cols.append(left,right);box.append(cols);
  // the rack: everything he may touch
  right.append(el('h3','','Your weapons'));const grid=el('div','smithGrid');right.append(grid);
  for(const it of all)grid.append(tile(it,ctx,{on:it===chosen||it===target,act(){if(mode==='move'&&chosen&&it!==chosen&&canMove(chosen,it))target=it;else{chosen=it;target=null;mode='raise';}ctx.sfx('loot');again();}}));
  const plain=spares(h),worth=plain.reduce((a,it)=>a+scrapFor(it),0);
  right.append(button(plain.length?`Break down all white and blue: ${worth} scrap`:'No white or blue ones to break',()=>{const r=breakDown(h,plain);ctx.sfx('smithBreak');ctx.toast(`${r.n} weapons became ${r.scrap} scrap${NEW.noStones?'':'. Their stones are in your pouch'}`);done();},'cut wide',!plain.length));
  if(!chosen){left.append(el('p','','Bring me a weapon first.'));return;}
  // the anvil
  const c=RAR[chosen.rar].c,plate=el('div','anvil');plate.style.setProperty('--glint',c);plate.append(picture(chosen));const top=el('div','smithTop'),about=el('div','');top.append(plate,about);left.append(top);
  const name=el('h3','smithName',chosen.name);name.style.color=c;about.append(name,sockets(chosen),el('p','smithLine',`${RAR[chosen.rar].n}, level ${chosen.ilvl||1}, ${chosen.stats?.dmg||0} damage${chosen===worn?', in your hand':''}`));
  const acts=el('div','smithActs');left.append(acts);
  // raise
  const room=h.lvl-(chosen.ilvl||1),one=raisePrice(chosen,1),most=raisePrice(chosen,Math.max(1,room));
  const step=n=>()=>{const r=raise(h,chosen,n);if (r.error) { ctx.sfx('uiNo|'); return ctx.toast(r.error); }plate.classList.remove('struck');void plate.offsetWidth;plate.classList.add('struck');for(const [i,d] of [0,210,440].entries())setTimeout(()=>ctx.sfx('smithHit'+(i+1)),d);ctx.changed();setTimeout(()=>{ctx.toast(`${chosen.name}: ${r.from} damage is now ${r.to}`);again();},720);};
  acts.append(job('Raise',room>0?`Next level: ${one.scrap} scrap, ${one.gold} gold`:'It is at your level.',room>0?[button('One level',step(1),'cut',(h.scrap||0)<one.scrap||h.gold<one.gold),
    room>1&&button(`All ${room} levels`,step(room),'cut',(h.scrap||0)<most.scrap||h.gold<most.gold)]:[]));
  if(room>1)acts.lastChild.querySelector('span').textContent+=`. All ${room}: ${most.scrap} scrap, ${most.gold} gold`;
  // wake and move, only for a weapon with a power
  const deed=deedOf(chosen);
  if(deed||chosen.power){
    if(chosen.awake)acts.append(job('Awake',chosen.powerText,[],'power'));
    else if(chosen.deed)acts.append(job('Ready to wake','It got what it wanted. Stand back.',[button('Wake it',()=>{if(wake(h,chosen).error)return;plate.classList.add('waking');ctx.sfx('smithWake');ctx.changed();setTimeout(()=>{ctx.toast(chosen.powerName+' is awake');again();},1300);},'cut go')],'power'));
    else acts.append(job('Asleep',deed.ask+' Carry it when you do.',[],'power'));
    if(chosen.awake&&!chosen.powerOf&&chosen!==worn){
      if(mode!=='move')acts.append(job('Move its power',`Into another weapon. ${chosen.name} is gone for good then.`,[button('Choose a weapon',()=>{mode='move';target=null;again();})]));
      else acts.append(job('Move its power',target?`Into ${target.name}. ${chosen.name} is gone for good.`:'Pick the weapon that gets it.',[button('Never mind',()=>{mode='raise';target=null;again();}),holdButton('Hold to move it',!target,()=>{const from=chosen;if(movePower(h,from,target).error)return;ctx.sfx('smithWake');ctx.toast(`${target.name} has ${target.powerName} now`);chosen=target;target=null;mode='raise';done();})]));}
  }
  // break this one, keep this one
  if(chosen!==worn){
    const go=()=>{const it=chosen;chosen=null;const r=breakDown(h,[it]);ctx.sfx('smithBreak');ctx.toast(`${it.name} became ${r.scrap} scrap`);done();};
    acts.append(job('Break down',chosen.kept?'You asked me to leave this one alone.':`Gives ${scrapFor(chosen)} scrap.${NEW.noStones?'':' Its stones go to your pouch.'}`,[button(chosen.kept?'Let go of it':'Keep it safe',()=>{chosen.kept=!chosen.kept;done();}),
      !chosen.kept&&(chosen.power?holdButton('Hold to break it',false,go):button('Break it',go))]));}
}
// LAND: a market stall. The thing he looks at lies on the plate, the counter is on the right: the same window as at the smith's.
const goodPicture=g=>{const i=el('img','');i.src=new URL(`../../assets/art/stalls/${g.id}.webp`,import.meta.url).href;i.alt='';i.draggable=false;return i;};
let looked=null;
export function renderStall(box,ctx,who){
  const h=ctx.hero(),goods=goodsOf(h,who),again=()=>renderStall(box,ctx,who);if(!goods.includes(looked))looked=goods.find(g=>!g.once||!had(h,who,g.id))||goods[0];box.replaceChildren();
  const purse=el('p','purse2');purse.append(el('b','',String(h.gold||0)),' gold');box.append(purse);
  const cols=el('div','smithCols stall'),left=el('section','smithBench'),right=el('section','smithRack');cols.append(left,right);box.append(cols);
  right.append(el('h3','','On the counter'));const grid=el('div','smithGrid');right.append(grid);
  for(const g of goods){const n=had(h,who,g.id),b=el('button','slot smithTile'+(g===looked?' on':''));b.type='button';b.setAttribute('aria-label',g.name);b.style.borderColor='#8fe6de99';b.append(goodPicture(g));if(g.once&&n)b.append(el('i','','yours'));b.onclick=()=>{looked=g;ctx.sfx('loot');again();};grid.append(b);}
  const g=looked,n=had(h,who,g.id),gone=g.once&&n,plate=el('div','anvil'),top=el('div','smithTop'),about=el('div','');plate.style.setProperty('--glint','#8fe6de');plate.append(goodPicture(g));top.append(plate,about);left.append(top);
  about.append(el('h3','smithName',g.name),el('p','smithLine',g.note));
  const acts=el('div','smithActs');left.append(acts);
  acts.append(job(gone?'Yours':`${g.price} gold`,gone?'There was only one.':n?`You’ve had ${n} so far.`:'',[!gone&&button('Buy it',()=>{const r=buy(h,who,g.id);if (r.error) { ctx.sfx('uiNo|'); return ctx.toast(r.error); }ctx.sfx('coinsNew|coin');ctx.changed();again();ctx.toast(r.text);},'cut go',(h.gold||0)<g.price)]));
}
// Nothing precious breaks by a slip of the hand: the button has to be held while it fills.
function holdButton(text,off,act){
  const b=button(text,null,'cut hold',off);b.style.setProperty('--hold',SMITH.hold+'s');let t=0;const stop=()=>{clearTimeout(t);t=0;b.classList.remove('holding');};
  const start=()=>{if(b.disabled||t)return;b.classList.add('holding');t=setTimeout(()=>{stop();act();},SMITH.hold*1000);};
  b.onpointerdown=start;b.onpointerup=b.onpointerleave=b.onblur=stop;b.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)start();};b.onkeyup=stop;return b;
}
export function renderGambler(box,ctx){
  const h=ctx.hero(),table=h.gambler?.table,have=h.currency?.bossSigils||0,again=()=>{ctx.tip.hide();renderGambler(box,ctx);};box.replaceChildren();
  const purse=el('p','purse2');purse.append(el('b','',String(have)),' Boss Sigils');box.append(purse);
  const felt=el('div','felt');box.append(felt);
  if(!table){
    const g=el('div','offers');
    for(const [what,title,line] of [['weapon','A weapon','Of your kind, at your level.'],['stone','A Tidestone','Any of them, now and then a high rank.']].slice(0,NEW.noStones?1:2)){const cost=GAMBLER.costBySlot[what],o=el('div','offer');
      o.append(el('b','',title),el('span','',line),button(`Deal three: ${cost} Sigils`,()=>{const r=deal(h,what,ctx.rng,{kinds:ctx.kinds});if (r.error) { ctx.sfx('uiNo|'); return ctx.toast(r.error); }ctx.sfx('cardDeal');ctx.changed();again();},'cut go',have<cost));g.append(o);}
    const deck=el('div','deck');deck.setAttribute('aria-hidden','true');for(let i=0;i<3;i++){const c=el('div','back');c.innerHTML=BACK;deck.append(c);}
    felt.append(deck,g,el('p','smithLine','You pick one card, then you see all three.'));return;
  }
  felt.append(el('p','smithLine','Pick one. The other two turn over after it.'));
  const row=el('div','cards');felt.append(row);let open=false;
  table.cards.forEach((card,i)=>{
    const b=el('button','luck');b.type='button';b.setAttribute('aria-label','Card '+(i+1));const inner=el('div','turn'),back=el('div','back'),front=el('div','front');back.innerHTML=BACK;inner.append(back,front);b.append(inner);b.style.setProperty('--n',i);
    const it=card.stone?stoneItem(card.stone,card.rank):card;front.style.setProperty('--glint',RAR[it.rar].c);front.append(card.stone?stonePicture(card.key,{pips:false}):picture(card),...(card.stone?[]:[sockets(card)]),el('b','',card.stone?stoneName(card.stone,card.rank):card.name),el('small','',card.stone?'':RAR[card.rar].n+', '+card.stats.dmg+' damage'));
    b.onclick=()=>{if(open)return;open=true;const r=pick(h,i);if(r.error)return;b.classList.add('open','mine');ctx.sfx(['rare','epic','legendary','named'].includes(it.rar)?'lootRare':'loot');
      setTimeout(()=>{for(const o of row.children)if(o!==b)o.classList.add('open','lost');},650);ctx.taken(r);ctx.changed();
      setTimeout(()=>{ctx.toast(r.what==='stone'?`${it.name} is in your pouch`:`${it.name} is yours`);felt.append(button('Another round',again,'cut go'));},1200);};
    b.onpointerenter=e=>{if(b.classList.contains('open'))card.stone?ctx.tip.stone(card.key,e):ctx.tip.weapon(card,e);};b.onpointerleave=()=>ctx.tip.hide();row.append(b);
  });
}
// the back of his cards: a wave and a moon in gold on deep sea glass
const BACK='<svg viewBox="0 0 120 168" aria-hidden="true"><rect x="7" y="7" width="106" height="154" rx="11" fill="none" stroke="#ffd98a" stroke-width="2.5"/><rect x="13" y="13" width="94" height="142" rx="8" fill="none" stroke="#5fd8c8" stroke-width="1" opacity=".7"/><circle cx="60" cy="62" r="22" fill="#ffe9b8"/><circle cx="69" cy="56" r="19" fill="#123a63"/><g fill="none" stroke="#5fd8c8" stroke-width="4" stroke-linecap="round"><path d="M24 106q9-11 18 0t18 0 18 0 18 0"/><path d="M24 120q9-11 18 0t18 0 18 0 18 0" opacity=".65"/><path d="M24 134q9-11 18 0t18 0 18 0 18 0" opacity=".35"/></g><g fill="#ffd98a"><path d="M32 30l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4z"/><path d="M92 86l1.8 4.6 4.6 1.8-4.6 1.8L92 98.800l-1.800-4.600-4.600-1.800 4.600-1.800z"/></g></svg>';
