import * as T from 'three';
import {paint as p} from '../zones/bellwake.js';
import {strokes} from '../data/larkglassWatch.js';
import {cue,enter} from './sculptMotion.js';   // NEW LOOKS

// Lock the pattern to the warden's feet at the wind-up. The same dimensions
// drive both the painted warning and its single hit, including the safe centre.
export function struck(move,x,z){
  if(move.kind==='ring'){
    const d=Math.hypot(x,z);return d>=2.45&&d<=7.4;
  }
  const c=Math.cos(move.angle),s=Math.sin(move.angle);
  const a=Math.abs(x*c+z*s),b=Math.abs(z*c-x*s);
  return Math.min(a,b)<=1.22&&Math.max(a,b)<=10;
}
export function clockFight(env,e){
  const root=new T.Group();env.scene.add(root);
  let wait=1.45,index=0,move=null,age=0;
  const film=new T.MeshBasicMaterial({color:p.danger,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
  const rim=new T.MeshBasicMaterial({color:p.edge,side:T.DoubleSide,toneMapped:false});
  function add(geo,mat,x=0,z=0,yaw=0){
    const m=new T.Mesh(geo.rotateX(-Math.PI/2),mat);m.position.set(x,0,z);m.rotation.y=yaw;root.add(m);
  }
  function clear(){
    for(const m of root.children)m.geometry.dispose();
    root.clear();move=null;e.face=null;
  }
  function cast(){
    move=strokes[index++%strokes.length];age=0;
    root.position.copy(e.g.position);root.position.y=.13;
    root.rotation.y=-(move.angle||0);
    if(move.kind==='ring'){
      add(new T.RingGeometry(2.45,7.4,64),film);
      for(const r of [2.45,7.4])add(new T.RingGeometry(r-.07,r+.07,64),rim);
    }else{
      for(const a of [0,Math.PI/2]){
        add(new T.PlaneGeometry(20,2.44),film,0,0,a);
        for(const s of [-1,1])add(new T.PlaneGeometry(20,.105),rim,s*1.22*Math.sin(a),s*1.22*Math.cos(a),a);
      }
    }
    cue(e,move.name,move.time);
    // the painted hands follow the compass: he squares up to the nearest one, so his swords point along them
    if(e.def.sculpt?.square){const h=env.player.position;e.face=Math.round(Math.atan2(h.x-e.g.position.x,h.z-e.g.position.z)/(Math.PI/2))*Math.PI/2;}
    env.sfx('telegraph');env.toast(move.name+(move.kind==='ring'?' · Close in or run out':' · Step between the hands'));
  }
  enter(e);
  e.valeThink=(pos,dt)=>{
    if(e.stun>0)return false;
    if((e.roar-=dt)>0){wait-=dt;return false;}   // NEW LOOKS: bows and chimes before he comes for you
    const hero=env.player.position,dx=hero.x-pos.x,dz=hero.z-pos.z,d=Math.hypot(dx,dz);
    if(!move){
      wait-=dt;
      if(wait<=0&&d<9.3)cast();
      else if(d>2.2){
        pos.x+=dx/d*2.35*dt;pos.z+=dz/d*2.35*dt;return true;
      }else if(e.atk<=0){e.atk=1.75;e.swing=.25;env.hurt(e.def.dmg);}
    }
    if(move){
      const before=age;age+=dt;
      film.opacity=.25+.46*Math.min(1,age/move.time);
      if(before<move.time&&age>=move.time){
        e.swing=.32;env.sfx('reveal3');
        if(struck(move,hero.x-root.position.x,hero.z-root.position.z))env.hurt(e.def.dmg*move.damage);
      }
      if(age>=move.time)root.position.y+=dt*2.5;
      if(age>move.time+.22){clear();wait=e.hp<e.max*.5?.76:1.46;}
    }
    return false;
  };
  return ()=>{clear();root.removeFromParent();film.dispose();rim.dispose();};
}
