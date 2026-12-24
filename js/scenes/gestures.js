// SMALL MOVES for story scenes, laid over whatever the body is doing: heads that nod and look, hands that reach, a flinch.
// The faces have no mouths that move (no bones, no face shapes in the models), so the whole body has to do the talking.
//   const g=createGestures()
//   g.do(body, 'reach', {at:()=>Vector3|null, hold})    a move (MOVES below); hold:true = stays until the next one or g.drop(body)
//                                                       a hand that is holding something (a pole, a sword) stays still and the other one moves
//   g.look(body, ()=>Vector3|null)                      the head follows something; null = straight ahead again
//   g.talk(body, on)                                    the little nods and hand moves of somebody who is speaking
//   g.update(dt)                                        after the clips have moved the bodies
// k = how far a move is in (0 to 1). Every number is a feeling: change it and look.
import * as THREE from 'three';
const V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion(),a=V(),b=V(),c=V(),d=V(),q=Q(),p=Q(),r=Q(),ONE=Q(),UP=new THREE.Vector3(0,1,0);
const hump=t=>Math.sin(Math.PI*Math.min(1,Math.max(0,t)));                        // up and down again
const wave=(t,n)=>Math.sin(t*Math.PI*2*n)*hump(t);
// sec = how long; head [turn, down, tilt] in degrees; back = degrees the chest leans; arm(s): where a hand goes, as [right, up, forward] from the shoulder
export const MOVES={
  nod:{sec:.95,head:t=>[0,wave(t,2)*11+hump(t)*5,0]},
  shake:{sec:1.15,head:t=>[wave(t,2)*21,hump(t)*4,0]},
  down:{sec:2.6,head:t=>[0,15*hold(t),0],back:t=>4*hold(t)},                     // looks at the ground
  up:{sec:2.6,head:t=>[0,-24*hold(t),0],back:t=>-4*hold(t)},                     // looks at the sky
  away:{sec:2.6,head:t=>[-46*hold(t),9*hold(t),0]},                              // can't look at you
  flinch:{sec:.8,head:t=>[14*snap(t),9*snap(t),6*snap(t)],back:t=>-13*snap(t),right:t=>[[.28,-.1,.3],snap(t)],left:t=>[[-.28,-.1,.3],snap(t)]},
  reach:{sec:1.8,back:t=>7*hold(t),right:t=>[null,hold(t)]},                     // toward `at`
  point:{sec:1.8,right:t=>[null,hold(t)]},
  offer:{sec:2.2,back:t=>4*hold(t),right:t=>[[.05,-.42,.62],hold(t)],left:t=>[[-.05,-.42,.62],hold(t)]},   // holds something out with both hands
  shrug:{sec:1.1,head:t=>[0,-3*hump(t),9*hump(t)],right:t=>[[.42,-.62,.24],hump(t)],left:t=>[[-.42,-.62,.24],hump(t)]},
  wave:{sec:1.7,right:t=>[[.3+Math.sin(t*24)*.13,.5,.12],hold(t)]},
  tired:{sec:3,head:t=>[0,17*hold(t),5*hold(t)],back:t=>12*hold(t)}
};
function hold(t){return Math.min(1,Math.max(0,t)/.22,Math.max(0,1-t)/.26)**1.2;}
function snap(t){return t<.12?t/.12:Math.max(0,1-(t-.12)/.88)**1.7;}
const NAMES={head:['Head','head'],neck:['Neck','neck'],chest:['Spine2','Spine02','chest'],rArm:['RightArm','armR','upperarmr'],rFore:['RightForeArm','foreR','lowerarmr'],rHand:['RightHand','handR'],lArm:['LeftArm','armL','upperarml'],lFore:['LeftForeArm','foreL','lowerarml'],lHand:['LeftHand','handL']};
function bonesOf(body){const u=body.userData;if(u.sceneBones?.head?.parent)return u.sceneBones;const o={};for(const [k,l] of Object.entries(NAMES))for(const n of l)o[k]??=body.getObjectByName('mixamorig'+n)||body.getObjectByName('mixamorig:'+n)||body.getObjectByName(n);return u.sceneBones=o;}

