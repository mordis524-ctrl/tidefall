import * as T from 'three';
import {paint as p} from '../zones/bellwake.js';
import {carve} from './carve.js';
import {encounters} from './events.js';

const silk=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
const paint=draw=>new T.Mesh(carve(draw),silk);
function ray(){
  const body=paint((o,line)=>{
    o('puff',p.gold,0,0,0,.63,.28,1.1);
    o('puff',p.sun,0,.09,0,.53,.26,1.02);
    for(let i=0;i<7;i++){
      const z=-.8-i*.25;
      o('gem',i%2?p.glow:p.light,0,-.12,z,.108-i*.01,.09,.24);
    }
    for(const s of [-1,1]){
      o('bud',p.ink,.26*s,.22,.72,.107);
      o('bud',p.foam,.26*s,.29,.74,.049);
      line(p.sun,[s*.3,.04,.78],[s*.47,.19,1.22],.093);
    }
    o('gem','+'+p.aqua,0,.38,.1,.18,.072,.33);
  });
  const wing=paint(o=>{
    for(let i=0;i<6;i++){
      const x=.17+i*.26,z=-i*.145,w=.8-i*.09;
      o('gem',i%2?p.gold:p.glow,x,0,z,.43,.115,w);
      o('gem',p.sun,x,.05,z,.31,.089,w*.83);
      o('bud',p.paper,x,.15,z,.069);
    }
  });
  const other=wing.clone();other.scale.x=-1;body.add(wing,other);
  return body;
}
export function eventLooks({scene},s){
  const fish=ray(),mark=paint(o=>{
    o('hoop','+'+p.sun,0,.07,0,1.39,1.39,1.39,Math.PI/2);
    for(let i=0;i<12;i++)o('gem',p.paper,Math.sin(i*.524)*1.64,.1,Math.cos(i*.524)*1.64,.065,.06,.17,0,i*.524);
  });
  const gale=paint((o,line,lamp,r)=>{
    for(let i=0;i<135;i++){
      const a=i*2.4,d=r()*8;
      o('gem',[p.rose,p.sun,p.light][i%3],Math.sin(a)*d,r()*3.5,Math.cos(a)*d,.058,.045,.19,0,a+1.57,.45);
    }
    for(let i=0;i<52;i++){
      const a=i*Math.PI/26;
      o('gem',p.aqua,Math.sin(a)*encounters.squall.radius,.08,Math.cos(a)*encounters.squall.radius,.11,.06,.54,0,a+1.57);
    }
  });
  const gate=paint(o=>{
    for(let i=0;i<3;i++)o('hoop',i===1?p.edge:p.danger,0,1.1,0,1.78-i*.21,1.78-i*.21,1.78-i*.21);
    for(let i=0;i<8;i++)o('gem',p.danger,2*Math.cos(i*.785),1.1+2*Math.sin(i*.785),0,.11,.38,.11,0,0,i*.785-1.57);
  });
  scene.add(fish,mark,gale,gate);
  return t=>{
    const e=s.event;
    mark.visible=fish.visible=e?.kind==='sunskip';
    gale.visible=e?.kind==='squall';gate.visible=gale.visible&&!e.pack;
    if(fish.visible){
      mark.position.set(e.x,0,e.z);
      mark.rotation.y=t*2;
      fish.position.set(e.x,1.57+Math.sin(t*4)*.23,e.z);
      fish.rotation.y=Math.atan2(e.dest[0]-e.from[0],e.dest[1]-e.from[1]);
      fish.children[0].rotation.z=Math.sin(t*6)*.47;
      fish.children[1].rotation.z=-fish.children[0].rotation.z;
    }
    if(gale.visible){
      gale.position.set(e.x,0,e.z);gale.rotation.y=t*.81;
      if(gate.visible){
        const [x,z]=e.gates[e.wave];gate.position.set(x,0,z);
        gate.rotation.z=t*2;gate.rotation.x=-.74;
        gate.scale.setScalar(1+.12*Math.sin(t*7));
      }
    }
  };
}
