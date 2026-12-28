// THE GAME REMEMBERS WHAT YOU DID. Facts, never points: nothing here is shown as a number, and no answer makes a hero stronger.
// Pure rules, no screen (checked by tools/check-lines.mjs). Lines: js/data/lines/. Saved on the hero:
//   story.picks { 'bellwake.else': 'road' }   what this hero answered. An id is never renamed or used twice.
//   story.done  { 'bellwake.else': 1 }        finished here (1 = in my own world, 2 = in a friend's)
//   story.met   { pella: 3 }                  how often we talked
//   story.said  { 'pella.captain': 1 }        one-time lines already heard
// (story.seen and story.thief belong to the rare events, js/strange/.)
// Not copied in here, because the hero already knows it: level, class form, bosses beaten.
// CO-OP (for the day a land with choices has co-op): every hero keeps their OWN pick, each player sees the scene for their
// own answer, whoever is done first waits and nobody can be hurt, and the world on screen afterwards is the HOST's
// (worldPick below). Lines always fit the hero who hears them.
export const VERSION=1;
export function storyState(h){
  const s=h.story=h.story&&typeof h.story==='object'?h.story:{};
  s.v??=VERSION;for(const k of ['picks','done','met','said','seen'])if(!s[k]||typeof s[k]!=='object')s[k]={};
  // the first version kept Else's answer in hero.vale
  if(h.vale?.else&&!s.picks['bellwake.else']){s.picks['bellwake.else']=h.vale.else;s.done['bellwake.else']=1;}
  if(h.vale){delete h.vale.else;if(!Object.keys(h.vale).length)delete h.vale;}   // `seen` stays: it says he has had the first look over Halfstorm (js/land/newvale/arrival.js)
  return s;
}
export const picked=(h,id)=>h?.story?.picks?.[id]??null;
export function choose(h,id,answer,where=1){const s=storyState(h);s.picks[id]=answer;s.done[id]=where;(s.when??={})[id]=h.mornings||0;/* TOWNS: which morning it was */}
// Whose answer the world on screen shows: the host's when there is one.
export const worldPick=(h,id,host=null)=>picked(host||h,id);

const beaten=(h,id)=>(h.scaling?.beaten?.[id]?.length||0)>0;
// The words a condition may use. Anything else is a mistake, and the checker says so.
const TESTS={
  beat:(v,h)=>[].concat(v).every(id=>beaten(h,id)),              // a dungeon's boss: drownedKeep, iceCaverns, emberDepths
  picked:([id,a],h)=>a===undefined?picked(h,id)!==null:picked(h,id)===a,
  done:(v,h)=>!!h.story?.done?.[v],
  seen:(v,h)=>!!h.story?.seen?.[v],                             // a rare event (js/data/strangeThings.js)
  met:([who,n],h)=>(h.story?.met?.[who]||0)>=n,
  level:(v,h)=>(h.lvl||1)>=v,
  cls:(v,h)=>[].concat(v).includes(h.cls),
  branch:(v,h)=>(!!h.line?.branch)===v,
  zone:(v,h,now)=>now.zone===v,
  // LAND: quests, factions and guilds (js/quests/rules.js explains the saved shapes)
  quest:([id,state='done'],h)=>{const q=h.quests?.[id];         // 'new' (not begun), 'on', 'done', or the name of a step or an ending
    return state==='new'?!q:state==='on'?!!q&&!q.out:state==='done'?!!q?.out:!!q&&(q.out||q.step)===state;},
  rep:([f,n],h)=>{const r=h.rep?.[f]||0;return n<0?r<=n:r>=n;},  // ['lanterns',20] = at least 20, ['lanterns',-20] = 20 below zero or worse
  member:(v,h)=>[].concat(v).some(g=>!!h.guilds?.[g]),
  rank:([g,n],h)=>(h.guilds?.[g]?.rank??-1)>=n,
  gold:(v,h)=>(h.gold||0)>=v,
  // TOWNS (js/town/, js/fame/): what a town has heard, what the hero did, the hour of its day
  hour:([a,b],h,now)=>now.hour!==undefined&&(a<=b?now.hour>=a&&now.hour<b:now.hour>=a||now.hour<b),
  deed:(v,h)=>h.fame?.deeds?.[v]!==undefined,told:([town,id],h)=>h.fame?.told?.[town]?.[id]!==undefined,won:(v,h)=>!!(h.worldBosses?.[v]||h.fame?.won?.[v]),
  counted:([k,n],h)=>(h.fame?.counts?.[k]||0)>=n,crew:(v,h)=>!!h.story?.done?.['crew.'+v],
  mornings:([id,n],h)=>h.story?.when?.[id]!==undefined&&(h.mornings||0)-h.story.when[id]>=n,           // so many mornings since he answered that
  coop:(v,h,now)=>!!now.coop===v,
  not:(v,h,now)=>!know(h,v,now),
  any:(v,h,now)=>v.some(w=>know(h,w,now))
};
export const WORDS=Object.keys(TESTS);
export function know(h,when={},now={}){
  return Object.entries(when).every(([k,v])=>TESTS[k]?TESTS[k](v,h,now):false);
}
const weight=l=>(l.weight||0)*100+Object.keys(l.when||{}).length;
// The most fitting line `who` has for this hero. Lines marked once are skipped after they were heard. null = nothing to say.
export function lineFor(lines,h,who,now={}){
  const s=h?.story||{};
  const fit=lines.filter(l=>l.who===who&&!(l.once&&s.said?.[l.id])&&know(h,l.when,now));
  if(!fit.length)return null;
  const best=Math.max(...fit.map(weight)),top=fit.filter(l=>weight(l)===best);
  return top[(s.met?.[who]||0)%top.length];                       // equal ones take turns
}
// Does this person have a one-time line this hero hasn't heard? (for the small light over them, later)
export const hasNews=(lines,h,who,now)=>{const l=lineFor(lines,h,who,now);return !!l?.once;};
export function heard(h,line){const s=storyState(h);s.met[line.who]=(s.met[line.who]||0)+1;if(line.once)s.said[line.id]=1;}
export const say=(line,h)=>line.text.replaceAll('{name}',h?.name||'friend');
