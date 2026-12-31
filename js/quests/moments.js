// THE BIG MOMENTS AND THE SMALL REMINDER: "a new story", "the end of a story", a new guild, a new rank; the tracker on the right (under the
// map); the name of the person he stands next to. Looks only. Colors and seconds: js/data/questLook.js, layout: css/quests.css.
import {MOMENTS} from '../data/questLook.js';
import {fightUnit} from '../ui/size.js';
import {FACTIONS} from '../data/factions.js';
import {GUILDS} from '../data/guilds.js';
import {crest} from './crests.js';
import {feudBar} from './feud.js';
import {icon} from '../ui/icons.js';
import {canvas,seeded,stroke} from './paint.js';
import {lightPicture} from './lights.js';

const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
// One big sweep of the brush behind the words, painted once.
export function sweep(w,h,[deep,bright],seed='sweep'){
  const [c,g]=canvas(w,h),r=seeded(seed);
  stroke(g,r,[w*.03,h*.56],[w*.97,h*.48],h*.72,'#07122e',.95,-h*.05);
  stroke(g,r,[w*.05,h*.55],[w*.95,h*.48],h*.58,deep,1,-h*.05);stroke(g,r,[w*.1,h*.4],[w*.8,h*.34],h*.2,bright,.75,-h*.04);stroke(g,r,[w*.3,h*.68],[w*.88,h*.6],h*.12,bright,.35,-h*.03);
  return c;
}
export function createMoments({sfx=()=>{},openJournal=()=>{},root=document.body}={}){
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box=el('div');box.id='qMoment';box.setAttribute('role','status');root.append(box);
  const track=el('button');track.id='qTrack';track.type='button';track.hidden=true;root.append(track);
  let talked=0;track.onclick=e=>{e.stopPropagation();if(performance.now()-talked>700)openJournal();};   // not the last click of a talk that was just overfor(const t of ['pointerdown','mousedown'])track.addEventListener(t,e=>e.stopPropagation());
  const tag=el('div');tag.id='qWho';tag.hidden=true;root.append(tag);
  const list=[];let left=0,who=null;

  function show(m){
    left=MOMENTS[m.kind==='failed'?'end':m.kind];box.className=m.kind;box.replaceChildren();box.style.setProperty('--t',left+'s');
    const row=el('div','qTitle'),u=fightUnit(),head=el('h2','',m.title);
    const s=el('span','qSeal'+(m.crest?'':' lamp'));if(m.crest)s.innerHTML=m.crest;else if(m.kind!=='foe')s.append(lightPicture(m.kind==='failed'?'blue':m.kind==='end'?'gold':'step'));row.append(s);
    row.append(el('small','',m.small),head);box.append(row);
    const w=Math.max(520*u,row.offsetWidth+190*u),c=sweep(w,150*u,MOMENTS.colors[m.kind],m.title);c.className='qSweep';row.prepend(c);
    if(m.text)box.append(el('p','qTale',m.text));
    if(m.gains?.length){const g=el('div','qGains');for(const x of m.gains){const s=el('span');s.innerHTML=x.art;s.append(x.text);g.append(s);}box.append(g);}
    for(const f of m.feuds||[]){const b=feudBar(f.pair,f.now,{from:f.was,small:true});box.append(b);}
    box.classList.add('on');sfx(m.sound);
    if(!calm)motes(m.kind);
  }
  function motes(kind){                                              // sparks that lift off the brush stroke
    const [,hi]=MOMENTS.colors[kind],r=Math.random;
    for(let i=0;i<(kind==='end'?26:14);i++){const s=el('i','qMote');s.style.cssText=`left:${22+r()*56}%;--x:${(r()-.5)*90}px;--y:${-60-r()*150}px;--d:${(.3+r()*1.6).toFixed(2)}s;--s:${(3+r()*6).toFixed(1)}px;background:${i%3?hi:'#fff6d8'}`;box.append(s);}
  }
  return {
    // events of one talk or fight, in the order they happened -> at most a few big moments
    tell(ev,book,hero,words,now){
      for(const e of ev){
        const q=e.quest&&book.quests.get(e.quest);
        if(e.type==='begin'&&q)list.push({kind:'begin',small:'A new story',title:q.name,text:q.tale&&words(q.tale,hero,now),crest:q.guild?crest(GUILDS[q.guild].crest,GUILDS[q.guild].colors):'',sound:'soulFirst'});
        if(e.type==='end'&&q&&!q.hush/* NELLCALL: it has a pop-up of its own */){
          const x=q.end[e.out]||{},gains=[],feuds=[];
          if(x.reward?.gold>0)gains.push({art:icon('coin'),text:x.reward.gold+' gold'});if(x.reward?.xp)gains.push({art:icon('star'),text:x.reward.xp+' experience'});
          const seen=new Set();for(const r of ev)if(r.type==='rep'&&!seen.has(r.faction)){const f=FACTIONS[r.faction];seen.add(r.faction);
            const other=ev.find(z=>z.type==='rep'&&z.faction===f.rival);if(f.rival)seen.add(f.rival);
            const pair=f.rival?[r.faction,f.rival]:null;if(pair)feuds.push({pair,now:hero.rep,was:{[r.faction]:r.now-r.by,[f.rival]:(hero.rep[f.rival]||0)-(other?.by||0)}});}
          list.push({kind:e.failed?'failed':'end',small:e.failed?'A story lost':'The end of a story',title:q.name,text:words(x.memory,hero,now),gains,feuds,sound:e.failed?'soulRelease':'soulRank'});
        }
        if(e.type==='join'){const g=GUILDS[e.guild];list.push({kind:'join',small:'You belong to',title:g.name,text:g.line,crest:crest(g.crest,g.colors),sound:'soulFirst'});}
        if(e.type==='fight'&&e.spec.boss&&e.spec.name)list.push({kind:'foe',small:'',title:words(e.spec.name,hero,now),sound:'boss'});
        if(e.type==='rank'){const g=GUILDS[e.guild];list.push({kind:'rank',small:g.name+' calls you',title:e.name,crest:crest(g.crest,g.colors),sound:'soulRank'});}
      }
    },
    track(q,fresh){
      track.hidden=!q;if(!q)return;
      const was=track.dataset.at;track.dataset.at=q.name+q.note;if(was===track.dataset.at)return;
      track.replaceChildren();const b=el('b','',q.name);if(q.guild)b.insertAdjacentHTML('afterbegin',crest(GUILDS[q.guild].crest,GUILDS[q.guild].colors));
      track.append(b,el('span','',q.note));track.setAttribute('aria-label',q.name+': '+q.note+' Open the journal');
      if(fresh){track.classList.remove('new');void track.offsetWidth;track.classList.add('new');}
    },
    name(p,s){
      if(p!==who){who=p;tag.hidden=!p;if(p){tag.replaceChildren(el('b','',p.name));if(p.job)tag.append(el('span','',p.job));}}
      if(p)tag.style.transform=`translate(${s[0].toFixed(1)}px,${s[1].toFixed(1)}px) translate(-50%,-100%)`;
    },
    update(dt,{hide}){
      root.classList.toggle('qQuiet',!!hide);if(hide)talked=performance.now();
      if(left>0){if(!hide)left-=dt;if(left<=0){box.classList.remove('on');box.replaceChildren();}}
      else if(list.length&&!hide)show(list.shift());
    },
    get showing(){return left>0?box.className:null;},
    dispose(){box.remove();track.remove();tag.remove();}
  };
}
