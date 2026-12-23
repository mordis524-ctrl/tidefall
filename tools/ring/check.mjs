// node tools/ring/check.mjs [fighter]   Is the Big Ring in order? The data, the texts, every rule, and an average player against all seven (no page, no 3D).
// The average player: sees a warning after a third of a second, gets it wrong about every fourth time, hits when he's near, drinks at 35 percent.
import {FIGHTERS,WIND} from '../../js/data/ring/fighters.js';
import {RULES,PLAIN,modOf,deal,theirPick,SHORT,HARDER,ROUNDS,LEMON,EDGE} from '../../js/data/ring/rules.js';
import {createBrain} from '../../js/ring/brains.js';
import {inside} from '../../js/ring/shapes.js';
let bad=0;const fail=t=>{bad++;console.log('BAD  '+t);};
export function play(id,{rule=null,share=1,seed=1,skill=1}={}){
  let s=seed*7919+13;const roll=()=>{s=(s*16807)%2147483647;return s/2147483647;},D=FIGHTERS.find(f=>f.id===id),mod=rule?modOf(rule):PLAIN,R=mod.ring;
  const P={x:-3.4,z:0},f={x:3.4,z:0,face:0,state:'idle',k:0,set(q){f.state=q;f.k=0;}},p=f,marks=[],waves=[],lemons=[],most=D.hits*share;let hp=mod.backward?0:1,foe=mod.backward?0:1,t=0,open=0,front=false,away=false,pots=mod.potions?(share<1?1:2):0,roll_=0,safe=0,dead=0,taken=0,landed=0,swap=mod.swap,lem=1,snag=0,face=0,over=null;const v={x:0,z:0};
  const free=(x,z,pad=.4)=>Math.hypot(x,z)<9-pad;
  const hurt=(share,o={})=>{if(safe>0&&o.dodge!==false)return false;taken++;const d=share*mod.hurt*(most<D.hits?HARDER:1);if(mod.backward)foe=Math.min(1,foe+d*1.1);else hp-=d;if(o.push||o.pull){const a=Math.atan2(P.x-o.from[0],P.z-o.from[1]),m=o.pull?-o.pull:o.push;for(let i=0;i<6;i++){const x=P.x+Math.sin(a)*m/6,z=P.z+Math.cos(a)*m/6;if(free(x,z)){P.x=x;P.z=z;}}}return true;};
  const give=n=>{landed+=n;const d=n*mod.hurt*(open>0?1.5:1)/most;if(mod.backward)hp=Math.min(1,hp+d);else foe-=d;};
  const c={P,mod,free,middle:[0,0],roll,low:()=>mod.backward?1-hp:foe,mark(m){const q={...m,t:0,seen:roll()<.76*skill?.34+roll()*.2:99};marks.push(q);return q;},hits:(m,pad)=>inside(m,P.x,P.z,pad),hurt,sfx(){},shake(){},shock(){},spray(){},say(){},front:o=>{front=o;},open:n=>{open=n;},away:o=>{away=o;},wave:(x,z)=>waves.push({x,z,r:2.6,hit:false}),snag:()=>{snag=.3;},back:()=>face};
  const brain=createBrain(id,c),dt=1/30,ab=[{cd:0,every:6,n:3.2},{cd:2,every:9,n:4},{cd:4,every:11,n:3.5},{cd:12,every:32,n:9}];let swing=0,used=null;
  while(t<240&&!over){
    t+=dt;safe-=dt;roll_-=dt;snag-=dt;open-=dt;if(open<=0&&id==='peg')front=!['dizzy','hit'].includes(f.state);
    brain.think(f,p,dt);for(const m of [...marks])if((m.t+=dt)>m.wind+.1)marks.splice(marks.indexOf(m),1);
    for(const w of [...waves]){w.r+=dt*6.2;const d=Math.hypot(P.x-w.x,P.z-w.z);if(!w.hit&&Math.abs(d-w.r)<.5){w.hit=true;if(roll()<.7*skill&&mod.roll)safe=.1;hurt(D.blow.tide||.1);}if(w.r>14)waves.splice(waves.indexOf(w),1);}
    // where he wants to be
    let tx=p.x,tz=p.z,stay=2.0,run=6.5*mod.pace*(snag>0?.5:1);const d=Math.hypot(p.x-P.x,p.z-P.z),danger=marks.find(m=>m.t>m.seen&&inside(m,P.x,P.z,.4));
    if(danger){const m=danger;let best=null,bd=1e9;for(let a=0;a<6.28;a+=.4)for(const r of [1,2,3,4.5,6]){const x=P.x+Math.sin(a)*r,z=P.z+Math.cos(a)*r;if(!free(x,z,.5)||Math.hypot(x,z)>R||marks.some(q=>q.t>q.seen&&inside(q,x,z,.45)))continue;if(r<bd){bd=r;best=[x,z];}}if(best){[tx,tz]=best;stay=0;}if(mod.roll&&roll_<=0&&m.wind-m.t<.34&&bd>.8){roll_=1.6;safe=.38;}}
    else if(id==='peg'&&front&&open<=0){const a=f.face+Math.PI;tx=p.x+Math.sin(a)*1.7;tz=p.z+Math.cos(a)*1.7;stay=.3;run*=.8;}
    if(R<9&&Math.hypot(tx,tz)>R-.3){const k=(R-.4)/Math.hypot(tx,tz);tx*=k;tz*=k;}
    const dx=tx-P.x,dz=tz-P.z,l=Math.hypot(dx,dz);let wx=0,wz=0;if(l>stay){const go=Math.min(run,l/dt);wx=dx/l*go;wz=dz/l*go;}if(mod.wet){const k=1-Math.exp(-dt*3);v.x+=(wx-v.x)*k;v.z+=(wz-v.z)*k;}else{v.x=wx;v.z=wz;}const nx=P.x+v.x*dt,nz=P.z+v.z*dt;if(free(nx,nz)){P.x=nx;P.z=nz;}face=Math.atan2(p.x-P.x,p.z-P.z);
    if(mod.rope){const D2=Math.hypot(P.x-p.x,P.z-p.z);if(D2>mod.rope){const k=(D2-mod.rope)/D2/2;P.x+=(p.x-P.x)*k;P.z+=(p.z-P.z)*k;p.x-=(p.x-P.x)*k;p.z-=(p.z-P.z)*k;}}
    // he hits
    swing-=dt;if(d<2.4&&!away&&!danger){const behind=Math.cos(Math.atan2(P.x-p.x,P.z-p.z)-f.face)<=.3,k=front&&!behind&&open<=0?.25:1;if(swing<=0){swing=.62;give(k);}ab.forEach((a,i)=>{if(t>a.cd&&(!mod.one||used===null||used===i)&&roll()<.03){used??=i;a.cd=t+a.every;give(a.n*k);}});}
    if(R<9){if(Math.hypot(P.x,P.z)>R)hp-=EDGE.hero*dt;if(Math.hypot(p.x,p.z)>R)foe-=EDGE.foe*dt;}
    if(mod.lemons&&(lem-=dt)<=0){lem=mod.lemons;const at=roll()<.55?P:p;lemons.push({x:at.x+roll()-.5,z:at.z+roll()-.5,t:LEMON.warn,dodge:roll()<.8});}for(const q of [...lemons])if((q.t-=dt)<=0){lemons.splice(lemons.indexOf(q),1);if(!q.dodge&&Math.hypot(P.x-q.x,P.z-q.z)<LEMON.r)hp-=LEMON.hero;if(Math.hypot(p.x-q.x,p.z-q.z)<LEMON.r)foe-=LEMON.foe;}
    if(mod.swap&&(swap-=dt)<=0){swap=mod.swap;[hp,foe]=[foe,hp];}
    if(pots&&hp<.35&&!mod.backward){pots--;hp=Math.min(1,hp+.4);}
    if(mod.backward){if(hp>=1)over='won';else if(foe>=1)over='lost';}else if(foe<=0)over='won';else if(hp<=0)over='lost';
  }
  return {over:over||'time',t,hp,foe,taken};
}
const only=process.argv[2],N=60,avg=l=>l.reduce((a,b)=>a+b,0)/l.length;
// ---- the data ----
const texts=[];for(const f of FIGHTERS){for(const k in f.blow)if(k!=='apart'&&!WIND[f.id][k])fail(`${f.id}: no warning time for ${k}`);if(f.card.length!==2)fail(f.id+' needs two lines');texts.push(...f.card,f.how,f.name,f.called,f.title,...Object.values(f.says).flat());}
for(const r of RULES){texts.push(r.name,r.text,r.sign);for(const w of r.who)if(!FIGHTERS.some(f=>f.id===w))fail(`${r.id}: nobody called ${w}`);}
const words=await import('../../js/data/ring/words.js').catch(()=>null),prizes=await import('../../js/data/ring/prizes.js').catch(()=>null),crowd=await import('../../js/data/ring/crowd.js');
const all=o=>typeof o==='string'?[o]:o&&typeof o==='object'?Object.values(o).flatMap(all):[];if(words)texts.push(...all(words));if(prizes)texts.push(...all(prizes));texts.push(...all(crowd.GUESTS),...all(crowd.ANYBODY));
for(const t of texts)if(/\bferry|[\u{1F000}-\u{1FAFF}\u2600-\u27BF]|\bkey [A-Z]\b|good morning/iu.test(t))fail('a word that must not be there: '+t);
if(RULES.length<10)fail('fewer than ten rules');if(new Set(RULES.map(r=>r.id)).size!==RULES.length)fail('two rules with one id');
const {QUESTS}=await import('../../js/data/quests/redmoon/index.js'),{PEOPLE}=await import('../../js/data/people/redmoon.js');for(const [p,q,a,b] of crowd.GUESTS){if(!PEOPLE.some(x=>x.id===p))fail('guest without a body: '+p);if(!QUESTS.some(x=>x.id==='redmoon.'+q))fail('guest '+p+': no story '+q);if(!a||!b)fail('guest without words: '+p);}
for(let i=0;i<300;i++){const c=deal(['dry','one','small'].slice(0,i%4));if(c.length!==3||new Set(c).size!==3)fail('three cards, please');if(!c.includes(theirPick(c,'goat')))fail('picked a card that was not there');}
console.log(`${FIGHTERS.length} opponents, ${RULES.length} rules, ${crowd.GUESTS.length} guests, ${texts.length} texts`);
// ---- an average player ----
for(const f of FIGHTERS){if(only&&f.id!==only)continue;const l=Array.from({length:N},(_,i)=>play(f.id,{seed:i+1})),w=l.filter(r=>r.over==='won'),T=avg((w.length?w:l).map(r=>r.t));console.log(`${f.id.padEnd(9)} won ${String(w.length).padStart(2)}/${N}  ${T.toFixed(0)} s (${Math.min(...l.map(r=>r.t)).toFixed(0)} to ${Math.max(...l.map(r=>r.t)).toFixed(0)})  health left ${(avg(w.map(r=>r.hp))*100).toFixed(0)}%  hit ${avg(l.map(r=>r.taken)).toFixed(1)} times`);if(T<40||T>120)fail(`${f.id} takes ${T.toFixed(0)} seconds`);if(w.length<N*.5)fail(`${f.id}: an average player loses too often`);}
// ---- every rule, against everybody, in one round ----
for(const r of RULES){const l=[];for(const f of FIGHTERS)for(let i=0;i<14;i++)l.push({f:f.id,...play(f.id,{rule:r.id,share:SHORT,seed:i+3})});const w=l.filter(x=>x.over==='won').length/l.length,late=l.filter(x=>x.over==='time').length;console.log(`${r.id.padEnd(6)} ${(w*100).toFixed(0).padStart(3)}% won  ${avg(l.map(x=>x.t)).toFixed(0)} s${late?'  NOT OVER: '+late:''}`);if(late)fail(r.id+': a round that does not end');if(w<.35)fail(r.id+': too hard for an average player');}
{const l=[];for(const f of FIGHTERS)for(let i=0;i<14;i++)l.push(play(f.id,{share:SHORT,seed:i+3}));console.log(`plain  ${(l.filter(x=>x.over==='won').length/l.length*100).toFixed(0).padStart(3)}% won  ${avg(l.map(x=>x.t)).toFixed(0)} s`);}
console.log(bad?bad+' things to look at':'all fine');process.exit(bad?1:0);
