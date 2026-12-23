// RAIN GOING UP: for a while the rain falls the wrong way. Puddles lift, and things that were buried nearby come up too.
import * as T from 'three';
import {pieces,part} from './pieces.js';
import {paint as p,stand} from '../zones/bellwake.js';
import {THINGS} from '../data/strangeThings.js';
const S=THINGS.rainUp,NODE={coins:'Coins',gem:'Gem',boot:'Boot',fish:'Fish'};
export const load=()=>pieces('relics');
// Water you can see through: clear in the middle, bright at the rim, one sharp highlight.
function bead(){
  const m=new T.MeshBasicMaterial({transparent:true,opacity:1,depthWrite:false,toneMapped:false});
  m.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec3 vN,vV;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vN=normalize(normalMatrix*mat3(instanceMatrix)*normal);vV=normalize(-mvPosition.xyz);`);
    sh.fragmentShader='varying vec3 vN,vV;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
      float rim=pow(1.-max(0.,dot(normalize(vN),vV)),1.6),spark=smoothstep(.93,.985,dot(normalize(vN),normalize(vec3(-.45,.8,.45))));
      outgoingLight=mix(vec3(.1,.42,.62),vec3(.42,.86,.95),rim)+spark*.9;diffuseColor.a*=.2+.55*rim+spark*.8;
      #include <opaque_fragment>`);
  };
  return m;
}
export function start(env,{random}){
  const {scene,player}=env,root=new T.Group();scene.add(root);
  const N=420,seeds=Array.from({length:N},()=>[random()*30,random()*26,random(),.7+random()*.7]);
  const drops=new T.InstancedMesh(new T.PlaneGeometry(.045,1).translate(0,.5,0),new T.MeshBasicMaterial({color:new T.Color(p.foam).multiplyScalar(1.25),transparent:true,opacity:.62,depthWrite:false,side:T.DoubleSide}),N);
  drops.frustumCulled=false;root.add(drops);
  // puddles: flat pools that let go of the ground and break into beads
  const M=16,pools=new T.InstancedMesh(new T.SphereGeometry(1,18,12),bead(),M*3);
  pools.frustumCulled=false;root.add(pools);
  const wells=Array.from({length:M},()=>[random()*26-13,random()*22-11,random()*9]);
  const o=new T.Object3D(),wrap=(a,w)=>a-Math.floor(a/w)*w-w/2,up=[];
  const shaft=new T.ShaderMaterial({uniforms:{k:{value:0},c:{value:new T.Color(p.sun)}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:'varying float h;void main(){h=position.y/3.6;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float k;uniform vec3 c;varying float h;void main(){float a=clamp(1.-h,0.,1.);gl_FragColor=vec4(c*a*a*.2*k,1.);}'});
  let t=0;
  const queue=S.buried.flatMap(b=>Array.from({length:b.n},()=>b)).sort(()=>random()-.5)
    .map((b,i,all)=>({...b,at:S.from+(S.until-S.from)*(i+.3*random())/all.length}));
  function surface(b){
    for(let n=0;n<20;n++){
      const a=random()*6.283,r=S.near[0]+random()*(S.near[1]-S.near[0]),x=player.position.x+Math.sin(a)*r,z=player.position.z+Math.cos(a)*r*.8;
      if(!stand(x,z))continue;
      const m=part('relics',NODE[b.what]),ring=new T.Mesh(new T.RingGeometry(.58,.84,32).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:new T.Color(p.sun).multiplyScalar(1.3),transparent:true,opacity:0,depthWrite:false}));
      m.position.set(x,-.4,z);ring.position.set(x,.07,z);m.scale.setScalar(2.1);const beam=new T.Mesh(new T.CylinderGeometry(.5,.62,3.6,18,1,true).translate(0,1.8,0),shaft);ring.add(beam);root.add(m,ring);up.push({b,m,ring,x,z,y:-.4,spin:random()*6});env.sfx('sparkles');return;
    }
  }
  return {
    update(dt){
      t+=dt;const k=Math.min(1,t/1.4)*Math.min(1,Math.max(0,(S.seconds-t)/1.6)),{x,z}=player.position;
      drops.material.opacity=.62*k;pools.material.opacity=k;shaft.uniforms.k.value=k;
      const yaw=Math.atan2(env.camera.position.x-x,env.camera.position.z-z);
      seeds.forEach(([a,b,c,v],i)=>{
        const h=((c*9+t*v*7.5)%9);
        o.position.set(x+wrap(a-x,30),h,z+wrap(b-z,26));o.rotation.set(0,yaw,0);o.scale.set(Math.hypot(o.position.x-x,o.position.z-z)<1.3?0:1,.45+.75*v*Math.min(1,h/2),1);o.updateMatrix();drops.setMatrixAt(i,o.matrix);
      });
      drops.instanceMatrix.needsUpdate=true;
      wells.forEach(([a,b,c],i)=>{
        const u=((t+c)%9)/9,px=x+wrap(a-x,26),pz=z+wrap(b-z,22),let_go=Math.max(0,(u-.45)/.55);
        for(let j=0;j<3;j++){
          const s=stand(px,pz)?(j?let_go?(.13-.035*j)*(1-let_go):0:.5*Math.min(1,u*4)*(1-let_go*.75)):0;
          o.position.set(px+(j?.16*Math.sin(j*3+c):0),.06+let_go*(4.5+j*1.4),pz);o.rotation.set(0,0,0);
          o.scale.set(s,j?s:.05+s*.7*Math.min(1,let_go*2.4),s);o.updateMatrix();pools.setMatrixAt(i*3+j,o.matrix);
        }
      });
      pools.instanceMatrix.needsUpdate=true;
      while(queue.length&&queue[0].at<=t)surface(queue.shift());
      for(const u of up){
        if(u.gone)continue;
        u.y+=dt*(u.got?5:S.rise);u.m.position.y=u.y;u.m.rotation.y=u.spin+=dt*(u.got?9:1.3);
        if(u.b.what==='fish')u.m.rotation.z=.35*Math.sin(t*11);
        u.ring.children[0].visible=!u.got&&u.y<S.high+1;u.ring.material.opacity=u.got?0:.55*k*Math.min(1,Math.max(0,(S.high+.8-u.y)));
        if(u.got||u.y>S.high+4){u.m.scale.setScalar(Math.max(.01,u.m.scale.x-dt*(u.got?3:1)));if(u.m.scale.x<=.02){u.gone=true;u.m.visible=u.ring.visible=false;}continue;}
        if(u.y>-.1&&u.y<S.high&&Math.hypot(u.x-x,u.z-z)<S.reach){
          u.got=true;env.sfx('coin');if(u.b.gift)env.reward(u.b.gift,u.x,u.z);if(u.b.line)env.toast(u.b.line);
        }
      }
      return t<S.seconds;
    },
    stop(){for(const u of up)u.m.removeFromParent();   // shared models: not ours to throw away
    root.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose();}});root.removeFromParent();}
  };
}
