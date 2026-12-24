// THE PEOPLE OF A LAND: a body for everyone in js/data/people/, dressed (js/data/people/redmoonDress.js, js/land/wear.js), breathing at their
// own pace, walking with a real walk, sitting, kneeling. Looks only: who stands where, who is there and who turns to whom is decided by
// js/quests/world.js, which moves `root`.
//   const folk=createPeople({scene, people, dress, know(when), near:45});
//   folk.list                       [{id, root, walk(on), as(pose|null)}]     hand each root to quests.body(id, root, {walk})
//   folk.update(dt, x, z)           once a frame; only people within `near` meters of (x, z) are drawn and moved
//   folk.fighter(id)                the same body for a fight: {root, play('run'|'idle'|'attack'), ...}
import * as THREE from 'three';
import {MODELS,needModel,spawnModel} from '../models.js';
import {dyeMap,dyeReady,lookMaterial,markHead} from '../looks/dye.js';
import {idleArms} from '../looks/idleArms.js';
import {camera,outline,toonOf} from '../core.js';
import {loadPiece} from '../kit/stairwater.js';
import {lightBody} from '../kit/lightBody.js';
import {BESIDE,PIECES,SEATS,sculpt} from './wear.js';

// ---- everyone can walk: the Warrior's walk, turned to fit the bones of another body ----
const walks=new Map();
function walkOf(key){
  const def=MODELS[key];if(def.clips.walking||def.clips.walk)return def.clips.walking||def.clips.walk;
  if(walks.has(key))return walks.get(key);
  const src=MODELS.heroWarrior;if(!src?.ready)return null;const from=src.clips.walking,clip=from.clone();clip.name='walking';
  const pre=new THREE.Quaternion(),q=new THREE.Quaternion();
  clip.tracks=clip.tracks.filter(t=>t.name.endsWith('.quaternion')&&def.scene.getObjectByName(t.name.slice(0,-11))&&!/Hand|Head|Neck/.test(t.name));
  for(const t of clip.tracks){const n=t.name.slice(0,-11),a=src.scene.getObjectByName(n),b=def.scene.getObjectByName(n);t.values=t.values.slice();if(!a||!b)continue;
    pre.copy(b.quaternion).multiply(a.quaternion.clone().invert());const v=t.values;for(let i=0;i<v.length;i+=4){q.fromArray(v,i).premultiply(pre);q.toArray(v,i);}}
  walks.set(key,clip);return clip;
}
const SHORT={UpLeg:'leg1',Leg:'leg2',Foot:'foot'};                       // the newer sea folk name their bones differently
const bone=(o,n)=>{const m=/^(Left|Right)(UpLeg|Leg|Foot)$/.exec(n);return o.getObjectByName('mixamorig'+n)||o.getObjectByName(n)||(m?o.getObjectByName(SHORT[m[2]]+m[1][0]):n==='Hips'?o.getObjectByName('hips'):null);};
const SPOTS={head:['Head','head'],chest:['Spine2','Spine02','chest'],hips:['Hips','hips'],handR:['RightHand','handR'],handL:['LeftHand','handL'],eyes:['eyeR']};
// How big the head of a body is, hair included, from the bottom of the skull, in the resting pose: hats and glasses are fitted to it.
const skulls=new Map(),MADE_FOR={w:.17,top:.3,front:.185,back:.2};
function skull(body,key){
  if(skulls.has(key))return skulls.get(key);const b=bone(body,'Head')||bone(body,'head'),at=b.getWorldPosition(new THREE.Vector3()),v=new THREE.Vector3(),X=[],Y=[],F=[],K=[];
  body.traverse(o=>{if(!o.isSkinnedMesh||o.userData.ol)return;const n=o.skeleton.bones.indexOf(b),I=o.geometry.attributes.skinIndex,S=o.geometry.attributes.skinWeight,P=o.geometry.attributes.position;if(n<0)return;
    for(let i=0;i<P.count;i++){let w=0;for(let k=0;k<4;k++)if(I.getComponent(i,k)===n)w+=S.getComponent(i,k);if(w<.6)continue;o.getVertexPosition(i,v).applyMatrix4(o.matrixWorld).sub(at);X.push(Math.abs(v.x));Y.push(v.y);(v.y<.16*1.2?F:K).push(v.z);}});
  const most=(l,p)=>l.sort((a,b)=>a-b)[Math.floor((l.length-1)*p)]??0,r=X.length>30?{w:most(X,.9),top:most(Y,.93),front:most(F,.95),back:-most(K,.04),W:most(X,.985)+.012,T:most(Y,.985)+.03,F:most([...F,...K],.97)+.01,B:-most([...F,...K],.02)+.012}:{...MADE_FOR,W:.18,T:.32,F:.19,B:.2};
  skulls.set(key,r);return r;
}
const NEAR_EYE=11;   // meters from the camera
const V=new THREE.Vector3(),W=new THREE.Vector3(),Q=new THREE.Quaternion(),PQ=new THREE.Quaternion(),AX=new THREE.Vector3();

