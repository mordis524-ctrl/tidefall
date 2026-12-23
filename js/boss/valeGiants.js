import * as T from 'three';
import {posts,landing,dist,paint as p,firm} from '../zones/bellwake.js';
import {DOORS} from '../data/bellwakeDoors.js';
import {giants,patrol,giantRules as G} from '../data/valeGiants.js';
import {giveStone} from '../stones/stoneRules.js';
import {stoneName} from '../data/tidestones.js';
import {square} from '../bellwake/story.js';
import {named,retire} from '../bellwake/foes.js';
import {memorial} from '../bellwake/memorial.js';
import {cue,enter} from './sculptMotion.js';   // NEW LOOKS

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
export const caught=(m,dx,dz)=>{const d=Math.hypot(dx,dz);return d<=m.r&&d>=(m.inner||0);};

// Painted warnings on the ground. Each one fills up over its wind-up, then lands once.
function marks(env){
  const live=[];
  function add(move,x,z,land){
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
  function drop(m){
    m.root.removeFromParent();
    for(const c of m.root.children){c.geometry.dispose();c.material.dispose();}
  }
  function clear(){while(live.length)drop(live.pop());}
  function update(dt){
    for(let i=live.length-1;i>=0;i--){
      const m=live[i];m.age+=dt;
      m.fill.material.opacity=.2+.45*Math.min(1,m.age/m.move.wind);
      if(m.age<m.move.wind)continue;
      live.splice(i,1);drop(m);m.land(m);
    }
  }
  return {add,update,clear,count:()=>live.length};
}

// Three states. roam: walks its patrol. fight: until the hero really leaves. home: walks back and mends.
// It never snaps back to full health in the middle of a fight, and a stun only holds it for a moment.
export function patrolBrain(env,e,spec,time){
  let state='roam',seen=0,wait=G.grace,turn=0,busy=0,queue=[],fury=false,dive=null;
  const warn=marks(env);
  const hero=()=>env.player.position;
  function calm(){cue(e,null);e.roar=0;warn.clear();queue=[];busy=0;dive=null;e.lift=0;env.bar(null);}
  function leave(){state='home';seen=0;calm();env.toast(spec.name+' loses interest');}
  function strike(move,x,z){
    warn.add(move,x,z,m=>{
      if(e.dead)return;
      const h=hero();env.sfx('reveal1');env.shake(.3);e.swing=.38;
      if(move.dive){dive=null;e.lift=0;}
      if(caught(move,h.x-m.x,h.z-m.z)&&!env.st.jump&&!env.st.dodge)env.hurt(Math.round(e.def.dmg*move.hit));
    });
  }
  function start(move,pos){
    const h=hero();
    env.sfx('telegraph');env.toast(move.name);
    cue(e,move.name,move.wind);
    const n=move.count||1;busy=move.wind+(n-1)*(move.gap||0)+.25;
    if(move.dive){
      const [x,z]=firm(h.x,h.z,pos.x,pos.z);dive={x,z,t:0,wind:move.wind};strike(move,x,z);return;
    }
    if(move.at==='self'){strike(move,pos.x,pos.z);return;}
    strike(move,h.x,h.z);
    for(let i=1;i<n;i++)queue.push({at:i*move.gap,move});
  }
  function think(pos,dt){
    const h=hero(),d=Math.hypot(h.x-pos.x,h.z-pos.z);
    const gone=env.st.dead||safe(h.x,h.z)||dist(h.x,h.z,spec.at)>G.leash;
    if(state==='fight'){
      env.bar(e,spec.name,[.5]);
      if(gone){leave();return false;}
      warn.update(dt);
      if(!fury&&e.hp<=e.max/2){fury=true;turn=0;wait=1.2;env.banner(spec.fury.line);env.sfx('boss');env.shake(.5);if(!busy){enter(e);e.roar=Math.min(e.roar,1.1);}}
      for(let i=queue.length-1;i>=0;i--)if((queue[i].at-=dt)<=0)strike(queue.splice(i,1)[0].move,h.x,h.z);
      if(dive){   // down, across, and up under the mark
        const u=Math.min(1,(dive.t+=dt)/dive.wind);
        e.lift=-5*Math.sin(Math.PI*Math.min(1,u*1.02));
        if(u>(e.def.sculpt?.under??.35)){pos.x+=(dive.x-pos.x)*Math.min(1,dt*7);pos.z+=(dive.z-pos.z)*Math.min(1,dt*7);}
        busy-=dt;return true;
      }
      if(busy>0){busy-=dt;return false;}
      e.face=Math.atan2(h.x-pos.x,h.z-pos.z);
      if(e.stun>0)return false;
      wait-=dt;
      if((e.roar-=dt)>0)return false;   // NEW LOOKS: roars before it comes for you
      if(wait<=0){
        const list=fury?spec.fury.moves:spec.moves,move=list[turn%list.length];
        if(!move.reach||d<move.reach){turn++;wait=fury?spec.fury.pause:spec.pause;start(move,pos);return false;}
        if(wait<-2.2)turn++;   // the hero keeps away from a close-range move: go on to the next one
      }
      return d>2.9&&stride(e,pos,h.x,h.z,spec.pace*(fury?1.25:1)*dt);
    }
    if(state==='home'){
      e.hp=Math.min(e.max,e.hp+e.max*G.mend*dt);
      if(!gone&&d<G.wake){state='fight';wait=.8;return false;}
      if(e.hp<e.max||dist(pos.x,pos.z,spec.at)>9)return stride(e,pos,...spec.at,dt*spec.pace*1.5);
      state='roam';fury=false;turn=0;
    }
    if(!gone&&d<G.notice){
      if(!seen){env.toast('Danger · '+spec.name+' · Lv '+spec.level);env.sfx('telegraph');}
      seen+=dt;
      if(d<G.wake||e.hp<e.max){state='fight';wait=G.grace;env.banner(spec.name);env.sfx('boss');e.face=Math.atan2(h.x-pos.x,h.z-pos.z);enter(e);return false;}
    }else seen=0;
    return stride(e,pos,...patrol(spec,time()),dt*1.62);
  }
  return {think,dispose:calm,state:()=>state,fury:()=>fury};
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
    giveStone(h,{stone:spec.stone,rank});
    env.paid({level:spec.level,tier:'normal'});env.reward(got,x,z);
    const drop=(dx,dz)=>firm(x+dx,z+dz,x,z);
    if(got.weapon)env.weapon(got.weapon,spec.level,...drop(1.8,1.2));
    if(got.soul)env.soul(spec.id,...drop(-1.8,1.6));
    env.save();env.sfx('victory');env.banner(spec.name+(first?' falls!':' falls again'));
    env.toast('Added to pouch · '+stoneName(spec.stone,rank));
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
      if(e?.dead&&e.hp<=0){called.delete(spec);remove(spec);reward(spec,e);continue;}
      if(e?.dead){remove(spec);continue;}   // cleared away by something else (Orison's fall): no reward, no bar left behind
      const fighting=!!entry&&entry.brain.state()!=='roam';
      if(state.active||state.crossing||env.st.dead||d>(fighting?48:34)||(!fighting&&safe(x,z))){
        remove(spec);if(d>48)called.delete(spec);continue;
      }
      if(e||d>28||(wins(spec)&&!called.has(spec)))continue;
      const mob=named(env,spec,called.has(spec)?spec.at:patrol(spec,clock));
      mob.def.steady=true;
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
  function reset(){for(const spec of giants)remove(spec);called.clear();open=null;}
  return {reset,update,act,brains:()=>[...live.values()]};
}
