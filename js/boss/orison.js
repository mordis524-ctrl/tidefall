import {song as K} from '../bellwake/orisonKit.js';
const A=K.arena, range=(p,m)=>Math.hypot(p.x-m.x,p.z-m.z);
// One description for both hit tests and floor paint. A lane starts at its narrow end.
export function hits(p,m){
  if(m.lane){
    const x=p.x-m.x,z=p.z-m.z,dx=Math.sin(m.yaw),dz=Math.cos(m.yaw);
    return Math.abs(x*dz-z*dx)<=m.width*.5&&x*dx+z*dz>=0&&x*dx+z*dz<=m.length;
  }
  const d=range(p,m);return m.safe?d>m.r:d>=m.inner&&d<=m.r;
}
export function createOrison({player,hurt,sfx,banner,toast},state,fx){
  let boss,step,wait,cast;
  function start(e){
    boss=e;e.phase=1;step=0;wait=1.6;cast=null;
    e.hp=e.max=Math.round(e.max*(1-state.bells*K.aid.health));
    e.exposed=0;e.exposedMul=K.freeHits.damageTaken;
    fx.land(e);
  }
  function constrain(p){
    if(!boss)return;
    const d=range(p,A);
    if(d>A.radius){
      p.x=A.x+(p.x-A.x)*A.radius/d;p.z=A.z+(p.z-A.z)*A.radius/d;
    }
  }
  function begin(e,key){
    const k=K[key],p=player.position,b=e.g.position;
    const yaw=Math.atan2(p.x-b.x,p.z-b.z),marks=[];
    const delay=k.windup+state.bells*K.aid.warning;
    if(key==='Q'){
      for(const i of [-1,0,1])marks.push({x:b.x,z:b.z,lane:true,yaw:yaw+i*k.spread,length:k.length,width:k.width});
    }else if(key==='W'){
      marks.push({x:b.x,z:b.z,inner:k.inner,r:k.outer});
    }else if(key==='R'){
      const a=Math.atan2(p.x-A.x,p.z-A.z)+.84;
      marks.push({x:A.x+Math.sin(a)*k.offset,z:A.z+Math.cos(a)*k.offset,safe:true,r:k.safe});
      banner('Hush of Heaven · Find the mint ring');
    }
    if(key!=='R')toast(k.name);
    cast={key,k,age:0,delay,marks,placed:0};e.face=yaw;sfx('telegraph');
    for(const m of marks)fx.warn(m,delay);
  }
  function think(e,d,dx,dz,p,dt){
    const b=e.g.position,h=player.position;
    e.exposed=Math.max(0,e.exposed-dt);
    if(cast){
      const a=cast;a.age+=dt;
      if(a.key==='E'&&a.placed<a.k.count[e.phase-1]&&a.age>=a.placed*a.k.interval){
        const m={x:h.x,z:h.z,r:a.k.radius,inner:0,at:a.age+a.delay};
        a.marks.push(m);a.placed++;fx.warn(m,a.delay);
      }
      let hit=false;
      for(const m of a.marks)if(!m.done&&a.age>=(m.at??a.delay)){
        hit=hit||hits(h,m);m.done=true;fx.strike(m,a.key);sfx('iceCrack');
      }
      if(hit)hurt(Math.round(a.k.damage*(e.def.specialScale??1)));
      if(a.marks.length&&a.marks.every(m=>m.done)&&(a.key!=='E'||a.placed===a.k.count[e.phase-1])){
        wait=K.pause[e.phase-1];e.face=null;
        if(a.key==='R'){wait=e.exposed=K.freeHits.seconds;toast('Orison is grounded · Strike now');}
        cast=null;
      }
      return false;
    }
    wait-=dt;
    if(e.exposed>0)return false;
    if(e.phase<=2&&e.hp/e.max<=K.phases.at[e.phase-1]){
      e.phase++;step=0;begin(e,'R');return false;
    }
    if(wait<=0){
      const order=K.order[e.phase-1];begin(e,order[step++%order.length]);return false;
    }
    const l=range(h,b);
    if(l>3.1){
      p.x+=(h.x-b.x)*dt*e.spd/l;p.z+=(h.z-b.z)*dt*e.spd/l;return true;
    }
    return false;
  }
  return {start,think,constrain,update(dt){if(boss)fx.tick(dt,boss,cast);},
    clear(){boss=cast=null;fx.clear();}};
}
