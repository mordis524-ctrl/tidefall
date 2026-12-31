// node tools/quests/check.mjs [only this part of an id] : reads every quest (js/data/quests/**/index.js) and every person (js/data/people/*.js),
// looks for mistakes, then plays each quest through every answer there is, with heroes of every class and guild.
import fs from 'fs';import path from 'path';import {fileURLToPath,pathToFileURL} from 'url';
import {act,active,available,makeBook,questState,record,sceneFor,settle,stepOf,topics} from '../../js/quests/rules.js';
import {canJoin,join} from '../../js/quests/guilds.js';
import {WORDS} from '../../js/story/facts.js';
import {CHOICES} from '../../js/data/lines/index.js';
import {THINGS} from '../../js/data/strangeThings.js';
import {FACTIONS,FEUDS,STANDINGS} from '../../js/data/factions.js';
import {GUILDS,GUILD_ORDER} from '../../js/data/guilds.js';
import {VOICES} from '../../js/data/voices.js';
import {ENEMIES} from '../../js/data/enemies.js';
import {CRESTS} from '../../js/quests/crests.js';
import {FACTS} from '../../js/data/dungeons/checkroom.js';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),only=process.argv[2]||'';
const LONGEST=230,BANNED=/\bferry|\bferryman|[\u{1F000}-\u{1FAFF}\u2600-\u27BF·]/iu;
// How big each land is, in meters. When js/land/heights.js can say where he can walk, that is asked too.
const LANDS={redmoon:{x:[-175,175],z:[-200,130]},demo:{x:[-20,20],z:[-20,20]},hoist:{x:[-280,280],z:[-280,280]},newBellwake:{x:[-280,280],z:[-280,280]}};
let bad=0,warned=0;const fail=t=>{console.log('BAD  '+t);bad++;},warn=t=>{console.log('look '+t);warned++;},ok=t=>console.log('ok   '+t);

// ---- gather ----
const files=[];(function walk(d){if(!fs.existsSync(d))return;for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,f.name);if(f.isDirectory())walk(p);else if(f.name==='index.js')files.push(p);}})(path.join(root,'js/data/quests'));
const people=path.join(root,'js/data/people');if(fs.existsSync(people))for(const f of fs.readdirSync(people))if(f.endsWith('.js'))files.push(path.join(people,f));
for(const f of ['hoist','halfstorm']){const p=path.join(root,'js/data/town',f+'.js');if(fs.existsSync(p))files.push(p);}   // TOWNS: the people of the villages
const quests=new Map(),scenes=new Map(),persons=new Map();
const isStep=x=>x&&typeof x==='object'&&x.id;
function sort(x,file){
  if(Array.isArray(x))return x.forEach(y=>sort(y,file));if(!x||typeof x!=='object')return;
  if(!isStep(x))return Object.values(x).forEach(y=>typeof y==='object'&&sort(y,file));
  const m=x.steps?quests:x.job!==undefined||x.look?persons:Array.isArray(x.lines)?scenes:null;if(!m)return;
  if(m.has(x.id)&&m.get(x.id)!==x)fail(x.id+': two things have this id ('+file+')');m.set(x.id,x);
}
for(const f of files){let m;try{m=await import(pathToFileURL(f));}catch(e){fail(path.relative(root,f)+' does not load: '+e.message);continue;}for(const v of f.includes('data/town')?[m.PEOPLE.map(({set,size,manner,day,spots,quick,child,mute,...p})=>({at:[0,0],...p}))]/* TOWNS: their places are checked by tools/check-town.mjs */:Object.values(m))sort(v,path.relative(root,f));}
const book=makeBook({quests:[...quests.values()],scenes:[...scenes.values()],people:[...persons.values()]});
let walkable=null;try{const g=await import(pathToFileURL(path.join(root,'js/land/heights.js')));if(typeof g.walk==='function')walkable=g.walk;}catch{/* not there yet, or needs a page */}

