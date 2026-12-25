import * as T from 'three';
import {paint as p,kites,bridges,dist} from '../zones/bellwake.js';
import {sculpture} from './carve.js';
import {NEW} from '../data/newLooks.js';

// Low, flush planks over the brook. One bridge per road crossing (bridges in js/zones/bellwake.js).
function crossing(){
  return sculpture((o,line,lamp,r)=>{
    for(let i=-10;i<=10;i++){
      const z=i*.62;
      o('box',p.bark,0,.03,z,5.14,.06,.621);
      o('box',i%3?p.wood:p.grain,0,.07,z,5+r()*.22,.04,.57);
      for(const u of [-1,1]){
        o('box',p.cut,2.15*u,.095,z,.13,.02,.57);
        o('box',p.cut,r()*2*u,.094,z+.14,.44+r(),.012,.034);
        o('rod',p.gold,1.94*u,.097,z,.058,.015,.058);
      }
    }
    for(const u of [-1,1]){
      const x=2.48*u;
      for(let i=-3;i<=3;i++){
        const z=i*2.04,h=1.15-.045*i*i;
        o('rod',p.roof,x,h/2,z,.14,h,.14);
        o('rod',p.gold,x,h,z,.2,.13,.2);
        if(i%2)lamp(x,h+.46,z,1.22);
        else o('gem','+'+p.aqua,x,h+.24,z,.14,.22,.14);
        if(i===3)continue;
        for(const dy of [-.56,-.09])line(dy<-.1?p.wood:p.rose,[x,h+dy,z],[x,h+dy-.045*(2*i+1),z+2.04],.092);
      }
      // Little lit paper boats moored along the edge.
      for(let i=0;i<3;i++){
        if(NEW.demo){   // DEMO: folded boats with a side, a bow and a sail, each on its own course
          const a=x+u*(1.1+i*1.15),b=-u*(1+i*.9),q=.5+i*1.9,S=Math.sin(q),C=Math.cos(q);
          for(const s of [-1,1])o('box',s<0?p.paper:'#f2cfa4',a+s*C*.13,.17,b-s*S*.13,.05,.24,.78,0,q,s*-.42);
          for(const s of [-1,1])o('gem',p.paper,a+s*S*.43,.24,b+s*C*.43,.13,.17,.2,0,q);
          o('gem',i%2?p.rose:p.light,a,.36,b,.05,.44,.3,0,q);o('bud','+'+p.glow,a-S*.24,.3,b-C*.24,.07);continue;
        }
        const a=x+u*(1+i*.92),b=-u*(1+i*.65);
        o('gem',p.paper,a,.12,b,.71,.24,.35,0,.45);
        o('gem','+'+p.glow,a,.32,b,.21,.28,.21);
      }
    }
  });
}

function koi(color){
  return sculpture((o,line,lamp)=>{
    line(p.bark,[0,0,0],[0,2.34,0],.076);
    line(p.grain,[0,.42,0],[-.55,.04,.4],.093);
    lamp(0,2.42,0,.82);
    for(const u of [-1,1])line(p.gold,[0,2.25,0],[.55,2,u*.33],.022);
    o('puff',color,1.19,1.96,0,.78,.46,.41);
    for(const [x,c,s] of [[.59,p.gold,.4],[.72,p.paper,.44],[1.38,p.sun,.45],[1.55,p.paper,.4]]){
      o('rod',c,x,1.96,0,s,.114,s*.94,0,0,Math.PI/2);
    }
    for(const u of [-1,1]){
      o('bud',p.ink,.91,2.14,.31*u,.137);
      o('bud',p.light,.86,2.21,.38*u,.053);
      o('gem',color,1.42,2,.49*u,.28,.08,.54,0,.66*u);
      o('gem',color,2.12,1.97,.17*u,.61,.19,.26,0,-.38*u);
      line(p.sun,[2.31,1.99,.25*u],[3.1,1.68,.39*u],.028);
    }
    o('hoop','+'+p.sun,0,.1,0,1.07,1.07,1.07,Math.PI/2);
  });
}

