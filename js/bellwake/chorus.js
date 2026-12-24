import * as T from 'three';
import {paint as p,dist,den} from '../zones/bellwake.js';
import {carve} from './carve.js';
import {NEW} from '../data/newLooks.js';
import {demoSfx} from '../audio/demoSounds.js';

// A treasure trail heard in any order. The last instrument wakes a choir over the crown.
const stops=[
  ['Cider strings',[-70,80],p.rose,'harp'],
  ['Honey pipes',[71,77],p.glow,'pipes'],
  ['The moth organ',[-34,-23],p.aqua,'pipes'],
  ['Pearl lyre',[71,-6],p.violet,'harp'],
  ['The glass moon',[-210,0],p.glass,'moon'],
  ['Aurora dial',[34,-87],p.rose,'moon']
];
export const clearStops=stops.map(([,at])=>at);
const lacquer=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
const reward={gold:[22,32],potions:1},finale={gold:[80,110],stones:3};
function instrument(color,shape){
  return new T.Mesh(carve((o,line,lamp,r)=>{
    for(const [y,s,c] of [[.09,1.75,p.stone],[.22,1.57,p.gold],[.3,1.43,p.roof]]){
      o('rod',c,0,y,0,s,.17,s);
    }
    for(let i=0;i<24;i++){
      const t=i*Math.PI/12,x=Math.sin(t),z=Math.cos(t);
      o('gem',i%2?color:p.sun,x*1.27,.39,z*1.27,.065,.1,.16,0,t);
      const d=1.8+r();
      o('gem',i%3?p.reed:color,x*d,.18,z*d,.095,.37,.13,.69,t);
      if(i%3===0)o('bud',p.light,x*d,.42,z*d,.11);
    }
    if(shape==='pipes'){
      for(let i=-4;i<=4;i++){
        const h=1.15+.45*Math.abs(i)+.31*Math.cos(i*3);
        o('rod',i%2?p.tile:color,i*.31,.4+h/2,0,.14,h,.14);
        o('rod',p.sun,i*.31,h+.37,0,.19,.14,.19);
        o('disc',p.ink,i*.31,h+.45,0,.12);
      }
    }else if(shape==='harp'){
      for(const u of [-1,1]){
        line(p.gold,[u*.24,.4,0],[u*1.36,2.98,0],.15);
        o('gem',color,u*1.36,2.98,0,.27,.54,.2);
      }
      line(p.sun,[-1.35,2.8,0],[1.35,2.8,0],.088);
      for(let i=-5;i<=5;i++)line(i%2?color:p.light,[i*.054,.48,0],[i*.22,2.8,0],.027);
    }else{
      for(const i of [-1,1])o('hoop',i<0?p.sun:color,0,1.98,0,1.42,1.42,1.42,.42,i*.74);
      o('puff',p.paper,0,2,0,.68);
      o('hoop',p.glow,0,2,0,.99,.99,.99,1.35,0,.4);
    }
  }),lacquer);
}
function constellation(color){
  return new T.Mesh(carve(o=>{
    for(let j=0;j<5;j++){
      const a=j*1.257;
      o('gem',j%2?p.light:color,Math.cos(a)*1.17,.22*Math.sin(a),Math.sin(a)*1.17,.085,.24,.085);
    }
    o('gem','+'+color,0,0,0,.21,.4,.21);
    o('hoop',p.sun,0,0,0,.48,.48,.48);
  }),lacquer);
}
export function chorus(env,state){
  const heard=state.heard=new Set(),{scene,player}=env;
  state.instruments=stops;
  const sites=stops.map(([name,at,color,shape])=>{
    const body=instrument(color,shape),stars=constellation(color);
    body.position.set(at[0],0,at[1]);body.rotation.y=at[0]<0?.28:-.28;
    body.add(stars);body.visible=false;scene.add(body);
    return {at,name,body,stars};
  });
  const choir=constellation(p.aqua);choir.scale.setScalar(3.4);scene.add(choir);
  return function update(t){
    const {x,z}=player.position;
    for(const {at,name,body,stars} of sites){
      const d=dist(x,z,at);body.visible=d<37;
      if(!body.visible)continue;
      stars.rotation.y=t*1.8;
      stars.position.y=heard.has(name)?.73:3.84+Math.sin(3*t)*.23;
      if(NEW.demo){const on=d<2.9;if(on&&!body.userData.on)demoSfx('instrument',sites.findIndex(s=>s.body===body));body.userData.on=on;stars.scale.setScalar(1+.35*(on?Math.abs(Math.sin(t*6)):0));continue;}   // DEMO: a toy that plays its own little tune, nothing to collect
      if(d>2.9||heard.has(name)||state.won||state.crossing)continue;
      heard.add(name);
      const all=heard.size===sites.length;
      env.sfx(all?'reveal5':'reveal3');
      env.toast(name+'  ·  '+heard.size+' / '+sites.length+' instruments');
      if(all)env.banner('The crown sings back');
      env.reward(all?finale:reward,...at);
    }
    choir.visible=!NEW.demo&&!state.active&&!state.won&&dist(x,z,den)<48;
    if(choir.visible){
      choir.position.set(den[0],heard.size===sites.length?5.6:.25,den[1]);
      choir.rotation.y=t*.68;
    }
  };
}
