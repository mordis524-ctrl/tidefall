// HOW THE SEVEN OF THE BIG RING THINK. Pure: no three.js, no page, so an average player can be simulated against them (tools/ring/check.mjs).
//   const brain=createBrain('peg',c)      brain.think(f,p,dt) -> walking?   once a frame; f = the fighter (js/tower/foes.js), p = his spot, changed in here
// c, what the ring gives him (js/ring/ring.js, tools/ring/check.mjs):
//   P {x,z} the hero   mod (js/data/ring/rules.js)   free(x,z,pad)   mark({shape,...,wind})   hits(mark,pad)->bool   hurt(share,{from,push,jump,dodge})->bool   middle [x,z]
//   sfx(name) shake(n) shock(x,z,r0,r1,color) spray(kind,x,z,n,colors) say(kind) or say({text}) · roll() 0..1 · low() his share of health · front(on) · open(seconds)=free hits
import {FIGHTER,WIND} from '../data/ring/fighters.js';
import {inside} from './shapes.js';
const aim=(p,q)=>Math.atan2(q.x-p.x,q.z-p.z),turn=(a,b,m)=>a+Math.max(-m,Math.min(m,Math.atan2(Math.sin(b-a),Math.cos(b-a)))),TAU=Math.PI*2;
export function createBrain(id,c){
  const D=FIGHTER[id],W=WIND[id],S={act:null,rest:1.2,n:0,beat:0,only:null,side:1,threads:[],later:[]},P=c.P;
  const far=p=>Math.hypot(P.x-p.x,P.z-p.z),later=(s,fn)=>S.later.push({t:s,fn});
  // his moves: mark(p,face) is the shape on the floor · hold = seconds of the blow itself · rest = after it · during(f,p,dt,a) every frame of the blow · land(f,p,a) when it comes
  const cone=(r,half)=>(p,face)=>({shape:'cone',x:p.x,z:p.z,r,half,face}),lane=(len,width)=>(p,face)=>({shape:'lane',x:p.x,z:p.z,len,width,face}),round=r=>p=>({shape:'circle',x:p.x,z:p.z,r}),there=r=>()=>({shape:'circle',x:P.x,z:P.z,r}),donut=(inner,r)=>p=>({shape:'ring',x:p.x,z:p.z,inner,r});
  const MOVES={
    peg:{
      slapR:{mark:cone(3.5,1.15),hold:.24,rest:0,sfx:'pan',then:'slapL'},slapL:{mark:cone(3.5,1.15),hold:.3,rest:.75,sfx:'pan'},
      clang:{mark:round(4.1),hold:.35,rest:.2,sfx:'clang',shake:.4,shock:'#ffe0a0',push:2.4,stun:2.3},
      flip:{mark:there(1.7),hold:.4,rest:.6,sfx:'pancake',shock:'#ffd08a',bits:['chip',['#e8b060','#c8843a','#fff0c8']]}},
    quick:{
      lunge:{mark:(p,face)=>({shape:'lane',x:p.x,z:p.z,len:reach(p,face,7.6),width:1.35,face}),hold:.34,rest:.5,sfx:'lunge',dash:1,push:.8},
      spin:{mark:round(3.1),hold:.75,rest:.55,sfx:'swirl',many:.4,push:1.4}},
    goat:{
      charge:{mark:(p,face)=>({shape:'lane',x:p.x,z:p.z,len:reach(p,face,18),width:1.7,face}),hold:9,rest:.35,sfx:'hooves',charge:true},
      kick:{mark:(p,face)=>({shape:'cone',x:p.x,z:p.z,r:3,half:1.05,face:face+Math.PI}),keep:true,hold:.35,rest:.4,sfx:'thud',push:3}},
    pinn:{
      fan:{mark:(p,face)=>[-.36,0,.36].map(o=>({shape:'lane',x:p.x,z:p.z,len:reach(p,face+o,14),width:.8,face:face+o})),hold:.32,rest:.7,sfx:'needles',needles:true},
      dash:{mark:(p,face)=>({shape:'lane',x:p.x,z:p.z,len:reach(p,face,13),width:1.5,face}),hold:.42,rest:.35,sfx:'stitch',dash:1,thread:true},
      pull:{mark:()=>S.threads.map(t=>({shape:'lane',x:t.x,z:t.z,len:t.len,width:1.3,face:t.face,color:'#ff4a5a'})),hold:.35,rest:1.15,sfx:'threadTight',threads:true},
      poke:{mark:lane(3.7,1.1),hold:.3,rest:.5,sfx:'lunge',push:1.6}},
    bollard:{
      slam:{mark:lane(7.4,2.1),hold:.3,rest:.3,sfx:'anchor',shake:.65,shock:'#cfe4ea',push:1.5,stuck:2.1,reach:6.4,bits:['chip',['#e6b67e','#b8744e','#f3cf98']]},
      whirl:{mark:donut(2.35,6.1),hold:1.9,rest:.5,sfx:'chainWhirl',many:.62,spin:6.6,push:1.6},
      stomp:{mark:round(3.3),hold:.4,rest:.45,sfx:'stomp',shake:.4,shock:'#e6c8a0',push:2.6},
      haul:{mark:lane(8.2,1.3),hold:.45,rest:.15,sfx:'chainThrow',pull:true,reach:7}},
    ashgrove:{
      sweep:{mark:cone(4.5,1.35),hold:.32,rest:.7,sfx:'spade',push:1.2},thrust:{mark:lane(5.6,1.2),hold:.3,rest:.5,sfx:'lunge',push:1},
      dig:{mark:(p,face)=>{const a=[];for(let i=0;i<3;i++){const t=i*2.1+c.roll();a.push({shape:'circle',x:P.x+(i?Math.sin(t)*2.5:0),z:P.z+(i?Math.cos(t)*2.5:0),r:1.6});}return a;},hold:.5,rest:.9,sfx:'dig',shake:.2,bits:['chip',['#5a3a34','#8a5a48','#c98a5a']]}},
    nobody:{
      chop:{mark:cone(4.4,1.05),hold:.25,rest:0,sfx:'bigSwing',then:'back'},back:{mark:cone(4.4,1.05),hold:.28,rest:.1,sfx:'bigSwing',then:'fall'},
      fall:{mark:lane(8.6,2.0),hold:.5,rest:1.15,sfx:'anchor',shake:.55,shock:'#9ff0dc',push:1.6,bits:['drop',['#8af0dc','#4ab8c0','#e8fffa']]},
      tide:{mark:round(2.9),hold:.5,rest:.8,sfx:'tideRing',shake:.35,wave:true}},
  }[id];
  // how far a straight way goes from here
  function reach(p,face,most){let r=.6;while(r<most&&c.free(p.x+Math.sin(face)*r,p.z+Math.cos(face)*r,.1))r+=.25;return Math.max(1.6,Math.min(most,r));}
  function begin(f,p,k,o={}){
    if(c.mod.one){S.only??=k;if(S.only!==k&&!(MOVES[S.only].then===k))k=S.only;if(k==='pull'&&!S.threads.length)k='poke';}
    const M=MOVES[k],face=o.face??aim(p,P),wind=(o.wind??W[k])*(c.mod.warn||1)*(o.quick||1);f.face=face;f.move=k;f.reach=M.reach||0;f.set('wind');
    const marks=[].concat(M.mark(p,face)).map(m=>c.mark({...m,wind}));S.act={k,M,t:0,wind,face,marks,struck:0,from:[p.x,p.z]};c.sfx('warn');c.cue?.(k,wind);S.n++;return true;
  }
  const blow=k=>D.blow[k]||.1;
  function strike(p,a,extra={}){if(!a.marks.some(m=>c.hits(m,.32)))return false;return c.hurt(blow(a.k)*(a.M.many?.5:1),{from:[p.x,p.z],push:a.M.push||0,...extra});}
  function land(f,p){
    const a=S.act,M=a.M;a.hit=0;f.set('hit');c.sfx(M.sfx);if(M.shake)c.shake(M.shake);
    const [m]=a.marks;if(M.shock&&m){const at=m.shape==='lane'?[m.x+Math.sin(m.face)*m.len*.85,m.z+Math.cos(m.face)*m.len*.85]:[m.x,m.z];c.shock(...at,.5,(m.r||2.4)*1.1,M.shock);}
    if(M.bits)for(const q of a.marks){const n=q.shape==='lane'?3:1;for(let i=0;i<n;i++)c.spray(M.bits[0],q.x+(q.shape==='lane'?Math.sin(q.face)*q.len*(.4+.28*i):0),q.z+(q.shape==='lane'?Math.cos(q.face)*q.len*(.4+.28*i):0),10,M.bits[1]);}
    if(M.pull){if(c.hits(a.marks[0],.3)&&c.hurt(blow(a.k),{from:[p.x,p.z],pull:Math.max(0,far(p)-2.4)})){c.say('hit');}}
    else if(M.needles){for(const q of a.marks)c.needle?.(q);if(strike(p,a))c.say('hit');}
    else if(!M.dash&&!M.charge&&!M.wave){if(strike(p,a)){if(c.roll()<.45)c.say('hit');}a.struck=M.many||9;}
    if(M.wave)c.wave?.(p.x,p.z);
    if(M.threads){S.threads.length=0;c.thread?.(null);}
  }
  function during(f,p,dt){
    const a=S.act,M=a.M;a.hit+=dt;
    if(M.dash&&a.hit<M.hold){const v=a.marks[0].len/M.hold*.94,x=p.x+Math.sin(a.face)*v*dt,z=p.z+Math.cos(a.face)*v*dt;if(c.free(x,z,.5)){p.x=x;p.z=z;}if(!a.struck&&Math.hypot(P.x-p.x,P.z-p.z)<1.35&&c.hurt(blow(a.k),{from:a.from,push:M.push||.6})){a.struck=9;c.say('hit');}}
    if(M.many&&(a.struck-=dt)<=0){a.struck=M.many;strike(p,a);}
    if(S.act!==a)return;                                     // that blow ended the fight
    if(M.spin){f.spin=(f.spin||0)+dt*M.spin;}
    if(M.charge){                                          // he only stops where the wall is
      a.speed=Math.min(15,(a.speed||5)+dt*30)*(c.mod.pace<1?.75:1);const x=p.x+Math.sin(a.face)*a.speed*dt,z=p.z+Math.cos(a.face)*a.speed*dt;
      if(!a.struck&&Math.hypot(P.x-p.x,P.z-p.z)<1.45&&c.hurt(blow(a.k),{from:[p.x-Math.sin(a.face),p.z-Math.cos(a.face)],push:3.2})){a.struck=9;c.say('hit');c.shake(.35);c.sfx('thud');}
      if(c.free(x,z,.75)){p.x=x;p.z=z;}else{c.sfx('wallHit');c.shake(.5);c.shock(p.x+Math.sin(a.face)*.8,p.z+Math.cos(a.face)*.8,.4,2.2,'#ffe6b0');c.spray('chip',p.x+Math.sin(a.face),p.z+Math.cos(a.face),14,['#7a3a30','#fff0c8','#c98a5a']);end(f);S.chain=(S.chain||0)-1;if(S.chain>0){S.rest=.28;return;}dizzy(f,2.5);return;}
    }
    if(a.hit>=M.hold){
      if(M.thread){const [m]=a.marks;S.threads.push({x:m.x,z:m.z,len:m.len,face:m.face});if(S.threads.length>4)S.threads.shift();c.thread?.(S.threads);}
      const n=M.then;if(n&&!(c.mod.one&&S.only!==a.k&&S.only!=='chop'&&S.only!=='slapR')&&far(p)<7){S.act=null;f.set('idle');chain(f,p,n);return;}
      end(f);if(M.stun)dizzy(f,M.stun);if(M.stuck){f.set('stuck');S.free=M.stuck;c.open(M.stuck);c.front(false);}}
  }
  function chain(f,p,n){if(id==='nobody'&&n==='fall')begin(f,p,n,{wind:W.fall+(c.roll()<.35?.55:0)});else begin(f,p,n);}
  function end(f){S.rest=S.act.M.rest*(c.low()<.5?.7:1);S.act=null;f.set('idle');f.move=null;}
  function dizzy(f,s){f.set('dizzy');S.free=s;c.open(s);c.front(false);c.sfx('dizzy');}
  const walk=(f,p,dt,x,z,v)=>{const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)||1;f.face=turn(f.face,Math.atan2(dx,dz),dt*6);if(d<.15)return false;const s=Math.min(d,v*c.mod.pace*dt),u=p.x+dx/d*s,w=p.z+dz/d*s;if(c.free(u,w,.6)){p.x=u;p.z=w;}return true;};
  // ---------- what each of them does between two blows ----------
  const IDEAS={
    peg(f,p,dt,d){c.front(true);if(S.rest<=0){if(S.n%5===3||(d<2.4&&S.n%5===4))return begin(f,p,'clang');if(d>5.2)return begin(f,p,'flip');if(d<3.3)return begin(f,p,'slapR');}return walk(f,p,dt,P.x,P.z,d>D.near?D.pace:0)||look(f,p,dt,3.2);},
    // one step, two steps, and on three he comes
    quick(f,p,dt,d){const pace=c.low()<.5?1.95:1.65,was=S.beat;S.beat+=dt*pace*(c.mod.pace<1?.7:1);f.beat=S.beat;
      if(S.rest<=0&&Math.floor(S.beat)!==Math.floor(was)){S.count=(S.count||0)+1;const half=S.half;if(S.count===1){S.half=c.roll()<.3;S.side=c.roll()<.5?1:-1;c.say({text:'One.'});}else if(S.count===2)c.say({text:'Two.'});else if(half&&S.count===3)c.say({text:'Two and a half.'});else{S.count=0;c.say({text:'THREE!',big:true});S.twice=c.low()<.5&&c.roll()<.5;return begin(f,p,d<2.3?'spin':'lunge');}c.sfx('step');}
      if(S.twice&&S.rest<.1){S.twice=false;return begin(f,p,'lunge',{quick:.8});}
      const a=aim(P,p)+S.side*.55,q=[P.x+Math.sin(a)*D.near,P.z+Math.cos(a)*D.near];walk(f,p,dt,...q,D.pace*(.35+.9*Math.abs(Math.sin(S.beat*Math.PI))));f.face=turn(f.face,aim(p,P),dt*20);return true;},
    goat(f,p,dt,d){const back=Math.abs(Math.atan2(Math.sin(aim(p,P)-f.face),Math.cos(aim(p,P)-f.face)));if(S.rest<=0){if(d<2.8&&back>1.9)return begin(f,p,'kick',{face:f.face});if(!(S.chain>0))S.chain=c.low()<.33?3:c.low()<.66?2:1;return begin(f,p,'charge',{quick:S.n&&S.chain>1?.8:1});}
      if(d<3&&back>1.9)return walk(f,p,dt,p.x,p.z,0);return walk(f,p,dt,p.x*.2+c.middle[0]*.8+Math.sin(S.n)*2,p.z*.2+c.middle[1]*.8+Math.cos(S.n)*2,D.pace);},
    pinn(f,p,dt,d){if(S.rest<=0){if(S.threads.length>=(c.low()<.5?3:2))return begin(f,p,'pull');if(d<2.6&&S.n%3)return begin(f,p,'poke');if(S.n%2)return begin(f,p,'dash',{face:aim(p,P)+(c.roll()-.5)*.25});return begin(f,p,'fan');}
      const a=aim(P,p)+(S.side*=c.roll()<.004?-1:1)*.4,q=[P.x+Math.sin(a)*D.near,P.z+Math.cos(a)*D.near];const m=walk(f,p,dt,...q,D.pace*(d<4?1.1:.6));f.face=turn(f.face,aim(p,P),dt*12);return m;},
    bollard(f,p,dt,d){if(S.rest<=0){if(d<2.3)return begin(f,p,S.n%3===2?'whirl':'stomp');if(d>6.2)return begin(f,p,'haul');if(S.hauled){S.hauled=false;return begin(f,p,'stomp');}return begin(f,p,S.n%3===1?'whirl':'slam');}return walk(f,p,dt,P.x,P.z,d>D.near-1.4?D.pace*(d>6?1.35:1):0)||look(f,p,dt,2.2);},
    ashgrove(f,p,dt,d){
      if(S.gone!==undefined){S.gone-=dt;f.state='gone';if(S.gone<=0){S.gone=undefined;const b=c.back?.()??aim(p,P);let x=P.x-Math.sin(b)*2.9,z=P.z-Math.cos(b)*2.9;for(let i=1;i<9&&!c.free(x,z,.8);i++){const t=b+i*.7;x=P.x-Math.sin(t)*2.9;z=P.z-Math.cos(t)*2.9;}p.x=x;p.z=z;c.arrive?.(x,z);c.sfx('lampOn');c.away?.(false);f.face=aim(p,P);const k=S.n%3===1?'thrust':'sweep';return begin(f,p,k,{wind:W[k]*1.12});}c.hush?.(S.gone);return false;}
      if(S.rest<=0){if(S.vanish>0||S.n%3===2){S.vanish=(S.vanish>0?S.vanish:c.low()<.5?2:1)-1;S.gone=.95;S.n++;c.sfx('lampOut');c.away?.(true);f.set('gone');return false;}if(d>5||S.n%4===1)return begin(f,p,'dig');return begin(f,p,d<3.6?'sweep':'thrust');}
      return walk(f,p,dt,P.x,P.z,d>D.near-.6?D.pace:0)||look(f,p,dt,2.4);},
    nobody(f,p,dt,d){
      if(S.parts!==undefined){S.parts+=dt;f.state='apart';f.k=Math.min(1,S.parts/3.4);if(S.parts>.7&&S.fell<5&&S.parts>.7+S.fell*.42){S.fell++;const m=c.mark({shape:'circle',x:P.x,z:P.z,r:1.55,wind:.85*(c.mod.warn||1)});later(.85*(c.mod.warn||1),()=>{c.sfx('stomp');c.shock(m.x,m.z,.3,1.8,'#9ff0dc');c.spray('drop',m.x,m.z,8,['#8af0dc','#e8fffa']);if(c.hits(m,.3))c.hurt(D.blow.apart,{from:[m.x,m.z],push:.8});});}
        if(S.parts>=3.4){S.parts=undefined;c.away?.(false);S.rest=.9;f.set('idle');}return false;}
      if(!S.broke&&c.low()<.5){S.broke=1;S.parts=0;S.fell=0;c.away?.(true);c.sfx('apart');f.set('apart');return false;}
      if(S.rest<=0){if(d>6||S.n%5===4)return begin(f,p,'tide');if(d<4)return begin(f,p,'chop');if(d<6&&S.n%2)return begin(f,p,'fall');}return walk(f,p,dt,P.x,P.z,d>D.near-1?D.pace*(d>5?1.3:1):0)||look(f,p,dt,2.6);}
  };
  function look(f,p,dt,r){f.face=turn(f.face,aim(p,P),dt*r);return false;}
  return {S,moves:Object.keys(MOVES),
    think(f,p,dt){
      for(const q of [...S.later])if((q.t-=dt)<=0){S.later.splice(S.later.indexOf(q),1);q.fn();}
      if(S.free>0){S.free-=dt;if(S.free<=0){S.free=0;f.set('idle');S.rest=.5;}return false;}
      if(S.act){const a=S.act;a.t+=dt;if(a.t<a.wind){f.k=a.t/a.wind;return false;}if(a.hit===undefined)land(f,p);if(S.act===a)during(f,p,dt);return false;}
      if(S.threads.length&&!c.mod.backward)for(const t of S.threads)if(inside({shape:'lane',...t,width:.35},P.x,P.z,.1))c.snag?.(dt);
      S.rest-=dt;f.k=0;return IDEAS[id](f,p,dt,far(p));
    },
    // a card is played, he's hit out of a move, or the round is over
    stop(){S.act=null;S.free=0;S.threads.length=0;S.later.length=0;S.gone=S.parts=undefined;c.thread?.(null);}};
}
