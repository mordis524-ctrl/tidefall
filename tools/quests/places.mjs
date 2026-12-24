// node tools/quests/places.mjs [part of a quest id] : plays every Redmoon quest many times without a page and asks at every step what a player would:
// does somebody stand there, and can he walk there? With -v also: who comes in for a talk from somewhere else (world.js `bring`). (js/quests/check.mjs looks at the words.)
import {know} from '../../js/story/facts.js';
import {act,available,makeBook,questState,record,sceneFor,settle,standsAt,stepOf} from '../../js/quests/rules.js';
import {QUESTS,SCENES} from '../../js/data/quests/redmoon/index.js';import {PEOPLE} from '../../js/data/people/redmoon.js';import {indoors} from '../../js/data/land/redmoonIndoors.js';
import {LANDS} from '../../js/data/land/index.js';import {bakeHeights} from '../../js/land/heights.js';import {createPaths} from '../../js/land/paths.js';import {FACTS} from '../../js/data/dungeons/checkroom.js';
const only=process.argv.slice(2).find(a=>a[0]!=='-')||'',all=indoors({quests:QUESTS,people:PEOPLE}),book=makeBook({...all,scenes:SCENES}),now={zone:'redmoon',t:1},land=LANDS.redmoon,H=bakeHeights(land),ways=createPaths(H),spaces=land.rooms;
const seen=new Map(),say=(k,t)=>{if(!seen.has(k)){seen.set(k,t);console.log(t);}},dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),room=p=>spaces?.at(...p)?.id||null,walked=new Map();
const reach=(a,b)=>{const k=a.map(Math.round)+'>'+b.map(Math.round);if(!walked.has(k))walked.set(k,!!ways.find(a,b));return walked.get(k);};
const CLS=['warrior','rogue','ranger','mage','summoner'],pickOne=l=>l[Math.floor(Math.random()*l.length)];
function fulfil(h,w){for(const [k,v] of Object.entries(w||{})){if(k==='quest'){if(!record(h,v[0])){const keep=JSON.stringify(h);for(let i=0;i<40;i++){run(h,book.quests.get(v[0]));if(know(h,{quest:v},now))break;for(const x in h)delete h[x];Object.assign(h,JSON.parse(keep));}}}if(k==='member'){const g=[].concat(v)[0];if(!h.guilds[g]){const q=[...book.quests.values()].find(q=>Object.values(q.end||{}).some(e=>e.join===g));if(q)run(h,q);}}if(k==='any')v.forEach(x=>fulfil(h,x));}}
function run(h,q){
  if(!q||record(h,q.id))return;fulfil(h,q.needs);if(!available(h,q,now))return say('need'+q.id,q.id+': could not be made available '+JSON.stringify(q.needs));
  const mine=q.id.includes(only);let at=null,scene=null,steps=0;
  const where=(id)=>{const p=book.people.get(id);return p?.at||p?.spots?standsAt(h,p,now):null;};
  const visit=(target,place,step)=>{if(!mine)return;const name=q.id.slice(8)+'/'+step;
    if(!target){say('no'+name,name+': nobody there');return;}const r=room(target);
    if(!r){if(!H.walk(...target))say('w'+name,name+': nobody can stand at '+target);if(!reach(land.start,target))say('r'+name,name+': no way from the boat to '+target);}
    if(at&&!r&&!room(at)&&!reach(at,target))say('p'+name,name+': no way from the step before '+at+' to '+target);at=target;};
  const talk=(id,quest,step,person)=>{let guard=0;while(id&&guard++<60){const s=sceneFor(book,h,id,now);if(!s)return;
      if(mine)for(const l of s.lines)if(l.who&&l.who!=='hero'){const p=book.people.get(l.who),n=q.id.slice(8)+'/'+step+' '+id;if(!p){say('x'+n+l.who,n+': nobody is called '+l.who);continue;}
        if(!p.at)continue;if(!know(h,p.when,now)){if(process.argv.includes('-v'))say('h'+n+l.who,n+': '+l.who+' steps in for the talk');continue;}
        if(process.argv.includes('-v')&&person&&l.who!==person&&dist(where(l.who).at,at)>9)say('f'+n+l.who,n+': '+l.who+' comes over from '+Math.round(dist(where(l.who).at,at))+' m away');}
      const open=s.choices.filter(c=>c.open);let ev;if(open.length)ev=act(book,h,{type:'choose',scene:id,choice:pickOne(open).i,quest},now);else ev=act(book,h,{type:'over',scene:id,quest},now);
      const f=ev.find(e=>e.type==='fight');if(f){act(book,h,{type:Math.random()<.8?'won':'lost',quest,then:f.then},now);return;}
      id=ev.filter(e=>e.type==='scene').at(-1)?.id;}};
  while(steps++<160){const r=record(h,q.id);if(r?.out)return;
    if(!r){const p=where(q.giver);if(!p||!know(h,book.people.get(q.giver).when,now)){say('g'+q.id,q.id+': the giver '+q.giver+' isn’t there');act(book,h,{type:'start',quest:q.id},now);continue;}visit(p.at,null,'(asking)');talk(q.offer||q.steps.start.talk,q.id,'(asking)',q.giver);continue;}
    const s=stepOf(q,r),name=r.step;if(s.when&&!s.talk&&!s.fight){const ev=settle(book,h,now);if(!ev.length){for(const v of [s.when.done].flat())if(v)h.story.done[v]=1;if(s.when.quest)fulfil(h,s.when);if(!settle(book,h,now).length){say('s'+q.id+name,q.id+'/'+name+': waits for '+JSON.stringify(s.when));act(book,h,{type:'won',quest:q.id},now);if(record(h,q.id).step===name)return;}}continue;}
    if(typeof s.at==='string'){const p=book.people.get(s.at);if(!know(h,p.when,now)){say('n'+q.id+name,q.id.slice(8)+'/'+name+': '+s.at+' isn’t there');return;}visit(where(s.at).at,null,name);talk(s.talk,q.id,name,s.at);}
    else{visit(s.at,1,name);const ev=act(book,h,{type:'at',quest:q.id},now),f=ev.find(e=>e.type==='fight'),t=ev.find(e=>e.type==='scene');if(f)act(book,h,{type:Math.random()<.8?'won':'lost',quest:q.id,then:f.then},now);else if(t)talk(t.id,q.id,name,null);}
  }
  say('l'+q.id,q.id+': 160 turns and no end (at '+record(h,q.id)?.step+')');
}
let n=0;for(let i=0;i<14;i++)for(const q of book.quests.values()){if(!q.id.includes(only))continue;const h=questState({name:'Tester',cls:CLS[(i+n)%5],lvl:30,gold:500});run(h,q);n++;}
console.log(n+' tries, '+seen.size+' to look at');
