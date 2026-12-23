// node tools/dungeons/check.mjs : reads a dungeon that is made of plain data (js/data/dungeons/) and looks for mistakes.
// 1. Everything stands inside its room, and every name points to something.  2. It walks the whole dungeon in its head: from EVERY state you can get into,
// there must be a way to the last room (nobody can lock himself in), and every room and secret can be reached.
import {FACTS,LINE,ROOMS,SECRETS} from '../../js/data/dungeons/checkroom.js';
import {BARKS,FOES,HORNS} from '../../js/data/dungeons/checkroomFoes.js';
let bad=0;const fail=t=>{bad++;console.log('BAD  '+t);};
const by=new Map(ROOMS.map(r=>[r.id,r]));
for(const r of ROOMS){
  const [w,d]=r.size,inside=(p,m=.05)=>r.round?Math.hypot(...p)<=w/2+m:Math.abs(p[0])<=w/2+m&&Math.abs(p[1])<=d/2+m;
  const see=(p,what)=>{if(!inside(p))fail(`${r.id}: ${what} is outside the room (${p})`);};
  see(r.start,'the start');for(const [k,p] of Object.entries(r.people||{}))see(p,k);
  for(const p of r.props){see(p.at,p.what);if(p.size&&!r.round){const [a,b]=p.size;if(Math.abs(p.at[0])+a/2>w/2+.5||Math.abs(p.at[1])+b/2>d/2+.5)fail(`${r.id}: ${p.what} sticks out of the wall`);}
    if(p.size&&Math.abs(r.start[0]-p.at[0])<p.size[0]/2+.6&&Math.abs(r.start[1]-p.at[1])<p.size[1]/2+.6)fail(`${r.id}: you'd start inside ${p.what}`);}
  for(const l of r.loads||[]){see(l.at,l.id);if(l.cord){see(l.cord,l.id+' cord');if(Math.hypot(l.cord[0]-l.at[0],l.cord[1]-l.at[1])<l.r+.8)fail(`${r.id}: whoever lets ${l.id} drop is standing under it`);}}
  for(const c of r.cleats){see(c.at,'cleat '+c.id);for(const p of r.props)if(p.size&&Math.abs(c.at[0]-p.at[0])<p.size[0]/2+.4&&Math.abs(c.at[1]-p.at[1])<p.size[1]/2+.4)fail(`${r.id}: cleat ${c.id} is inside ${p.what}`);}
  for(const g of r.gates){see(g.at,'gate '+g.id);if(!by.has(g.to))fail(`${r.id}: gate ${g.id} goes nowhere`);if(!['pulled','let','latch'].includes(g.kind))fail(`${r.id}: gate ${g.id} has no kind`);
    if(g.kind==='pulled'&&!ROOMS.some(x=>x.cleats.some(c=>c.id===g.cleat)))fail(`gate ${g.id}: no cleat ${g.cleat}`);if(!by.get(g.to)?.gates.some(o=>o.to===r.id))fail(`gate ${g.id}: no way back from ${g.to}`);}
  for(const v of r.waves){for(const f of Object.keys(v.foes||{}))if(!FOES[f])fail(`${r.id}: no foe ${f}`);if(v.boss&&!FOES[v.boss]?.boss)fail(`${r.id}: no boss ${v.boss}`);}
}
for(const s of SECRETS)if(!by.has(s.room))fail('secret '+s.n+' has no room');
for(const l of Object.values(HORNS).concat(Object.values(BARKS)).flat())if(l.length>110)fail('too long for a horn: '+l);

