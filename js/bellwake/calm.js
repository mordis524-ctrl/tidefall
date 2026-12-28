// LIVING CAMPS: enemies that are already standing there, minding their own business, before you can see them.
// A calm enemy (e.calm) rests, keeps watch or walks its round, and never starts a fight by itself. It wakes with its whole
// group when a hero comes within `notice`, or when anybody hurts one of them. Travel, doors, bells, pets and minions ignore
// calm enemies: always test `!e.dead && !e.calm` for "is there a fight". Numbers: `fields` in js/zones/bellwake.js.
import {fields as F,stand} from '../zones/bellwake.js';
import {coop} from '../coop/state.js';

const JOBS=['walk','rest','guard','rest','walk'];
export const fighting=e=>!e.dead&&!e.calm;

// Give a freshly placed group its jobs. camp = {x, z}. home = where each one belongs.
export function settle(group,camp){
  group.forEach((e,i)=>{
    const a=i*Math.PI*2/group.length+.6,r=2.1+.5*(i%2);
    begin(e,{job:JOBS[i%JOBS.length],camp,group,a,r,home:[camp.x+Math.sin(a)*r,camp.z+Math.cos(a)*r],wait:i*.8,deaf:0});
    // no growing in: they were there all along
    e.spawn=1;e.g.scale.setScalar(1);
    e.g.rotation.y=e.face;
  });
}
function begin(e,c){
  e.calm=c;e.engaged=false;c.seenHp=e.hp;e.baseSpd??=e.spd;
  e.face=c.job==='rest'?Math.atan2(c.camp.x-e.g.position.x,c.camp.z-e.g.position.z):c.a;
  e.spd=Math.max(1.15,.75*(e.def.stride||1.6));
}
// beat = seconds they stand and look at you first. Seen from far: long enough to see it happen. Hit: they jump up at once.
export function stir(group,beat){
  group.forEach((e,i)=>{
    if(e.dead||!e.calm)return;
    e.calm=null;e.engaged=true;e.face=null;e.spd=e.baseSpd;
    e.hold=Math.max(e.hold||0,beat+.13*i);
    e.atk=Math.max(e.atk,e.def.ranged?1+.3*i:.5);
  });
}
// The fight went too far from the camp: they give up, walk home and mend. Nobody vanishes in front of you.
export function goHome(group,camp){
  group.forEach((e,i)=>{
    if(e.dead||e.calm)return;
    const a=i*Math.PI*2/group.length+.6,r=2.1+.5*(i%2);
    begin(e,{job:JOBS[i%JOBS.length],camp,group,a,r,home:[camp.x+Math.sin(a)*r,camp.z+Math.cos(a)*r],wait:0,deaf:2.5,back:true});
    e.spd=e.baseSpd*1.1;
  });
}
const near=(e,x,z)=>Math.hypot(e.g.position.x-x,e.g.position.z-z);
// One frame of one calm enemy. p = the spot it may step to (js/game/enemyUpdate.js). True while it walks.
export function calmStep(e,p,dt,hero,t){
  const c=e.calm,pos=e.g.position;
  if(c.step)return c.step(e,p,dt);                                 // something stranger is going on (js/strange/everyoneStops.js)
  c.deaf-=dt;
  const friend=coop.on&&!coop.friend?.dead?coop.friend:null;
  const d=Math.min(near(e,hero.x,hero.z),friend?near(e,friend.x,friend.z):Infinity);
  if(e.hp<c.seenHp||e.stun>0){stir(c.group,.1);return false;}
  if(c.deaf<=0&&d<(c.camp.notice??F.notice)/* VALELIFE */){stir(c.group,.75);return false;}
  if(c.back&&e.hp<e.max)e.hp=Math.min(e.max,e.hp+e.max*.15*dt);
  c.seenHp=e.hp;
  const go=(x,z)=>{
    const dx=x-pos.x,dz=z-pos.z,l=Math.hypot(dx,dz);
    if(l<.25)return false;
    const s=Math.min(l,e.spd*dt),u=pos.x+dx/l*s,v=pos.z+dz/l*s;
    if(!(c.camp.stand||stand)(u,v))return false; // LAND: a camp can bring its own ground rule
    p.x=u;p.z=v;turn(e,Math.atan2(dx,dz),dt*5);return true;
  };
  if(c.back){
    if(go(...c.home))return true;
    c.back=false;begin(e,{...c,back:false});return false;
  }
  if(c.camp.still)return false;   // VALELIFE: a log, or somebody behind a tree
  if(c.job==='walk'){
    if(c.wait>0){c.wait-=dt;return false;}
    const a=c.a+.02,r=c.r+1.7;
    const moved=go(c.camp.x+Math.sin(a+.3)*r,c.camp.z+Math.cos(a+.3)*r);
    c.a+=dt*e.spd/r;
    if(!moved||Math.sin(c.a*3)>.995)c.wait=1.2+1.6*Math.random();   // stops to look around
    return moved;
  }
  if(c.job==='guard'){turn(e,c.a+.7*Math.sin(t*.45+c.r*9),dt*1.6);return false;}
  // resting: turned to the others, now and then a glance at a neighbor
  turn(e,Math.atan2(c.camp.x-pos.x,c.camp.z-pos.z)+(Math.sin(t*.6+c.a*5)>.55?.8:0),dt*2);
  return false;
}
function turn(e,to,step){
  let d=(to-e.face)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;
  e.face+=Math.sign(d)*Math.min(Math.abs(d),step);
}