// ---- poses, laid over a clip: legs bent, seat lowered ----
// The mixer leaves a bone alone when its value hasn't changed since the last frame. Such a bone still has our bend in it, and bending it
// again and again tears a sitting person apart. So: still exactly as we left it = start again from how it was before.
function bend(b,deg){if(!b)return;const u=b.userData.bend??={from:new THREE.Quaternion(),to:new THREE.Quaternion(9,9,9,9)};if(b.quaternion.equals(u.to))b.quaternion.copy(u.from);u.from.copy(b.quaternion);
  b.parent.getWorldQuaternion(PQ);Q.setFromAxisAngle(AX,deg*Math.PI/180);b.quaternion.premultiply(PQ.clone().invert().multiply(Q).multiply(PQ));u.to.copy(b.quaternion);b.updateMatrixWorld(true);}
// b = the body, up = the thing whose height the seat is measured in, k = 0 (as it was) to 1, y = height of the seat
export function settle(b,root,n,k,y,s){
  const L=['Left','Right'].map(x=>['UpLeg','Leg','Foot'].map(z=>bone(b,x+z)));
  root.updateMatrixWorld(true);AX.set(1,0,0).applyQuaternion(root.getWorldQuaternion(Q));
  const hip=bone(b,'Hips'),high=hip?(hip.getWorldPosition(V).y-b.getWorldPosition(W).y)/s:.95;
  if(n==='sit'){for(const [i,[u,l,f]] of L.entries()){bend(u,(-78-i*6)*k);bend(l,(74+i*12)*k);bend(f,4*k);}b.position.y=k*(y/s+.11-high);}
  if(n==='floor'){for(const [i,[u,l]] of L.entries()){bend(u,(-84-i*5)*k);bend(l,(6+i*34)*k);}b.position.y=k*(.12-high);}
  if(n==='kneel'){bend(L[0][0],-88*k);bend(L[0][1],92*k);bend(L[1][0],-4*k);bend(L[1][1],96*k);bend(L[1][2],34*k);bend(bone(b,'Spine1')||bone(b,'Spine01'),14*k);b.position.y=k*(.47-high);}
  if(n==='lie'){b.rotation.x=-Math.PI/2*k;b.position.y=k*(y/s+.12);b.position.z=k*.85;}else b.position.z=0;
}
// The hero himself on one knee or on the floor, after his own model has moved this frame. pose = null: he gets up.
const heroPose={k:0,n:null};
export function posed(player,pose,dt,y=0){
  if(pose){heroPose.n=pose;heroPose.y=y;}heroPose.k+=((pose?1:0)-heroPose.k)*(1-Math.exp(-dt*(pose?9:5)));if(heroPose.k<.01){if(heroPose.b){heroPose.b.position.y=heroPose.b.position.z=0;heroPose.b=null;}return;}
  let b=null;player.traverse(o=>{if(!b&&o.userData?.modelKey&&o.visible)b=o;});if(!b)return;heroPose.b=b;settle(b,player,heroPose.n,heroPose.k,heroPose.y||0,1);
}
export function createPeople({scene,people,dress={},know=()=>true,near=45,hidden=()=>false}){
  const list=[],props=new THREE.Group();props.name='seats';scene.add(props);
  people.forEach((p,i)=>{if(p.look?.model||BODIES[dress[p.id]?.body])list.push(make(p,dress[p.id]||{},i));});

  function make(p,d,i){
    const root=new THREE.Group(),skin=new THREE.Group(),roll=n=>{const x=Math.sin((i+1)*12.9898+n*78.233)*43758.5453;return x-Math.floor(x);};
    root.name='person:'+p.id;root.add(skin);root.position.set(p.at[0],0,p.at[1]);skin.visible=false;scene.add(root);
    const s=p.look.scale||1,[tall,wide,head]=d.build||[1,1,1];skin.scale.set(s*wide,s*tall,s*wide);
    const me={id:p.id,person:p,root,skin,mdl:null,made:null,on:false,w:0,t:roll(1)*30,pace:(d.idle||1)*(.9+.2*roll(2)),pose:null,force:null,seats:null,
      walk(on){me.on=on;},as(pose){me.force=pose;},
      build(){
        if(me.mdl||me.made)return;
        if(d.body){me.made=BODIES[d.body](p,d);skin.add(me.made.root);return;}
        const key=d.model||FOLK[p.look.model]||p.look.model,def=MODELS[key];needModel(key);
        if(!def?.ready||def.failed||!MODELS.heroWarrior.ready)return;const human=!!dyeLook(p.look);if(human&&!dyeReady(key))return;
        if(human)markHead(def);const mdl=spawnModel(key);if(!mdl)return;
        if(human){const map=dyeMap(key),look=dyeLook(p.look,key);mdl.body.traverse(o=>{if(o.isMesh&&!o.userData.ol)o.castShadow=true;if(o.isSkinnedMesh&&!o.userData.ol)o.material=lookMaterial(o.material,look,map);});}
        const acts=mdl.acts;acts.walking??=(c=>c&&mdl.mixer.clipAction(c))(walkOf(key));
        me.idle=acts.idle||null;me.step=acts.walking||acts.run;
        for(const a of new Set(Object.values(acts)))if(a!==me.idle&&a!==me.step)a.stop();
        for(const a of [me.idle,me.step])if(a){a.enabled=true;a.play();a.time=roll(3)*a.getClip().duration;}
        me.idle?.setEffectiveWeight(1);me.step?.setEffectiveWeight(me.idle?0:1);if(!me.idle&&me.step){me.step.paused=true;me.step.time=.02;}
        me.mdl=mdl;skin.add(mdl.body);me.light=lightBody(mdl.body,key);const top=bone(mdl.body,'Head')||bone(mdl.body,'head');me.top=top;me.head=head;
        wear(me,d);
      }};
    return me;
  }
  // What is worn is laid on in the resting pose; what is held, once the hands hang where they belong. Then each piece goes with its bone.
  function wear(me,d){
    const {skin,mdl,root}=me,keep=[root.position.clone(),root.rotation.y,skin.scale.clone()],key=mdl.body.userData.modelKey,size=(MODELS[key].height||1.85)/1.85,todo=[];
    root.position.set(0,0,0);root.rotation.y=0;skin.scale.set(1,1,1);root.updateMatrixWorld(true);
    for(const w of d.wear||[]){const [name,...c]=[].concat(w);for(const x of PIECES[name](...c))todo.push({...x,name});}
    const put=held=>{for(const {on,mesh,face} of todo){if(on.startsWith('hand')!==held)continue;
      let b=null;for(const n of SPOTS[on])b??=bone(mdl.body,n);if(!b)continue;b.getWorldPosition(V);mesh.scale.setScalar(size);if(on==='eyes'){const e=bone(mdl.body,'eyeL');if(e)V.lerp(e.getWorldPosition(W),.5);}if(b.name==='chest'){V.y+=.17;mesh.scale.multiplyScalar(1.3);}
      if(held){const f=bone(mdl.body,on==='handR'?'RightHandMiddle1':'LeftHandMiddle1');if(f)V.lerp(f.getWorldPosition(W),.75);}
      if(on==='head'){const h=skull(mdl.body,key),k=h.w/MADE_FOR.w;if(face){mesh.scale.set(k,k,k);V.z+=h.front-MADE_FOR.front*k+.012+Math.max(0,k-1)*.07;V.y+=(h.top-MADE_FOR.top*k)*.35;}else{const n=h.W/MADE_FOR.w,l=(h.F+h.B)/(MADE_FOR.front+MADE_FOR.back),u=(n+l)/2;mesh.scale.set(n,u,l);V.z+=(h.F-h.B)/2;V.y+=h.T-MADE_FOR.top*u-Math.max(0,h.T-.28)*.75;}}
      mesh.position.copy(V);root.add(mesh);mesh.updateMatrixWorld(true);b.attach(mesh);}};
    put(false);mdl.mixer.update(.001);if(MODELS[key]?.idleArms)idleArms(mdl.body,1);root.updateMatrixWorld(true);put(true);
    if(d.seat){me.seats=SEATS[d.seat]();props.add(me.seats);}if(d.beside){me.near=BESIDE[d.beside]();props.add(me.near);}
    root.position.copy(keep[0]);root.rotation.y=keep[1];skin.scale.copy(keep[2]);root.updateMatrixWorld(true);
  }
  function pose(me,d,dt){
    const st=me.root.userData.stand;let want=me.force?{pose:me.force}:null;if(!want&&!me.on)want=st?.home?st.pose?st:null:(d.poses||[]).find(x=>!x.when||know(x.when))||null;
    const k=me.sit=(me.sit||0)+((want?1:0)-(me.sit||0))*(1-Math.exp(-dt*(dt>.5?99:5)));if(want)me.pose=want;const b=me.mdl.body;
    if(k<.01){b.position.y=0;b.rotation.x=0;return;}
    settle(b,me.root,me.pose.pose,k,me.pose.y||0,me.skin.scale.y);
  }
  // A child has a bigger head, a big man a smaller one.
  function update(dt,x,z){const eye=camera.position,close=NEAR_EYE*camera.zoom;
    for(const me of list){
      const d=dress[me.id]||{},p=me.root.position,far=Math.hypot(p.x-x,p.z-z),show=me.root.visible&&!hidden(me.id)&&far<near;
      if(far<near+14&&me.root.visible)me.build();
      me.skin.visible=show;const still=me.root.visible&&far<near+8&&!me.on;
      if(me.seats){const st=me.root.userData.stand;me.seats.visible=me.root.visible&&far<near+8&&(!st?.home||st.seat);if(still){const f=me.person.face||0;me.seats.position.set(p.x-Math.sin(f)*.24,0,p.z-Math.cos(f)*.24);me.seats.rotation.y=f;}}
      if(me.near){me.near.visible=me.root.visible&&far<near+8;if(still&&!me.nearAt){me.nearAt=true;me.near.position.copy(p);me.near.rotation.y=me.person.face||0;}}
      if(!show)continue;
      me.light?.(Math.hypot(p.x-eye.x,p.z-eye.z,eye.y-1)>close);   // a face that fills the picture gets its full body
      if(me.made){me.made.update?.(dt,x-p.x,z-p.z,me);continue;}if(!me.mdl)continue;
      me.w+=((me.on?1:0)-me.w)*(1-Math.exp(-dt*8));
      if(me.idle){me.idle.setEffectiveWeight(1-me.w);me.idle.timeScale=me.pace;}
      if(me.step){if(me.idle)me.step.setEffectiveWeight(me.w);else me.step.paused=me.w<.1;me.step.timeScale=(me.speed||2.3)/2/(me.skin.scale.y||1);}
      if(me.swing){me.swing.t-=dt;if(me.swing.t<=0){me.swing.act.stop();me.swing=null;}}
      me.mdl.mixer.update(dt);
      if(MODELS[me.mdl.body.userData.modelKey]?.idleArms)idleArms(me.mdl.body,1-me.w);
      if(me.top&&me.head!==1)me.top.scale.setScalar(me.head);
      pose(me,d,dt);
    }
  }
  const by=new Map(list.map(m=>[m.id,m]));
  // SPEED: one body of every kind that lives here, for the loading screen (js/game/warmFight.js): their paints and pictures used to be
  // built in the picture in which you first came near somebody.
  const kinds=new Map();for(const p of people){const d=dress[p.id]||{},key=d.model||FOLK[p.look?.model]||p.look?.model;if(key&&!d.body&&MODELS[key]&&!kinds.has(key))kinds.set(key,p);}
  const there=(key,p)=>{needModel(key);const m=MODELS[key];return m.failed||m.ready&&(!dyeLook(p.look)||dyeReady(key));};
  return {list,update,get:id=>by.get(id),props,
    waiting:()=>[...kinds].filter(([k,p])=>!there(k,p)).length>0,
    warm:()=>[...kinds].map(([key,p])=>{const human=!!dyeLook(p.look),mdl=spawnModel(key);if(!mdl)return null;if(human){markHead(MODELS[key]);const map=dyeMap(key),look=dyeLook(p.look,key);mdl.body.traverse(o=>{if(o.isMesh&&!o.userData.ol)o.castShadow=true;if(o.isSkinnedMesh&&!o.userData.ol)o.material=lookMaterial(o.material,look,map);});}return mdl.body;}).filter(Boolean),
    // The body as somebody to fight: it swings, and it can go down on one knee.
    fighter(id){const me=by.get(id);if(!me)return null;return {me,root:me.root,run(on,speed){me.on=on;me.speed=speed;},as:n=>me.as(n),
      swing(sec=.8){const a=me.mdl?.acts.slash||me.mdl?.acts.attack;if(!a)return;a.reset();a.setLoop(THREE.LoopOnce);a.clampWhenFinished=true;a.timeScale=a.getClip().duration/sec;a.setEffectiveWeight(1.6);a.play();me.swing={act:a,t:sec};}};},
    dispose(){for(const m of list)m.root.removeFromParent();props.removeFromParent();}};
}
// The old Sailor and the old crab wear their newer bodies.
const FOLK={sailor:MODELS.drownedSailor?'drownedSailor':'sailor',skeleton:MODELS.rattlingSkeleton?'rattlingSkeleton':'skeleton',crimsonCrab:MODELS.barrelCrab?'barrelCrab':'crimsonCrab'};
// The shirt is the big thing one sees on the plain man, so his main color goes there.
const dyeLook=(look,key)=>look.dye&&{hair:look.hair,dye:key==='heroM'?{main:look.dye.trim==='bark'?'bark':'slate',trim:look.dye.main,metal:look.dye.metal}:look.dye};

