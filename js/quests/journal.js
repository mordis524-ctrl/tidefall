// THE JOURNAL: every story he is in or has finished, and the page of guilds and factions (guildPage.js). One sheet of painted water.
//   const j=createJournal({book,hero,now,sfx,track(id)});  j.open('stories'|'guilds');  j.close();  j.on
import {BOOK,TALK} from '../data/questLook.js';
import {GUILDS} from '../data/guilds.js';
import {icon} from '../ui/icons.js';
import {active,record,stepOf,words} from './rules.js';
import {crest} from './crests.js';
import {canvas,cutOut,outline,seeded,stroke,tide,wash} from './paint.js';
import {lightPicture} from './lights.js';
import {guildPage} from './guildPage.js';

const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
export function createJournal({book,hero,now=()=>({}),sfx=()=>{},track=()=>{},pause=()=>{},pages=()=>[],root=document.body}={}){
  const box=el('dialog');box.id='qBook';box.setAttribute('aria-label','Journal');
  const sheet=el('div','qSheet'),art=el('canvas','qArt'),nav=el('nav','qTabs'),body=el('div','qBody'),x=el('button','qClose');
  x.type='button';x.setAttribute('aria-label','Close');x.innerHTML=icon('close');sheet.tabIndex=-1;sheet.append(art,nav,x,body);box.append(sheet);root.append(box);
  let page='stories',pick=null;
  const tabs={stories:'Stories',guilds:'Guilds and factions'};
  for(const [id,name] of Object.entries(tabs)){const b=el('button','',name);b.type='button';b.dataset.page=id;b.setAttribute('role','tab');b.onclick=()=>{sfx('uiClick|turn');page=id;paint();draw();};nav.append(b);}
  nav.setAttribute('role','tablist');
  // pages that belong to somebody else (pages() -> [{name, open()}]): the journal closes, then theirs opens
  const others=()=>{for(const b of nav.querySelectorAll('.qOther'))b.remove();for(const p of pages()){const b=el('button','qOther',p.name);b.type='button';b.onclick=()=>{box.addEventListener('close',()=>p.open(),{once:true});api.close();};nav.append(b);}};

  let sheetArt=null;const pads=['a','b','c'].map(n=>{const i=new Image();i.src=new URL(`../../assets/art/glassTide/pad-${n}.webp`,import.meta.url).href;return i;});
  function paint(){
    const w=sheet.offsetWidth,h=sheet.offsetHeight,look=TALK.looks[BOOK.look];if(!w)return;const u=w/1560,[,g]=canvas(w+60,h+60,art);g.translate(30,30);
    const cut={seed:'book',corners:[70*u,96*u,64*u,110*u],wob:2.4},key=w+'x'+h,shape=outline(w,h,cut);
    if(sheetArt?.key!==key)sheetArt={key,c:wash(w,h,look,'book',{motes:14,light:.7})};
    cutOut(g,shape,sheetArt.c,look,{w,h,ink:4,rim:3.4,inner:outline(w,h,{...cut,inset:13*u,wob:1.4})});
    if(page!=='stories')return;
    // every story that found its end floats here as a lantern
    g.save();g.clip(shape);tide(g,w,h,look,1.7,7*u,{deep:BOOK.deep*u});
    const done=Object.entries(hero.quests||{}).filter(([id,r])=>r.out&&book.quests.has(id)&&!book.quests.get(id).end?.[r.out]?.failed).slice(-BOOK.lanterns),r=seeded('lanterns'),glow=lightPicture('done');
    done.map((_,i)=>{const k=(i*.618034+.72)%1;return [150*u+k*(w-330*u),h-(BOOK.deep*(.3+.52*r()))*u,(.8+r()*.35)*u,i];}).sort((a,b)=>a[1]-b[1]).forEach(([x,y,s,i])=>{
      for(let n=0;n<4;n++){g.globalAlpha=.34-.07*n;stroke(g,seeded('r'+i+n),[x-(30-n*5)*s,y+(20+n*11)*s],[x+(30-n*5)*s,y+(19+n*11)*s],6*s,'#ffcf6a',.6);}
      g.globalAlpha=1;const p=pads[i%3];if(p.complete&&p.naturalWidth)g.drawImage(p,x-58*s,y-24*s,116*s,48*s);g.drawImage(glow,x-62*s,y-108*s,124*s,124*s);});
    g.restore();
  }
  // a brush stroke behind an element, painted to its size
  function brushed(e,color){const [c,g]=canvas(e.offsetWidth+44,e.offsetHeight+10),h=e.offsetHeight,w=e.offsetWidth,r=seeded(e.textContent);stroke(g,r,[8,h*.58+5],[w+36,h*.5+5],h*.96,'#07122e',.95,-3);stroke(g,r,[12,h*.57+5],[w+32,h*.5+5],h*.78,color,1,-3);stroke(g,r,[22,h*.36+5],[w*.8,h*.3+5],h*.24,'#fff',.2,-2);c.className='qBrush';e.prepend(c);}

  // ---- the stories ----
  function groups(){
    const out=new Map();
    for(const id in hero.quests||{}){const q=book.quests.get(id);if(!q)continue;
      const key=q.kind==='guild'?'guild:'+q.guild:q.kind==='side'?'side':'land:'+q.land;
      if(!out.has(key))out.set(key,{key,name:q.kind==='guild'?GUILDS[q.guild]?.name||q.guild:q.kind==='side'?BOOK.kinds.side:BOOK.lands[q.land]||q.land,art:q.kind==='guild'&&GUILDS[q.guild]?crest(GUILDS[q.guild].crest,GUILDS[q.guild].colors):'',list:[]});
      out.get(key).list.push(q);}
    const order=k=>k.startsWith('land')?0:k.startsWith('guild')?1:2;
    for(const g of out.values())g.list.sort((a,b)=>(!!record(hero,a.id).out)-(!!record(hero,b.id).out)||(record(hero,b.id).t||0)-(record(hero,a.id).t||0));
    return [...out.values()].sort((a,b)=>order(a.key)-order(b.key));
  }
  function stories(){
    const all=groups(),list=el('div','qList'),tale=el('article','qStory');body.append(list,tale);
    if(!all.length){tale.append(el('h2','','Nothing written yet'),el('p','qNow','Talk to people. The ones with a gold star over their heads have a story and nobody to finish it.'));return;}
    const ids=all.flatMap(g=>g.list.map(q=>q.id));if(!ids.includes(pick))pick=ids.includes(hero.questsTracked)&&active(hero,hero.questsTracked)?hero.questsTracked:ids.find(i=>active(hero,i))||ids[0];
    for(const g of all){const h=el('h3','',g.name);if(g.art)h.insertAdjacentHTML('afterbegin',g.art);list.append(h);
      for(const q of g.list){const r=record(hero,q.id),b=el('button',r.out?'done':'');b.type='button';b.dataset.id=q.id;if(q.id===pick)b.setAttribute('aria-current','true');
        const dot=el('i','qLamp'+(r.out?' out':''));b.append(dot,el('span','',q.name));
        if(!r.out&&q.id===hero.questsTracked)b.append(el('small','','Following'));
        b.onclick=()=>{pick=q.id;sfx('uiClick|cardTick');draw(true);};list.append(b);}}
    // the story itself: a string of lamps, one for every step, the last one lit
    const q=book.quests.get(pick),r=record(hero,pick),giver=book.people.get(q.giver),head=el('h2','',q.name);
    tale.append(head);const sub=[q.kind==='guild'?GUILDS[q.guild]?.name:BOOK.lands[q.land],giver&&'told by '+giver.name].filter(Boolean).join(', ');tale.append(el('p','qFrom',sub));
    if(q.tale)tale.append(el('p','qTaleLine',words(q.tale,hero,now())));
    const way=el('ol','qWay'),was=(r.was||[r.step]).filter(s=>q.steps[s]?.note);
    for(const s of was){const cur=!r.out&&s===r.step,li=el('li',cur?'now':'',words(q.steps[s].note,hero,now()));if(cur)li.setAttribute('aria-current','step');way.append(li);}
    if(r.out){const e=q.end?.[r.out];way.append(el('li','end'+(e?.failed?' lost':''),words(e?.memory,hero,now())||'It ended.'));}
    tale.append(way);
    if(!r.out){const on=q.id===hero.questsTracked,b=el('button','qFollow',on?'Following this story':'Follow this story');b.type='button';b.disabled=on;b.onclick=()=>{sfx('comboReady');track(q.id);draw(true);};tale.append(b);}
    brushed(head,r.out?BOOK.brush.done:BOOK.brush[q.kind]);
    requestAnimationFrame(()=>{way.lastElementChild?.scrollIntoView({block:'nearest'});});
  }
  function draw(keep){
    const top=keep?body.querySelector('.qList')?.scrollTop:0,focus=document.activeElement?.dataset?.id;body.replaceChildren();body.dataset.page=page;
    for(const b of nav.children){const on=b.dataset.page===page;b.setAttribute('aria-selected',on);b.querySelector('.qBrush')?.remove();if(on)brushed(b,'#d6426b');}
    if(page==='guilds')guildPage(body,hero,{sfx,brushed});else stories();
    const l=body.querySelector('.qList');if(l&&top)l.scrollTop=top;if(focus)body.querySelector(`[data-id="${focus}"]`)?.focus();
  }
  x.onclick=()=>api.close();
  box.addEventListener('click',e=>{e.stopPropagation();if(e.target===box)api.close();});for(const t of ['pointerdown','mousedown'])box.addEventListener(t,e=>e.stopPropagation());
  box.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='KeyJ'||e.code==='KeyG'){e.preventDefault();const want=e.code==='KeyG'?'guilds':'stories';want===page?api.close():api.open(want);}});
  box.addEventListener('close',()=>{document.documentElement.classList.remove('qReading');pause(false);});
  addEventListener('resize',()=>{if(box.open){paint();draw(true);}});
  const api={
    get on(){return box.open;},
    open(p){if(p)page=p;if(!box.open){pause(true);box.showModal();document.documentElement.classList.add('qReading');sfx('uiOpen|turn');}others();paint();draw();sheet.focus();for(const p of pads)if(!p.complete)p.onload=()=>box.open&&paint();},
    close(){if(box.open){box.close();sfx('uiClose|turn');}},
    refresh(){if(box.open)draw(true);},
    dispose(){if(box.open)box.close();box.remove();}
  };
  return api;
}
