// THE SEVEN WHO FIGHT IN THE BIG RING, as they move. Sculpted by tools/atelier/redmoon/ring_fighters.py in loose parts; here the parts are turned.
//   const b=BODIES.bollard()    b.root (add to the enemy)    b.pose(state, k, v, t, f) every frame
//   state  idle · wind (k 0..1, f.move says which blow) · hit (the blow itself) · dizzy · down (on the floor) · up (somebody helps) · bow · gone (Mr. Ashgrove) · apart (Nobody)
//   v = how much he walks, 0..1. Angles: x below 0 lifts an arm forward, z below 0 moves the right arm out.
import * as THREE from 'three';
import {outline} from '../core.js';
import {loadPiece} from '../kit/stairwater.js';
import {glider} from '../tower/bodies.js';
export const IDS=['peg','quick','pinn','goat','bollard','ashgrove','nobody'];
export const readyBodies=(ids=IDS)=>Promise.all(ids.map(id=>loadPiece('ring_'+id).catch(e=>console.warn('ring body',id,e.message))));
const S=Math.sin,C=Math.cos,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=k=>k*k*(3-2*k);
// make(W, state, k, v, t, f, b) fills in the targets {part: [rx,ry,rz, dx,dy,dz]}
function body(id,make,{rate=12,ink=.02,extra}={}){
  const root=new THREE.Group(),man=new THREE.Group();root.add(man);const b={root,man,all:{},t:0,dt:.016,mem:{},parts:null};let glide=null,last=null;
  loadPiece('ring_'+id).then(p=>{const g=p.make();g.traverse(o=>{if(o.name&&o!==g&&!o.isMesh||o.isMesh&&p.info&&o.name)b.all[o.name]??=o;if(o.isMesh){o.castShadow=true;o.frustumCulled=false;o.userData.painted=true;}});man.add(g);extra?.(b);
    // a part that is only an empty holder, or a mesh with children: both are turned the same way
    glide=glider(b.all);outline(g,ink);g.traverse(o=>{if(o.userData.ol){o.userData.painted=true;o.frustumCulled=false;}});b.parts=g;}).catch(e=>console.warn('ring body',id,e.message));
  b.pose=(state,k,v,t,f={})=>{const dt=last===null?.016:cl(t-last,0,.1);last=t;b.dt=dt;b.t=t;if(!glide)return;const W={};const m=make(W,state,k,v,t,f,b)||{};
    const q=1-Math.exp(-dt*(m.man?.rate||rate)),M=m.man||{};man.position.x+=((M.x||0)-man.position.x)*q;man.position.y+=((M.y||0)-man.position.y)*q;man.position.z+=((M.z||0)-man.position.z)*q;man.rotation.x+=((M.rx||0)-man.rotation.x)*q;man.rotation.z+=((M.rz||0)-man.rotation.z)*q;if(M.spin!==undefined)man.rotation.y=M.spin;else man.rotation.y+=((M.ry||0)-man.rotation.y)*q;
    glide(W,m.rate||(state==='hit'?26:state==='wind'?14:rate),dt);b.after?.(state,k,v,t,f,dt);};
  return b;
}
// legs that walk; long = how far they swing
const steps=(W,v,t,w,long,bend=1.5)=>{for(const [n,o] of [['R',0],['L',Math.PI]]){const s=S(t*w+o);W['leg'+n]=[-s*long*v];W['shin'+n]=[Math.max(0,C(t*w+o))*long*bend*v];}};
const down=(W,k=1)=>({man:{rx:-1.42*k,y:.28*k,z:-.35,rate:9},rate:7});
export const BODIES={
  // PEG: pans up like two doors. slap = one pan wide around, clang = both together, flip = a pancake
  peg:()=>body('peg',(W,st,k,v,t,f,b)=>{
    const w=t*9,bob=S(w)*.5*v,m=f.move;steps(W,v,t,9,.5);W.hip=[0,0,S(w)*.05*v];W.torso=[.06+.03*S(t*2.2),0,-S(w)*.07*v];W.head=[-.05,S(t*.8)*.14,S(t*1.1)*.03];
    W.armR=[-.55+.05*S(t*2.2),.35,.1];W.armL=[-.55+.05*S(t*2.2+1),-.35,-.1];W.foreR=[-.55];W.foreL=[-.55];                             // the pans in front of her
    if(st==='wind'){if(m==='slapR'||m==='slapL'){const s=m==='slapR'?1:-1,A=s>0?'R':'L',B=s>0?'L':'R';W.torso=[.05,-s*.85*k,0];W['arm'+A]=[-.9,-s*.3,-s*1.35*k];W['fore'+A]=[-.7*k];W['arm'+B]=[-.7,-s*.2,s*.2];}
      if(m==='clang'){W.torso=[-.22*k,0,0];W.armR=[-1.5,0,-1.35*k];W.armL=[-1.5,0,1.35*k];W.foreR=[-.2];W.foreL=[-.2];W.head=[-.25*k];}
      if(m==='flip'){W.torso=[.28*k,-.3*k,0];W.armR=[.25*k,0,-.1];W.foreR=[-.9];W.head=[.2*k];}}
    if(st==='hit'){if(m==='slapR'||m==='slapL'){const s=m==='slapR'?1:-1,A=s>0?'R':'L';W.torso=[.12,s*1.15,0];W['arm'+A]=[-1.45,s*.7,-s*.2];W['fore'+A]=[-.1];}
      if(m==='clang'){W.torso=[.3,0,S(t*60)*.04];W.armR=[-1.55,.62,.35];W.armL=[-1.55,-.62,-.35];W.foreR=[-.1];W.foreL=[-.1];W.head=[.1,0,S(t*50)*.08];}
      if(m==='flip'){W.torso=[-.2,.2,0];W.armR=[-2.3,0,-.2];W.foreR=[-.2];W.head=[-.3];}}
    if(st==='dizzy'){W.torso=[.1,S(t*3.2)*.25,S(t*4.1)*.2];W.head=[.1,0,S(t*4.1+1)*.4];W.armR=[.1,0,-.35];W.armL=[.1,0,.35];W.foreR=[-.15];W.foreL=[-.15];}
    if(st==='bow'){W.torso=[.55*k,0,0];W.armR=[.2,0,-.8*k];W.armL=[.2,0,.8*k];W.head=[.2*k];}
    if(st==='down'){W.armR=[-.3,0,-1.2];W.armL=[-.3,0,1.2];W.legR=[-.5,0,-.2];W.legL=[-.35,0,.2];return down(W);}
    return {man:{y:Math.abs(bob)*.08,rz:S(w)*.05*v}};}),
  // MR. QUICK never stands still: he has a beat. lunge = the long one on three, spin = a pirouette
  quick:()=>body('quick',(W,st,k,v,t,f,b)=>{
    const beat=f.beat??t*1.8,p=Math.abs(S(beat*Math.PI)),sw=S(beat*Math.PI),m=f.move;steps(W,Math.max(v,.35),beat*Math.PI,1,.55);
    W.torso=[-.06,sw*.18,sw*.06];W.head=[.04,-sw*.18,-sw*.05];W.armR=[-.75,.1,-.25];W.foreR=[-.55];W.armL=[-1.2,0,1.15+sw*.12];W.foreL=[-.3,0,.7];W.tailR=[.12+p*.35];W.tailL=[.12+p*.35];
    if(st==='wind'){if(m==='lunge'){W.torso=[-.2*k,-.75*k,0];W.armR=[.35*k-.6,-.3*k,-.5*k];W.foreR=[-1.35*k];W.armL=[-1.4,0,.3];W.legR=[.45*k];W.shinR=[.5*k];W.legL=[-.5*k];W.shinL=[.35*k];W.head=[.1,.6*k,0];return {man:{y:-.14*k,z:-.3*k}};}
      if(m==='spin'){W.torso=[0,-1.1*k,0];W.armR=[-1.1,0,-.7*k];W.armL=[-1.1,0,.7*k];W.legL=[-1.2*k];W.shinL=[1.5*k];return {man:{y:.1*k}};}}
    if(st==='hit'){if(m==='lunge'){W.torso=[.32,.5,0];W.armR=[-1.62,.1,.1];W.foreR=[.05];W.armL=[.4,0,1.35];W.legR=[-1.15];W.shinR=[.75];W.legL=[.85];W.shinL=[.1];W.tailR=[1.1];W.tailL=[1.1];W.head=[-.2,-.4,0];return {man:{y:-.26}};}
      if(m==='spin'){W.armR=[-1.5,0,-1.2];W.foreR=[-.05];W.armL=[-1.5,0,1.2];W.foreL=[0];W.legL=[-1.45];W.shinL=[1.7];W.tailR=[1.3,0,-.4];W.tailL=[1.3,0,.4];return {man:{y:.12,spin:t*17}};}}
    if(st==='bow'){W.torso=[1.05*k,0,0];W.head=[-.3*k];W.armR=[.3,0,-1.15*k];W.armL=[-1.1*k,-.5*k,0];W.foreL=[-1.2*k];W.legL=[.35*k];W.legR=[-.3*k];W.shinL=[.2*k];}
    if(st==='dizzy'){W.torso=[.15,S(t*3)*.3,S(t*4)*.25];W.head=[.2,0,S(t*4+1)*.45];W.armR=[.15,0,-.3];W.armL=[.1,0,.4];}
    if(st==='down'){W.armR=[-.3,0,-1.3];W.armL=[-2.7,0,.6];W.legR=[-.7];W.shinR=[1.1];W.legL=[.05];return down(W);}
    return {man:{y:p*.09+(v>.3?.02:0)}};},{rate:14,ink:.015}),
  // MISS PINN glides. fan = needles between the fingers, dash = one long running stitch, pull = she pulls the thread tight, poke = the big needle
  pinn:()=>body('pinn',(W,st,k,v,t,f,b)=>{
    const m=f.move,s=S(t*1.6);W.hip=[.10*v,0,s*.02];W.torso=[-.03-.05*v,s*.08,0];W.head=[.05,S(t*.7)*.2,s*.05];W.armR=[-.35+s*.04,0,-.12];W.foreR=[-.25];W.armL=[-.45,0,.15];W.foreL=[-1.05+s*.08,0,-.35];W.spool=[0,0,0];
    if(st==='wind'){if(m==='fan'){W.torso=[-.12*k,.7*k,0];W.armL=[-1.2,0,1.0*k];W.foreL=[-1.6*k,0,.3];W.head=[.05,-.5*k,0];}
      if(m==='dash'){W.torso=[.5*k,0,0];W.hip=[.22*k,0,0];W.armR=[-1.35*k,0,.05];W.foreR=[-.1];W.armL=[.7*k,0,.3];W.head=[-.4*k];}
      if(m==='pull'){W.torso=[-.1*k,0,0];W.armR=[-1.5*k,0,-.5*k];W.armL=[-1.5*k,0,.5*k];W.foreR=[-.4];W.foreL=[-.4];}
      if(m==='poke'){W.torso=[-.1*k,-.6*k,0];W.armR=[.5*k,0,-.3*k];W.foreR=[-1.3*k];}}
    if(st==='hit'){if(m==='fan'){W.torso=[.2,-.75,0];W.armL=[-1.55,-.5,.2];W.foreL=[-.05];}
      if(m==='dash'){W.torso=[.62,0,0];W.hip=[.4,0,0];W.armR=[-1.5,0,.05];W.foreR=[0];W.armL=[1.0,0,.25];W.head=[-.5];}
      if(m==='pull'){W.torso=[.15,0,0];W.armR=[-.2,0,-1.45];W.armL=[-.2,0,1.45];W.foreR=[-.2];W.foreL=[-.2];W.head=[-.1];}
      if(m==='poke'){W.torso=[.25,.45,0];W.armR=[-1.6,0,.1];W.foreR=[.05];}}
    if(st==='dizzy'){W.torso=[.12,S(t*3)*.25,S(t*3.7)*.2];W.head=[.15,0,S(t*3.7+1)*.4];W.armL=[.1,0,.3];W.foreL=[-.2];}
    if(st==='bow'){W.torso=[.35*k,0,0];W.head=[.25*k];W.armL=[-.3,0,.7*k];W.foreL=[-.2];return {man:{y:-.2*k}};}
    if(st==='down'){W.armR=[-.2,0,-1.2];W.armL=[-.2,0,1.2];W.foreL=[-.2];return {man:{rx:-1.35,y:.35,z:-.2,rate:9},rate:7};}
    return {man:{y:.04+S(t*7)*.03*v}};},{ink:.015}),
  // HUMPHREY. charge = head down, straight on; kick = whoever stands behind him
  goat:()=>body('goat',(W,st,k,v,t,f,b)=>{
    const m=f.move,run=st==='hit'&&m==='charge'?1:0,w=t*(run?21:8.5),g=Math.max(v,run),L=run?.95:.5;for(const [n,o] of run?[['fR',0],['fL',.5],['bR',2.8],['bL',3.3]]:[['fR',0],['fL',Math.PI],['bR',Math.PI],['bL',0]])W['leg_'+n]=[-S(w+o)*L*g];
    W.torso=[S(w*.5)*.02];W.neck=[.05+S(t*1.4)*.05,0,0];W.head=[.1,S(t*.6)*.25,0];W.jaw=[st==='idle'||st==='dizzy'?Math.max(0,S(t*7))*.22:.05,0,S(t*3.5)*.08];W.tail=[-.2,0,S(t*(st==='idle'?6:16))*.5];
    if(st==='wind'&&m==='charge'){const paw=S(t*15);W.neck=[1.0*k,0,0];W.head=[.75*k];W.leg_fR=[-.55-.5*paw];W.torso=[.13*k];return {man:{z:-.35*k,y:Math.abs(paw)*.02}};}
    if(run){W.neck=[1.05,0,0];W.head=[.85];W.torso=[S(w)*.13];return {man:{y:Math.abs(S(w*.5))*.16}};}
    if(m==='kick'&&st==='wind'){W.torso=[.35*k];W.neck=[-.5*k];return {man:{y:.08*k}};}
    if(m==='kick'&&st==='hit'){W.torso=[.75];W.leg_bR=[1.9];W.leg_bL=[1.75];W.leg_fR=[-.65];W.leg_fL=[-.6];W.neck=[-.7];return {man:{y:.12}};}
    if(st==='dizzy'){W.neck=[.35,S(t*3)*.35,S(t*3)*.2];W.head=[.2,0,S(t*4)*.5];W.leg_fR=[.1,0,-.28];W.leg_fL=[.1,0,.28];W.leg_bR=[0,0,-.22];W.leg_bL=[0,0,.22];return {man:{rz:S(t*4)*.08}};}
    if(st==='bow'){W.neck=[.8*k];W.head=[.4*k];W.leg_fR=[-1.0*k];W.leg_fL=[-.9*k];return {man:{rx:.22*k,y:-.12*k}};}
    if(st==='down'){for(const n of ['fR','fL','bR','bL'])W['leg_'+n]=[n[0]==='f'?-1.35:1.2];W.neck=[.2];return {man:{y:-.52,rz:.12,rate:9}};}      // he lies down. He's still chewing
    return {man:{y:Math.abs(S(w))*.05*g}};},{ink:.018}),
  // BOLLARD drags what he moored ships to. slam = over the head and down, whirl = around and around, stomp, haul = the chain comes to get you
  bollard:()=>{const b=body('bollard',(W,st,k,v,t,f)=>{
    const m=f.move,w=t*4.6,s=S(w);steps(W,v,t,4.6,.42,1.1);W.torso=[.2+.03*S(t*1.3),-s*.08*v,s*.06*v];W.head=[-.12,S(t*.5)*.2,0];W.armR=[-.1-s*.2*v,0,-.12];W.foreR=[-.25];W.armL=[-.1+s*.2*v,0,.12];W.foreL=[-.35];
    if(st==='wind'){if(m==='slam'){W.torso=[-.32*k,-.25*k,0];W.armR=[-3.0*k,0,-.1];W.foreR=[-.6*k];W.armL=[-2.5*k,0,.15];W.foreL=[-.9*k];W.head=[-.1];}
      if(m==='whirl'){W.torso=[.12,-1.0*k,.12*k];W.armR=[-.7,0,-1.2*k];W.foreR=[-.1];W.armL=[-.5,0,.7*k];}
      if(m==='stomp'){W.torso=[-.15*k];W.legL=[-1.35*k];W.shinL=[1.1*k];W.armR=[-.2,0,-.7*k];W.armL=[-.2,0,.7*k];}
      if(m==='haul'){W.torso=[-.1*k,-.8*k,0];W.armR=[.7*k,0,-.6*k];W.foreR=[-.5];W.armL=[-1.1*k,0,.1];}}
    if(st==='hit'){if(m==='slam'){W.torso=[.85,0,0];W.armR=[-1.15,0,.12];W.foreR=[-.05];W.armL=[-1.05,0,-.1];W.foreL=[-.15];W.head=[-.5];return {man:{y:-.12}};}
      if(m==='whirl'){W.torso=[.05,0,.05];W.armR=[-1.45,0,-1.0];W.foreR=[0];W.armL=[-.8,0,1.1];return {man:{spin:-(f.spin||0)}};}
      if(m==='stomp'){W.torso=[.35];W.legL=[-.15];W.armR=[.2,0,-.9];W.armL=[.2,0,.9];}
      if(m==='haul'){W.torso=[.3,.7,0];W.armR=[-1.6,0,0];W.foreR=[0];W.armL=[.3,0,.5];}}
    if(st==='stuck'){const h=S(t*9);W.torso=[.6+h*.12,0,0];W.armR=[-1.1+h*.1,0,.1];W.armL=[-1.05+h*.1,0,-.1];W.foreR=[-.1];W.foreL=[-.2];W.head=[-.25,0,h*.1];W.legR=[-.35];W.legL=[.25];return {man:{z:-.15+h*.08}};}
    if(st==='dizzy'){W.torso=[.25,S(t*2)*.2,S(t*2.6)*.15];W.head=[.2,0,S(t*2.6+1)*.3];}
    if(st==='bow'){W.torso=[.5*k];W.head=[.25*k];}
    if(st==='down'){W.armR=[-.4,0,-1.2];W.armL=[-.4,0,1.2];return {man:{rx:-1.4,y:.55,z:-.6,rate:7},rate:6};}
    return {man:{y:Math.abs(s)*.06*v}};},{rate:9,ink:.03,extra(b){
      const link=b.all.link,flail=b.all.flail;delete b.all.link;delete b.all.flail;link.removeFromParent();flail.removeFromParent();b.flail=flail;b.links=Array.from({length:22},()=>{const l=link.clone();l.position.set(0,0,0);b.root.add(l);return l;});b.root.add(flail);flail.position.set(-1.4,.2,.8);flail.rotation.set(0,0,0);b.at=new THREE.Vector3(-1.6,.42,.6);outline(flail,.03);
      for(const l of b.links)l.traverse(o=>{if(o.isMesh)o.castShadow=false;});}});
    const hand=new THREE.Vector3(),goal=new THREE.Vector3(),d=new THREE.Vector3(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),A=new THREE.Vector3();
    b.after=(st,k,v,t,f,dt)=>{if(!b.flail)return;b.root.updateMatrixWorld();b.all.foreR.localToWorld(hand.set(-.01,-.47,.38));b.root.worldToLocal(hand);const m=f.move,L=f.reach||0;let fast=6;
      goal.set(-1.75,.42,.15);                                                              // it drags beside him
      if(st==='wind'&&m==='slam'){goal.set(-.3,4.3+.3*k,-1.4*k);fast=9;}if((st==='hit'&&m==='slam')||st==='stuck'){goal.set(-.1,.28,(L||6.2));fast=34;}
      if(m==='whirl'&&(st==='wind'||st==='hit')){const a=st==='hit'?(f.spin||0):-1.2*k,r=st==='hit'?4.5:2.2;goal.set(-C(a)*r,.9+.25*S(a*2),-S(a)*r);fast=st==='hit'?40:10;}
      if(m==='haul'&&st==='wind'){goal.set(-1.6,1.3,-1.9*k);fast=9;}if(m==='haul'&&st==='hit'){goal.set(0,1.1,L||7);fast=22;}
      if(st==='down')goal.set(-2.2,.42,.4);
      b.at.lerp(goal,1-Math.exp(-dt*fast));b.flail.position.copy(b.at);d.copy(hand).sub(b.at);const len=d.length();q.setFromUnitVectors(Y,A.copy(d).normalize());if(st==='idle'||st==='down'||st==='bow'||st==='dizzy')q.setFromAxisAngle(A.set(1,0,0),1.35);b.flail.quaternion.slerp(q,1-Math.exp(-dt*14));
      const top=A.set(0,.7,0).applyQuaternion(b.flail.quaternion).add(b.at);d.copy(hand).sub(top);const D=d.length(),sag=Math.max(0,1.9-D)*.55+(st==='idle'?.25:.05);
      let px=0,py=0,pz=0;b.links.forEach((l,i)=>{const n=b.links.length,u=(i+.5)/n;l.position.set(top.x+d.x*u,Math.max(.08,top.y+d.y*u-sag*4*u*(1-u)),top.z+d.z*u);const e=.02,dy=d.y-sag*4*(1-2*u);l.quaternion.setFromUnitVectors(Y,hand.clone().sub(hand).set(d.x,dy,d.z).normalize());l.rotateY(i%2?Math.PI/2:0);l.scale.setScalar(1);l.scale.y=Math.max(.75,D/n/.15);l.visible=D/n>.05||i%2===0;});};
    return b;},
  // MR. ASHGROVE doesn't walk, he arrives. sweep = the spade wide around, thrust, dig = holes that weren't there
  ashgrove:()=>{const b=body('ashgrove',(W,st,k,v,t,f,b)=>{
    const m=f.move,s=S(t*1.1);W.hip=[.06*v,s*.05,0];W.torso=[.12+.02*s,s*.06,s*.02];W.head=[.12,S(t*.45)*.25,.14*S(t*.33)];W.armR=[-.12,.1,-.36];W.foreR=[.12];W.armL=[-.2,0,.12];W.foreL=[-.9+.05*s,0,-.5];W.lamp=[.1*S(t*2),0,.12*S(t*1.7)];
    if(st==='wind'){if(m==='sweep'){W.torso=[-.1,-1.25*k,.1];W.armR=[-1.1*k,-.5*k,-.9*k];W.foreR=[-.5];W.armL=[-1.2*k,-.6*k,0];W.head=[.1,1.0*k,.35*k];}
      if(m==='thrust'){W.torso=[-.18*k,-.8*k,0];W.armR=[.8*k,0,-.2];W.foreR=[-1.5*k];W.armL=[-1.4*k,0,-.1];W.head=[.1,.7*k,0];}
      if(m==='dig'){W.torso=[-.25*k,0,0];W.armR=[-2.7*k,0,.1];W.foreR=[-.3];W.armL=[-2.4*k,0,-.1];W.head=[-.2*k];}}
    if(st==='hit'){if(m==='sweep'){W.torso=[.2,1.5,-.1];W.armR=[-1.5,.9,.3];W.foreR=[-.05];W.armL=[.2,0,.7];W.head=[.1,-1.0,0];}
      if(m==='thrust'){W.torso=[.42,.6,0];W.armR=[-1.55,.1,.1];W.foreR=[.05];W.armL=[-.5,0,.4];}
      if(m==='dig'){W.torso=[.6,0,0];W.armR=[-.9,0,.15];W.foreR=[-.1];W.armL=[-.9,0,-.1];W.head=[-.2];}}
    if(st==='dizzy'){W.torso=[.25,0,S(t*2.4)*.2];W.head=[.5,0,S(t*2.4+1)*.5];W.armR=[0,0,-.2];W.armL=[0,0,.2];W.foreL=[-.1];}
    if(st==='bow'){W.torso=[.75*k,0,0];W.head=[.2*k];W.armL=[-1.2*k,-.3,-.3];W.foreL=[-1.4*k];}
    if(st==='down'){W.armR=[-1.2,.2,.3];W.armL=[-1.2,-.2,-.3];W.foreR=[-1.6];W.foreL=[-1.6];return {man:{rx:-1.48,y:.35,z:-1.0,rate:5},rate:4};}      // he folds his hands. It isn't his first time
    return {man:{y:.05+.05*s+.02*v}};},{rate:8,ink:.02,extra(b){b.mats=[];}});
    // he goes like a candle: his body gets thin and dark, and the two lights stay a moment longer
    let far=0;b.after=(st,k,v,t,f,dt)=>{far+=((st==='gone'?1:0)-far)*(1-Math.exp(-dt*(st==='gone'?9:12)));const h=Math.max(.001,1-far);b.man.scale.set(h**.5,1-.25*far,h**.5);b.man.visible=far<.97;};return b;},
  // NOBODY. The parts hang in the air a little, and close up before a blow. chop, back = left and right, fall = over the head, apart = he comes to pieces
  nobody:()=>{const PARTS=['head','armR','armL','foreR','foreL','cape'];const b=body('nobody',(W,st,k,v,t,f,b)=>{
    const m=f.move,w=t*5,s=S(t*1.3);steps(W,v,t,5,.5,1.2);const gap=st==='wind'?1-k:st==='hit'?0:1,h=(i,a=.05)=>a*S(t*1.7+i*1.9)*gap;
    W.torso=[.06,S(w)*.05*v,0,0,h(0,.03),0];W.head=[.1,S(t*.6)*.2,h(5,.1),0,.05*gap+h(1),0];W.armR=[-.2-S(w)*.2*v,0,-.12,-.03*gap,h(2),0];W.foreR=[-.25,0,0,0,h(3)-.04*gap,0];W.armL=[-.2+S(w)*.2*v,0,.12,.03*gap,h(4),0];W.foreL=[-.4,0,0,0,h(5)-.04*gap,0];W.cape=[.12+.35*v+.04*s,0,0];
    if(st==='wind'){if(m==='chop'){W.torso=[-.05,-1.0*k,0];W.armR=[-1.3*k,-.5*k,-1.0*k];W.foreR=[-.7*k];W.head=[.05,.8*k,0];}
      if(m==='back'){W.torso=[.1,1.0*k,0];W.armR=[-1.4,1.0*k,.6*k];W.foreR=[-.6*k];W.head=[.05,-.8*k,0];}
      if(m==='fall'){W.torso=[-.35*k,0,0];W.armR=[-3.0*k,0,.15];W.foreR=[-.35*k];W.armL=[-2.8*k,0,-.2];W.foreL=[-.5*k];W.head=[-.3*k];W.cape=[-.2];}
      if(m==='tide'){W.torso=[-.1,0,0];W.armR=[-1.2*k,.5*k,.2];W.armL=[-1.2*k,-.5*k,-.2];W.foreR=[-.8*k];W.foreL=[-.8*k];return {man:{y:.35*k}};}}
    if(st==='hit'){if(m==='chop'){W.torso=[.2,1.1,0];W.armR=[-1.5,.8,.2];W.foreR=[0];W.cape=[.9];}
      if(m==='back'){W.torso=[.2,-1.1,0];W.armR=[-1.5,-.6,-.9];W.foreR=[0];W.cape=[.9];}
      if(m==='fall'){W.torso=[.7,0,0];W.armR=[-1.0,0,.12];W.foreR=[0];W.armL=[-1.0,0,-.1];W.head=[-.4];W.cape=[1.2];return {man:{y:-.08}};}
      if(m==='tide'){W.torso=[.55];W.armR=[-.5,0,-.5];W.armL=[-.5,0,.5];W.head=[-.3];return {man:{y:-.1}};}}
    if(st==='apart'){const q=ease(cl(k*2.2))*(1-ease(cl((k-.72)/.28)));const O={torso:[0,.5,0],head:[.1,1.5,.4],armR:[-1.7,.3,.7],armL:[1.7,.6,-.4],foreR:[-.9,.7,1.0],foreL:[1.0,-.2,1.1],legR:[-1.2,.8,-1.0],legL:[1.3,.5,-1.1],shinR:[-.6,.5,-.6],shinL:[.5,1.0,-.7],cape:[0,.8,-1.3]};for(const n in O){const [x,y,z]=O[n];W[n]=[S(t*2+x)*q*1.4,S(t*1.6+y*3)*q*1.8,S(t*1.9+z)*q*1.4,x*q,y*q+S(t*3+x*2)*.12*q,z*q];}return {rate:11,man:{spin:t*2.4*q}};}
    if(st==='dizzy'){W.torso=[.2,0,S(t*2.6)*.12];W.head=[.4,S(t*5)*1.2,.4,0,.12,0];W.armR=[0,0,-.1,0,-.08,0];W.armL=[0,0,.1,0,-.08,0];}
    if(st==='bow'){W.torso=[.5*k];W.head=[.3*k,0,0,0,-.05,.2*k];}
    if(st==='down'){for(const [n,x,y,z,r] of [['torso',0,-1.2,.1,1.35],['armR',-.5,-.3,.6,1.1],['armL',.6,-.35,.5,.6],['foreR',-.4,-.2,.3,.9],['foreL',.5,-.1,.4,1.2],['head',.6,-.5,1.1,1.0],['legR',-.4,-.85,.3,-1.4],['legL',.3,-.85,.5,-1.3],['cape',0,-.4,0,-.3]])W[n]=[r,x*1.2,x*.8,x,y,z];return {rate:9};}      // he falls to pieces. All of them hum
    return {man:{y:Math.abs(S(w))*.05*v}};},{rate:9,ink:.025});return b;},
};
