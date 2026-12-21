import * as T from 'three';
import {paint as p} from '../zones/bellwake.js';
import {pads} from '../data/valeFinds.js';
import {sculpture} from './carve.js';

function mail(o,line,lamp){
  for(let i=0;i<5;i++){
    const a=i*2.4,x=Math.cos(a)*2,z=Math.sin(a)*1.47;
    o('gem',p.paper,x,.39,z,1.02,.36,.48);
    o('gem',p.road,x,.31,z,.96,.28,.51);
    line(p.bark,[x,.51,z],[x,1.76,z],.045);
    o('gem',i%2?p.rose:p.glass,x+.21,1.2,z,.31,.61,.09,0,0,.36);
    lamp(x-.4,.92,z,.64);
  }
}
function foxes(o,line,lamp){
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3,x=2.32*Math.sin(a),z=2.32*Math.cos(a);
    o('puff',p.moss,x,.16,z,.91,.27,.77);o('puff',p.gold,x,.62,z,.53,.64,.42);
    o('gem',p.wood,x,1.24,z,.81,.59,.46);
    for(const s of [-1,1]){
      o('gem',p.gold,x+s*.38,1.64,z,.22,.47,.17,0,0,-s*.32);
      o('bud','+'+p.aqua,x+s*.2,1.28,z+.33,.074);
    }
    o('gem',p.paper,x,1.1,z+.38,.31,.23,.34);
    o('bud',p.ink,x,1.13,z+.66,.092);
    o('puff',p.gold,x+.68,.66,z,.23,.66,.28,0,0,-.5);
    o('bud',p.paper,x+.94,1.19,z,.24);
  }
  o('hoop',p.gold,0,.09,0,.36,.36,.27,Math.PI/2);
}
function steps(o,line,lamp){
  pads.forEach(([x,z],i)=>{
    for(const [y,r,c] of [[.1,1.19,p.bark],[.2,1.06,p.gold],[.27,.91,p.roof]])o('rod',c,x,y,z,r,.13,r);
    for(let j=0;j<=i;j++)o('gem','+'+p.sun,x+(j-i/2)*.47,.39,z,.18,.17,.24);
    lamp(x,.76,z-1,.64);
  });
}
function lotus(o){
  o('disc',p.pool,0,.047,0,3.42);
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,r=i%2?2.17:1.66;
    o('gem',i%2?p.roof:p.moss,Math.sin(a)*2,.14,Math.cos(a)*2,.74,.17,1.52,0,a);
    o('gem',i%2?p.violet:p.rose,Math.sin(a)*r,.51,Math.cos(a)*r,.55,.34,1.18,-.45,a);
    o('gem','+'+p.light,Math.sin(a)*r,.72,Math.cos(a)*r,.2,.19,.71,-.45,a);
  }
}
function drift(o,line,lamp,r){
  for(let i=0;i<11;i++){
    const a=i*2.4,x=Math.sin(a)*(1+r()*2.2),z=Math.cos(a)*(1+r()*2.2),y=1+r()*2.2;
    o('puff',i%2?p.rose:p.sun,x,y,z,.56,.28,.25);
    for(const s of [-1,1])o('gem',p.glass,x-.64,y+s*.14,z,.29,.13,.1,0,0,-s*.63);
    o('bud',p.ink,x+.3,y+.04,z+.17,.08);
    o('bud','+'+p.foam,x+.7,y+.53,z,.073);
  }
}
function glass(o,line,lamp,r){
  o('rod',p.roof,0,.31,0,1.67,.62,1.67);o('rod',p.sun,0,.66,0,1.74,.16,1.74);
  for(let i=0;i<6;i++)o('hoop',p.glass,0,1.65,0,1.5,1.72,.66,0,i*Math.PI/6);
  for(let i=0;i<7;i++){
    const a=i*2.4,x=Math.sin(a)*.8,z=Math.cos(a)*.8;
    o('cap',p.roof,x,1.28,z,.48,1.19,.48);
    o('cap',p.foam,x,1.64,z,.41,1,.41);
  }
  for(let i=0;i<33;i++)o('bud','+'+p.foam,r()*1.7-.85,1+r()*1.77,r()*1.7-.85,.057);
  lamp(0,3.57,0,1.27);
}
function arch(o,line,lamp){
  for(const s of [-1,1]){
    o('rod',p.slate,2*s,1.6,0,.39,3.2,.39);
    for(const y of [.21,2.85,3.21])o('rod',p.gold,2*s,y,0,.54,.19,.54);
    lamp(1.45*s,2.67,0,1.25);
    line('+'+p.sun,[s*.69,.09,.45],[0,.09,1.19],.079);
  }
  line('+'+p.sun,[0,.09,-1.5],[0,.09,1.16],.082);
  o('box',p.roof,0,3.58,0,5.65,.35,.81);
  for(let i=-4;i<=4;i++)o('gem',i%2?p.glass:p.sun,i*.52,3.97,0,.26,.91-.14*Math.abs(i),.31);
}
const pieces={mail,foxes,steps,lotus,drift,glass,arch};
export function makeFind({id,at}){
  const root=new T.Group(),piece=sculpture(pieces[id]);root.add(piece);
  root.position.set(at[0],0,at[1]);
  const lights=sculpture(o=>{
    for(let i=0;i<16;i++){
      const a=i*2.4;
      o('gem','+'+(i%2?p.sun:p.aqua),Math.sin(a)*2.4,.58+i*.12,Math.cos(a)*2.4,.045,.155,.045);
    }
  });
  root.add(lights);
  return {root,update(t,found,progress){
    if(id==='drift'||id==='mail'){
      piece.rotation.y=t*(id==='drift'?.42:.15);piece.position.y=.29+.23*Math.sin(1.7*t);
    }
    lights.rotation.y=t*(found?1.2:.35);lights.position.y=.29*Math.sin(t*2);
    lights.scale.setScalar(found?1.13:.58+progress*.14);
  },dispose(){root.removeFromParent();piece.geometry.dispose();lights.geometry.dispose();}};
}
