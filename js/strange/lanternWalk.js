// THE LANTERN WALK: a line of lanterns crosses the land without a sound. Keep the last one company and he gives you his
// lantern. Keep the first one company instead and he shows you a dark place between the roots. One or the other, never both.
import * as T from 'three';
import {carve} from '../bellwake/carve.js';
import {paint as p,stand,inside,camps} from '../zones/bellwake.js';
import {giants} from '../data/valeGiants.js';
import {onlookers} from '../bellwake/visibility.js';
import {THINGS} from '../data/strangeThings.js';
const S=THINGS.lanternWalk,CLOAK=['#5b78d6','#7f63cf','#4a93b8'],
  // their own paint: the shared one is cut open near the hero
  cloth=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1,emissive:'#26306e',emissiveIntensity:.55});
const walker=c=>carve((o,line)=>{
  o('cap',c,0,.62,0,.44,1.2,.42);o('cap',c,0,1.02,0,.35,.62,.33);
  o('puff',c,0,1.42,0,.29,.32,.29);o('cap',c,0,1.72,-.06,.24,.42,.24,-.35);
  o('bud',p.ink,0,1.4,.17,.19,.2,.13);for(const s of [-1,1])o('bud','+'+p.sun,.07*s,1.42,.29,.026);
  o('rod',p.gold,0,.08,0,.45,.05,.43);o('gem',p.sun,0,1.19,.29,.05,.07,.03);
  line(c,[.24,1.05,.06],[.44,1.02,.42],.075);line(p.bark,[.44,.98,.42],[.5,1.95,.62],.03);line(p.bark,[.5,1.95,.62],[.5,1.88,.86],.026);
});
const lamp=()=>carve((o,line,l)=>{l(0,0,0,.92);});
const hollow=()=>carve((o,line,l,r)=>{
  for(let i=0;i<9;i++){const a=(i/8-.5)*3.5,x=Math.sin(a)*1.75,y=Math.cos(a)*1.9;o('puff',i%2?p.stone:p.slate,x,Math.max(.25,y+.35),-.1,.62,.56,.7,.2,i);if(i%2)o('bud',p.moss,x,Math.max(.6,y+.78),.05,.42,.2,.42);}
  o('disc','#150f2c',0,.9,.02,1.42,1,1.55,Math.PI/2);
  for(let i=0;i<5;i++)line(p.bark,[-1.9+i*.95,2.35-.12*(i%2),.35],[-2.3+i*1.15,.02,1+.3*(i%2)],.1);
  for(let i=0;i<9;i++)o('gem','+'+(i%3?p.aqua:p.sun),r()*1.6-.8,.16+r()*1.3,.08,.05,.09,.05);
});
// a gentle bend that is dry all the way and passes close by, away from camps and giants
function route(player,random){
  const {x,z}=player.position,turn=random()*6.283;
  for(let n=0;n<220;n++){
    const a=turn+n*2.4,off=(3.6+(n%4)*1.2)*(n%2?1:-1),bend=(n%3-1)*5,dx=Math.sin(a),dz=Math.cos(a);
    const at=s=>{const u=s/S.length-.32,q=bend*4*u*u;return [x+dx*S.length*u+dz*(off+q),z+dz*S.length*u-dx*(off+q)];};
    let ok=true,wading=0;
    for(let s=-S.walkers*S.gap;s<=S.length+5&&ok;s+=1){
      const [u,v]=at(s);wading=stand(u,v)?0:wading+1;                  // they may cross a narrow brook, you use the next bridge
      ok=inside(u,v)&&wading<(s>S.length-12?1:9)&&!camps.some(c=>Math.hypot(c.x-u,c.z-v)<8)&&!giants.some(g=>Math.hypot(g.at[0]-u,g.at[1]-v)<20)&&Math.hypot(u,v+104)>30;
    }
    if(ok)return at;
  }
  return null;
}
let known=null;
export const able=(env,random)=>{const at=route(env.player,random);known=at&&{at,x:env.player.position.x,z:env.player.position.z};return !!at;};
export function start(env,{random}){
  // the way that was found when the dice fell, if the hero is still about there
  const fresh=known&&Math.hypot(known.x-env.player.position.x,known.z-env.player.position.z)<6?known.at:null;known=null;
  const at=fresh||route(env.player,random);if(!at)return null;
  const {scene,player}=env,root=new T.Group();scene.add(root);
  const bodies=CLOAK.map(walker),light=lamp(),bright=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  const halo=new T.MeshBasicMaterial({map:env.glow,color:new T.Color('#ff9d3c'),transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending});
  const line=Array.from({length:S.walkers},(_,i)=>{
    const g=new T.Group(),m=new T.Mesh(bodies[i%3],cloth),l=new T.Mesh(light,bright),h=new T.Mesh(new T.PlaneGeometry(4.2,4.2).rotateX(-Math.PI/2),halo);
    m.castShadow=true;l.position.set(.5,1.5,.86);h.position.set(.4,.06,.6);const k=i===0?1.62:1.3+.1*Math.sin(i*5);g.scale.setScalar(.01);g.add(m,l,h);root.add(g);
    return {g,l,s:-i*S.gap,k,ph:i*1.9};
  });
  onlookers.push(...line);
  let t=0,mode='walk',withFirst=0,withLast=0,over=0,den=null,given=false,answered=false;
  const first=line[0],last=line.at(-1),range=w=>Math.hypot(w.g.position.x-player.position.x,w.g.position.z-player.position.z);
  function openHollow(){
    const [x,z]=at(first.s+4.5);den=new T.Mesh(hollow(),cloth);den.position.set(x,-2.6,z);den.rotation.y=0;root.add(den);env.sfx('reveal3');
  }
  return {
    update(dt){
      t+=dt;const leaving=mode!=='walk'?over:0,edge=Math.min(1,Math.max(0,(S.length-first.s)/4));
      for(const [i,w] of line.entries()){
        const stopped=mode==='gift'&&w===last||mode==='cave'&&(w.s>=w.stop);
        if(!stopped)w.s+=dt*S.speed;
        const [x,z]=at(w.s),[u,v]=at(w.s+.4),bob=stopped?0:Math.abs(Math.sin(t*3.4+w.ph))*.09;
        w.g.position.set(x,bob,z);
        const face=stopped?Math.atan2(player.position.x-x,player.position.z-z):Math.atan2(u-x,v-z);
        w.g.rotation.y+=Math.atan2(Math.sin(face-w.g.rotation.y),Math.cos(face-w.g.rotation.y))*Math.min(1,dt*5);
        w.g.rotation.z=stopped?0:.05*Math.sin(t*3.4+w.ph);
        const gone=mode==='walk'||w===last&&mode==='gift'&&leaving<4||mode==='cave'&&w===first&&leaving<7?1:Math.max(0,1-(leaving-(w===first||w===last?4:.4))*.8);
        const come=Math.min(1,Math.max(0,(w.s+S.walkers*S.gap+1)/1.5))*Math.min(1,t/.9);
        w.g.scale.setScalar(Math.max(.001,w.k*come*gone*(mode==='walk'?Math.max(edge,w.s>S.length-3?0:1):1)));
        w.l.rotation.z=.16*Math.sin(t*2.1+w.ph);
      }
      if(mode==='walk'){
        // both at once is impossible: they are many steps apart
        withLast=range(last)<S.within?withLast+dt:Math.max(0,withLast-dt*2);
        withFirst=range(first)<S.within?withFirst+dt:Math.max(0,withFirst-dt*2);
        if(withLast>=S.stay){mode='gift';env.sfx('sparkles');}
        else if(withFirst>=S.stay){mode='cave';line.forEach((w,i)=>{w.stop=first.s+(i?-i*.2:2.2);});openHollow();}
        return first.s<S.length+3||last.s<S.length;
      }
      over+=dt;
      if(mode==='gift'){
        if(over>1.5&&!given){given=true;last.l.visible=false;const q=env.give(S.last);env.toast(S.last.line);env.sfx('lootRare');if(q)setTimeout(()=>env.toast(q),2600);}
        return over<7;
      }
      if(den)den.position.y=Math.min(0,den.position.y+dt*2.2);
      if(over>1.2&&!answered){answered=true;env.toast(S.first.line);}
      if(over>1.5&&!given&&den&&Math.hypot(den.position.x-player.position.x,den.position.z+1-player.position.z)<2.3){given=true;const q=env.give(S.first);env.sfx('reveal5');if(q)env.toast(q);over=Math.max(over,24);}
      if(over>25)den.position.y-=dt*4.2;
      return over<27;
    },
    stop(){onlookers.length=0;for(const b of [...bodies,light])b.dispose();den?.geometry.dispose();halo.dispose();bright.dispose();line.forEach(w=>w.g.children[2].geometry.dispose());root.removeFromParent();}
  };
}
