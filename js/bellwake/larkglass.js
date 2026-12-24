import * as T from 'three';
import {court,orchardLights,lacquer as p} from '../data/larkglass.js';
import {carve,finish} from './carve.js';
import {orchard} from './bloom.js';
import {dist} from '../zones/bellwake.js';
import {NEW} from '../data/tonightSwitches.js';
import {VESPER_PLACE} from '../data/vesperlock.js';
// one lantern tree stands a few steps further north while the switch `vesperlock` is on
if(NEW.vesperlock){const {from,to}=VESPER_PLACE.lanternTree,l=orchardLights.find(([x,z])=>x===from[0]&&z===from[1]);if(l){l[0]=to[0];l[1]=to[1];}}

const [cx,cz]=court;
export const courtFloor=(x,z)=>Math.abs(x-cx)<16.5&&Math.abs(z-cz)<13;
export const reserved=(x,z)=>courtFloor(x,z)||orchardLights.some(([a,b])=>Math.hypot(x-a,z-b)<4.8);
let trees;
export const growLanternTrees=()=>trees??=[orchard(p.blossoms,832,162),orchard(p.blossoms,192,162)];   // SPEED: js/bellwake/vale.js grows them while loading
export function lanternTrees(inside,add,crowns){
  for(const [x,z,s] of orchardLights)if(inside(x,z)){
    growLanternTrees();
    const [wood,flowers]=trees[x%2];
    crowns.add(wood);crowns.add(flowers);
    add(wood,x,z,s,x,2.9);add(flowers,x,z,s,x);
  }
}

