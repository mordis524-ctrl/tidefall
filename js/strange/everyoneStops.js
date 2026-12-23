// EVERYONE STOPS: in the middle of a fight every enemy stops, turns to something behind you and bows. Then huge
// footprints press into the grass one by one and go past. After that the fight goes on as if nothing had happened.
// Nobody ever sees who it is, and nothing explains it.
import * as T from 'three';
import {paint as p} from '../zones/bellwake.js';
import {THINGS} from '../data/strangeThings.js';
const S=THINGS.everyoneStops;
const crowd=env=>env.enemies.filter(e=>!e.dead&&!e.calm&&!e.valeThink&&!e.def.boss&&e.spawn>=1&&Math.hypot(e.g.position.x-env.player.position.x,e.g.position.z-env.player.position.z)<16);
// It needs a fight. The director keeps it waiting until there is one (js/strange/director.js).
export const waits=env=>crowd(env).length>=S.crowd;
// One bare foot, longer than a cottage door: pressed into the ground, dark and wet inside, the earth pushed up around it.
function print(left){
  const c=document.createElement('canvas');c.width=192;c.height=384;const g=c.getContext('2d');
  if(left){g.translate(192,0);g.scale(-1,1);}
  const foot=()=>{
    g.beginPath();g.moveTo(96,356);g.bezierCurveTo(52,356,54,300,66,262);g.bezierCurveTo(76,226,44,196,40,150);g.bezierCurveTo(38,112,74,96,104,98);
    g.bezierCurveTo(144,100,158,128,152,168);g.bezierCurveTo(146,214,134,240,138,286);g.bezierCurveTo(142,326,132,356,96,356);g.closePath();
    for(const [x,y,r] of [[60,66,25],[95,54,17],[121,62,14],[142,78,12],[156,98,10]]){g.moveTo(x+r,y);g.ellipse(x,y,r,r*1.18,0,0,7);}
  };
  g.filter='blur(9px)';g.lineJoin='round';g.lineWidth=20;g.strokeStyle='rgba(236,214,160,.17)';foot();g.stroke();
  g.filter='blur(4px)';g.fillStyle='rgba(26,30,44,.8)';foot();g.fill();
  g.filter='blur(7px)';g.fillStyle='rgba(84,150,170,.34)';g.beginPath();g.ellipse(94,316,24,24,0,0,7);g.ellipse(98,146,36,28,0,0,7);g.fill();
  const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;return m;
}
export function start(env,{random}){
  const {scene,player}=env,root=new T.Group();scene.add(root);
  const x0=player.position.x,z0=player.position.z,maps=[print(false),print(true)];
  // it comes from behind the hero (the near edge of the screen), passes beside and goes up and away
  const side=random()<.5?-1:1,yaw=Math.PI+side*.32,dx=Math.sin(yaw),dz=Math.cos(yaw),from=[x0-dx*13+side*3.4,z0-dz*13];
  const who=crowd(env),look=[x0-dx*16+side*3.4,z0-dz*16];
  let t=0,made=0;const prints=[],puffs=[];
  for(const [i,e] of who.entries()){
    e.aim=0;if(e.aimM)env.clearAim?.(e);
    e.calm={step(en,p,dt){                                             // js/bellwake/calm.js: a calm enemy with its own idea
      const q=Math.atan2(look[0]-en.g.position.x,look[1]-en.g.position.z);en.face??=en.g.rotation.y;
      en.face+=Math.atan2(Math.sin(q-en.face),Math.cos(q-en.face))*Math.min(1,dt*(3.5+i%3));
      const k=T.MathUtils.smoothstep(t,.9+.12*(i%5),1.9+.12*(i%5))*(1-T.MathUtils.smoothstep(t,S.seconds-1.1,S.seconds-.2));
      const body=en.mdl?.body||en.crab;if(body)body.rotation.x=.62*k;return false;
    }};
    e.engaged=false;e.stun=0;
  }
  return {
    update(dt){
      t+=dt;env.st.invuln=Math.max(env.st.invuln||0,.2);                // nobody gets hurt while everyone is looking away
      const lineup=Math.floor((t-S.bow)/S.every);
      while(made<=lineup&&made<S.steps){
        const k=made*S.stride,o=(made%2?1:-1)*S.wide,x=from[0]+dx*k+dz*o,z=from[1]+dz*k-dx*o;
        const m=new T.Mesh(new T.PlaneGeometry(2.9,5.8).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:maps[made%2],transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));
        m.position.set(x,.055,z);m.rotation.y=yaw+Math.PI;m.receiveShadow=false;m.renderOrder=2;root.add(m);prints.push({m,at:t});
        const ring=new T.InstancedMesh(new T.OctahedronGeometry(.13),new T.MeshBasicMaterial({color:p.rose}),26);ring.frustumCulled=false;root.add(ring);puffs.push({ring,at:t,x,z});
        env.sfx('giantStep');env.shake(.2+.16*(1-Math.min(1,Math.hypot(x-player.position.x,z-player.position.z)/16)));made++;
      }
      const o=new T.Object3D();
      for(const q of puffs){
        const u=(t-q.at)/1.3;q.ring.visible=u<1;if(u>=1)continue;
        for(let i=0;i<26;i++){const a=i*2.4,r=1.5+u*(1.3+i%4*.4),h=Math.sin(u*Math.PI)*(.5+i%5*.24);o.position.set(q.x+Math.sin(a)*r,.1+h,q.z+Math.cos(a)*r);o.rotation.set(a,u*7+i,a);o.scale.set(1.4*(1-u),.35*(1-u),.9*(1-u));o.updateMatrix();q.ring.setMatrixAt(i,o.matrix);}
        q.ring.instanceMatrix.needsUpdate=true;
      }
      for(const q of prints)q.m.material.opacity=Math.min(1,(t-q.at)*14)*(1-T.MathUtils.smoothstep(t,S.seconds+3,S.seconds+7));
      if(t>S.seconds&&who.length){for(const e of who){if(e.dead)continue;const b=e.mdl?.body||e.crab;if(b)b.rotation.x=0;e.calm=null;e.engaged=true;e.face=null;e.atk=Math.max(e.atk,.7);}who.length=0;}
      return t<S.seconds+7;                                              // the prints stay a little longer
    },
    stop(){for(const e of who){const b=e.mdl?.body||e.crab;if(b)b.rotation.x=0;e.calm=null;e.engaged=true;e.face=null;}root.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose();}});maps.forEach(m=>m.dispose());root.removeFromParent();}
  };
}
