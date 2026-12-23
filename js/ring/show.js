// WHAT THE BIG RING SHOWS ON THE GLASS: names before a duel, the count, the rule, the board, three cards, how it went. Styles: css/ring.css.
// Everything that waits is told the time by update(dt), so that a paused or a stepped clock is fine.
import {FIGHTERS} from '../data/ring/fighters.js';
import {RULE} from '../data/ring/rules.js';
import {SONGS,CHAIR,has} from '../data/ring/prizes.js';
import {NOTES} from '../data/ring/words.js';
import {icon} from '../ui/icons.js';
const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('../../css/ring.css',import.meta.url).href;
const el=(tag,o={},html='')=>{const e=document.createElement(tag);for(const k in o)k==='cls'?e.className=o[k]:e.setAttribute(k,o[k]);e.innerHTML=html;return e;},esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
// ---- twelve small pictures, all our own: one ink, two or three flat colors
const P=(d,f,o='')=>`<path d="${d}" fill="${f}" stroke="#170b2a" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round" ${o}/>`,L=(d,c='#170b2a',w=4)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,O=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="#170b2a" stroke-width="3.4"/>`;
const ART={
  bottle:P('M38 12h20v14c10 5 16 14 16 26 0 18-11 32-26 32S22 70 22 52c0-12 6-21 16-26z','#e0445a')+P('M35 8h26v11H35z','#c98f55')+L('M18 82 80 14','#ffe08a',9),
  one:O(48,48,36,'#ffc94a')+P('M41 30l13-7v48H41V41l-7 3v-9z','#fff6e0'),
  ring:O(48,48,39,'#a8323a')+O(48,48,22,'#f0c48a')+L('M48 6v12M48 78v12M6 48h12M78 48h12','#fff6e0',5),
  drop:P('M48 8c14 20 26 32 26 48a26 26 0 0 1-52 0C22 40 34 28 48 8z','#4ab8e0')+L('M36 58c1 8 6 12 13 13','#eafcff',6),
  fist:P('M20 40c0-8 10-9 12-3 0-9 13-9 14-1 1-8 14-7 14 2 2-6 13-5 13 3v18c0 14-10 24-25 24S20 72 20 58z','#ffb98a')+L('M33 38v12M47 37v13M60 40v11')+L('M8 20l8 7M78 16l-8 8M88 40l-9 1','#ffe08a',6),
  back:P('M44 20 14 46l30 26V56h34V36H44z','#b98aff')+L('M62 46h8','#fff6e0',5),
  lamp:P('M30 34h36l6 34H24z','#33305a')+P('M36 22h24l6 12H30z','#8a6ab4')+P('M22 68h52v10H22z','#8a6ab4')+L('M48 12v10')+L('M40 46l16 14M56 46 40 60','#ffe08a',5),
  slipper:P('M10 58c10 4 20-14 34-16 16-2 38 8 42 20 1 8-4 12-14 12H22C12 74 8 66 10 58z','#e87a5a')+P('M42 42c8 8 8 18 4 30h28c12 0 14-10 10-14-8-10-26-18-42-16z','#ffd98a'),
  foot:P('M34 34c14-6 28 4 28 20 0 10-6 12-6 20 0 10-8 14-16 12-10-2-10-12-10-22 0-12-8-22 4-30z','#ffc9a0')+O(32,24,6,'#ffc9a0')+O(44,17,6.5,'#ffc9a0')+O(57,18,6,'#ffc9a0')+O(67,26,5.5,'#ffc9a0'),
  lemon:P('M14 52c0-20 16-32 34-32s32 12 32 26c0 4 6 6 6 10s-6 4-9 8c-6 9-17 14-30 14-19 0-33-10-33-26z','#ffe13a')+L('M30 42c4-6 10-9 17-10','#fffbe0',6)+P('M30 20c4-10 16-12 22-8-4 8-14 12-22 8z','#5fae4a'),
  rope:L('M10 30c22-18 30 34 52 18 12-9 20-2 24 8','#170b2a',18)+L('M10 30c22-18 30 34 52 18 12-9 20-2 24 8','#e0443c',11)+O(14,32,9,'#ffd98a')+O(82,58,9,'#7fe0d4'),
  swap:P('M12 34h44V20l28 21-28 21V48H12z','#ffc94a')+P('M84 66H42v12L18 62l24-16v10h42z','#4fd0c8')};
export const art=id=>`<svg viewBox="0 0 96 96" aria-hidden="true">${ART[RULE[id]?.art]||ART.one}</svg>`;
export function drawArt(id){const i=new Image();i.src='data:image/svg+xml;utf8,'+encodeURIComponent(art(id).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" '));return i;}
const letters=(name,cls='')=>{const l=[...name.toUpperCase()];return `<div class="big ${cls} ${l.length>9?'long':''}" style="--gap:${Math.min(80,900/l.length)}ms">${l.map((c,i)=>`<i style="--i:${i}">${c===' '?'&nbsp;':esc(c)}</i>`).join('')}</div>`;};
export function createShow({pause,sfx}){
  document.head.append(css);const names=el('div',{id:'ringNames'}),count=el('div',{id:'ringCount'}),rule=el('div',{id:'ringRule'});rule.hidden=true;document.body.append(names,count,rule);let win=null,timers=[];
  const later=(s,fn)=>timers.push({t:s,fn});
  function close(){if(!win)return;win.remove();win=null;pause(false);sfx('turn');}
  function open(id,html,{onClose,free=true}={}){
    win?.remove();const w=win=el('div',{id,cls:'ringWin'},`<section role="dialog" aria-modal="true">${free?`<button type="button" class="close" aria-label="Close">${icon('close',{cls:'inherit'})}</button>`:''}${html}</section>`);document.body.append(w);pause(true);sfx('turn');const out=()=>{close();onClose?.();};
    w.querySelector('.close')?.addEventListener('click',out);w.addEventListener('pointerdown',e=>e.stopPropagation());w.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'&&free)out();});(w.querySelector('button.main,button:not(.close):enabled')||w).focus?.({preventScroll:true});return w;
  }
  const shut=k=>!has({beat:k.beat},{beat:k.need});
  return {
    get open(){return !!win;},close,
    // ---- names ----
    hero(name,title){names.innerHTML=letters(name)+`<div class="sub called" style="--at:${.35+Math.min(.9,name.length*.08)}s">${esc(title)}</div>`;names.classList.add('on');},
    foe(f){names.innerHTML=`<div class="versus">against</div>`+letters(f.name,'foe')+`<div class="sub called" style="--at:.9s">${esc(f.called)}</div><div class="sub" style="--at:1.3s">${esc(f.card[0])}</div><div class="sub" style="--at:2.5s">${esc(f.card[1])}</div>`;names.classList.add('on');},
    noNames(){names.classList.remove('on');},
    count(n){count.textContent=n;count.classList.remove('on','last');void count.offsetWidth;count.classList.add('on');if(n===9)count.classList.add('last');},
    // ---- the rule of the round ----
    rule(id,score){rule.hidden=!id&&!score;if(rule.hidden)return;const pip=(c,n)=>`<span class="pips ${c}">${[1,2,3].map(i=>`<u class="${i<=n?'on':''}"></u>`).join('')}</span>`;rule.innerHTML=(score?pip('me',score[0]):'')+(id?art(id)+`<span>${esc(RULE[id].sign)}</span>`:score?'<span>Loser’s Choice</span>':'')+(score?pip('them',score[1]):'');},
    // ---- the board: who, and which kind of evening ----
    board(r,{kind='name',pick,song,title,titles,songOn,titleOn,best}){
      let mode=kind;const beat=Object.keys(r.beat||{}).length;
      const draw=()=>{const w=open('ringBoard',`<h2>The Big Ring</h2><p class="hint"></p><div class="tabs"><button type="button" data-k="name" class="${mode==='name'?'on':''}">One Name</button><button type="button" data-k="loser" class="${mode==='loser'?'on':''}">Loser’s Choice</button></div>
        <div class="grid">${FIGHTERS.map(f=>{const need=f.bells===3?3:f.bells===2?1:0,no=need>beat,b=r.beat?.[f.id],l=r.fair?.[f.id];return `<button type="button" class="who" data-id="${f.id}" ${no?'disabled':''}><img src="assets/art/ring/${f.id}.webp" alt=""><b>${no?'Somebody':esc(f.name)}</b><em>${no?NOTES.locked(need):esc(f.called)}</em><div class="bells b${f.bells}" aria-label="${f.bells} of 3 bells">${'<i></i>'.repeat(f.bells)}</div><span>${no?'':esc(mode==='name'?(b?`Beaten ${b.n===1?'once':b.n+' times'}. Best: ${Math.round(b.best)} seconds`:f.how):l?`You ${l.won||0}, them ${l.lost||0}`:'First to three rounds')}</span></button>`;}).join('')}</div>
        <div class="foot"><div><h3>${NOTES.best}</h3><p>${esc(best())}</p></div><div><h3>On your chair</h3><p>${esc(titleOn()||'Beat somebody, and there’ll be a chair with your name on it.')}</p>${titles().map(t=>`<button type="button" class="t ${t===titleOn()?'on':''}">${esc(t)}</button>`).join('')}</div><div><h3>The band plays</h3>${SONGS.map(s=>has(r,s.needs)?`<button type="button" class="s ${s.id===songOn()?'on':''}" data-s="${s.id}">${esc(s.name)}</button>`:'').join('')}</div></div>`);
        w.querySelector('.hint').textContent=mode==='name'?'A duel. Your name goes first, in big letters.':'Best of five. Whoever goes down picks the rule of the next round.';
        for(const b of w.querySelectorAll('.tabs button'))b.onclick=()=>{mode=b.dataset.k;draw();};for(const b of w.querySelectorAll('.who'))b.onclick=()=>{close();pick(mode,b.dataset.id);};for(const b of w.querySelectorAll('.t'))b.onclick=()=>{title(b.textContent);draw();};for(const b of w.querySelectorAll('.s'))b.onclick=()=>{song(b.dataset.s);draw();};};
      draw();},
    // ---- three cards. mine = the hero picks; else the opponent does, after a moment ----
    cards(ids,{mine,name,choice,done}){
      const w=open('ringCards',`<h2>${esc(mine?NOTES.pickYou:NOTES.pickThem(name))}</h2><p class="hint">The rule holds for both of you.</p><div class="three">${ids.map((id,i)=>`<button type="button" class="card" style="--i:${i}" data-id="${id}">${art(id)}<div><b>${esc(RULE[id].name)}</b><br><span>${esc(RULE[id].text)}</span></div></button>`).join('')}</div>`,{free:false});ids.forEach((_,i)=>later(.1+i*.11,()=>sfx('card')));
      let taken=false;const take=id=>{if(taken)return;taken=true;sfx('picked');for(const b of w.querySelectorAll('.card'))b.classList.add(b.dataset.id===id?'yes':'no');later(mine?.55:1.5,()=>{close();done(id);});};
      if(mine)for(const b of w.querySelectorAll('.card'))b.onclick=()=>take(b.dataset.id);else{w.classList.add('theirs');later(1.7,()=>take(choice));}},
    // ---- how it went ----
    after({title,text,got=[],again,other,enough}){const w=open('ringAfter',`<h2>${esc(title)}</h2><p class="hint">${esc(text)}</p>${got.map(([a,b])=>`<div class="got"><b>${esc(a)}</b><br>${esc(b)}</div>`).join('')}<div class="row"><button type="button" class="main a">${NOTES.other}</button><button type="button" class="b">${NOTES.again}</button><button type="button" class="c">${NOTES.enough}</button></div>`,{onClose:enough});w.querySelector('.a').onclick=()=>{close();other();};w.querySelector('.b').onclick=()=>{close();again();};w.querySelector('.c').onclick=()=>{close();enough();};},
    // real seconds, also while the game is paused
    update(dt){for(const q of [...timers])if((q.t-=dt)<=0){timers.splice(timers.indexOf(q),1);q.fn();}},
    clear(){timers=[];if(win){win.remove();win=null;pause(false);}names.classList.remove('on');rule.hidden=true;}};
}
export const chairFor=r=>CHAIR.reduce((n,c,i)=>has(r,c.needs)?i+1:n,0);