function turret(o,line,x,z,r,h,spire){
  const drum=(y,w,t,c)=>o('rod',c,x,y,z,r*w,t,r*w);
  drum(h/2,1,h,p.face);
  for(const [y,w,t,c] of [[.56,1.21,1.12,p.mortar],[1.14,1.15,.23,p.gold],[1.52,1.08,.5,p.stone],
    [h-3.1,1.03,.24,p.stone],[h-2.95,1.06,.09,p.gold],[h-.63,1.12,.45,p.stone],
    [h-.32,1.2,.25,p.ivory],[h,1.32,.45,p.eave],[h+.26,1.33,.14,p.gold]])drum(y,w,t,c);
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4;
    const front=(shape,c,y,d,w,t,b)=>o(shape,c,x+Math.sin(a)*r*d,y,z+Math.cos(a)*r*d,w,t,b,0,a);
    for(let y=h-1.84;y>2.7;y-=4){
      front('box',p.eave,y,.93,.52,1.58,.16);
      front('box','+'+(i%3?p.lamp:p.glass),y,.96,.29,1.22,.13);
      front('gem',p.gold,y+.86,.97,.34,.43,.14);
      front('box',p.mortar,y-.82,.98,.79,.17,.3);
    }
    front('box',p.stone,1.22,.96,r*.43,2.44,.47);
    const u=Math.sin(a-.393),v=Math.cos(a-.393);
    line(p.gold,[x+u*r*1.33,h+.29,z+v*r*1.33],[x+u*r*.22,h+spire,z+v*r*.22],.052);
  }
  for(let i=0;i<4;i++){
    const k=i/4,w=(1.39-1.18*k)*r,s=spire*(i===3?.25:.42);
    o('cap',[p.tile,p.crest,p.tile,p.crest][i],x,h+.33+spire*k+s/2,z,w,s,w);
    drum(h+.33+spire*k,w/r,.1,i===0?p.sun:p.eave);
  }
  drum(h+spire+.35,.23,.36,p.gold);
  o('gem','+'+p.glass,x,h+spire+1,z,.36,.89,.36);
  if(h>8){
    const y=h+spire+2;
    line(p.ink,[x,y-1,z],[x,y+1,z],.057);
    for(let j=0;j<7;j++)o('box',j===6?p.sun:p.silk,x+.26+j*.45,y+.32+Math.sin(j)*.16,z,.53,1.1-j*.11,.11,0,0,-.14);
  }
}
// THE GUARDIAN: with his fight on, the two gate towers, the arch and the low front walls are a piece of their own (FRONT), which is cut down to
// its foot while he stands, so nothing ever hides the court. front: null = everything in one piece, false = without the front, true = only the front
function battlements(o,line,lamp,r,front=null){
  if(front){
    for(const s of [-1,1]){
      turret(o,line,14*s,10,2.17,5.6,4);turret(o,line,5.8*s,11,2.14,5.9,4.4);wallRow(o,lamp,10*s,11,8,false,2.15);
      for(let i=0;i<10;i++){const a=i*Math.PI/20;o('box',i%3?p.gold:p.sun,s*4.4*Math.cos(a),3.6+3.5*Math.sin(a),11,.53,.88,.69,0,0,s*a);}
      lamp(s*3.2,3.8,11.6,1.52);
    }
    o('gem','+'+p.glass,0,7.1,11,.54,1,.61);return;
  }
  for(const s of [-1,1]){
    turret(o,line,14*s,-9,2.5,10+(s+1),6);
    if(front===null){turret(o,line,14*s,10,2.17,5.6,4);
    turret(o,line,5.8*s,11,2.14,5.9,4.4);}
    turret(o,line,6.4*s,-11,2.67,s>0?15:12,7);
    for(const [x,z,n,side,h] of [[14*s,.5,18,true,3.5],[10*s,11,8,false,2.15],[8*s,-11,12,false,7.5]])if(front===null||z!==11){
      const band=(y,w,d,t,c)=>o('box',c,x,y,z,side?d:w,t,side?w:d);
      band(h/2,n,1.15,h,p.face);band(.57,n,1.54,1.14,p.mortar);
      band(h-.38,n,1.35,.24,p.gold);band(h,n,1.53,.29,p.slate);
      for(let i=1;i<n;i+=2){
        const a=x+(side?0:i-n/2),b=z+(side?i-n/2:0);
        o('box',p.face,a,h+.43,b,1,.77,1);o('box',p.tile,a,h+.87,b,1.13,.17,1.13);
        if(i%4===1)lamp(a,h+1.42,b,1.28);
      }
    }
    for(let j=0;j<40;j++){
      const z=r()*18-9,x=s*(12.2+r()*.9),w=.3+r()*.6;
      o('puff',j%2?p.jade:p.crest,x,.41,z,w,w*.74,w);
      o('bud',j%3?p.shine:p.silk,x,w*.9,z,.31,.27,.33);
    }
    // Gold ribs sweep up from the two gate towers, leaving the path open.
    if(front===null)for(let i=0;i<10;i++){
      const a=i*Math.PI/20;
      o('box',i%3?p.gold:p.sun,s*4.4*Math.cos(a),3.6+3.5*Math.sin(a),11,.53,.88,.69,0,0,s*a);
    }
    if(front===null)lamp(s*3.2,3.8,11.6,1.52);
  }
  if(front===null)o('gem','+'+p.glass,0,7.1,11,.54,1,.61);
  turret(o,line,0,-11,4,17,9);
  // A double astronomical dial, visible between the spires from both overlooks.
  for(const [rad,c] of [[4,p.gold],[3.64,'+'+p.lamp],[2.95,p.jade]])o('hoop',c,0,14,-6.9,rad,rad,rad);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    o('gem',p.ivory,3.27*Math.sin(a),14+3.27*Math.cos(a),-6.7,.19,.39,.28,0,0,-a);
  }
  o('hoop',p.gold,0,4,-7,2.73);o('gem','+'+p.glass,0,4,-7,.86,2,.85);
}

