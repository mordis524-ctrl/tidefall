import * as T from 'three';
import {paint as p,camps,posts,den,mouth,exit,trail,orbs,dist,stream} from '../zones/bellwake.js';
import {sculpture} from './carve.js';

// Landmark templates stay shared. Attach only nearby instances and animate those.
function mill(){
  const body=sculpture((o,line,lamp)=>{
    o('rod',p.stone,0,.42,0,2.28,.84,2.28);
    o('cap',p.chalk,0,3.67,0,2.45,8,2.45);
    for(const [y,r] of [[1.1,2.28],[3.2,1.78],[5.6,1.3]])o('rod',p.wood,0,y,0,r,.24,r);
    o('cap',p.rose,0,6.54,0,2.07,2.9,2.07);
    o('rod',p.gold,0,5.27,0,2.06,.18,2.06);o('gem','+'+p.glow,0,8.24,0,.26,.63,.26);
    o('box',p.bark,0,1.19,2.08,1.14,2.36,.3);
    for(const u of [-1,1])lamp(u*1.07,1.91,1.84,1.13);
  });
  const sails=sculpture((o,line)=>{
    for(let i=0;i<4;i++){
      const t=i*Math.PI/2,c=Math.cos(t),s=Math.sin(t);
      line(p.bark,[0,0,0],[4*c,4*s,0],.09);
      o('box',p.paper,2.5*c-.43*s,2.5*s+.43*c,0,2.85,.76,.09,0,0,t);
      for(const n of [1.12,3.66,3.93])o('box',p.rose,n*c-.43*s,n*s+.43*c,.02,.12,.83,.13,0,0,t);
    }
    o('puff',p.gold,0,0,.16,.44);
  });
  sails.position.set(0,4.71,2.32);body.add(sails);return body;
}
const portal=sculpture((o,line,lamp)=>{
  for(let i=0;i<11;i++){
    const t=i*Math.PI/10,x=Math.cos(t)*3,y=Math.sin(t)*3;
    o('puff',i%2?p.stone:p.slate,x,y,0,.97,1.11,1.38,0,0,t);
    o('gem','+'+p.aqua,x*.9,y*.93,1.1,.14,.33,.15,0,0,t-Math.PI/2);
  }
  o('puff',p.ink,0,0,0,2.71,2.92,.84);o('hoop','+'+p.violet,0,.07,.84,1.94,1.9,.83);
  for(let j=0;j<6;j++)o('rod',p.glass,0,.05+j*.01,1.16,.86-j*.11,.02,.86-j*.11);
  lamp(-2.85,1.35,1.34,1.37);lamp(2.85,1.35,1.34,1.37);
});
const flag=sculpture((o,line,lamp)=>{
  for(let i=0;i<7;i++)o('puff',p.stone,Math.sin(i*.9)*.61,.16,Math.cos(i*.9)*.61,.26,.24,.26);
  for(let i=0;i<6;i++)o('gem','+'+(i%2?p.rose:p.glow),Math.sin(i)*.23,.42,Math.cos(i)*.23,.27,.58+i*.07,.27);
  line(p.bark,[.83,0,0],[.83,2.68,0],.07);
  o('box',p.rose,1.28,2.14,0,1,.77,.07);
  o('gem',p.sun,1.32,2.14,.06,.28,.32,.06);
  lamp(.84,2.92,0,.68);
});
const pearl=sculpture(o=>{
  o('puff','+'+p.aqua,0,0,0,.32);
  o('hoop',p.sun,0,0,0,.54,.54,.54,.87);
  o('bud','+'+p.light,-.13,.2,.19,.11);
  for(let i=0;i<4;i++)o('gem','+'+p.foam,0,.56+i*.23,0,.044,.12,.05);
});
const vessel=sculpture((o,line,lamp)=>{
  o('puff',p.bark,0,.6,0,1.6,.92,3.68);
  o('puff',p.wood,0,.89,0,1.68,.69,3.84);o('puff',p.cut,0,1.29,0,1.48,.38,3.4);
  line(p.bark,[0,1,0],[0,6,0],.13);
  for(let i=0;i<6;i++){
    const y=2.15+.55*i,z=Math.sin(i*.61)*.86;
    o('box',i%2?p.paper:p.rose,0,y,z,3.55-i*.28,.61,.18,.44*Math.cos(i*.61));
    line(p.gold,[-1.9+i*.14,y-.26,z],[1.9-i*.14,y-.26,z],.052);
  }
  // The ferry is the first thing in view. Braid the rails and hang a garland from the mast.
  for(let i=-5;i<=5;i++){
    const z=i*.48,w=1.33-.107*Math.abs(i);
    o('box',i%2?p.road:p.cut,0,1.69,z,w*2,.1,.451);
    for(const u of [-1,1]){
      const x=w*u;
      o('rod',p.bark,x,1.85,z,.061,.5,.061);
      o('bud','+'+(i%2?p.sun:p.aqua),x,2.12,z,.075);
      if(i<5)line(p.gold,[x,2,z],[u*(1.33-.107*Math.abs(i+1)),2,z+.48],.048);
    }
  }
  for(const u of [-1,1]){
    line(p.sun,[0,5.92,0],[u*1.85,1.93,.2],.03);
    for(let i=1;i<6;i++)o('gem','+'+(i%2?p.glow:p.rose),u*.32*i,5.88-.68*i,.19,.13,.22,.09);
    lamp(u*1.39,2.42,.98,.91);
    for(let i=0;i<12;i++)o('disc',p.foam,u*(1.8-.032*(i-6)**2),.04,(i-6)*.62,.075,1,.23);
  }
  line(p.bark,[0,1.22,2.9],[0,2.93,3.25],.105);
  lamp(0,5.96,0,1.14);lamp(0,2.64,3.28,1.29);
});
const marker=sculpture(o=>{
  o('hoop','+'+p.aqua,0,.08,0,2,2,2,Math.PI/2);
  for(let i=0;i<8;i++)o('gem','+'+p.sun,Math.sin(i*.7854)*2,.12,Math.cos(i*.7854)*2,.17,.14,.17);
});
const totem=sculpture((o,line,lamp)=>{
  o('rod',p.stone,0,.3,0,1.28,.6,1.28);
  o('rod',p.chalk,0,.64,0,1.12,.17,1.12);
  o('gem',p.violet,0,2,0,.94,1.85,.94);
  o('hoop',p.gold,0,2.26,0,1.39,1.39,1.39,.4);
  o('hoop','+'+p.aqua,0,2.26,0,1.13,1.13,1.13,-.4);
  o('gem','+'+p.light,0,2.27,.88,.25,.55,.15);
});
const float=sculpture((o,line,lamp)=>{
  o('puff',p.violet,0,0,0,1.65,.86,1.65);
  o('puff',p.glass,0,.28,0,1.51,.88,1.51);
  for(let i=0;i<12;i++){
    const x=Math.sin(i*.524),z=Math.cos(i*.524);
    o('bud','+'+p.aqua,x*1.52,-.22,z*1.52,.21);
    line(p.violet,[x,-.3,z],[x*.72,-1.42-(i%3)*.45,z*.72],.052);
    o('gem','+'+p.rose,x*.72,-1.42-(i%3)*.45,z*.72,.1,.28,.1);
  }
});
// The same pennant changes from coral to sunrise when the guard falls.
function standard(cloth,trim){
  return sculpture((o,line,lamp)=>{
    o('rod',p.roof,0,2.15,0,.09,4.3,.09);
    o('rod',p.stone,0,.21,0,.48,.42,.48);
    o('rod',p.gold,0,.5,0,.33,.17,.33);
    lamp(0,4.51,0,1.2);
    for(let j=0;j<7;j++){
      const x=.17+.28*j,z=.19*Math.sin(j*.91),y=3.27-.042*j;
      const h=j<5?1.55:1.55-(j-4)*.48;
      o('box',cloth,x,y,z,.32,h,.1,0,-.4*Math.cos(j*.91));
      for(const u of [-1,1])o('box',trim,x,y+u*(h*.5-.06),z,.32,.09,.12,0,-.4*Math.cos(j*.91));
    }
    o('gem',trim,.82,3.15,.32,.32,.52,.11);
    o('bud','+'+p.light,.8,3.18,.4,.12);
  });
}
const ward=standard(p.rose,p.paper),won=standard(p.roof,p.sun);
const wake=sculpture(o=>{
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7;
    o('gem','+'+(i%2?p.sun:p.aqua),Math.sin(a),.1+(i%3)*.32,Math.cos(a),.044,.28,.044);
  }
});
export function landmarks({scene,player}){
  const list=[],R=stream(481);
  function add(mesh,x,z,animate=null,yaw=0,scale=1){
    const m=mesh.clone();m.rotation.y=yaw;m.position.set(x,0,z);m.scale.setScalar(scale);
    list.push({x,z,m,animate});return m;
  }
  add(mill(),94,37,(m,t)=>{m.children[0].rotation.z=t*.34;});
  add(vessel,-8.21,104,(m,t)=>{m.position.y=.4+Math.sin(t*1.5)*.23;m.rotation.z=Math.sin(t)*.06;},.74);
  add(portal,...mouth);add(portal,...exit,null,Math.PI);
  for(let i=0;i<10;i++)add(float,79+R()*17,-59+R()*13,(m,t)=>{
    m.position.y=3+Math.sin(t+i)*.72;m.rotation.y=t*.38;
  },0,.34+R()*.57);
  for(const [x,z] of trail)add(pearl,x,z,(m,t,s)=>{m.visible=!s.found;m.position.y=.39+.18*Math.sin(t*3+x);},0,.29);
  for(const [i,[x,z]] of posts.entries())add(marker,x,z,(m,t,s)=>{m.visible=s.known.has(i);m.rotation.y=t*.26;});
  for(const c of camps){
    if(!c.title){add(flag,c.x,c.z,(m,t,s)=>{m.visible=!s.won;});continue;}
    add(ward,c.x,c.z,(m,t,s)=>{
      const lit=s.claimed.has(c.id);
      m.geometry=lit?won.geometry:ward.geometry;m.rotation.y=.21*Math.sin(2*t+c.id);
    });
    add(marker,c.x,c.z,(m,t,s)=>{m.visible=s.claimed.has(c.id);m.rotation.y=t*.48;});
  }
  const wave=wake.clone(),ring=marker.clone();scene.add(wave,ring);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    add(totem,Math.sin(a)*16,den[1]+Math.cos(a)*16,null,a,i%3?.76:1.56);
  }
  const drops=orbs.map(()=>pearl.clone());
  return function update(t,s){
    const {x,z}=player.position;
    const hit=s.chime,u=hit?(s.time-hit.at)/1.7:1;
    wave.visible=ring.visible=u>=0&&u<1;
    if(wave.visible){
      wave.position.set(hit.x,.23+u*4,hit.z);wave.rotation.y=u*2;
      wave.scale.setScalar((.8+3*u)*(1-u**5));
      ring.position.set(hit.x,.04,hit.z);ring.scale.setScalar(.3+2.4*u);
      ring.rotation.y=u*1.7;
    }
    for(const a of list){
      if(Math.abs(a.x-x)>33||Math.abs(a.z-z)>33){if(a.m.parent)a.m.removeFromParent();continue;}
      if(!a.m.parent)scene.add(a.m);
      a.animate?.(a.m,t,s);
    }
    drops.forEach((m,i)=>{
      if(!s.shower?.remaining.has(i)){m.removeFromParent();return;}
      if(!m.parent)scene.add(m);
      const [a,b]=orbs[i];m.position.set(s.shower.x+a,.89+.21*Math.sin(t*3+i),s.shower.z+b);
      m.rotation.y=t*2;
    });
  };
}
