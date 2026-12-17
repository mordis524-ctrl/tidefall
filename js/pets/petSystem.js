import * as T from 'three';
import {PETS,PET_RULES as rules} from '../data/pets.js';

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const position=e=>e.g.position;

// Simulation only. Target identity stays intact for the game's damage callback.
export function stepPet(s,dt,owner,enemies,hit){
  const a=s.def.active;
  s.cooldown=Math.max(0,s.cooldown-dt);
  s.flash=Math.max(0,s.flash-dt);
  s.moving=false;
  if(distance(s,owner)>rules.leash){
    s.x=owner.x-rules.follow;
    s.z=owner.z;
    s.flash=0;
    return;
  }
  let target=null, nearest=rules.guard;
  for(const e of enemies){
    if(e.dead || e.hp<=0 || e.spawn<1 || e.engaged===false || e.returning) continue;
    const d=distance(owner,position(e));
    if(d<nearest || (!target && d===nearest)){
      target=e;
      nearest=d;
    }
  }
  const goal=target?position(target):owner;
  const d=distance(s,goal);
  const travel=Math.min(rules.speed*dt, d-(target?a.range*.8:rules.follow));
  if(d) s.yaw=Math.atan2(goal.x-s.x,goal.z-s.z);
  if(travel>0){
    s.x+=(goal.x-s.x)*travel/d;
    s.z+=(goal.z-s.z)*travel/d;
    s.moving=true;
  }
  if(target && !s.cooldown && distance(s,goal)<=a.range){
    s.cooldown=a.cd;
    s.flash=rules.flash;
    s.end={x:goal.x,y:goal.y+.6,z:goal.z};
    hit(target,a.power+(s.level-1)*a.perLevel);
  }
}

const paints=new WeakMap();
function build(id,toonOf,outline){
  const root=new T.Group(), fox=id==='pip';
  const [coat,trim]=PETS[id].colors;
  // core caches converted materials. Reuse the same inputs across respawns.
  if(!paints.has(toonOf)) paints.set(toonOf,new Map());
  const palette=paints.get(toonOf);
  function oval(color,x,y,z,w,h,d,angle=0){
    if(!palette.has(color)) palette.set(color,toonOf(new T.MeshStandardMaterial({color})));
    const m=new T.Mesh(new T.SphereGeometry(1,12,9).scale(w,h,d),palette.get(color));
    m.position.set(x,y,z);
    m.rotation.z=angle;
    m.castShadow=true;
    m.raycast=()=>{};
    root.add(m);
    return m;
  }
  oval(coat,0,.43,-.16,.39,.38,.55);
  oval(coat,0,.75,.2,.51,.46,.44);
  oval(trim,0,.65,.55,.31,.19,.15);
  for(const side of [-1,1]){
    for(const z of [-.4,.18]) oval(trim,side*.23,.14,z,.15,.14,.19);
    const ear=oval(coat,side*.31,1.15,.14,.17,fox?.31:.58,.14,-side*.28);
    if(fox) ear.geometry.copy(new T.ConeGeometry(.23,.64,7));
    oval(fox?'#ffaca6':'#9571ef',side*.33,1.16,.24,.076,fox?.14:.42,.055,-side*.28);
    oval('#281737',side*.215,.845,.586,.077,.104,.064);
    oval('#ffffff',side*.21,.89,.64,.026,.032,.025);
  }
  oval('#311838',0,.713,.697,.074,.046,.045);
  if(fox){
    oval(coat,0,.6,-.8,.28,.28,.54).rotation.x=.59;
    oval(trim,0,.87,-1.16,.2,.2,.28).rotation.x=.59;
  }else oval(trim,0,.52,-.68,.24,.24,.24);
  outline(root,.022);
  return root;
}

export function createPetSystem({scene,toonOf,outline,getPlayer,getEnemies,damageEnemy,groundY=()=>0}){
  let s,model,bolt,time=0;
  function despawn(){
    if(!s) return;
    scene.remove(model,bolt);
    model.traverse(o=>{if(o.isMesh&&!o.userData.ol) o.geometry.dispose()});
    bolt.geometry.dispose();
    bolt.material.dispose();
    s=model=bolt=null;
  }
  function spawnPet(id,level=1){
    if(id!=='pip' && id!=='nib') throw new RangeError('Prototype supports pip and nib');
    despawn();
    const p=getPlayer().position;
    s={def:PETS[id],level:T.MathUtils.clamp(Math.floor(level),1,rules.levelCap),
      x:p.x-rules.follow,z:p.z,cooldown:0,flash:0,yaw:0};
    model=build(id,toonOf,outline);
    bolt=new T.Mesh(new T.SphereGeometry(1,10,6),new T.MeshBasicMaterial({color:s.def.colors[0]}));
    bolt.raycast=()=>{};
    bolt.visible=false;
    model.position.set(s.x,groundY(s.x,s.z),s.z);
    scene.add(model,bolt);
  }
  function update(dt){
    if(!s) return;
    time+=dt;
    stepPet(s,dt,getPlayer().position,getEnemies(),damageEnemy);
    const hop=s.moving?rules.hopHeight*Math.abs(Math.sin(time*rules.hopRate)):0;
    model.position.set(s.x,groundY(s.x,s.z)+hop,s.z);
    model.rotation.y=s.yaw;
    model.scale.setScalar(1+.1*s.flash/rules.flash);
    bolt.visible=s.flash>0;
    if(bolt.visible){
      const {x,y,z}=s.end;
      bolt.position.copy(model.position);
      bolt.position.y+=.7;
      bolt.lookAt(x,y,z);
      bolt.scale.set(.11,.11,bolt.position.distanceTo(s.end)/2);
      bolt.position.lerp(s.end,.5);
      bolt.scale.x=bolt.scale.y=.11*s.flash/rules.flash;
    }
  }
  return {spawnPet,despawn,update};
}