// ---------- people who are not made of a hero's body ----------
export const BODIES={
  // Seventeen's own body (tools/atelier/redmoon): it is fetched when somebody comes near; until then the one below
  seventeen(p,d){
    const root=new THREE.Group(),stand=BODIES.brassMan();root.add(stand.root);let mix=null,acts={},now=null;
    loadPiece('seventeen').then(k=>{const o=k.make();root.remove(stand.root);root.add(o);o.traverse(x=>{x.castShadow=true;x.frustumCulled=false;});mix=new THREE.AnimationMixer(o);for(const c of k.clips)acts[c.name]=mix.clipAction(c);}).catch(e=>console.warn('Seventeen',e.message));
    const play=n=>{if(now===n||!acts[n])return;const a=acts[n];a.reset().fadeIn(.35).play();acts[now]?.fadeOut(.35);now=n;};
    return {root,update(dt,dx,dz,me){if(!mix)return stand.update(dt);const s=me.root.userData.stand;root.position.y=s?.pose==='still'?s.y-.4:0;play(me.force||(me.on?'walk':s?.pose==='still'?'strike':s?.pose||(Math.hypot(dx,dz)<5?'idle':'work')));mix.update(dt);}};
  },
  // Seventeen: a brass man, everything on him replaced at least once. A drum for a chest, one hand copper, one hand tin, a doorbell for an ear.
  brassMan(){
    const B='#d99a2e',D='#8a5418',CU='#c8643a',TIN='#aebac6',root=new THREE.Group(),part={};
    const add=(name,y,draw,x=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.add(sculpt(draw,{ink:.014}));root.add(g);return part[name]=g;};
    add('body',1.0,(put,line)=>{put('rod',B,[0,.22,0],[.29,.5,.25]);put('ring',D,[0,.46,0],[.27,.235,.3],[Math.PI/2,0,0]);put('ring',D,[0,-.02,0],[.27,.235,.3],[Math.PI/2,0,0]);put('half',B,[0,.46,0],[.27,.12,.23]);put('rod','#5e3b14',[0,.24,.235],[.13,.05,.13],[Math.PI/2,0,0]);
      put('rod','+#ffbe57',[0,.24,.247],[.1,.05,.1],[Math.PI/2,0,0]);for(let i=0;i<5;i++)line(D,[[-.09+i*.045,.33,.285],[-.09+i*.045,.15,.285]],.006,false);put('box',TIN,[.17,.4,.2],[.13,.1,.02],[0,.55,0]);for(const [x,y] of [[.13,.43],[.2,.37]])put('ball',D,[x,y,.228-.02*(x>.15)],.011);put('box',CU,[-.18,.05,.185],[.11,.13,.02],[0,-.6,0]);put('ball',D,[0,-.08,0],[.2,.13,.18]);});
    add('head',1.66,(put,line)=>{put('rod',D,[0,-.1,0],[.07,.1,.07]);put('rod',B,[0,.09,0],[.165,.27,.165]);put('half',B,[0,.225,0],[.165,.13,.165]);put('ring',D,[0,.22,0],[.16,.16,.26],[Math.PI/2,0,0]);put('cone',D,[0,.38,0],[.035,.07,.035]);
      for(const s of [-1,1]){put('thin',D,[s*.062,.13,.15],[.045,.045,.12]);put('ball','+#ffd982',[s*.062,.13,.148],[.032,.036,.018]);}line(D,[[-.055,.02,.162],[0,.005,.168],[.06,.025,.16]],.009);put('ball',B,[0,.075,.17],[.022,.032,.03]);
      put('half',CU,[.175,.1,0],[.06,.07,.06],[0,0,-Math.PI/2]);put('ball',TIN,[.225,.1,0],.02);put('rod',B,[-.18,.1,0],[.045,.03,.045],[0,0,Math.PI/2]);put('box',TIN,[-.09,.2,.135],[.07,.05,.02],[0,-.55,.2]);});
    for(const s of [-1,1]){const side=s>0?'L':'R',hand=s>0?CU:TIN;
      add('arm'+side,1.42,(put,line)=>{put('ball',D,[0,0,0],.085);line(B,[[s*.03,-.03,0],[s*.07,-.31,.0]],.05);put('ball',D,[s*.07,-.33,0],.06);line(s>0?B:'#b98a5a',[[s*.07,-.34,0],[s*.07,-.6,.05]],.043);put('ring',D,[s*.07,-.58,.045],[.045,.045,.12],[Math.PI/2,0,0]);put('ball',hand,[s*.07,-.67,.06],[.055,.075,.06]);for(let i=0;i<3;i++)line(hand,[[s*.07,-.7,.03+i*.03],[s*.06,-.79,.045+i*.035]],.016);put('ball',hand,[s*.02,-.69,.1],[.02,.035,.02]);},s*.34);
      add('leg'+side,.9,(put,line)=>{line(B,[[0,0,0],[0,-.4,.02]],.065);put('ball',D,[0,-.42,.02],.07);line(s>0?B:CU,[[0,-.43,.02],[0,-.78,0]],.052);put('box',D,[0,-.85,.05],[.14,.1,.27]);},s*.14);}
    let t=0;return {root,update(dt){t+=dt;const h=Math.sin(t*.9);part.head.rotation.set(.04*Math.sin(t*.45),.22*Math.sin(t*.31),.07*h);part.body.rotation.z=.012*h;part.body.position.y=1+.006*Math.sin(t*1.8);
      // a small shake in the tin hand, and a twitch now and then: he is on his seventeenth everything
      const tick=Math.max(0,Math.sin(t*.7)-.93)*9;part.armR.rotation.set(-.12+.03*h+Math.sin(t*31)*.02+tick*.3,0,-.05);part.armL.rotation.set(-.08-.03*h,0,.05);}};
  },
  // Tobb, ten years old: an eye that fills the window, and a hand on the sill
  giantAtWindow(){
    const root=new THREE.Group(),eye=new THREE.Group(),lid=new THREE.Group(),SKIN='#e9b48e',S2='#d6977a';
    root.add(sculpt((put,line)=>{put('box','#5a3a2c',[0,2.15,-.42],[2.5,2.3,.2]);put('box','#2a1a24',[0,2.15,-.33],[2.1,1.9,.1]);for(const s of [-1,1])put('box','#8a5a3c',[s*1.16,2.15,-.27],[.2,2.3,.22]);put('box','#8a5a3c',[0,3.22,-.27],[2.5,.2,.24]);put('box','#a8713f',[0,1.02,-.1],[2.7,.16,.55]);
      put('ball',SKIN,[0,2.1,-.55],[1.35,1.25,.42]);put('ball',S2,[0,1.28,-.42],[.95,.3,.24]);line('#7a4a2c',[[-.75,3.02,-.2],[0,3.14,-.14],[.75,3.02,-.2]],.07);},{ink:.03}));
    eye.position.set(0,2.12,-.36);eye.add(sculpt((put,line)=>{put('ball','#fff8ee',[0,0,0],[.82,.66,.3]);}, {ink:.03}));
    const iris=sculpt((put,line)=>{put('ball','#4a8a5a',[0,0,0],[.36,.36,.1]);spin(14,a=>line('#8fc46a',[[Math.sin(a)*.2,Math.cos(a)*.2,.085],[Math.sin(a)*.32,Math.cos(a)*.32,.05]],.012,false));put('ball','#1a1420',[0,0,.045],[.19,.19,.075]);put('ball','+#ffffff',[-.1,.12,.11],[.055,.06,.02]);put('ball','+#ffcf8a',[.09,-.1,.115],[.03,.03,.015]);},{ink:0});iris.position.z=.25;eye.add(iris);
    lid.position.set(0,2.12,-.36);lid.add(sculpt((put,line)=>{put('half',S2,[0,0,0],[.9,.74,.36]);for(let i=-3;i<=3;i++)line('#5a3420',[[i*.2,.06,.33],[i*.25,-.08,.45]],.017);},{ink:.02}));root.add(eye,lid);
    root.add(sculpt((put,line)=>{for(let i=0;i<4;i++){const x=-1.0+i*.27;line(SKIN,[[x,1.0,-.2],[x+.02,1.2,.06],[x+.02,1.06,.26],[x+.02,.82,.28]],.125);put('ball','#ffe0cc',[x+.02,.79,.37],[.07,.085,.04]);}},{ink:.022}));
    let t=0,blink=3;return {root,update(dt,dx,dz){t+=dt;blink-=dt;if(blink<-.24)blink=2.6+Math.abs(Math.sin(t*3.7))*3.4;const shut=blink<0?Math.sin(Math.min(1,-blink/.24)*Math.PI):0;
      const a=Math.max(-1,Math.min(1,Math.atan2(dx,Math.max(.6,dz))));iris.position.x+=(a*.34-iris.position.x)*Math.min(1,dt*3);iris.position.y+=((-.1+.05*Math.sin(t*.6))-iris.position.y)*Math.min(1,dt*3);iris.rotation.y=a*.5;
      lid.rotation.x=-.42+shut*1.15+.04*Math.sin(t*.7);}};
  }
};
function spin(n,f){for(let i=0;i<n;i++)f(i/n*Math.PI*2,i);}

export const skullsFound=skulls;