// TOWNS: facts that a step, an ending or a thing in the world sets (js/town/town.js)
const TOWNFACTS=new Set(['hoist.trap','hoist.gate','crew.tess','crew.minnow',...[...quests.values()].flatMap(q=>[...Object.values(q.steps||{}),...Object.values(q.end||{})].flatMap(s=>s.fact)).filter(Boolean)]);
// ---- the words of a condition ----
const picks=new Map(Object.entries(CHOICES).map(([k,v])=>[k,new Set(v.answers)]));
const TOWER=(await import('../../js/data/tower/index.js')).SCENES;       // the tower's own talks (checked by spoken.mjs): their answers count here too
const addPick=p=>{if(!p)return;if(!picks.has(p[0]))picks.set(p[0],new Set());picks.get(p[0]).add(p[1]);};
for(const s of scenes.values())for(const c of s.choices||[])addPick(c.do?.pick);
for(const q of quests.values())for(const e of Object.values(q.end||{}))addPick(e.pick);
for(const s of TOWER)for(const c of s.choices||[])addPick(c.do?.pick);
const CLASSES=['warrior','rogue','ranger','mage','summoner'];
function cond(w,at){for(const [k,v] of Object.entries(w||{})){
  if(!WORDS.includes(k)){fail(at+': unknown condition "'+k+'"');continue;}
  if(k==='quest'){const q=quests.get(v[0]);if(!q)fail(at+': no such quest '+v[0]);
    else if(v[1]!==undefined&&!['new','on','done','failed'].includes(v[1])&&!q.steps[v[1]]&&!q.end?.[v[1]])fail(at+': '+v[0]+' has no step or ending "'+v[1]+'"');}
  if(k==='rep'&&!FACTIONS[v[0]])fail(at+': no such faction '+v[0]);
  if(k==='member')for(const g of [].concat(v))if(!GUILDS[g])fail(at+': no such guild '+g);
  if(k==='rank'&&!GUILDS[v[0]]?.ranks[v[1]])fail(at+': no such guild rank '+v);
  if(k==='picked'&&(!picks.has(v[0])||v[1]!==undefined&&!picks.get(v[0]).has(v[1])))fail(at+': nobody ever answers '+v);
  if(k==='done'&&!picks.has(v)&&!Object.values(FACTS).includes(v)&&!TOWNFACTS.has(v))fail(at+': nothing sets done '+v);
  if(k==='seen'&&!THINGS[v])fail(at+': no such rare event '+v);
  if(k==='cls')for(const c of [].concat(v))if(!CLASSES.includes(c))fail(at+': no such class '+c);
  if(k==='not')cond(v,at);if(k==='any')v.forEach(x=>cond(x,at));}}
function text(t,at){if(Array.isArray(t)){t.forEach(x=>{cond(x.when,at);text(x.text,at);});if(t.length&&Object.keys(t.at(-1).when||{}).length)warn(at+': the last text of a list should fit everyone (no `when`)');return;}
  if(typeof t!=='string'||!t.trim())return fail(at+': empty text');
  if(t.length>LONGEST)fail(at+': '+t.length+' letters, the longest is '+LONGEST);
  if(BANNED.test(t))fail(at+': a word or mark players must not see: "'+t.match(BANNED)[0]+'"');}
function place(p,land,at){if(typeof p==='string'){if(!persons.has(p))fail(at+': nobody is called '+p);return;}
  if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))return fail(at+': not a place: '+JSON.stringify(p));
  if(land==='')return;const L=LANDS[land];if(!L)return warn(at+': land "'+land+'" has no size in this checker');
  if(p[0]<L.x[0]||p[0]>L.x[1]||p[1]<L.z[0]||p[1]>L.z[1])fail(at+': outside the land '+p);
  else if(walkable&&land==='redmoon'&&!walkable(p[0],p[1]))fail(at+': nobody can stand at '+p);}
function gain(e,at){for(const f in e?.rep||{})if(!FACTIONS[f])fail(at+': no such faction '+f);for(const g of [e?.join,e?.guild])if(g&&!GUILDS[g])fail(at+': no such guild '+g);}

