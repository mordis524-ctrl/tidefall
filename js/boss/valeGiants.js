import * as T from 'three';
import {posts,landing,dist,paint as p,firm} from '../zones/bellwake.js';
import {DOORS} from '../data/bellwakeDoors.js';
import {giants,patrol,giantRules as G} from '../data/valeGiants.js';
import {dropStone} from '../stones/stoneRules.js';
import {stoneName} from '../data/tidestones.js';
import {square} from '../bellwake/story.js';
import {named,retire} from '../bellwake/foes.js';
import {memorial} from '../bellwake/memorial.js';
import {cue,enter} from './sculptMotion.js';   // NEW LOOKS
import {NEW} from '../data/newLooks.js';

const WEAK=new URLSearchParams(globalThis.location?.search||'').has('weak');
const havens=[landing,...posts,...DOORS.map(d=>d.at)];
export function safe(x,z){
  return dist(x,z,square)<25||havens.some(at=>dist(x,z,at)<20);
}
function stride(e,pos,x,z,step){
  const dx=x-pos.x,dz=z-pos.z,d=Math.hypot(dx,dz);
  if(d<.2)return false;
  e.face=Math.atan2(dx,dz);
  const f=Math.min(1,step/d);
  pos.x+=dx*f;pos.z+=dz*f;
  return true;
}
// Is (dx, dz) from the middle of the mark inside it?
// face = the way a swing goes (shape 'cone', half = degrees to each side)
export const caught=(m,dx,dz,face=0)=>{const d=Math.hypot(dx,dz);if(d>m.r||d<(m.inner||0))return false;if(m.shape!=='cone'||d<.8)return true;const a=Math.atan2(dx,dz)-face;return Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<=m.half*Math.PI/180;};

// Painted warnings on the ground. Each one fills up over its wind-up, then lands once.
function marks(env){
  const live=[],big=NEW.giantBlows&&env.look,RAD=Math.PI/180;   // GIANTS: the shared boss warning, and what comes out of the ground or the sky
  // t = seconds since the move began (a dive has started already) · more = settings for this one time
  function grand(spec,move,x,z,land,more){
    const at=new T.Vector3(x,0,z),mark={position:at,done:false},blow={position:at,done:false},w=move.wind;
    if(move.shape==='cone'){   // SWINGS
      env.look(spec.warn,{origin:at,actor:mark,facing:move.face,overrides:{shape:'cone',length:move.r,radius:move.r,span:2*move.half*RAD,duration:w+.05}});
      env.look(move.look,{origin:at,actor:blow,facing:move.face,overrides:{radius:move.r,half:move.half*RAD,way:move.side,hit:w,duration:w+1.3}});
      live.push({move,x,z,land,age:0,mark,blow,also:[]});return live.at(-1);
    }
    env.look(spec.warn,{origin:at,actor:mark,overrides:{shape:move.inner?'ring':'circle',radius:move.r,innerRadius:move.inner||0,duration:w+.05}});
    env.look(move.look,{origin:at,actor:blow,overrides:{radius:move.r,inner:move.inner||0,hit:w,duration:w+move.after,...move.size,...more}});
    live.push({move,x,z,land,age:0,mark,blow,also:[]});return live.at(-1);
  }
  function add(move,x,z,land,spec,more){
    if(big&&move.look)return grand(spec,move,x,z,land,more);
    const root=new T.Group();root.position.set(x,.15,z);env.scene.add(root);
    const film=(geo,color,opacity)=>{
      const m=new T.Mesh(geo.rotateX(-Math.PI/2),new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,toneMapped:false}));
      root.add(m);return m;
    };
    const fill=film(new T.RingGeometry(move.inner||0,move.r,56),p.danger,.22);
    film(new T.RingGeometry(move.r-.14,move.r,56),p.edge,.95);
    if(move.inner)film(new T.RingGeometry(move.inner,move.inner+.14,48),p.edge,.95);
    live.push({move,x,z,root,fill,land,age:0});
  }
  function drop(m,called){
    if(m.mark){m.mark.done=true;if(called)for(const b of [m.blow,...m.also])b.done=true;return;}   // a blow that never lands is gone, one that landed plays out
    m.root.removeFromParent();
    for(const c of m.root.children){c.geometry.dispose();c.material.dispose();}
  }
  function clear(){while(live.length)drop(live.pop(),true);}
  function update(dt){
    for(let i=live.length-1;i>=0;i--){
      const m=live[i];m.age+=dt;
      if(m.fill)m.fill.material.opacity=.2+.45*Math.min(1,m.age/m.move.wind);else if(m.move.hum&&m.age>m.move.wind*.45)env.shake(m.move.hum);
      if(m.mark&&!m.rung&&m.move.sound&&m.age>=m.move.wind-(m.move.sound[2]||0)){m.rung=true;env.sfx(m.move.sound[1]);}
      if(m.age<m.move.wind)continue;
      live.splice(i,1);drop(m);m.land(m);
    }
  }
  return {add,update,clear,big,count:()=>live.length};
}

