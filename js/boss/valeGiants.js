import * as T from 'three';
import {posts,landing,dist,paint as p} from '../zones/bellwake.js';
import {DOORS} from '../data/bellwakeDoors.js';
import {giants,patrol} from '../data/valeGiants.js';
import {giveStone} from '../stones/stoneRules.js';
import {stoneName} from '../data/tidestones.js';
import {square} from '../bellwake/story.js';
import {named,retire} from '../bellwake/foes.js';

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

// A patrol never uses the normal chase AI. Recheck the sanctuary and leash
// during the wind-up as well as on impact, including after a dash or bell jump.
export function patrolBrain(env,e,spec,time){
  let aggro=false,wait=0,age=0,cast=0,warned=false;
  const group=new T.Group();
  for(const inner of [0,spec.radius-.14]){
    const m=new T.Mesh(new T.RingGeometry(inner,spec.radius,48).rotateX(-Math.PI/2),
      new T.MeshBasicMaterial({color:inner?p.edge:p.danger,transparent:true,depthWrite:false,toneMapped:false}));
    group.add(m);
  }
  group.visible=false;env.scene.add(group);
  function stop(){
    aggro=warned=false;age=cast=0;wait=1;group.visible=false;
    e.hp=e.max;
  }
  function think(pos,dt){
    const {x,z}=env.player.position,d=Math.hypot(x-pos.x,z-pos.z);
    const far=dist(x,z,spec.at)>19||dist(pos.x,pos.z,spec.at)>17;
    if(far||safe(x,z)||safe(pos.x,pos.z)||d>16){
      stop();return stride(e,pos,...patrol(spec,time()),dt*spec.pace);
    }
    if(!warned){
      env.toast('Danger · '+spec.name+' · Lv '+spec.level+' · Keep your distance');
      env.sfx('telegraph');warned=true;
    }
    age+=dt;wait-=dt;
    if(!aggro&&age>=2.2&&(d<6.8||e.hp<e.max))aggro=true;
    if(!aggro)return stride(e,pos,...patrol(spec,time()),dt*1.62);
    if(d>12){stop();return false;}
    e.face=Math.atan2(x-pos.x,z-pos.z);
    if(e.stun>0)return false;
    if(cast>0){
      cast=Math.max(0,cast-dt);
      group.children[0].material.opacity=.22+.43*(1-cast/spec.wind);
      if(!cast){
        group.visible=false;e.swing=.38;wait=1.9;env.sfx('reveal1');
        if(Math.hypot(x-group.position.x,z-group.position.z)<=spec.radius)env.hurt(e.def.dmg);
      }
      return false;
    }
    if(d<(spec.target?9:3.85)&&wait<=0){
      cast=spec.wind;env.toast(spec.warning);env.sfx('telegraph');
      group.position.set(spec.target?x:pos.x,.15,spec.target?z:pos.z);
      group.children[0].material.opacity=.22;group.visible=true;
      return false;
    }
    return d>2.65&&stride(e,pos,x,z,spec.pace*dt);
  }
  function dispose(){
    group.removeFromParent();
    for(const m of group.children){m.geometry.dispose();m.material.dispose();}
  }
  return {think,dispose};
}

export function wanderers(env,state){
  const live=new Map(),won=new Set();
  let clock=0;
  function remove(spec){
    const entry=live.get(spec);
    if(!entry)return;
    entry.brain.dispose();retire(entry.e);live.delete(spec);
  }
  function update(dt){
    clock+=dt;
    const {x,z}=env.player.position;
    for(const spec of giants){
      const e=live.get(spec)?.e;
      if(e?.dead&&e.hp<=0){
        won.add(spec);remove(spec);
        giveStone(env.hero(),{stone:spec.stone,rank:spec.rank});
        env.reward({gold:[155,215],potions:2},e.g.position.x,e.g.position.z);
        env.sfx('victory');env.banner(spec.name+' defeated');
        env.toast('Added to pouch · '+stoneName(spec.stone,spec.rank));
        continue;
      }
      const d=dist(x,z,spec.at);
      if(d>31||safe(x,z)||state.active||state.crossing){remove(spec);continue;}
      if(e||d>25||won.has(spec))continue;
      const mob=named(env,spec,patrol(spec,clock));
      const brain=patrolBrain(env,mob,spec,()=>clock);
      mob.valeThink=brain.think;
      live.set(spec,{e:mob,brain});
    }
  }
  function reset(){
    for(const spec of giants)remove(spec);
    if(state.won)won.clear();
  }
  return {reset,update};
}