// A name nobody knows is nearly always a typing mistake. trace, music and so on are notes for people.
const KNOWN={quest:'id name giver land kind guild level needs steps end offer topic tale trace call',step:'note at talk next near fight lost when end topic guide lead meanwhile with trace zone fact',ending:'memory rep reward pick join failed trace guild fact',
  scene:'id lines choices next trace',line:'who text voice sound when mood off',answer:'text when to do why hide counts',person:'id name job at face look voice lines when spots color hello head reach land trace',fight:'foe n at name boss hp until body'};
const keys=(o,k,at)=>{for(const x in o||{})if(!KNOWN[k].split(' ').includes(x))fail(at+': unknown word `'+x+'`, do you mean one of: '+KNOWN[k]);};
function fight(f,land,at){if(!f)return;keys(f,'fight',at+' fight');if(!ENEMIES[f.foe])fail(at+': no such enemy '+f.foe);if(f.at)place(f.at,land,at+' fight');if(f.name)text(f.name,at+' fight name');if(f.until&&f.until!=='knee')fail(at+': until can only be knee');if(f.boss&&!f.name)fail(at+': a boss fight needs a name');}
const landOf=id=>[...Object.keys(LANDS)].find(l=>id.startsWith(l+'.'))||'redmoon';

// ---- look at every piece ----
for(const [id,g] of Object.entries(GUILDS)){if(!CRESTS[g.crest])fail('guild '+id+': no crest '+g.crest);for(const x of g.exclusive||[])if(!GUILDS[x])fail('guild '+id+': no such guild '+x);
  if(g.ranks[0].need!==0||g.ranks.some((r,i)=>i&&r.need<=g.ranks[i-1].need))fail('guild '+id+': ranks must start at 0 and go up');if(!GUILD_ORDER.includes(id))fail('guild '+id+' is not in GUILD_ORDER');text(g.line,'guild '+id);}
for(const [id,f] of Object.entries(FACTIONS)){if(!CRESTS[f.crest])fail('faction '+id+': no crest '+f.crest);if(f.rival&&FACTIONS[f.rival]?.rival!==id)fail('faction '+id+': the rival does not feud back');text(f.line,'faction '+id);}
for(const p of FEUDS)if(!p.every(f=>FACTIONS[f]))fail('FEUDS: no such faction in '+p);
if(STANDINGS.some((s,i)=>i&&s.from<=STANDINGS[i-1].from))fail('STANDINGS must go up');
for(const p of persons.values()){const at='person '+p.id;keys(p,'person',at);if(!p.name)fail(at+': no name');cond(p.when,at);(p.spots||[]).forEach((s,i)=>{const a=at+' spot '+(i+1);cond(s.when,a);place(s.at,p.land||landOf(p.id),a);if(!Object.keys(s.when||{}).length)warn(a+': fits always, so nothing after it is ever used');});
  const land=p.land||[...Object.keys(LANDS)].find(l=>p.id.startsWith(l+'.'))||'redmoon';if(p.at)place(p.at,land,at);
  if(typeof p.voice==='string'&&!(p.voice in VOICES))warn(at+': no voice "'+p.voice+'" in js/data/voices.js yet (they will sound like anyone)');
  const ids=new Set();(p.lines||[]).forEach((l,i)=>{const t=typeof l==='string'?{text:l}:l;cond(t.when,at+' line '+i);text(t.text,at+' line '+i);if(t.once&&!t.id)fail(at+' line '+i+': a one-time line needs an id');if(t.id){if(ids.has(t.id))fail(at+': two lines are called '+t.id);ids.add(t.id);}});}