function wallRow(o,lamp,x,z,n,side,h){
  const band=(y,w,d,t,c)=>o('box',c,x,y,z,side?d:w,t,side?w:d);
  band(h/2,n,1.15,h,p.face);band(.57,n,1.54,1.14,p.mortar);band(h-.38,n,1.35,.24,p.gold);band(h,n,1.53,.29,p.slate);
  for(let i=1;i<n;i+=2){const a=x+(side?0:i-n/2),b=z+(side?i-n/2:0);o('box',p.face,a,h+.43,b,1,.77,1);o('box',p.tile,a,h+.87,b,1.13,.17,1.13);if(i%4===1)lamp(a,h+1.42,b,1.28);}
}
// everything above `cut` metres of the front is left out, along a ragged edge
const CUT={value:99};
function frontPaint(){const m=finish.clone();m.side=T.DoubleSide;m.customProgramCacheKey=()=>'castleFront';m.onBeforeCompile=sh=>{sh.uniforms.cut=CUT;sh.vertexShader='varying vec3 vCut;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vCut=position;');
  sh.fragmentShader='uniform float cut; varying vec3 vCut;\n'+sh.fragmentShader.replace('#include <opaque_fragment>','{ float e=cut-vCut.y+.16*sin(vCut.x*5.1)+.12*sin(vCut.x*11.+vCut.z*7.); if(e<0.) discard; outgoingLight=mix(vec3(1.3,.72,.22),outgoingLight,smoothstep(.0,.16,e)); if(!gl_FrontFacing) outgoingLight=vec3(.10,.05,.18); }\n#include <opaque_fragment>');};return m;}
export function castle({scene,circles,player,boss=()=>null}){
  let keep,dial,near=false;   // SPEED: built while loading (it cost a visible hiccup on the way there), then only shown and put away
  const blocks=[];let was=0;
  function build(){
    keep=new T.Group();keep.position.set(cx,0,cz);scene.add(keep);
    // Paint warm reflected light into the shaded faces. Windows carry their own light.
    const parts=NEW.duskGuardian?[carve((o,l,a,r)=>battlements(o,l,a,r,false)),carve((o,l,a,r)=>battlements(o,l,a,r,true))]:[carve(battlements)],[shell,front]=parts;
    for(const {attributes:{color}} of parts)
    for(let i=0;i<color.count;i++){
      const k=Math.max(color.getX(i),color.getY(i),color.getZ(i))>1?3.8:1.5;
      color.setXYZ(i,color.getX(i)*k,color.getY(i)*k,color.getZ(i)*k);
    }
    keep.add(new T.Mesh(shell,finish));if(front)keep.add(new T.Mesh(front,frontPaint()));
    dial=new T.Mesh(carve((o,line)=>{
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        o('gem',i%2?p.gold:'+'+p.glass,1.57*Math.sin(a),1.57*Math.cos(a),0,.41,1.27,.4,0,0,-a);
      }
      o('puff','+'+p.lamp,0,0,0,.86);
    }),finish);
    dial.position.set(0,14,-6.4);keep.add(dial);
    const block=(x,z,r)=>blocks.push({x:cx+x,z:cz+z,r});
    block(0,-11,4.55);
    for(const s of [-1,1]){
      for(let i=-9;i<=10;i++)block(14*s,i,.69);
      for(let i=5;i<=14;i++){block(i*s,11,.7);block(i*s,-11,1);}
      block(s*14,-9,2.8);block(s*14,10,2.45);block(s*5.8,11,2.44);block(s*6.4,-11,3.1);
    }
    keep.visible=false;for(const m of keep.children)m.userData.painted=true;   // painted: it keeps its own shaded paint (js/game/start.js turns the rest to toon)
  }
  build();
  return (t,view=false)=>{
    const {x,z}=player.position,d=dist(x,z,court);
    if(!near&&(view||d<55)){near=keep.visible=true;circles.push(...blocks);}
    if(!near)return;
    if(!view&&d>78){
      near=keep.visible=false;
      for(const c of blocks)circles.splice(circles.indexOf(c),1);
      return;
    }
    dial.rotation.z=t*.24;
    if(NEW.duskGuardian){const low=boss()?.type==='orren'&&!boss().staged?2.15:12.5;CUT.value=Math.min(CUT.value,12.5)+(low-Math.min(CUT.value,12.5))*Math.min(1,Math.min(.1,Math.max(0,t-was))*4);was=t;if(low>12&&CUT.value>12.2)CUT.value=99;}
  };
}
