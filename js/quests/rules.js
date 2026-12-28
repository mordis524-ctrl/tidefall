// QUEST RULES: pure (no page, no 3D), so they can run on a co-op host. The checker plays them too: node tools/quests/check.mjs.
//
// Saved on the hero (plain data):
//   hero.questsVersion 1
//   hero.quests { 'redmoon.shortName': { step:'start', out:null, t:0, was:['start'] } }   out = the ending, once there is one; was = steps seen
//   hero.rep    { factionId: -100 to 100 }      hero.guilds { guildId: { rank:0, done:0 } }  (js/quests/guilds.js)
//   answers the world remembers are in hero.story.picks (js/story/facts.js), so any line anywhere can react to them.
//
// A QUEST  { id, name, giver:'npcId', land, kind:'main'|'guild'|'side', guild, level, needs:{words of js/story/facts.js}, steps:{start:{...}}, end:{...} }
//   optional: offer:'sceneId'  a first talk before the quest is in the journal; a choice with do:{start:true} takes it on
//             topic:'...'      what the hero asks about when one person has several quests (else the quest's name)
//             tale:'...'       one line under the name in the journal
// TOWNS (js/town/town.js): a step may have zone:'hoist' (it can only go on in that place) and a step or an ending may have fact:'name' (remembered in hero.story.done).
// A STEP   { note:'journal line', at:[x,z] or 'npcId', talk:'sceneId', next:'stepId' }
//   note may be a list [{when, text}, ...]: the first that fits. next too: [{when, to}, ...]. next may also name an ending.
//   no talk: getting within `near` meters (3) of `at` is enough, then `next`. With a place AND a talk, the talk opens when he gets there.
//   optional: fight:{...}      starts when he gets there; won = next, lost = `lost` (a step) or stay and try again
//             when:{...}       the step waits until this is true, then goes to next (no `at` needed)
//             end:'outcome'    getting to this step ends the quest
//             lead:[x,z]       for a step that only waits (`when`): the light leads here, the entrance of the place where it happens
//             topic:'...'      see above            guide:false  no light on the ground (he has to find it himself)
//             meanwhile:{ npcId:'line' }  what people say while he is on this step
//             with:'npcId'     this person walks along with him until he is nearly there
// A FIGHT  { foe:'id in js/data/enemies.js', n:3, at:[x,z], name:text or [{when,text}], boss:true (the name comes up big), hp:2 (times the usual
//            health), until:'knee' (he stops at his last bit of health instead of dying) }   the game's fight(spec) gets `name` as plain words
// A PERSON { id, name, job, at:[x,z], face, look, voice, lines, when:{...} (only there while true), spots:[{when, at, face}] (the first that
//            fits is where they stand, else `at`; they walk there), color (the brush stroke behind the name), hello ('Which story?'),
//            reach (meters: how close to talk, when he stands in water or behind something) }
// Fields that are only notes for people (trace) are ignored.
// AN END   { outcome:{ memory:'one line for the journal', rep:{faction:n}, reward:{gold, xp, ...}, pick:[id, answer], join:'guildId', failed:true } }
//   memory may be a list [{when, text}, ...]. A guild quest that ends well counts for that guild by itself; an ending that joins another one counts there,
//   and guild:'id' on an ending says so outright (Seventeen: two guilds want the same man).
// A SCENE  { id, lines:[{who, text, voice, sound, when}], choices:[{text, when, do, to}], next:'sceneId' }
//   who: a person's id, 'hero', or null for the storyteller. off:true = only his voice is here (out of a well, through a wall): he doesn't walk into the picture. sound: a recorded file instead of the mumble. voice: a name in js/data/voices.js.
//   A scene without choices goes to `next`, or ends. A scene that ends moves its step to the step's `next`.
// A CHOICE { text, when, to:'sceneId', do:{ pick:[id, answer], rep:{faction:n}, step:'stepId', end:'outcome', give:{...}, fight:{...},
//            join:'guildId', start:true, stay:true, fail:true, signal:'name' } }      signal = an event for the room he is in (js/tower/tower.js)
//   A choice whose `when` is about who he is (class, guild, rank, standing, level, gold) is shown grayed out with the reason; other ones are
//   hidden until true. `hide:true` hides it anyway, `why:'...'` sets the reason in words. stay:true = the talk ends and nothing moves.
//   With `fight`, the step (or ending) only comes after the fight is won. give:{gold:-50} takes. `counts:true` shows the little lantern
//   that says the game will remember (a choice with `pick` always has it).
import {choose as remember,know,storyState} from '../story/facts.js';
import {FACTIONS,STANDINGS} from '../data/factions.js';
import {GUILDS} from '../data/guilds.js';
import {guildQuestDone,join} from './guilds.js';