// Three states. roam: walks its patrol. fight: until the hero really leaves. home: walks back and mends.
// It never snaps back to full health in the middle of a fight, and a stun only holds it for a moment.
// VALELIFE: own = the rules of another land (js/boss/halfstormGiants.js): { safe, firm, round(spec, dt) = the next spot of his walk, leash }. spec.waits = he never starts it
export function patrolBrain(env,e,spec,time,own=null){
  const safeAt=own?own.safe:safe,firmAt=own?own.firm:firm;let home=null;const base=()=>home||spec.at;
  const B=spec.basic&&env.look&&NEW.giantBlows?spec.basic:null,bs=()=>fury?{...B,...B.fury}:B;let left=0,lap=0,side=0,late=0,lunge=null;   // SWINGS: swings still to come before his next big move · how many strings so far · which side is next · how long he has been walking after somebody
  let state='roam',seen=0,wait=G.grace,turn=0,busy=0,queue=[],fury=false,dive=null;
  const warn=marks(env);
  const hero=()=>env.player.position;
  // VALELIFE: one with `room` never walks into the crown of a tree: he goes around it, or stands. crumbs = the way he came, and the same way he goes home
  const crumbs=[];let bend=1;
  function go(pos,x,z,step){
    if(!spec.room||!own?.roomAt)return stride(e,pos,x,z,step);
    const d=Math.hypot(x-pos.x,z-pos.z);if(d<.2)return false;const to=Math.atan2(x-pos.x,z-pos.z),now=own.roomAt(pos.x,pos.z),far=Math.max(step,.5),s=Math.min(step,d);
    for(const off of [0,.45,-.45,.9,-.9,1.35,-1.35]){const a=to+off*bend,X=pos.x+Math.sin(a)*far,Z=pos.z+Math.cos(a)*far,r=own.roomAt(X,Z);if(r<spec.room&&r<=now)continue;if(off<0)bend=-bend;pos.x+=Math.sin(a)*s;pos.z+=Math.cos(a)*s;e.face=e.face===undefined?a:e.face+Math.max(-.05,Math.min(.05,Math.atan2(Math.sin(a-e.face),Math.cos(a-e.face))));return true;}
    return false;
  }
  function calm(){left=lap=side=0;late=0;lunge=null;cue(e,null);e.roar=0;warn.clear();queue=[];busy=0;dive=null;e.lift=0;e.gone=false;env.bar(null);}
  function leave(){state='home';bend=1;seen=0;calm();env.toast(spec.name+' loses interest');}
  let stars=0;
  function strike(move,x,z){
    // GIANTS: a star comes from the side the boss is not on, several of them from a new spot each time
    const side=x>=e.g.position.x?1:-1,n=stars++%3,sky=spec.sky||1,more=move.look==='moonStar'?{from:[side*[7.4,5.2,8.4][n]*sky,[9.4,9.8,9][n]*sky,[-1.6,-2.6,.4][n]*sky]}:null;
    return warn.add(move,x,z,m=>{
      if(e.dead)return;
      const h=hero();if(!m.mark)env.sfx('reveal1');env.shake(m.mark?move.shake:.3);e.swing=.38;
      if(move.dive){dive=null;e.lift=0;e.gone=false;}
      if(caught(move,h.x-m.x,h.z-m.z,move.face)&&!env.st.jump&&!env.st.dodge)env.hurt(Math.round(e.def.dmg*move.hit));
    },spec,more);
  }
  function start(move,pos){
    const h=hero();
    env.sfx('telegraph');env.toast(move.name);if(warn.big&&move.sound?.[0])env.sfx(move.sound[0]);
    cue(e,move.name,move.wind);
    const n=move.count||1;busy=move.wind+(n-1)*(move.gap||0)+.25;
    if(move.dive){
      const [x,z]=firmAt(h.x,h.z,pos.x,pos.z);dive={x,z,t:0,wind:move.wind,from:warn.big&&[pos.x,pos.z]};
      const m=strike(move,x,z);
      if(m?.mark){   // GIANTS: the hump of earth that runs from here to there
        const w=move.wind,at=new T.Vector3(pos.x,0,pos.z),blow={position:at,done:false};m.also.push(blow);
        env.look('brassMound',{origin:at,actor:blow,overrides:{path:[x-pos.x,z-pos.z],hit:w,dive:w*G.dig.dive,from:w*G.dig.from,to:w*G.dig.to,duration:w+1.1}});
      }
      return;
    }
    if(move.at==='self'&&move.rings){strike(move,pos.x,pos.z);for(const q of move.rings)strike({...move,...q,wind:move.wind+q.later},pos.x,pos.z);busy+=move.rings.at(-1).later;return;}   // rings that run outward: painted at once, they break one after the other
    if(move.at==='self'){strike(move,pos.x,pos.z);for(let i=1;i<(move.beats||1);i++)queue.push({at:i*move.beat,move,x:pos.x,z:pos.z});busy+=((move.beats||1)-1)*(move.beat||0);return;}   // beats: the same spot again and again, longer than one dodge
    strike(move,h.x,h.z);
    for(let i=1;i<n;i++)queue.push({at:i*move.gap,move});
  }
  // SWINGS: one plain blow. No name on the screen, a softer sound, and he strikes where the hero stood when it was painted
  function swing(pos,q){
    const h=hero(),face=Math.atan2(h.x-pos.x,h.z-pos.z),i=side++%2,wind=q.again&&late<0?q.again:q.wind;
    e.face=face;env.sfx(q.sound);cue(e,q.clips[i],wind);busy=wind+.22;late=-1;
    const s=Math.max(0,Math.min(q.step||0,Math.hypot(h.x-pos.x,h.z-pos.z)-2.3)),[x,z]=s?firmAt(pos.x+Math.sin(face)*s,pos.z+Math.cos(face)*s,pos.x,pos.z):[pos.x,pos.z];lunge=s?{x,z,v:s/(wind*.6)}:null;   // the step: he is there well before the blow, and the blow is painted from there
    strike({name:q.clips[i],shape:'cone',face,side:q.way[i],r:q.r,half:q.half,wind,hit:q.hit,look:q.look,shake:q.shake,sound:['',q.sound+'Lands']},x,z);
  }
  // the move he is in the middle of, one frame of it. null = he is free
  function carry(pos,dt){
    for(let i=queue.length-1;i>=0;i--)if((queue[i].at-=dt)<=0){const q=queue.splice(i,1)[0];strike(q.move,q.x??hero().x,q.z??hero().z);}
    if(dive){   // down, across, and up under the mark
      const u=Math.min(1,(dive.t+=dt)/dive.wind);
      e.lift=-5*Math.sin(Math.PI*Math.min(1,u*1.02));if(own)e.gone=e.lift<-1.5;   // in the ground nobody can hit him (his playtest, Dec 28)
      if(dive.from&&u<G.dig.to){   // GIANTS: he is where the hump is (same pace as giantMound in js/fx/valeGiantFx.js)
        const k=Math.max(0,(u-G.dig.from)/(G.dig.to-G.dig.from)),s=k*k*(3-2*k)*.6+k*.4;
        pos.x=dive.from[0]+(dive.x-dive.from[0])*s;pos.z=dive.from[1]+(dive.z-dive.from[1])*s;
      }else if(u>(e.def.sculpt?.under??.35)){pos.x+=(dive.x-pos.x)*Math.min(1,dt*7);pos.z+=(dive.z-pos.z)*Math.min(1,dt*7);}
      busy-=dt;return true;
    }
    if(busy>0){busy-=dt;if(lunge&&!stride(e,pos,lunge.x,lunge.z,lunge.v*dt))lunge=null;return !!lunge;}
    return null;
  }
  function think(pos,dt){
    const h=hero(),d=Math.hypot(h.x-pos.x,h.z-pos.z);
    const gone=env.st.dead||safeAt(h.x,h.z)||state!=='roam'&&dist(h.x,h.z,base())>(own?spec.leash:G.leash);
    if(state==='fight'){
      env.bar(e,spec.name,[.5]);
      if(gone){leave();return false;}
      warn.update(dt);
      if(!fury&&e.hp<=e.max/2){fury=true;turn=0;left=0;wait=1.2;env.banner(spec.fury.line);env.sfx('boss');env.shake(.5);if(!busy){enter(e);e.roar=Math.min(e.roar,1.1);}}
      {const on=carry(pos,dt);if(on!==null)return on;}
      e.face=Math.atan2(h.x-pos.x,h.z-pos.z);
      if(e.stun>0)return false;
      wait-=dt;
      if((e.roar-=dt)>0)return false;   // NEW LOOKS: roars before it comes for you
      if(B&&left>0&&wait<=0){   // SWINGS: close enough? then he swings, otherwise he walks after the hero for a moment and goes on to his next big move
        const q=bs();
        if(d<q.reach){swing(pos,q);left--;wait=left?q.gap:q.open;return false;}
        if((late=Math.max(0,late)+dt)>q.chase){left=0;wait=0;}
      }else if(wait<=0){
        const list=fury?spec.fury.moves:spec.moves,move=list[turn%list.length];
        if(!move.reach||d<move.reach){turn++;wait=fury?spec.fury.pause:spec.pause;if(B){const q=bs();left=q.many[lap++%q.many.length];wait=q.after;late=0;}start(move,pos);return false;}
        if(wait<-2.2)turn++;   // the hero keeps away from a close-range move: go on to the next one
      }
      if(spec.room){const c=crumbs.at(-1);if(!c||dist(pos.x,pos.z,c)>2)crumbs.push([pos.x,pos.z]);}
      return d>(spec.near||2.9)&&go(pos,h.x,h.z,spec.pace*(fury?1.25:1)*dt);
    }
    if(state==='home'){
      e.hp=Math.min(e.max,e.hp+e.max*G.mend*dt);
      if(!gone&&(spec.waits?e.hp<e.seenLow:d<G.wake)){state='fight';wait=.8;return false;}
      e.seenLow=e.hp-.5;while(crumbs.length&&dist(pos.x,pos.z,crumbs.at(-1))<1)crumbs.pop();if(crumbs.length)return stride(e,pos,...crumbs.at(-1),dt*spec.pace*1.5);if(e.hp<e.max||dist(pos.x,pos.z,base())>(own?2:9))return stride(e,pos,...base(),dt*spec.pace*1.5);home=null;
      state='roam';fury=false;turn=0;
    }
    if(!gone&&d<G.notice){
      if(!seen&&!spec.waits){env.toast('Danger · '+spec.name+' · Lv '+spec.level);env.sfx('telegraph');}
      seen+=dt;
      if(!spec.waits&&d<G.wake||e.hp<e.max-.5){home=own?[pos.x,pos.z]:null;crumbs.length=0;state='fight';wait=G.grace;left=B?1:0;env.banner(spec.name);env.sfx('boss');e.face=Math.atan2(h.x-pos.x,h.z-pos.z);enter(e);return false;}
    }else seen=0;
    if(own)return own.round(e,pos,spec,dt);return stride(e,pos,...patrol(spec,time()),dt*1.62);
  }
  // PHOTO (js/photo/acts/giants.js): one move by itself, with nobody to fight. The game never asks for it
  const solo={
    list:()=>[...spec.moves.map(m=>({m})),...(spec.fury?.moves||[]).map(m=>({m,fury:true})),...(B?B.clips.map((name,i)=>({name,swing:i})):[])],
    play(q,pos){calm();fury=!!q.fury;if(q.m)start(q.m,pos);else{side=q.swing;swing(pos,bs());}},
    step(pos,dt){warn.update(dt);return carry(pos,dt)??false;},get busy(){return busy>0||queue.length>0||!!dive||warn.count()>0;},stop(){calm();fury=false;stars=0;},
  };
  return {think,solo,dispose:calm,state:()=>state,fury:()=>fury};
}