// ---- the walk ----
// A cleat works a base gate: the same gate seen from the other side has `same`. A rolling shelf is a gate between two lanes.
const cleatOf=new Map();for(const r of ROOMS)for(const c of r.cleats){const g=ROOMS.flatMap(x=>x.gates).find(g=>g.kind==='pulled'&&g.cleat===c.id);cleatOf.set(c.id,c.same?'wall '+c.same.toUpperCase():g?'gate '+(g.same||g.id):ROOMS.some(x=>(x.walls||[]).some(w=>w.cleat===c.id))?'wall '+c.id.toUpperCase():'let '+c.id);}
const longest=(held,what,loops)=>[...held.filter(h=>h!==what),what].slice(-loops);
const lt=by.get('longTerm'),lanes=lt.lanes.map(l=>l.id);
const start={room:'counter',lane:'l1',held:['let s'],loops:LINE.loops,hall:['let h1','let h2','let h3','let h4'],open:[],free:false};
const key=s=>JSON.stringify([s.room,s.room==='longTerm'?s.lane:'',s.held,s.loops,s.hall,[...s.open].sort(),s.free]);
function moves(s){
  const r=by.get(s.room),out=[],put=x=>out.push({...s,...x});
  const isOpen=g=>{const id=g.same||g.id;if(s.free&&g.kind!=='let')return g.kind==='pulled'||s.open.includes(id);if(g.kind==='pulled')return s.held.includes('gate '+id);
    if(g.kind==='let')return s.free||(id==='H'?!s.hall.length:!s.held.includes('let '+g.cleat));return s.open.includes(id);};
  for(const c of r.cleats){if(c.lane&&c.lane!==s.lane)continue;const what=cleatOf.get(c.id);
    if(s.room==='underT'){put({hall:s.hall.includes(what)?s.hall.filter(h=>h!==what):[...s.hall,what].sort()});continue;}
    if(!s.held.includes(what))put({held:longest(s.held,what,s.loops)});else put({held:s.held.filter(h=>h!==what)});}
  if(s.room==='longTerm'){const i=lanes.indexOf(s.lane);lt.walls.forEach((w,k)=>{const o=s.free||s.held.includes('wall '+w.id)||s.open.includes('H0');if(o&&i===k)put({lane:lanes[k+1]});if(o&&i===k+1)put({lane:lanes[k]});});
    if(s.lane==='l4'&&!s.open.includes('H0'))put({open:[...s.open,'H0']});}
  for(const g of r.gates){const id=g.same||g.id;
    if(g.kind==='latch'&&!s.open.includes(id)){if(['talk','push','open','piano'].includes(g.how)&&!(g.how==='talk'&&s.room==='longTerm'))put({open:[...s.open,id],...(g.how==='talk'&&r.gives?{loops:LINE.loops+r.gives.loop}:{})});continue;}
    if(!isOpen(g))continue;if(s.room==='longTerm'&&(g.id==='H0'?s.lane!=='l4':s.lane!=='l1'))continue;
    put({room:g.to,lane:g.to==='longTerm'?(s.room==='underT'?'l4':'l1'):s.lane,free:s.free||!!g.frees});}
  return out;
}
const all=new Map(),back=new Map(),far=new Map(),todo=[start];all.set(key(start),start);far.set(key(start),0);
for(let i=0;i<todo.length&&i<200000;i++){const s=todo[i],k=key(s);for(const n of moves(s)){const q=key(n);if(!back.has(q))back.set(q,[]);back.get(q).push(k);if(!all.has(q)){all.set(q,n);far.set(q,far.get(k)+1);todo.push(n);}}}
const good=new Set([...all].filter(([,s])=>s.room==='hoist').map(([k])=>k)),line=[...good];while(line.length)for(const p of back.get(line.pop())||[])if(!good.has(p)){good.add(p);line.push(p);}
const stuck=[...all].filter(([k])=>!good.has(k));if(stuck.length)fail(`${stuck.length} states with no way to the end, for example ${stuck[0][0]}`);
for(const r of ROOMS)if(![...all.values()].some(s=>s.room===r.id))fail(r.id+': nobody ever gets here');
if([...all.values()].some(s=>s.room==='hoist'&&s.hall.length&&!s.free))fail('the last door opened while something was pulling on it');
const foes={};for(const r of ROOMS)for(const v of r.waves)for(const [f,n] of Object.entries(v.foes||{}))foes[f]=(foes[f]||0)+n;
console.log(`${ROOMS.length} rooms, ${ROOMS.reduce((n,r)=>n+r.minutes,0)} minutes, ${Object.values(foes).reduce((a,b)=>a+b,0)} enemies (${Object.entries(foes).map(([k,n])=>n+' '+k).join(', ')}), 2 bosses, ${SECRETS.length} secrets, ${Object.keys(FACTS).length} facts.`);
console.log(`${all.size} states walked, shortest way to the last room: ${Math.min(...[...all].filter(([,s])=>s.room==='hoist').map(([k])=>far.get(k)))} moves. ${bad} bad.`);process.exit(bad?1:0);
