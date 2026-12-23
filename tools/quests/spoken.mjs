// node tools/quests/spoken.mjs : checks the talk that isn't part of a quest: what favors say (js/data/lines/favors.js) and the tower (js/data/tower/).
// Lengths, speakers, conditions, dead ends, forbidden words. The quests themselves: tools/quests/check.mjs.
import {WORDS} from '../../js/story/facts.js';
import {FAVOR_LINES} from '../../js/data/lines/favors.js';
import {PEOPLE} from '../../js/data/people/redmoon.js';
const BANNED=/\bferry|\bferryman|[\u{1F000}-\u{1FAFF}\u2600-\u27BF·]/iu,people=new Set(PEOPLE.map(p=>p.id));
let bad=0,n=0;const fail=t=>{bad++;console.log('BAD  '+t);};
const text=(t,at,max=220)=>{n++;if(typeof t!=='string'||!t)return fail(at+': no text');if(t.length>max)fail(`${at}: ${t.length} letters, the longest is ${max}`);if(BANNED.test(t))fail(at+': a forbidden word');if(/["']/.test(t))fail(at+': a straight quote mark');};
const cond=(w,at)=>{for(const [k,v] of Object.entries(w||{})){if(!WORDS.includes(k))fail(at+': unknown word '+k);if(k==='not')cond(v,at);if(k==='any')v.forEach(x=>cond(x,at));}};
const speaker=(id,at)=>{if(id!=null&&id!=='hero'&&!people.has(id))fail(at+': nobody is called '+id);};

for(const [id,f] of Object.entries(FAVOR_LINES)){
  f.offer.forEach((l,i)=>{const at=`${id} offer ${i}`;speaker(l.who,at);cond(l.when,at);text(l.text,at);if(!l.when!==(i===f.offer.length-1))fail(at+': only the last one has no when');});
  if(f.lost)text(f.lost.text,id+' lost');
  for(const [a,list] of Object.entries(f.arrive)){if(list.length<2)fail(id+' '+a+': two lines at least');list.forEach((l,i)=>{const at=`${id} ${a} ${i}`;if(typeof l==='string')return text(l,at,59);speaker(l.by,at);text(l.text,at,59);});}
}
const favors=n;
let T=null;try{T=await import('../../js/data/tower/index.js');}catch(e){if(e.code!=='ERR_MODULE_NOT_FOUND')fail('the tower does not load: '+e.message);}
if(T){
  T.PEOPLE.forEach(p=>{people.add(p.id);(p.lines||[]).forEach(l=>{cond(l.when,p.id);text(l.text,p.id+' '+l.id);});});
  const all=new Map(T.SCENES.map(s=>[s.id,s])),seen=new Set(),signals=new Set(T.FLOORS.flatMap(f=>f.signals||[]));
  if(all.size!==T.SCENES.length)fail('two tower scenes share an id');
  const go=id=>{if(seen.has(id))return;const s=all.get(id);if(!s)return fail('no tower scene '+id);seen.add(id);if(s.next)go(s.next);(s.choices||[]).forEach(c=>c.to&&go(c.to));};
  for(const f of T.FLOORS){const r=T.ROOMS[f.n];if(!r&&f.n)fail('floor '+f.n+' has no room');if(!r)continue;
    for(const k of ['minutes','look','exit','win','leave','again','second'])if(!r[k])fail(`floor ${f.n}: no ${k}`);const near=(p,w,m=T.ROOM.r)=>{if(Math.hypot(...p)>m)fail(`floor ${f.n}: ${w} is outside the room (${p})`);};
    const all=Object.entries(r.spots).flatMap(([k,v])=>(Array.isArray(v[0])?v:[v]).map(p=>[k,p]));for(const [k,p] of all)near(p,k);for(const p of r.props){near(p.at,p.what);
      const w=p.r||p.size[0]/2,d=p.r||p.size[1]/2,over=(q,m)=>Math.abs(q[0]-p.at[0])<w+m&&Math.abs(q[1]-p.at[1])<d+m;if(!p.solid)continue;
      for(const [k,q] of all)if(over(q,.1)&&!/sit|alden|plumb|lay/.test(k))fail(`floor ${f.n}: ${k} stands inside ${p.what}`);if(over(T.ROOM.hatch,.9))fail(`floor ${f.n}: ${p.what} stands on the hatch`);if(over(T.ROOM.stair,.3)&&!/Door|wallUnf/.test(p.what))fail(`floor ${f.n}: ${p.what} blocks the stair`);}}
  for(const f of T.FLOORS){Object.values(f.talk||{}).flat().forEach(go);if(!f.rules?.length)fail('floor '+f.n+': no rules');}
  for(const s of T.SCENES){
    if(!seen.has(s.id))fail(s.id+': nothing leads here');
    if(s.lines.length>4&&!s.lines.some(l=>l.when))fail(s.id+': more than four lines before he can act');
    s.lines.forEach((l,i)=>{const at=s.id+' line '+(i+1);speaker(l.who,at);cond(l.when,at);text(l.text,at);});
    (s.choices||[]).forEach((c,i)=>{const at=s.id+' choice '+(i+1);text(c.text,at,59);cond(c.when,at);if(c.do?.signal&&!signals.has(c.do.signal))fail(at+': no floor knows the signal '+c.do.signal);});
  }
}
console.log(`${favors} favor lines, ${n-favors} tower lines. ${bad} bad.`);process.exit(bad?1:0);