for(const s of scenes.values()){const at='scene '+s.id;keys(s,'scene',at);
  if(!s.lines?.length)fail(at+': no lines');
  (s.lines||[]).forEach((l,i)=>{keys(l,'line',at+' line '+(i+1));cond(l.when,at);text(l.text,at+' line '+(i+1));
    if(l.who&&l.who!=='hero'&&!persons.has(l.who))fail(at+': nobody is called '+l.who);
    if(l.sound&&!fs.existsSync(path.join(root,l.sound))&&!fs.existsSync(path.join(root,'assets/audio/voices',l.sound)))fail(at+': no sound file '+l.sound);});
  if(s.next&&!scenes.has(s.next))fail(at+': no scene '+s.next);
  if((s.choices||[]).length>4)warn(at+': '+s.choices.length+' answers, only 4 fit at a time');
  if(s.choices?.length&&s.choices.every(c=>c.when))fail(at+': every answer has a condition, someone could be stuck');
  (s.choices||[]).forEach((c,i)=>{const a=at+' answer '+(i+1);keys(c,'answer',a);fight(c.do?.fight,'',a);cond(c.when,a);text(c.text,a);gain(c.do,a);if(c.to&&!scenes.has(c.to))fail(a+': no scene '+c.to);
    if(c.text?.length>110)warn(a+': '+c.text.length+' letters is long for a button');
    for(const k in c.do||{})if(!['pick','rep','step','end','give','fight','join','start','stay','fail'].includes(k))fail(a+': unknown `do` '+k);});}
const used=new Set();
for(const q of quests.values()){if(!q.id.includes(only))continue;const at=q.id;keys(q,'quest',at);text(q.name,at+' name');if(q.tale)text(q.tale,at+' tale');cond(q.needs,at+' needs');
  if(!['main','guild','side'].includes(q.kind))fail(at+': kind must be main, guild or side');if(q.kind==='guild'&&!GUILDS[q.guild])fail(at+': no such guild '+q.guild);
  if(!persons.has(q.giver))fail(at+': the giver "'+q.giver+'" is nobody');if(!q.steps?.start)fail(at+': no start step');
  if(!Object.keys(q.end||{}).length)fail(at+': no ending');if(q.offer&&!scenes.has(q.offer))fail(at+': no scene '+q.offer);
  for(const [o,e] of Object.entries(q.end||{})){keys(e,'ending',at+' ending '+o);e.memory?text(e.memory,at+' ending '+o):fail(at+' ending '+o+': no memory line for the journal');gain(e,at+' ending '+o);if(q.steps?.[o])fail(at+': "'+o+'" is a step and an ending');}
  for(const [n,s] of Object.entries(q.steps||{})){const a=at+' step '+n;keys(s,'step',a);fight(s.fight,q.land,a);if(s.with&&!persons.has(s.with))fail(a+': nobody is called '+s.with);s.note?text(s.note,a+' note'):s.end||fail(a+': no note for the journal');if(s.at)place(s.at,q.land,a);cond(s.when,a);
    if(s.talk&&!scenes.has(s.talk))fail(a+': no scene '+s.talk);if(!s.talk&&!s.at&&!s.when&&!s.end&&!s.fight)fail(a+': nothing to do (no talk, at, when, fight or end)');
    if(s.end&&!q.end[s.end])fail(a+': no ending '+s.end);for(const t of [].concat(s.next||[],s.lost||[]).map(x=>x.to||x))if(!q.steps[t]&&!q.end[t])fail(a+': next goes nowhere: '+t);
    for(const x of Array.isArray(s.next)?s.next:[])cond(x.when,a);for(const [w,t] of Object.entries(s.meanwhile||{})){if(!persons.has(w))fail(a+': nobody is called '+w);text(t,a+' meanwhile');}}}