export const VERSION=1,NEAR=3,LIMIT=100;
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k);
const plain=o=>o&&typeof o==='object'&&!Array.isArray(o);
export function questState(h){
  for(const k of ['quests','rep','guilds'])if(!plain(h[k]))h[k]={};
  // room for later: if(h.questsVersion<2){...}
  h.questsVersion=VERSION;storyState(h);
  return h;
}
// All the data in one place. Lists may come from several files.
export function makeBook({quests=[],scenes=[],people=[]}={}){
  const by=l=>new Map(l.map(x=>[x.id,x]));
  return {quests:by(quests),scenes:by(scenes),people:by(people)};
}
export const fit=(list,h,now)=>Array.isArray(list)?list.find(x=>know(h,x.when,now)):undefined;
export const words=(text,h,now={})=>{const t=Array.isArray(text)?fit(text,h,now)?.text||'':text||'';return t.replaceAll('{name}',h?.name||'friend');};

// ---- where a hero is in a quest ----
export const record=(h,id)=>h.quests?.[id]||null;
export const active=(h,id)=>{const q=record(h,id);return !!q&&!q.out;};
export const available=(h,q,now)=>!record(h,q.id)&&know(h,q.needs,now);
export const stepOf=(q,r)=>r&&!r.out?q.steps[r.step]:null;
export const near=(p,at,r=NEAR)=>Math.hypot(p[0]-at[0],p[1]-at[1])<=r;

// Where a person stands right now, and which way they look.
export const standsAt=(h,p,now)=>{const s=fit(p.spots,h,now);return {at:s?.at||p.at,face:s?.face??p.face??0,pose:s?.pose||null,y:s?.y||0,home:!!s?.home,seat:!!s?.seat};};   // pose: 'sit', 'floor', 'kneel', 'lie'

// ---- what happens. Each of these changes the hero and returns a list of events for the screen to show ----
export function changeRep(h,id,by,out=[]){
  if(!FACTIONS[id]||!by)return out;questState(h);
  const add=(f,n)=>{const old=h.rep[f]||0,now=Math.max(-LIMIT,Math.min(LIMIT,Math.round(old+n)));if(now===old)return;
    h.rep[f]=now;out.push({type:'rep',faction:f,by:now-old,now,name:standing(now)!==standing(old)?standing(now).name:null});};
  add(id,by);const f=FACTIONS[id];if(f.rival&&f.feud)add(f.rival,-by*f.feud);   // a friend of one is a little less a friend of the other
  return out;
}
export const standing=n=>STANDINGS.findLast(s=>n>=s.from)||STANDINGS[0];

export function start(book,h,id,now={}){
  const q=book.quests.get(id);if(!q||record(h,id))return [];
  questState(h);h.quests[id]={step:'start',out:null,t:now.t||0,was:['start']};
  return [{type:'begin',quest:id},...arrive(book,h,q,now)];
}
// Things a step does the moment he gets to it.
function arrive(book,h,q,now){const s=q.steps[h.quests[q.id].step];return s?.end?finish(book,h,q.id,s.end,now):[];}
export function advance(book,h,id,to,now={}){
  const q=book.quests.get(id),r=record(h,id);if(!q||!r||r.out)return [];
  if(Array.isArray(to))to=fit(to,h,now)?.to;
  if(!to)return [];
  if(!has(q.steps,to))return has(q.end,to)?finish(book,h,id,to,now):[];
  if(r.step===to)return [];
  r.step=to;r.t=now.t||0;(r.was??=[]).includes(to)||r.was.push(to);
  return [{type:'step',quest:id,step:to},...arrive(book,h,q,now)];
}
export function finish(book,h,id,out,now={}){
  const q=book.quests.get(id),r=record(h,id);if(!q||!r||r.out)return [];
  const e=q.end?.[out]||{},ev=[];r.out=out;r.t=now.t||0;
  if(e.pick)remember(h,...e.pick);
  ev.push({type:'end',quest:id,out,failed:!!e.failed});
  for(const [f,n] of Object.entries(e.rep||{}))changeRep(h,f,n,ev);
  if(e.join)ev.push(...join(h,e.join));
  const guild=e.guild??(q.guild&&e.join)??q.guild;if(guild&&!e.failed)ev.push(...guildQuestDone(h,guild));
  if(e.reward)ev.push({type:'give',reward:e.reward,quest:id});
  return ev;
}
export const fail=(book,h,id,now)=>finish(book,h,id,'failed',now);

