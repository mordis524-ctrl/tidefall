// TIDEMARKS AND ORANGE POWERS IN A FIGHT. Rules only: looks go through deps.look, damage through deps.hit, so the host of a
// co-op game sees the same. Numbers: js/data/tidemarks.js and NAMED in js/data/items.js. Test: ?marks=thirdWave,echoingQ,notYet
// deps = { st, rng, hero() {x,z,yaw}, targets() [{ref,x,z,boss,ordinary,full}], hit(ref,amt,from,push), again(k,a,aim,share), lure(p,sec),
//          stagger(ref,sec), shield(id,amount,sec), shields(), helpers(amount,sec), heal(n), look(kind,p,o), num(text,p), sfx(name), free() }
import {TIDEMARKS as M,markValue} from '../data/tidemarks.js';
import {POWERS as BASE} from '../data/oranges.js';
import {AWAKE} from '../data/smith.js';

export function createMarkCombat(deps){
  // an awake power (the blacksmith) hits harder and waits less
  const awake=Object.fromEntries(Object.entries(BASE).map(([k,p])=>[k,{...p,damage:p.damage*AWAKE.damage,...(p.wait?{wait:p.wait*AWAKE.wait}:{})}]));let POWERS=BASE;
  const {st,rng=Math.random}=deps,procs={},queue=[],zones=[];
  let on=new Map(),power=null,last=null,woke=false,time=0,busy=false,strike=false,ghost=false;
  let hits=0,ring=0,same=null,sameN=0,angry=false,hunter=false,casts=0,quiet=9,strong=0,glow=0,still=0,crown=0,wind=0,fast=0,charge=0,wink=false,had=0,lamps=0,tie=null,hung=[];
  const waits={},marks=new Map(),seen=new WeakSet();
  function sync(){
    const w=st.eq?.weapon;if(w===last&&!!w?.awake===woke)return;last=w;woke=!!w?.awake;
    on=new Map((w?.marks||[]).filter(m=>M[m.id]).map(m=>[m.id,markValue(m.id,m.deep)]));POWERS=w?.awake?awake:BASE;power=POWERS[w?.power]?w.power:null;
    for(const m of deps.test||[])if(M[m])on.set(m,M[m].v);
    marks.clear();
  }
  const say=(id,p,o)=>{procs[id]=(procs[id]||0)+1;deps.look(id,p,o);};
  const ready=(id,sec=M[id].wait)=>{if((waits[id]||0)>time)return false;waits[id]=time+sec;return true;};
  const later=(sec,run)=>queue.push({at:time+sec,run});
  const near=(p,r,skip)=>deps.targets().filter(t=>t.ref!==skip&&Math.hypot(t.x-p.x,t.z-p.z)<=r).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z));
  const where=ref=>deps.targets().find(t=>t.ref===ref);
  // a mark's own damage: never sets off a mark, a stone or a crit
  const hurt=(ref,share,from,push)=>{const was=busy;busy=true;deps.hit(ref,Math.max(1,Math.round(st.dmg*share)),from,push);busy=was;};
  const around=(p,r,share,push,skip)=>{for(const t of near(p,r,skip))hurt(t.ref,share,p,push);};

  function onStrike(ref,crit,t){
    const me=deps.hero(),v=id=>on.get(id);
    if(on.has('thirdWave')&&++hits%M.thirdWave.every===0){
      const dx=t.x-me.x,dz=t.z-me.z,l=Math.hypot(dx,dz)||1,u=dx/l,w=dz/l,len=M.thirdWave.length;
      say('thirdWave',{x:t.x,z:t.z},{yaw:Math.atan2(u,w),length:len});
      later(.12,()=>{for(const o of deps.targets()){const a=(o.x-t.x)*u+(o.z-t.z)*w,b=Math.abs((o.x-t.x)*w-(o.z-t.z)*u);if(a>-1&&a<len&&b<1.5)hurt(o.ref,v('thirdWave')||.35,t,2);}});
    }
    if(crit&&on.has('knockTwice')&&ready('knockTwice'))later(.16,()=>{const o=where(ref);if(!o)return;say('knockTwice',o);hurt(ref,v('knockTwice'),me,1.5);});
    if(on.has('splinters')){const two=near(t,M.splinters.reach,ref).slice(0,2);if(two.length&&ready('splinters'))for(const o of two){say('splinters',t,{to:{x:o.x,z:o.z}});later(.14,()=>hurt(o.ref,v('splinters'),t,1));}}
    if(on.has('longReach')&&++ring%M.longReach.every===0){say('longReach',me,{radius:M.longReach.radius});around(me,M.longReach.radius,v('longReach'),2);}
    if(hunter&&on.has('next')){const o=near(t,M.next.reach,ref)[0];if(o){hunter=false;say('next',t,{to:{x:o.x,z:o.z}});later(.1,()=>hurt(o.ref,v('next'),t,2));}}
    if(marks.has(ref)&&on.has('marked')){marks.delete(ref);say('markPop',t);hurt(ref,v('marked'),me,1);}
    if(glow>0&&ready('afterglow')&&on.has('afterglow')){say('afterglow',t,{radius:M.afterglow.radius});around(t,M.afterglow.radius,v('afterglow'),1);}
    // Loose End: what hurts one of them hurts the others
    if(power==='tied'&&(waits.tied||0)<=time){const P=POWERS.tied,more=near(t,P.reach,ref).slice(0,P.more);if(more.length){waits.tied=time+P.wait;tie={refs:[ref,...more.map(o=>o.ref)],until:time+P.seconds};say('tied',t,{refs:tie.refs,seconds:P.seconds});deps.sfx('markPop');}}
    // Just for Now: gone, and then it comes down on everybody
    if(power==='putAway'&&(waits.putAway||0)<=time){const P=POWERS.putAway,at={x:t.x,z:t.z};waits.putAway=time+P.wait;if(t.ordinary)deps.away?.(ref,P.seconds);say('putAway',at,{ref:t.ordinary?ref:null,seconds:P.seconds});
      later(P.seconds,()=>{const p=t.ordinary?at:where(ref)||at;say('putBack',p,{radius:P.radius});deps.sfx('slam');around(p,P.radius,P.damage,3);});}
    if(power==='sayWhen'&&hung.length<POWERS.sayWhen.most){const p={x:me.x+(rng()-.5)*2.4,z:me.z+(rng()-.5)*2.4};hung.push({p,ref});say('hang',p,{n:hung.length,seconds:12,gone:(h=>()=>!hung.includes(h))(hung.at(-1))});}
    if(wink&&power==='decoyWink'){wink=false;const P=POWERS.decoyWink;say('wink',t);hurt(ref,P.damage,me,1);deps.lure({x:t.x,z:t.z},P.seconds,P.reach);}
  }
  // Nine Lamps: one more light. The ninth one sends them all out
  function light(){if(power!=='nineLamps')return;lamps++;const P=POWERS.nineLamps;say('lamp',deps.hero(),{n:lamps,all:P.full,out:()=>lamps===0});if(lamps<P.full)return;
    const list=near(deps.hero(),P.reach);if(!list.length){lamps=P.full-1;return;}lamps=0;deps.sfx('markAgain');for(let i=0;i<P.full;i++)later(P.gap*(i+1),()=>{const o=near(deps.hero(),P.reach);if(!o.length)return;const t=o[i%Math.min(3,o.length)];say('lampOut',deps.hero(),{to:{x:t.x,z:t.z}});later(.16,()=>hurt(t.ref,P.damage,deps.hero(),1));});}
  function letGo(){const P=POWERS.sayWhen,all=hung.splice(0);if(!all.length)return;deps.sfx('markCloseCall');all.forEach((h,i)=>later(P.gap*(i+1),()=>{const t=where(h.ref)||near(deps.hero(),P.reach)[0];if(!t)return;say('hangGo',h.p,{to:{x:t.x,z:t.z}});later(.12,()=>hurt(t.ref,P.damage,h.p,1));}));}
  const api={
    procs,
    has(id){sync();return on.has(id);},
    // everything inside run() counts as the hero's own basic strike
    strike(run){const was=strike;strike=true;try{return run();}finally{strike=was;}},
    // how much harder this hit lands. Bonuses add up, they never multiply each other.
    hitMul(ref){
      sync();if(busy)return 1;let add=0;const t=where(ref);
      if(strike){
        if(on.has('stubborn')){sameN=same===ref?Math.min(M.stubborn.max,sameN+1):0;same=ref;add+=sameN*on.get('stubborn');if(sameN===M.stubborn.max&&t)say('stubborn',t);}
        if(angry&&on.has('grudge')){angry=false;add+=on.get('grudge');if(t)say('grudge',t);}
        if(on.has('openingMove')&&t?.full&&!seen.has(ref)){seen.add(ref);add+=on.get('openingMove');say('openingMove',t);}
      }else if(strong>0&&on.has('patience'))add+=on.get('patience');
      return 1+add;
    },
    onHit(ref,dmg,crit){
      sync();if(busy||!(dmg>0))return;const t=where(ref);if(!t)return;
      if(tie&&power==='tied'&&time<tie.until&&tie.refs.includes(ref))for(const o of tie.refs)if(o!==ref&&where(o)){const was=busy;busy=true;deps.hit(o,Math.max(1,Math.round(dmg*POWERS.tied.damage)),null,0);busy=was;}
      if(strike)onStrike(ref,crit,t);
      else if(on.has('marked')&&!marks.has(ref)){marks.set(ref,time+M.marked.seconds);say('marked',t,{ref});}
    },
    // a pet's or minion's blow (Pocket Parade)
    onHelper(ref){
      sync();if(busy||power!=='parade')return;const P=POWERS.parade;if((waits.parade||0)>time)return;waits.parade=time+P.wait;
      const t=where(ref);if(!t)return;say('parade',t,{ref,count:P.count,seconds:P.count*P.gap});
      for(let i=0;i<P.count;i++)later(P.gap*(i+1),()=>{if(where(ref))hurt(ref,P.damage);});
    },
    onKill(ref,special){
      sync();const t=where(ref);marks.delete(ref);if(!busy)light();
      if(on.has('next'))hunter=true;
      if(on.has('hungryCrown')&&st.cd.R>0&&crown<M.hungryCrown.max){const cut=Math.min(st.cd.R,on.get('hungryCrown'));st.cd.R-=cut;crown+=cut;say('hungryCrown',deps.hero());}
      if(special&&on.has('brightSpoils')&&t){say('brightSpoils',t);later(.75,()=>deps.heal(st.maxHp*on.get('brightSpoils')));}
    },
    // damage on its way to the hero -> what is left of it
    onHurt(d){
      sync();if(!(d>0))return d;still=0;
      if(on.has('grudge')&&!angry&&ready('grudge')){angry=true;say('angry',deps.hero());}
      if(on.has('notYet')&&d>=st.hp&&ready('notYet',on.get('notYet'))){st.hp=1;st.invuln=Math.max(st.invuln||0,1.5);st.safeShown=performance.now()+1500;say('notYet',deps.hero());deps.sfx('markNotYet');around(deps.hero(),4,.01,6);return 0;}
      if(on.has('secondWind')&&st.hp-d>0&&st.hp-d<st.maxHp*M.secondWind.below&&ready('secondWind')){fast=M.secondWind.seconds;say('secondWind',deps.hero());}
      return d;
    },
    // an attack went through him while he rolled
    onDodged(){sync();if(on.has('closeCall')&&st.cd.S>0&&ready('closeCall',on.get('closeCall'))){st.cd.S=0;say('closeCall',deps.hero());deps.sfx('markCloseCall');}},
    onCast(k,a,aim){
      sync();const me=deps.hero();
      if(k==='S'){still=0;if(on.has('rippleStep')){say('rippleStep',me,{radius:M.rippleStep.reach});around(me,on.get('rippleStep'),.05,7);}wink=power==='decoyWink';if(power==='sayWhen')letGo();return;}
      if(!ghost)light();
      if(ghost)return;
      strong=quiet>=M.patience.rest?Math.max(M.patience.window,(a.durationSeconds||0)+.3):0;if(strong&&on.has('patience'))say('patience',me);quiet=0;
      if(k==='Q'&&on.has('echoingQ')&&++casts%M.echoingQ.every===0){const to={x:aim.x,z:aim.z};
        later(M.echoingQ.after,()=>{if(!deps.free())return;say('echoingQ',deps.hero(),{yaw:Math.atan2(to.x-deps.hero().x,to.z-deps.hero().z)});ghost=true;try{deps.again(k,a,to,on.get('echoingQ')||.8);}finally{ghost=false;}});}
      if(k==='W'&&on.has('lingeringW')){const far=a.radiusM&&a.rangeM&&!a.moveSpeedMps?a.rangeM:0,l=Math.hypot(aim.x-me.x,aim.z-me.z)||1,f=Math.min(1,far/l);
        const p={x:me.x+(aim.x-me.x)*f,z:me.z+(aim.z-me.z)*f};zones.push({p,left:M.lingeringW.seconds,tick:.4});say('lingeringW',p,{radius:M.lingeringW.radius,seconds:M.lingeringW.seconds});}
      if(k==='E'&&on.has('leftBehind')){say('leftBehind',me,{seconds:on.get('leftBehind')});deps.lure({x:me.x,z:me.z},on.get('leftBehind'),M.leftBehind.reach);}
      if(k!=='R'&&on.has('again')&&rng()<on.get('again'))later(.05,()=>{st.cd[k]=0;say('again',deps.hero());deps.sfx('markAgain');});
      if(k==='R'){crown=0;if(on.has('afterglow'))glow=M.afterglow.seconds;
        if(power==='secondBell'){const P=POWERS.secondBell;later(P.after+(a.delaySeconds||0),()=>{const p=deps.hero();say('bell',p,{radius:P.radius});deps.sfx('markBell');for(const t of near(p,P.radius)){hurt(t.ref,P.damage,p,3);if(t.ordinary)deps.stagger(t.ref,P.stagger);}});}}
      if(power==='slowComet'&&k!=='R'&&++charge%POWERS.slowComet.every===0){const P=POWERS.slowComet;say('comet',me,{seconds:P.seconds,find:()=>near(deps.hero(),P.reach)[0]});
        later(P.seconds,()=>{const t=near(deps.hero(),P.reach)[0];if(!t)return;say('cometHit',t);around(t,P.radius,P.damage,3);});}
    },
    onDrink(){sync();if(!on.has('sharedCup'))return;const me=deps.hero();say('sharedCup',me,{radius:4});around(me,4,.05,7);deps.helpers(st.maxHp*.15,6);deps.heal(st.maxHp*on.get('sharedCup'));},
    moveMul(){return fast>0&&on.has('secondWind')?1+on.get('secondWind'):1;},
    reach(){sync();return on.has('longReach')?M.longReach.far:1;},
    tick(dt,moving){
      sync();time+=dt;quiet+=dt;strong=Math.max(0,strong-dt);glow=Math.max(0,glow-dt);fast=Math.max(0,fast-dt);
      for(let i=queue.length-1;i>=0;i--)if(queue[i].at<=time)queue.splice(i,1)[0].run();
      for(const [ref,until] of marks)if(until<time)marks.delete(ref);
      for(let i=zones.length-1;i>=0;i--){const z=zones[i];z.left-=dt;z.tick-=dt;if(z.tick<=0){z.tick+=M.lingeringW.tick;around(z.p,M.lingeringW.radius,on.get('lingeringW')||.3);}if(z.left<=0)zones.splice(i,1);}
      still=moving||st.dodge||st.jump?0:still+dt;
      if(on.has('stillWater')&&still>=M.stillWater.rest&&ready('stillWater')){say('stillWater',deps.hero());deps.shield('markWater',st.maxHp*on.get('stillWater'),M.stillWater.seconds);}
      const now=deps.shields();
      if(on.has('badIdea')){
        if(had>0&&now<=0&&api.broke){say('badIdea',deps.hero(),{radius:M.badIdea.reach});around(deps.hero(),M.badIdea.reach,on.get('badIdea'),5);waits.badIdea=time+M.badIdea.wait;}
        else if(now<=0&&ready('badIdea'))deps.shield('markIdea',st.maxHp*M.badIdea.shield,99);
      }
      api.broke=false;had=now;
    },
    // STATUS: what counts up or waits right now, for the row over the health bar (js/game/statuses.js): { id: { stacks, of, seconds, v } }
    get now(){
      const o={},v=id=>on.get(id),count=(id,n,of)=>{if(on.has(id)&&n>0)o['mark_'+id]={stacks:n,of,v:v(id)};},ready=(id,yes)=>{if(on.has(id)&&yes)o['mark_'+id]={v:v(id)};};
      count('thirdWave',hits%M.thirdWave.every,M.thirdWave.every);count('longReach',ring%M.longReach.every,M.longReach.every);count('echoingQ',casts%M.echoingQ.every,M.echoingQ.every);count('stubborn',sameN,M.stubborn.max);
      ready('grudge',angry);ready('next',hunter);ready('patience',quiet>=M.patience.rest||strong>0);
      if(glow>0&&on.has('afterglow'))o.mark_afterglow={v:v('afterglow'),seconds:glow};
      if(power==='decoyWink'&&wink)o.wink={damage:POWERS.decoyWink.damage};
      if(power==='slowComet'&&charge%POWERS.slowComet.every)o.comet={stacks:charge%POWERS.slowComet.every,of:POWERS.slowComet.every,need:POWERS.slowComet.every,count:charge%POWERS.slowComet.every};
      if((waits.notYet||0)>time&&on.has('notYet'))o.restNotYet={seconds:waits.notYet-time};
      return o;
    },
    get fast(){return fast>0&&on.has('secondWind')?fast:0;},
    broke:false,   // js/game/combat.js: a shield was hit this frame
    isMarked:ref=>marks.has(ref),
    clear(){queue.length=zones.length=hung.length=0;marks.clear();lamps=0;tie=null;for(const k in waits)delete waits[k];hits=ring=casts=charge=0;angry=hunter=wink=false;strong=glow=fast=crown=0;quiet=9;had=0;}
  };
  return api;
}