// ---- play every quest through every answer ----
// A walk over all the states a quest can be in: (step, scene, what was answered). The hero is copied at every fork.
const copy=o=>JSON.parse(JSON.stringify(o));
function pretend(h,when,deep=0){                                             // make a condition true, so a quest that needs a past gets one
  for(const [k,v] of Object.entries(when||{})){
    if(k==='level')h.lvl=Math.max(h.lvl,v);if(k==='gold')h.gold=Math.max(h.gold,v);if(k==='cls')h.cls=[].concat(v)[0];if(k==='branch')h.line={branch:v?'x':null};
    if(k==='counted')((h.fame??={}).counts??={})[v[0]]=v[1];if(k==='hour')h.testHour=v[0];/* TOWNS */
    if(k==='beat')for(const d of [].concat(v))h.scaling.beaten[d]=['normal'];if(k==='seen')h.story.seen[v]=1;if(k==='done')h.story.done[v]=1;
    if(k==='picked'){h.story.picks[v[0]]=v[1]??[...(picks.get(v[0])||['x'])][0];h.story.done[v[0]]=1;}
    if(k==='met')h.story.met[v[0]]=v[1];if(k==='rep')h.rep[v[0]]=v[1];if(k==='member')join(h,[].concat(v)[0]);
    if(k==='rank'){join(h,v[0]);if(h.guilds[v[0]])Object.assign(h.guilds[v[0]],{rank:v[1],done:GUILDS[v[0]].ranks[v[1]].need});}
    if(k==='quest'){const q=quests.get(v[0]),s=v[1]??'done';if(q&&s!=='new')h.quests[v[0]]=q.steps[s]||s==='on'?{step:s==='on'?'start':s,out:null,t:0,was:[]}:{step:'start',out:s==='done'?Object.keys(q.end)[0]:s,t:0,was:[]};}
    if(k==='any')pretend(h,v[0],deep+1);}
}
function heroes(q){
  const list=[];
  const make=f=>{const h={name:'Test',lvl:40,cls:'warrior',gold:9999,line:{branch:null},scaling:{beaten:{}},story:{}};questState(h);f(h);pretend(h,q.needs);list.push(h);};
  for(const c of CLASSES)make(h=>h.cls=c);
  for(const g of GUILD_ORDER)make(h=>{join(h,g);h.guilds[g].rank=GUILDS[g].ranks.length-1;});
  for(const f in FACTIONS){make(h=>h.rep[f]=100);make(h=>h.rep[f]=-100);}
  make(h=>{h.lvl=1;h.gold=0;h.line.branch='x';});
  // and a hero for every condition an answer or a line in this quest asks for
  for(const w of wordsOf(q))make(h=>pretend(h,w));
  return list;
}
function scenesOf(q){const seen=new Set(),todo=[q.offer,...Object.values(q.steps).map(s=>s.talk)].filter(Boolean);
  while(todo.length){const id=todo.pop();if(seen.has(id)||!scenes.has(id))continue;seen.add(id);const s=scenes.get(id);todo.push(...[s.next,...(s.choices||[]).map(c=>c.to)].filter(Boolean));}return seen;}
