import * as T from 'three';
import {along,dist} from '../zones/bellwake.js';
import {court,avenue,perches,lacquer as p} from '../data/larkglass.js';
import {carve} from './carve.js';

const flags=avenue.flatMap((road,j)=>[.15,.42,.72,.92].map((t,i)=>{
  const [x,z]=along(road,t),[a,b]=along(road,t+.01),yaw=Math.atan2(x-a,z-b);
  const side=(i+j)%2?1:-1;
  return [x+3.15*side*Math.cos(yaw),z-3.15*side*Math.sin(yaw),yaw];
}));
let banner,inset;
export function signs(inside,add){
  for(const [x,z,yaw] of flags)if(inside(x,z)){
    banner??=carve((o,line,lamp)=>{
      o('rod',p.base,0,.3,0,.37,.6,.37);o('rod',p.gold,0,.61,0,.31,.09,.31);
      line(p.ink,[0,.63,0],[0,4.6,0],.09);line(p.gold,[-.3,3.8,0],[1.83,3.8,0],.074);
      for(let i=0;i<9;i++){
        const h=2-.13*Math.abs(i-4);
        o('box',i%8===0?p.gold:i%3?p.silk:p.hem,.22+i*.17,3.79-h/2,.05*Math.sin(i),.19,h,.12);
      }
      o('hoop','+'+p.sun,.89,3,.16,.49);o('gem','+'+p.glass,.89,3,.16,.19,.36,.12);
      lamp(0,4.48,0,1.37);lamp(1.71,3.27,0,.86);
    });
    add(banner,x,z,1,yaw,1.05);
  }
  for(const [x,z] of perches)if(inside(x,z)){
    inset??=carve(o=>{
      o('disc',p.eave,0,.045,0,2.18);o('disc',p.jade,0,.052,0,1.92);
      o('hoop','+'+p.sun,0,.091,0,1.74,1.74,.45,Math.PI/2);
      for(let i=-1;i<=1;i++)o('gem','+'+p.glass,i*.56,.12,0,.29,.11,i?.74:1.43);
    });
    add(inset,x,z,1,Math.atan2(x-court[0],z-court[1]));
  }
}
export function overlooks({player,st,toast,enemies,scene},state){
  let stop=null,delay=0,age=0,blend=0,leaving=false;
  const position=new T.Vector3(),rotation=new T.Quaternion(),eye=new T.Vector3();
  let fog;
  function reset(){stop=null;delay=age=blend=0;leaving=false;}
  function update(dt){
    const {x,z}=player.position,at=perches.find(a=>dist(x,z,a)<2.1);
    if(!blend&&at!==stop)reset();
    if(!at&&!blend)return;
    if(at&&!stop){stop=at;toast('Larkglass · Stand still on the gold ring for a view');}
    const busy=!at||at!==stop||state.event||state.crossing||st.dodge||st.jump||enemies.some(e=>!e.dead&&!e.calm);
    if(busy||Math.hypot(x-eye.x,z-eye.z)>.015){
      delay=0;if(age>0)leaving=true;
    }else if(!leaving&&(delay+=dt)>.48){
      if(!age)toast('Larkglass Castle · Move to return');
      age+=dt;
      if(age>4.2)leaving=true;
    }
    eye.copy(player.position);
    blend=T.MathUtils.clamp(blend+(leaving?-dt/(age>4.2?1.5:.46):age?dt/1.65:0),0,1);
  }
  // Restore the overhead pose after the draw. Mouse picking and the follow spring
  // always use their regular plane, even when the visible camera faces the sky.
  function frame(camera){
    if(!blend)return;
    const f=T.MathUtils.smootherstep(blend,0,1);
    position.copy(camera.position);rotation.copy(camera.quaternion);fog=scene.fog.density;
    const near=stop===perches[1];
    camera.position.set(stop[0]-3,near?9.5:10,stop[1]+(near?13:8));
    camera.lookAt(court[0],11,court[1]-4);
    camera.position.lerp(position,1-f);camera.quaternion.slerp(rotation,1-f);
    scene.fog.density=T.MathUtils.lerp(fog,.0031,f);
  }
  function restore(camera){
    if(fog===undefined)return;
    camera.position.copy(position);camera.quaternion.copy(rotation);camera.updateMatrixWorld();
    scene.fog.density=fog;fog=undefined;
  }
  return {update,frame,restore,reset,watching:()=>blend>0};
}
