import {resident} from './residents.js';
import * as T from 'three';
import {paint as p,dist} from '../zones/bellwake.js';
import {carve,sculpture} from './carve.js';
import {folk,letters,square} from './story.js';

// Round teapot cottages. The underside of each eave carries a row of piped scallops.
function cottage(color){
  return sculpture((o,line,lamp)=>{
    o('puff','+'+p.paper,0,1.44,0,2.38,1.96,2.31);
    for(const [y,r,c] of [[.19,2.13,p.bark],[.38,2.08,p.wood],[2.48,2.15,p.gold]])
      o('rod',c,0,y,0,r,.19,r);
    for(let j=0;j<3;j++){
      const y=2.84+j*.57,r=2.77-j*.66;
      o('cap',p.gold,0,y-.08,0,r,1.25,r);
      o('cap','+'+color,0,y+.07,0,r,1.25,r);
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8;
        o('puff',i%2?p.sun:p.chalk,Math.sin(a)*r*.94,y-.56,Math.cos(a)*r*.94,.24,.15,.24);
      }
    }
    o('puff','+'+p.glow,0,4.72,0,.29);
    o('hoop',p.gold,0,5.04,0,.29,.36,.29);
    o('rod',p.grain,-1.24,3.9,0,.31,1.58,.31);
    o('rod',p.cut,-1.24,4.72,0,.45,.27,.45);
    o('hoop',p.wood,2,1.48,0,.9,.96,.86);
    line(p.road,[-1.6,1.12,0],[-2.85,2.06,0],.32);
    o('box',p.bark,0,1,2.18,1.2,2,.21);
    for(let i=-2;i<=2;i++)o('box',p.wood,.208*i,.97,2.32,.178,1.84,.1);
    o('bud','+'+p.sun,.29,.95,2.42,.095);
    for(const u of [-1,1]){
      const x=u*1.42;
      o('puff','+'+p.glow,x,1.43,1.7,.52,.53,.24);
      o('hoop',p.bark,x,1.43,1.88,.51,.51,.53);
      line(p.bark,[x,.92,1.92],[x,1.94,1.92],.044);
      line(p.bark,[x-.49,1.43,1.92],[x+.49,1.43,1.92],.04);
      for(let i=0;i<9;i++)o('bud',i%2?p.rose:p.reed,x+.48*Math.sin(i),.68+i*.02,1.87+.21*Math.cos(i),.24);
    }
  });
}
const cloth=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
const homes=[[-47,39,p.tile],[-33,35,p.rose],[-41,35,p.violet]];
export const clearVillage=[square,...homes,...folk.map(n=>n.at),...letters.map(n=>n.at),[-42,49]];
export function villageLooks({scene,player,circles},s){
  const town=new T.Group();scene.add(town);
  function place(parent,obj,x,z){
    obj.position.set(x,0,z);parent.add(obj);return obj;
  }
  for(const [x,z,c] of homes){
    place(town,cottage(c),x,z).rotation.y=-(x-square[0])*.06;
    circles.push({x,z,r:2.05});
  }
  place(town,sculpture((o,line,lamp)=>{
    for(const u of [-1,1]){
      const x=u*5.2;
      line(p.bark,[x,0,0],[x,3.9,0],.107);lamp(x,4.13,0,1.25);
    }
    for(let j=0;j<16;j++){
      const x=j*.65-5.2,y=3.04+.032*x*x;
      line(p.gold,[x,y,0],[x+.65,3.04+.032*(x+.65)**2,0],.038);
      o('gem','+'+[p.rose,p.aqua,p.sun][j%3],x+.32,y-.24,0,.24,.38,.06);
    }
    o('disc',p.road,0,.024,4,5.35,1,5.35);
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12;
      o('gem',i%2?p.gold:p.chalk,3.96*Math.sin(a),.049,4+3.96*Math.cos(a),.12,.026,.29,0,a);
      if(i%3===0)o('puff',p.dust,1.23*Math.sin(a),.038,4+1.23*Math.cos(a),.51,.012,1.12,0,a);
    }
    o('disc',p.gold,0,.059,4,.63,1,.63);
    o('disc',p.chalk,0,.064,4,.49,1,.49);
    o('hoop',p.gold,0,.04,4,4.9,4.9,.36,Math.PI/2);
    o('hoop',p.dust,0,.04,4,4.46,4.46,.25,Math.PI/2);
    line(p.wood,[0,0,-1.8],[0,3.85,-1.8],.16);
    o('cap',p.gold,0,3.6,-1,.76,1.1,.76);
    o('rod','+'+p.sun,0,3,-1,.8,.16,.8);o('bud',p.glow,0,2.75,-1,.22);
  }),-40,40);
  for(const {at:[x,z]} of folk)circles.push({x,z,r:.63});
  const actors=folk.map(resident);
  const people=actors.map((actor,i)=>place(town,actor.root,...folk[i].at));
  const elseActor=resident({job:'else',name:'Else',color:p.aqua});
  const elseStep=place(town,elseActor.root,-39,40);
  const scraps=letters.map(n=>place(scene,new T.Mesh(carve(o=>{
    o('rod',p.bark,0,.65,0,.079,1.3,.079);
    o('box',p.wood,0,1,0,1.54,.83,.18);
    o('box','#c9ab74',0,1,.12,1.31,.65,.09);       // paper, not a lamp: the old cream burned white
    for(let i=0;i<4;i++)o('box','#5a3d36',i===3?-.2:0,1.21-i*.135,.17,i===3?.6:1,.035,.02);
    o('gem',p.rose,0,1,.18,.19,.22,.07);
    o('gem','+'+p.sun,0,1.92,0,.17,.39,.17);
  }),cloth),...n.at));
  const keys=place(town,sculpture((o,line,lamp)=>{
    for(let i=0;i<5;i++)lamp(i*.76,3.3+.18*Math.cos(i),0,1.51);
  }),-35,38);
  const post=place(town,new T.Mesh(carve(o=>{
    for(let i=0;i<11;i++){
      o('rod',p.bark,i*2,.52,.28*i,.058,1,.058);
      o('puff','+'+p.aqua,i*2,1.16,.28*i,.19,.29,.19);
      o('cap',p.roof,i*2,1.46,.28*i,.27,.19,.27);
    }
  }),cloth),-35,43);
  return (t,dt)=>{
    const {x,z}=player.position,q=s.story;
    scraps.forEach((m,i)=>{m.visible=dist(x,z,letters[i].at)<29&&!q.read.has(letters[i]);});
    town.visible=dist(x,z,square)<41;
    if(!town.visible)return;
    people.forEach((m,i)=>{
      actors[i].update(dt);
      m.rotation.y=Math.atan2(x-m.position.x,z-m.position.z);
    });
    keys.visible=q.ending==='inn';post.visible=q.ending==='road';
    elseStep.visible=q.free;
    people.forEach((m,i)=>{m.visible=!q.pack&&(!q.free||i!==2||!!q.ending);});
    if(q.free)elseActor.update(dt);
    elseStep.position.x=post.visible?-33+2*Math.sin(t*.75):keys.visible?-35:-40;
    elseStep.position.z=q.ending?43:40;
  };
}