const wordsOf=q=>[...scenesOf(q)].flatMap(id=>[...(scenes.get(id).choices||[]),...scenes.get(id).lines]).map(x=>x.when).concat(Object.values(q.steps).flatMap(s=>[s.when,...(Array.isArray(s.next)?s.next.map(n=>n.when):[])])).filter(Boolean);
function play(q){
  const steps=new Set(),outs=new Set(),taken=new Set(),said=new Set(),stuck=new Set(),seen=new Set(),from=new Map(),done=[],where=new Map();let n=0;
  const todo=heroes(q).map(h=>({h,scene:null,why:'the beginning'}));
  while(todo.length){
    if(++n>60000){warn(q.id+': too many ways to play it, stopped after '+n);break;}
    const {h,scene,why,prev}=todo.pop(),r=record(h,q.id);if(r)steps.add(r.step);r?.was?.forEach(s=>steps.add(s));if(r?.out)outs.add(r.out);
    const key=JSON.stringify([scene,r?.step,r?.out,h.story.done?.['hoist.trap']/* TOWNS */,h.story.picks,h.rep,h.guilds,h.cls,h.line.branch,h.lvl,h.gold]);
    if(prev!==undefined){if(!from.has(key))from.set(key,new Set());from.get(key).add(prev);}
    if(seen.has(key))continue;seen.add(key);where.set(key,(r?'step '+r.step:'the offer')+(scene?', in '+scene:''));if(r?.out)done.push(key);
    const push=x=>todo.push({...x,prev:key});
    const go=(a)=>{const c=copy(h),ev=act(book,c,{quest:q.id,...a});let next=null,fight=null;
      for(const e of ev){if(e.type==='scene')next=e.id;if(e.type==='fight')fight=e;}
      if(fight&&!next){const l=copy(c);act(book,l,{type:'lost',quest:q.id});push({h:l,scene:null,why:'a lost fight'});act(book,c,{type:'won',quest:q.id,then:fight.then});}
      settle(book,c);push({h:c,scene:next,why:a.type+' '+(a.scene||'')});};
    if(scene){                                                                 // in a talk
      const v=sceneFor(book,h,scene);if(!v){fail(q.id+': no scene '+scene+' after '+why);continue;}
      if(!v.lines.length)fail(q.id+': '+scene+' has nothing to say to a '+h.cls);
      said.add(scene);const can=v.choices.filter(c=>c.open);
      if(v.choices.length>4)warn(q.id+': '+scene+' can show '+v.choices.length+' answers at once');
      if(v.choices.length&&!can.length){fail(q.id+': '+scene+' leaves a '+h.cls+' with no answer');continue;}
      if(can.length)for(const c of can){taken.add(scene+'#'+c.i);go({type:'choose',scene,choice:c.i});}else go({type:'over',scene});
      continue;
    }
    if(r?.out)continue;
    if(!r){if(!available(h,q,{})){stuck.add('it can not be offered to a '+h.cls+' ('+JSON.stringify(q.needs)+')');continue;}
      const t=topics(book,h,q.giver).find(t=>t.quest===q.id);if(t)push({h:copy(h),scene:t.scene,why:'the offer'});else fail(q.id+': '+q.giver+' has nothing to offer');continue;}
    const s=stepOf(q,r);
    if(s.talk){if(typeof s.at==='string'){if(!topics(book,h,s.at).some(t=>t.quest===q.id))fail(q.id+': '+s.at+' does not know about step '+r.step);}push({h:copy(h),scene:s.talk,why:'step '+r.step});}
    else if(s.at||s.fight)go({type:'at'});
    else if(s.when){const c=copy(h);pretend(c,s.when);const was=record(c,q.id).step;settle(book,c,{hour:c.testHour});record(c,q.id).step===was&&active(c,q.id)?stuck.add('step '+r.step+' never stops waiting'):push({h:c,scene:null,why:'waiting'});}
    if(!s.talk&&!s.at&&!s.when&&!s.fight)stuck.add('step '+r.step+' has nothing to do');
  }
  for(const s in q.steps)if(!steps.has(s))fail(q.id+': nobody ever gets to step '+s);
  for(const o in q.end)if(!outs.has(o)&&!q.end[o].failed)fail(q.id+': nobody ever gets the ending '+o);
  for(const s of stuck)fail(q.id+': '+s);
  for(const id of said){used.add(id);for(const [i] of (scenes.get(id).choices||[]).entries())if(!taken.has(id+'#'+i))fail(q.id+': nobody can ever pick answer '+(i+1)+' in '+id);}
  // from everywhere there must be a way out: walk backward from the endings
  const free=new Set(done),back=[...done];while(back.length)for(const p of from.get(back.pop())||[])if(!free.has(p)){free.add(p);back.push(p);}
  const lost=new Set([...seen].filter(k=>!free.has(k)).map(k=>where.get(k)));if(outs.size)for(const w of lost)fail(q.id+': no way to any ending from '+w);
  if(!outs.size)fail(q.id+': it can never end');
  ok(q.id+': '+Object.keys(q.steps).length+' steps, '+said.size+' talks, '+taken.size+' answers, '+outs.size+' endings ('+[...outs].join(', ')+'), '+n+' turns played');
}
for(const q of quests.values())if(q.id.includes(only)&&q.steps?.start)try{play(q);}catch(e){fail(q.id+' breaks while playing: '+(e.stack||e).toString().split('\n').slice(0,3).join(' '));}
if(!only)for(const id of scenes.keys())if(!used.has(id))fail('scene '+id+': no quest ever gets here');