// ---- a scene as this hero sees it ----
const PERSONAL=['cls','branch','member','rank','rep','level','gold'];
const CLASS={warrior:'Warriors',rogue:'Rogues',ranger:'Rangers',mage:'Mages',summoner:'Summoners'};
const ONE={warrior:'Warrior',rogue:'Rogue',ranger:'Ranger',mage:'Mage',summoner:'Summoner'};
const or=l=>l.length<2?l[0]||'':l.slice(0,-1).join(', ')+' or '+l.at(-1);
// What a condition asks, in words: {tag} when he has it, {why} when he doesn't. kind and id pick the crest and color.
export function askOf(k,v){
  if(k==='cls'){const c=[].concat(v);return {kind:'cls',id:c[0],tag:or(c.map(x=>ONE[x]||x)),why:or(c.map(x=>CLASS[x]||x))+' only'};}
  if(k==='member'){const g=[].concat(v),n=g.map(x=>GUILDS[x]?.name||x);return {kind:'guild',id:g[0],tag:n[0],why:'Only for '+or(n.map(x=>GUILDS[g[n.indexOf(x)]]?.members||x))};}
  if(k==='rank'){const g=GUILDS[v[0]],r=g?.ranks[v[1]]?.name||v[1];return {kind:'guild',id:v[0],tag:r,why:'Needs the rank '+r+' in '+(g?.name||v[0])};}
  if(k==='rep'){const f=FACTIONS[v[0]],n=standing(v[1]).name.toLowerCase();return {kind:'faction',id:v[0],tag:f?.name||v[0],why:v[1]<0?'Only if '+(f?.name||v[0])+' sees you as '+n:(f?.name||v[0])+' must see you as '+n};}
  if(k==='level')return {kind:'level',tag:'Level '+v,why:'Needs level '+v};
  if(k==='gold')return {kind:'gold',tag:v+' gold',why:'You need '+v+' gold'};
  if(k==='branch')return {kind:'level',tag:'Path chosen',why:'You need to choose your path first'};
  return null;
}
export function sceneFor(book,h,id,now={}){
  const s=book.scenes.get(id);if(!s)return null;
  const lines=(s.lines||[]).map((l,n)=>({...l,n})).filter(l=>know(h,l.when,now)).map(l=>({...l,text:words(l.text,h,now)}));   // n = its place in the file (recorded voices)
  const choices=[];
  (s.choices||[]).forEach((c,i)=>{
    const w=Object.entries(c.when||{}),open=know(h,c.when,now),asks=w.map(([k,v])=>PERSONAL.includes(k)&&askOf(k,v)).filter(Boolean);
    if(!open){
      const others=w.filter(([k])=>!PERSONAL.includes(k)).every(([k,v])=>know(h,{[k]:v},now));   // the story part must fit even to be teased
      if(c.hide||!(c.why||asks.length)||!others)return;
    }
    const miss=w.find(([k,v])=>PERSONAL.includes(k)&&!know(h,{[k]:v},now)),ask=open?asks[0]:miss?askOf(...miss):null;
    choices.push({i,text:words(c.text,h,now),open,ask:ask||null,why:open?null:c.why||ask?.why||'Not for you',counts:!!(c.counts||c.do?.pick),leaves:!c.to&&!c.do});
  });
  return {id,lines,choices,next:s.next||null};
}