// A tiny group of folded wings, shared by the gold trail moths and the swallows.
function wings(scene,n){
  // half a paper swallow: folded wing with three long feathers, half a round body, half a forked tail.
  // Each point: x, y, z, shade (1 = the color itself). Shaded by hand, so it reads as a bird from high above.
  const V=[
    [0,.05,.6,1],[.09,.09,.3,1.05],[.11,.08,-.1,.9],[0,.13,.05,1.12],[0,.03,-.55,.72],[.17,.02,-.98,.5],[.04,.03,-.62,.7],   // body and tail
    [.09,.09,.27,1.08],[.48,.17,.3,1.1],[.93,.12,.02,.86],[1.3,.02,-.36,.5],[.86,.07,-.28,.62],[.8,.03,-.5,.44],[.52,.07,-.24,.7],[.4,.03,-.42,.5],[.11,.07,-.1,.82],[.5,.13,.02,.94]];
  const F=[0,1,3, 1,2,3, 3,2,4, 2,6,4, 2,5,6, 4,6,5, 7,8,16, 7,16,15, 8,9,16, 9,10,11, 9,11,16, 11,12,16, 12,13,16, 13,14,16, 14,15,16];
  const at=F.map(i=>V[i]),geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(at.flatMap(v=>v.slice(0,3)),3));
  // one shade per fold, like creased paper
  geo.setAttribute('color',new T.Float32BufferAttribute(at.flatMap((_,i)=>{const k=i-i%3,m=(at[k][3]+at[k+1][3]+at[k+2][3])/3;return [m*.94,m*.96,m];}),3));
  const flock=new T.InstancedMesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),2*n);
  const tmp=new T.Object3D(),tint=new T.Color();
  flock.frustumCulled=false;scene.add(flock);
  if(NEW.demoFix)flock.setColorAt(0,tint.set('#fff'));   // SPEED: it has colors from the start, so its paint is built behind the loading screen and not at the first bird
  let count=0;
  return {
    pair(x,y,z,s,a,flap,col){
      tmp.position.set(x,y,z);
      for(const u of [-1,1]){
        tmp.rotation.set(0,a,u*flap,'YXZ');tmp.scale.set(u*s,s,s);
        tmp.updateMatrix();flock.setMatrixAt(count,tmp.matrix);
        flock.setColorAt(count++,tint.set(col));
      }
    },
    flush(){
      flock.count=count;flock.visible=count>0;
      if(count){flock.instanceMatrix.needsUpdate=true;flock.instanceColor.needsUpdate=true;}
      count=0;
    }
  };
}
export function streamers({scene,player}){
  const model=crossing(),spans=bridges.map(({at:[x,z],yaw,long})=>{
    const m=model.clone();m.position.set(x,0,z);m.rotation.y=yaw;m.scale.z=long;scene.add(m);return {m,x,z};
  });
  const fish=kites.map(({color,end:[x,z]})=>{
    const m=koi(color);m.position.set(x,0,z);scene.add(m);return m;
  });
  const flock=wings(scene,18);
  let bank=104,cycle=-1;
  return (t,s)=>{
    const {x,z}=player.position;
    for(const b of spans)b.m.visible=dist(x,z,[b.x,b.z])<48;
    kites.forEach(({start,end,color},i)=>{
      const m=fish[i],a=t*2.5+i;if(NEW.demo){m.visible=false;return;}   // DEMO: see journey.js
      const age=s.chime?s.time-s.chime.at:10;
      const release=s.freed.has(i)&&s.chime?.x===end[0]&&s.chime.z===end[1]&&age<1.65;
      m.visible=(!s.freed.has(i)||release)&&dist(x,z,end)<34;
      if(!m.visible)return;
      m.position.y=release?age*age*2.6:0;m.scale.setScalar(release?1-(age/1.65)**3:1);
      m.rotation.y=.45*Math.sin(a*.68)+i*2.4;m.rotation.z=.07*Math.sin(a);
      for(let j=0;j<5;j++){
        const f=(t*.19+j/5)%1,b=a+2*j;
        const u=start[0]+(end[0]-start[0])*f,v=start[1]+(end[1]-start[1])*f;
        flock.pair(u+.47*Math.sin(b),.84+.34*Math.sin(b*1.3),v+.6*Math.cos(b),
          .28+.07*Math.cos(b),b,.98*Math.sin(13*t+j),j%2?color:p.light);
      }
    });
    // Drift between the orchard and river in short, staggered flights.
    if(!s.active&&!s.cave){
      const lap=Math.floor((t+3)/13),pass=((t+3)%13)*4.1-25;
      if(cycle!==lap){cycle=lap;bank=z;}
      for(let j=0;j<3;j++){
        const u=pass-j*1.42;
        flock.pair(u,4.9+.38*Math.sin(t*2+j),bank+Math.sin(.16*u)*2+j*1.38,
          .62,NEW.smallFixes?1.57:-1.57/* the way they fly: +x. They flew tail first */,.72*Math.sin(t*9+j),j===1?p.roof:p.paper);
      }
    }
    flock.flush();
  };
}