// ---- who is inside when (js/data/land/redmoonIndoors.js): every spot must be free floor, every condition known, and the quests still play ----
if(!only){const [n,l,h]=await Promise.all(['js/data/land/redmoonIndoors.js','js/data/land/index.js','js/land/heights.js'].map(f=>import(pathToFileURL(path.join(root,f))))),H=h.bakeHeights(l.LANDS.redmoon),free=(at,what,pose)=>{if(!pose&&!H.walk(at[0],at[1]))fail('indoors '+what+': nobody can stand at '+at.map(v=>v.toFixed(1)));};
  for(const [id,list] of Object.entries(n.HOMES)){if(!persons.has(id))fail('indoors: nobody is called '+id);for(const [i,s] of list.entries()){cond(s.when,'indoors '+id+' '+i);free(s.at,id+' '+i,s.pose&&s.pose!=='kneel');}}
  for(const [k,at] of Object.entries(n.STEPS)){const [q,s]=k.split('/');if(!quests.get('redmoon.'+q)?.steps[s])fail('indoors: no step '+k);free(at,k);}
  for(const r of l.LANDS.redmoon.rooms?.list||[]){cond(r.when,'room '+r.id);if(r.closed)text(r.closed,'room '+r.id);}
  ok('indoors: '+Object.keys(n.HOMES).length+' people and '+Object.keys(n.STEPS).length+' steps stand on free floor, '+n.CROWD.length+' in the background');}

// ---- recorded voices ----
for(const land of fs.existsSync(path.join(root,'assets/audio/voices'))?fs.readdirSync(path.join(root,'assets/audio/voices')):[]){
  const f=path.join(root,'assets/audio/voices',land,'lines.json');if(only||!fs.existsSync(f))continue;const list=JSON.parse(fs.readFileSync(f,'utf8'));let n=0;
  for(const [k,[file,seconds]] of Object.entries(list)){const i=k.lastIndexOf('.'),l=scenes.get(k.slice(0,i))?.lines[+k.slice(i+1)];n++;
    if(!l)fail('voices '+land+': '+k+' is no line any more');else if(!l.who)warn('voices '+land+': '+k+' belongs to the storyteller now');
    else if(seconds<l.text.length/32||seconds>4+l.text.length/7)warn('voices '+land+': '+k+' lasts '+seconds+' s for '+l.text.length+' letters, is it still the same line?');
    if(!fs.existsSync(path.join(path.dirname(f),file)))fail('voices '+land+': no file '+file);}
  ok('voices '+land+': '+n+' recorded lines, each belongs to a line that is still there');
}

// ---- the rules themselves ----
{ const h={lvl:3,quests:[],story:null};questState(h);h.questsVersion===1&&!Array.isArray(h.quests)&&h.rep&&h.guilds?ok('an old save gets its empty slots'):fail('an old save does not load');
  join(h,'keepers');!canJoin(h,'dark').ok&&canJoin(h,'thieves').ok?ok('guilds that hate each other can not both be joined'):fail('exclusive guilds');
  const [a,b]=FEUDS[0],{changeRep}=await import('../../js/quests/rules.js');changeRep(h,a,40);h.rep[a]===40&&h.rep[b]===-40*FACTIONS[a].feud?ok('a feud pulls both ways'):fail('feud '+JSON.stringify(h.rep));
  for(let i=0;i<20;i++)changeRep(h,a,40);h.rep[a]===100?ok('standing stops at 100'):fail('standing went to '+h.rep[a]); }
console.log(`${quests.size} quests, ${scenes.size} talks, ${persons.size} people. ${bad} bad, ${warned} to look at.`);
process.exit(bad?1:0);