const pick=(table,roll)=>{for(const k of ['legendary','epic','rare']){if(roll<table[k])return k;roll-=table[k];}return null;};
export function giantSpoils(first,rnd=Math.random){
  const L=first?G.first:G.again;
  return {gold:L.gold,potions:L.potions,stones:L.stones,weapon:pick(L.weapon,rnd()),soul:rnd()<L.soul};
}
// A beaten giant stays beaten (saved on the hero: worldBosses). Its memorial calls it back for a rematch.
export function wanderers(env,state){
  const live=new Map(),called=new Set(),stones=new Map();
  let clock=0,open=null;
  const wins=spec=>env.hero()?.worldBosses?.[spec.id]||0;
  const spot=spec=>[spec.at[0],spec.at[1]+G.marker];
  function remove(spec){
    const entry=live.get(spec);
    if(!entry)return;
    entry.brain.dispose();retire(entry.e);live.delete(spec);
  }
  function reward(spec,e){
    const h=env.hero(),{x,z}=e.g.position,first=!wins(spec),got=giantSpoils(first);
    (h.worldBosses??={})[spec.id]=wins(spec)+1;
    const rank=first?spec.rank:spec.rank-1;
    dropStone(h,{stone:spec.stone,rank});
    env.paid({level:spec.level,tier:'normal'});env.reward(got,x,z);
    const drop=(dx,dz)=>firm(x+dx,z+dz,x,z);
    if(got.weapon)env.weapon(got.weapon,spec.level,...drop(1.8,1.2));
    if(got.soul)env.soul(spec.id,...drop(-1.8,1.6));
    env.save();env.sfx('victory');env.banner(spec.name+(first?' falls!':' falls again'));
    if(!NEW.noStones)env.toast('Added to pouch · '+stoneName(spec.stone,rank));
  }
  function update(dt,t=clock){
    clock+=dt;
    const {x,z}=env.player.position,quiet=!env.enemies.some(e=>!e.dead&&!e.calm);
    let near=null;
    for(const spec of giants){
      const entry=live.get(spec),e=entry?.e,d=dist(x,z,spec.at);
      let m=stones.get(spec);
      if(wins(spec)&&d<42){
        const [a,b]=spot(spec);
        if(!m){m=memorial(spec);m.root.position.set(a,0,b);stones.set(spec,m);}
        if(!m.root.parent)env.scene.add(m.root);
        m.update(t);
        if(!e&&quiet&&dist(x,z,[a,b])<3)near=spec;
      }else m?.root.removeFromParent();
      if(e?.dead&&e.hp<=0&&e.fall>0){if(!entry.down){entry.down=true;entry.brain.dispose();}continue;}   // he lies down first, then the reward
      if(e?.dead&&e.hp<=0){called.delete(spec);remove(spec);reward(spec,e);continue;}
      if(e?.dead){remove(spec);continue;}   // cleared away by something else (Orison's fall): no reward, no bar left behind
      const fighting=!!entry&&entry.brain.state()!=='roam';
      if(state.active||state.crossing||env.st.dead||d>(fighting?48:34)||(!fighting&&safe(x,z))){
        remove(spec);if(d>48)called.delete(spec);continue;
      }
      if(e||d>28||(wins(spec)&&!called.has(spec)))continue;
      const mob=named(env,spec,called.has(spec)?spec.at:patrol(spec,clock));
      mob.def.steady=true;
      if(WEAK)mob.hp=mob.max*.06;   // test link: &weak, to see how one of them dies
      const brain=patrolBrain(env,mob,spec,()=>clock);
      mob.valeThink=brain.think;live.set(spec,{spec,e:mob,brain});
    }
    if(near!==open)open=near;
    if(near&&!state.reading)state.reading=[near.name,
      `Beaten ${wins(near)} ${wins(near)===1?'time':'times'}. Lay your hand on the stone to call it back.`,[['Fight again','rematch']]];
  }
  function act(id){
    if(id!=='rematch'||!open)return false;
    called.add(open);env.sfx('boss');env.banner(open.name+' answers');open=null;return true;
  }
  function reset(){for(const spec of giants){const l=live.get(spec);if(l?.down){live.delete(spec);reward(spec,l.e);}/* left while he was falling: the win still counts */remove(spec);}called.clear();open=null;}
  return {reset,update,act,brains:()=>[...live.values()]};
}