// Is there something in this hand? Things hang on the hand bone and are not bones themselves.
const full=h=>{let f=false;for(const c of h?.children||[])c.traverseVisible(o=>{if(o.isMesh&&!o.isSkinnedMesh)f=true;});return f;};
export function createGestures(){
  const all=new Map();
  const of=body=>{let s=all.get(body);if(!s)all.set(body,s={move:null,t:0,look:null,turn:0,tip:0,on:false,talk:0,beat:Math.random()*9,mine:new Map()});return s;};
  // A clip leaves a bone alone while its value stays the same. Then our turn is still in it: take it back first (as in js/land/people.js).
  function fresh(s,bone){const m=s.mine.get(bone);if(m&&bone.quaternion.equals(m.to))bone.quaternion.copy(m.from);if(!m)s.mine.set(bone,{from:bone.quaternion.clone(),to:Q().set(9,9,9,9)});else m.from.copy(bone.quaternion);}
  const kept=(s,bone)=>{s.mine.get(bone).to.copy(bone.quaternion);bone.updateMatrixWorld(true);};
  function turn(bone,world){bone.parent.getWorldQuaternion(p);bone.quaternion.premultiply(r.copy(p).invert().multiply(world).multiply(p));}      // a turn as seen from outside
  function lean(s,bone,right,deg){if(!bone||Math.abs(deg)<.05)return;fresh(s,bone);turn(bone,q.setFromAxisAngle(right,deg*Math.PI/180));kept(s,bone);}
  // upper and lower arm so that the hand comes to `to`; k = how much of it
  function arm(s,B,side,to,k,right,fwd){
    const up=B[side+'Arm'],lo=B[side+'Fore'],ha=B[side+'Hand'];if(!up||!lo||!ha||k<.01)return;
    fresh(s,up);fresh(s,lo);up.updateMatrixWorld(true);up.getWorldPosition(a);lo.getWorldPosition(b);ha.getWorldPosition(c);
    const u=a.distanceTo(b),l=b.distanceTo(c),far=Math.min(a.distanceTo(to),(u+l)*.97),dir=d.copy(to).sub(a).normalize(),in1=Math.acos(THREE.MathUtils.clamp((u*u+far*far-l*l)/(2*u*far||1),-1,1));
    const out=V().copy(right).multiplyScalar(side==='r'?1:-1).multiplyScalar(dir.y>.3?1.4:.5).addScaledVector(UP,-1).addScaledVector(fwd,-.25),axis=V().crossVectors(dir,out).normalize();   // the elbow hangs down and out
    const elbow=V().copy(dir).applyAxisAngle(axis,in1).multiplyScalar(u).add(a),hand=V().copy(dir).multiplyScalar(far).add(a);
    turn(up,q.setFromUnitVectors(V().copy(b).sub(a).normalize(),V().copy(elbow).sub(a).normalize()).slerp(ONE,1-k));kept(s,up);
    lo.getWorldPosition(b);ha.getWorldPosition(c);turn(lo,q.setFromUnitVectors(V().copy(c).sub(b).normalize(),V().copy(hand).sub(b).normalize()).slerp(ONE,1-k));kept(s,lo);
  }
  const g={
    do(body,name,o={}){const m=MOVES[name];if(!m||!body)return 0;const s=of(body);Object.assign(s,{move:m,t:0,at:o.at||null,other:full(bonesOf(body).rHand),stay:!!o.hold,sec:o.seconds||m.sec});return s.sec;},
    drop(body){const s=all.get(body);if(s)s.stay=false;},look(body,at){of(body).look=at;},talk(body,on){if(body){const s=of(body);s.on=on;if(on)s.busy=full(bonesOf(body).rHand);}},
    update(dt){for(const [body,s] of all){
      if(!body.parent){all.delete(body);continue;}const B=bonesOf(body);if(!B.head)continue;
      let t=0,m=s.move;if(m){s.t+=dt/s.sec;if(s.stay&&s.t>.5)s.t=.5;t=s.t;if(t>=1)m=s.move=null;}
      s.talk+=((s.on?1:0)-s.talk)*(1-Math.exp(-dt*7));s.beat+=dt;body.updateWorldMatrix(true,true);
      body.getWorldQuaternion(p);const right=V().set(1,0,0).applyQuaternion(p),fwd=V().set(0,0,1).applyQuaternion(p),size=body.getWorldScale(V()).y||1;right.multiplyScalar(-1);   // models look along +z: their right is -x
      const n=s.beat,k=s.talk,[ty,tx,tz]=m?.head?.(t)||[0,0,0];
      let turnTo=0,tipTo=0;const at=s.look?.();if(at){B.head.getWorldPosition(a);b.copy(at).sub(a);const f=b.dot(fwd),x=-b.dot(right);turnTo=THREE.MathUtils.clamp(Math.atan2(x,f)*180/Math.PI,-62,62);if(f<-.3*b.length())turnTo*=.5;tipTo=THREE.MathUtils.clamp(-Math.atan2(b.y,Math.hypot(f,x))*180/Math.PI,-28,28);}
      const e=1-Math.exp(-dt*5);s.turn+=(turnTo-s.turn)*e;s.tip+=(tipTo-s.tip)*e;
      const yaw=s.turn+ty+k*Math.sin(n*1.7)*3,tip=s.tip+tx+k*(Math.sin(n*6.1)*2.2+Math.max(0,Math.sin(n*2.3))*3.4),tilt=tz+k*Math.sin(n*1.1+1)*2.6,ax=V().copy(right).multiplyScalar(-1);
      lean(s,B.chest,ax,(m?.back?.(t)||0)+k*Math.sin(n*1.3)*1.1);
      for(const [bone,part] of [[B.neck,.4],[B.head,B.neck?.6:1]])if(bone&&Math.abs(yaw)+Math.abs(tip)+Math.abs(tilt)>.05){fresh(s,bone);turn(bone,q.setFromAxisAngle(UP,yaw*part*Math.PI/180));turn(bone,q.setFromAxisAngle(ax,tip*part*Math.PI/180));turn(bone,q.setFromAxisAngle(fwd,tilt*part*Math.PI/180));kept(s,bone);}
      for(const [side,key] of [['r','right'],['l','left']]){
        let want=m?.[key]?.(t);if(m&&s.other){want=side==='r'?null:m.right?.(t);if(want?.[0])want=[[-want[0][0],want[0][1],want[0][2]],want[1]];}const B1=B[side+'Arm'];if(!B1)continue;B1.getWorldPosition(a);const sh=V().copy(a);
        if(want){const [o,kk]=want,to=o?V().copy(sh).addScaledVector(right,o[0]*size).addScaledVector(UP,o[1]*size).addScaledVector(fwd,o[2]*size):s.at?.();if(to)arm(s,B,side,to,kk,right,fwd);}
        else if(k>.02&&side===(s.busy?'l':'r')){const lift=Math.max(0,Math.sin(n*.9))**2*k;arm(s,B,side,V().copy(sh).addScaledVector(right,(.2+Math.sin(n*2.1)*.07)*size*(side==='r'?1:-1)).addScaledVector(UP,(-.36+Math.sin(n*3.3)*.05)*size).addScaledVector(fwd,.36*size),lift*.8,right,fwd);}
      }
    }},
    clear(){for(const s of all.values())for(const [bone,m] of s.mine)if(bone.quaternion.equals(m.to))bone.quaternion.copy(m.from);all.clear();},
    get size(){return all.size;}
  };
  return g;
}