// ---- the one door for everything a player does. An action is plain data, so a co-op guest can send it to the host. ----
//   {type:'choose', scene, choice, quest}   {type:'over', scene, quest}   the talk ended by itself
//   {type:'at', quest}  he got there        {type:'won'|'lost', quest, then}     {type:'start', quest}
export function act(book,h,a,now={}){
  questState(h);const q=a.quest?book.quests.get(a.quest):null,ev=[];
  if(a.type==='start')return start(book,h,a.quest,now);
  if(a.type==='choose'){
    const c=book.scenes.get(a.scene)?.choices?.[a.choice];if(!c||!know(h,c.when,now))return [];
    const d=c.do||{},moves=d.step||d.end||d.fight||d.start;
    if(q&&!record(h,q.id)&&moves&&available(h,q,now))ev.push(...start(book,h,q.id,now));
    if(d.pick)remember(h,...d.pick);
    for(const [f,n] of Object.entries(d.rep||{}))changeRep(h,f,n,ev);
    if(d.join)ev.push(...join(h,d.join));
    if(d.give)ev.push({type:'give',reward:d.give,quest:a.quest});
    if(d.signal)ev.push({type:'signal',name:d.signal});                 // TOWER: only the place he stands in hears it (js/tower/)
    if(d.fight)ev.push({type:'fight',spec:d.fight,quest:a.quest,then:d.end||d.step||null});
    else if(q&&d.fail)ev.push(...fail(book,h,q.id,now));
    else if(q&&d.end)ev.push(...finish(book,h,q.id,d.end,now));
    else if(q&&d.step)ev.push(...advance(book,h,q.id,d.step,now));
    if(c.to)ev.push({type:'scene',id:c.to});
    else{if(q&&!d.stay&&!d.step&&!d.end&&!d.fight&&!d.fail)ev.push(...over(book,h,q,a.scene,now));ev.push({type:'close'});}
  }
  if(a.type==='over'){
    const s=book.scenes.get(a.scene);
    if(s?.next)ev.push({type:'scene',id:s.next});
    else{if(q)ev.push(...over(book,h,q,a.scene,now));ev.push({type:'close'});}
  }
  if(q&&active(h,q.id)){
    const s=stepOf(q,record(h,q.id));
    if(a.type==='at'&&s.fight)ev.push({type:'fight',spec:s.fight,quest:q.id,then:null});
    else if(a.type==='at'&&s.talk&&Array.isArray(s.at))ev.push({type:'scene',id:s.talk,quest:q.id});
    else if(a.type==='at'&&!s.talk)ev.push(...advance(book,h,q.id,s.next,now));
    if(a.type==='won')ev.push(...advance(book,h,q.id,a.then||s.next,now));
    if(a.type==='lost'&&s.lost)ev.push(...advance(book,h,q.id,s.lost,now));
  }
  return ev;
}
// A talk ran out. A quest that was only being offered begins if its first step has a `next`; otherwise "not now" changes nothing.
function over(book,h,q,scene,now){
  const ev=[];
  if(!record(h,q.id)){if(q.offer||!q.steps.start?.next||!available(h,q,now))return ev;ev.push(...start(book,h,q.id,now));}
  const s=stepOf(q,record(h,q.id));
  if(s?.talk&&s.next)ev.push(...advance(book,h,q.id,s.next,now));
  return ev;
}
// Steps that only wait for something (a boss beaten, another quest done). Call it now and then.
export function settle(book,h,now={}){
  const ev=[];
  for(const id in h.quests||{}){const q=book.quests.get(id);if(!q||!active(h,id))continue;
    const s=stepOf(q,record(h,id));if(s?.when&&!s.talk&&!s.fight&&know(h,s.when,now))ev.push(...advance(book,h,id,s.next,now));}
  return ev;
}

// ---- who has something to say ----
// Everything this person can talk about right now, the most important first.
//   {kind:'step'|'new', quest, scene, topic}
export function topics(book,h,who,now={}){
  const list=[];if(!know(h,book.people.get(who)?.when,now))return list;      // a person with `when` is only there while it is true
  for(const q of book.quests.values()){
    const r=record(h,q.id),s=stepOf(q,r);
    if(s&&s.at===who&&s.talk)list.push({kind:'step',quest:q.id,scene:s.talk,topic:s.topic||q.topic||q.name});
    else if(!r&&q.giver===who&&know(h,q.needs,now)&&(q.offer||q.steps.start?.talk))list.push({kind:'new',quest:q.id,scene:q.offer||q.steps.start.talk,topic:q.topic||q.name});
  }
  const order={main:0,guild:1,side:2};
  return list.sort((a,b)=>(a.kind==='new')-(b.kind==='new')||(order[book.quests.get(a.quest).kind]??3)-(order[book.quests.get(b.quest).kind]??3));
}
// What people say while he is busy with a step.
export function meanwhile(book,h,who){
  for(const id in h.quests||{}){const q=book.quests.get(id),t=q&&stepOf(q,record(h,id))?.meanwhile?.[who];if(t)return t;}
  return null;
}
