import * as T from 'three';
import {bellwhale} from './whale.js';
import {song as K} from './orisonKit.js';
import {den,dist} from '../zones/bellwake.js';

export function chimes({scene,player}){
  const p=K.colors,whale=bellwhale(),sky=new T.Group(),effects=new Set();
  sky.add(whale.body);scene.add(sky);
  let time=0;
  function preview(t,state){
    time=t;
    if(state.active||state.won){sky.visible=false;return;}
    if(whale.body.parent!==sky)sky.add(whale.body);
    const {x,z}=player.position,d=dist(x,z,den);
    // Patrol the southern lip of the crown. Settle onto the exact spawn on approach.
    sky.visible=d<55;
    if(!sky.visible)return;
    const patrol=T.MathUtils.smoothstep(d,12,26);
    sky.position.set(den[0]+patrol*3.4*Math.sin(.55*t),patrol*(1.4+.52*Math.sin(t)),den[1]+patrol*11);
    sky.scale.setScalar(1.45);
    sky.rotation.y=patrol*(1.25+.45*Math.cos(.55*t));
    whale.move(t,false,false);
  }
  function paint(geo,col,opacity){
    const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:col,side:T.DoubleSide,transparent:true,
      opacity,depthWrite:false,toneMapped:false}));
    mesh.renderOrder=5;return mesh;
  }
  function mark(m,life,impact,key){
    const root=new T.Group(),color=m.safe?p.safe:p.danger,edge=m.safe?p.pearl:p.edge;
    root.position.set(m.x,.105,m.z);scene.add(root);
    let fill;
    if(m.lane){
      root.rotation.y=m.yaw;
      fill=paint(new T.PlaneGeometry(m.width,m.length).rotateX(-Math.PI/2),color,.44);
      fill.position.z=m.length/2;
      for(const u of [-1,1]){
        const rail=paint(new T.BoxGeometry(.09,.08,m.length),edge,.94);
        rail.position.set(u*m.width/2,0,m.length/2);root.add(rail);
      }
    }else{
      fill=paint(new T.RingGeometry(m.inner||0,m.r,72).rotateX(-Math.PI/2),color,.4);
      for(const r of [m.r,m.inner].filter(Boolean))root.add(paint(new T.RingGeometry(r-.12,r,72).rotateX(-Math.PI/2),edge,1));
      if(m.safe){
        const beam=paint(new T.CylinderGeometry(m.r,m.r,5,48,1,true),p.safe,.29);
        beam.position.y=2.5;root.add(beam);
      }
    }
    root.add(fill);
    if(impact){
      fill.material.color.set(({Q:p.fin,W:p.echo,E:p.trim,R:p.pearl})[key]);
      if(key==='R'){
        const halo=paint(new T.RingGeometry(0,K.arena.radius,96).rotateX(-Math.PI/2),p.echo,.55);
        halo.position.set(-m.x,0,den[1]-m.z);root.add(halo);
      }
    }
    const fx={age:0,update(dt){
      this.age+=dt;const u=Math.min(1,this.age/life);
      if(impact){root.position.y=.13+Math.sin(u*2.6)*1.28;for(const c of root.children)c.material.opacity=1-u;}
      else fill.material.opacity=.24+.31*u+Math.sin(u*22)*.08;
      if(u>=1)this.dispose();
    },dispose(){
      root.removeFromParent();for(const c of root.children){c.geometry.dispose();c.material.dispose();}effects.delete(this);
    }};
    effects.add(fx);
  }
  return {preview,land(e){sky.visible=false;e.g.scale.setScalar(1.45);e.g.add(whale.body);},
    warn:(m,d)=>mark(m,d,false),strike:(m,k)=>mark(m,.44,true,k),
    tick(dt,e,cast){
      whale.move(time,e.exposed>0,!!cast);
      for(const fx of effects)fx.update(dt);
    },
    clear(){for(const fx of effects)fx.dispose();sky.visible=false;}
  };
}
