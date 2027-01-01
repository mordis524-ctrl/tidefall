import {finds} from '../data/valeFinds.js';
import {discoveries} from './finds.js';
import {wanderers} from '../boss/valeGiants.js';
import {giants} from '../data/valeGiants.js';
import {aviary} from './aviary.js';
import {clues} from '../data/larkglassWatch.js';
import {overlooks,signs} from './overlooks.js';
import {court,perches} from '../data/larkglass.js';
import {castle,reserved,lanternTrees,growLanternTrees} from './larkglass.js';
import {DOORS} from '../data/bellwakeDoors.js';
import {doorways} from './doors.js';
import {village,folk,letters} from './story.js';
import {residentsWaiting,warmResidents} from './residents.js';
import {villageLooks,clearVillage} from './villageLooks.js';
import {createValeTalk} from './dialogue.js';
import {eventLooks} from './eventLooks.js';
import {clearStops,chorus} from './chorus.js';
import {streamers} from './streamers.js';
import {renderer} from '../core.js';
import {breeze} from './breeze.js';
import {clipping,sightline} from './visibility.js';
import {NEW} from '../data/newLooks.js';
import {clearings as demoSpots} from '../data/demo/places.js';
import {passHere} from '../zones/bellwake.js';import {createPass} from './pass.js';   // BLOOM
import {createDemoVale} from '../demo/vale.js';   // DEMO
import {shutGate} from './shutGate.js';
import {VESPER_PLACE as GATE} from '../data/vesperlock.js';
import {createWildFoes} from '../land/foes/foes.js';
import {createHerds} from './herds.js';   // PEACE
import {herdGround} from '../data/wanderers.js';
import {ORREN_PLACE as ORREN,ORREN_ROAD} from '../data/duskGuardian.js';   // THE GUARDIAN
import {TREE_ROOM as ROOM} from '../data/petalWindow.js';
import {createOrison} from '../boss/orison.js';
import {whale,song} from './orisonKit.js';
import {chimes} from './chimes.js';
import {journey} from './journey.js';
import {landmarks} from './landmarks.js';
import {chart} from './chart.js';
import {kites,ford,camps,mouth,exit,secret,bridges,onBridge} from '../zones/bellwake.js';
import * as T from 'three';
import {lightZone} from '../graphics/materials.js';
import {lookFor} from '../data/zoneLooks.js';
import {paint as P,regions,region,inside,posts,den,grotto,roads,along,stream,dist} from '../zones/bellwake.js';
import {ground,RICH,CLOSE} from './ground.js';
import {carpet,paving} from './closeGround.js';
import {span,near,corridor,lamps} from './brush.js';
import {drift} from '../kit/groundStrokes.js';
import {GROVES,PETALS,SHADE} from '../data/valeGround.js';
import {finish,paintFor,isFinish,flowers,crag,torch,belfry,carve} from './carve.js';

import {orchard,petals,meadow,cushion} from './bloom.js';

// VALE GROUND: a soft pool of shade instead of a flat disc
function pool(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),f=g.createRadialGradient(64,64,4,64,64,64);for(const [t,a] of [[0,1],[.45,.8],[.75,.34],[1,0]])f.addColorStop(t,`rgba(255,255,255,${a})`);g.fillStyle=f;g.fillRect(0,0,128,128);return new T.CanvasTexture(c);}
const shadow=NEW.valeGround?new T.PlaneGeometry(2.5,2).rotateX(-Math.PI/2).translate(0,.018,0):carve(o=>o('disc',P.shadow,0,.018,0,1,1,.74));
const shade=NEW.valeGround?new T.MeshBasicMaterial({color:SHADE.color,map:pool(),transparent:true,opacity:SHADE.strength,depthWrite:false}):new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.31,depthWrite:false});
if(NEW.valeGround)petals.color.setRGB(...PETALS);
const shroom=carve((o,line,lamp,r)=>{
  for(let i=0;i<5;i++){
    const x=r()*1.44-.72,z=r()-.5,h=r()*.78+.28;
    o('rod',P.chalk,x,h*.5,z,h*.11,h,h*.11);
    o('puff','+'+(i%2?P.aqua:P.violet),x,h,z,.44*h,.27*h,.44*h);
    o('bud',P.light,x-.14*h,h*1.2,z,.09*h);
  }
});
const lily=carve(o=>{
  for(let i=0;i<5;i++){
    const x=Math.sin(2.4*i)*.6,z=Math.cos(2.4*i)*.5;
    o('rod',i%2?P.reed:P.moss,x,.041,z,.31,.054,.3);
    if(i%2)o('puff',P.rose,x,.17,z,.18,.15,.18);
  }
});
const byGate=(x,z)=>DOORS.some(d=>dist(x,z,d.at)<9);
// One more door (switch `vesperlock`). Off = the forest grows as before.
const clearing=(x,z,r)=>NEW.vesperlock&&Math.hypot(x-GATE.arena.x,z-GATE.arena.z)<r;
const nearPrints=(x,z)=>GATE.prints.some(p=>Math.hypot(x-GATE.door[0]-p.side,z-GATE.door[1]-p.at)<1.9);
const flora=new Map(),crowns=new Set();
function palette(key){
  if(!flora.has(key)){
    const p=regions[key],trees=[orchard(p,7),orchard(p,125)];
    for(const geo of trees.flat())crowns.add(geo);
    flora.set(key,{trees,cushion:cushion(p),flowers:flowers(p),bed:meadow(p)});
  }
  return flora.get(key);
}
// No boss in the trees, ever, and no crown over a camp, a bell, a door or a find.
const covers=[...posts.map(p=>[p[0],p[1]]),...DOORS.map(d=>d.at),...finds.map(f=>f.at)];
const grove=(a,b)=>!NEW.valeGround||a<-160||drift(a,b,GROVES.size,5)>GROVES.from;   // VALE GROUND: groups of trees with clearings between them
function treeRoom(a,b){
  if(clearing(a,b,GATE.trees)||clearing(a,b-9,GATE.trees-4))return false;
  if(!NEW.petalWindow)return !giants.some(g=>dist(a,b,g.at)<10);
  return !giants.some(g=>dist(a,b,g.at)<ROOM.giants)&&!camps.some(c=>Math.hypot(c.x-a,c.z-b)<ROOM.camps)
    &&!covers.some(([x,z])=>Math.abs(x-a)<2.6&&b-z>ROOM.south[0]&&b-z<ROOM.south[1]);
}
// SPEED: a piece of ground is laid in three steps, one per frame (terrain() below), so walking never waits for a whole one.
function* tile(i,j,clearings,bitmap,mask){
  const x=i*span,z=j*span,seed=i*60493+j*177903+5417,R=stream(seed);
  const group=new T.Group(),floor=ground(x,z,seed,bitmap,mask),batches=new Map(),trunks=[];
  const {path,wet}=corridor(x,z);
  const insideTile=(a,b)=>a>=x&&a<x+span&&b>=z&&b<z+span;
  group.add(floor);
  function add(geo,a,b,s=1,yaw=0,foot=0){
    let list=batches.get(geo);
    if(!list)batches.set(geo,list=[]);
    const m=new T.Matrix4().makeRotationY(yaw);m.scale(new T.Vector3(s,s,s));m.setPosition(a,0,b);list.push(m);
    if(foot)add(shadow,a,b,foot*s);
  }
  signs(insideTile,add);
  lanternTrees(insideTile,add,crowns);
  for(const [a,b] of posts)if(insideTile(a,b)){add(belfry,a,b-2,1,0,2);if(CLOSE)group.add(paving(a,b));}
  for(const [a,b] of lamps)if(insideTile(a,b)&&dist(a,b,den)>16&&!byGate(a,b)&&!wet(a,b)&&!onBridge(a,b)&&!clearing(a,b,GATE.lamps))add(torch,a,b,1,a>0?Math.PI:0,.45);
  // TRIM (Dec 22): the wildflowers grow in drifts with clear grass between them, not one by one all over the field.
  const Q=stream(seed^0x5bd1e995),free=(a,b)=>insideTile(a,b)&&inside(a,b)&&!wet(a,b)&&!reserved(a,b)&&!byGate(a,b)&&Math.hypot(a+10,b-105)>=7.25
    &&!path(a,b)&&!near(a,b,posts,5)&&dist(a,b,den)>=16&&!near(a,b,clearings,4);
  const drifts=[],duck=[];   // duck = flowers in his circle: they lie down while he fights
  for(let i=0;i<90&&drifts.length<9;i++){
    const a=x+1.5+Q()*(span-3),b=z+1.5+Q()*(span-3),turn=Q()*3.14,r=1.3+Q()*1.2;
    if(free(a,b)&&drifts.every(d=>Math.hypot(d.a-a,d.b-b)>6.2))drifts.push({a,b,c:Math.cos(turn),s:Math.sin(turn),r});
  }
  // A tree that lost its spot moves to another one in the same tile, so the forest stays as full. Its own random numbers.
  const M=stream(seed^0x2f6e2b1),open=(a,b)=>insideTile(a,b)&&inside(a,b)&&!passHere(a,b)&&!wet(a,b)&&!reserved(a,b)&&!byGate(a,b)&&Math.hypot(a+10,b-105)>=7.25
    &&!path(a,b)&&!path(a-1,b)&&!path(a+1,b)&&dist(a,b,den)>=16&&!near(a,b,clearings,4)&&!near(a,b,posts,9)&&treeRoom(a,b)&&grove(a,b);
  function elsewhere(pal,k,s){
    for(let n=0;n<40;n++){
      const a=x+M()*span,b=z+M()*span;
      if(!open(a,b)||near(a,b,trunks,4.4))continue;
      const yaw=M()*6,[wood,bloom]=pal.trees[k%2];
      add(wood,a,b,s,yaw,2.46);add(bloom,a,b,s,yaw);trunks.push([a,b,s*.39]);return;
    }
  }
  yield;
  for(let k=0;k<202;k++){
    if(k===22)yield;   // the trees are placed, now the small things
    const a=x+R()*span,b=z+R()*span,s=.66+R()*.66;
    if(!inside(a,b)){
      if(dist(a,b,grotto)<21||Math.abs(Math.hypot(a,b)-135)<4&&!passHere(a,b)/* BLOOM */)add(crag,a,b,s*(a<-160?3.9:1.5),R()*6);
      continue;
    }
    if(passHere(a,b)||reserved(a,b)||byGate(a,b)||Math.hypot(a+10,b-105)<7.25||path(a,b)||near(a,b,posts,5)||dist(a,b,den)<16||near(a,b,clearings,4))continue;
    if(wet(a,b)){if(k%3===0)add(lily,a,b,s);continue;}
    const key=region(a,b),pal=palette(key),cave=a<-160;
    if(k<22&&!cave&&!near(a,b,posts,9)&&!near(a,b,trunks,5)&&!path(a-1,b)&&!path(a+1,b)&&grove(a,b)&&(treeRoom(a,b)||(elsewhere(pal,k,s),false))){
      const yaw=R()*6,[wood,bloom]=pal.trees[k%2];
      add(wood,a,b,s,yaw,2.46);add(bloom,a,b,s,yaw);trunks.push([a,b,s*.39]);
    }else if(k<35&&(!cave||dist(a,b,grotto)>11)){if(!clearing(a,b,GATE.lamps))add(pal.cushion,a,b,s,R()*6,1.39);else R();}
    else if((key==='hollow'||key==='reef')&&k%5===0){if(!clearing(a,b,GATE.lamps))add(shroom,a,b,s,R()*6,.81);else R();}
    else{
      const yaw=R()*6,lone=Q()<.05,d=drifts[Math.floor(Q()*drifts.length)];   // one in twenty stays where it fell
      let u=a,v=b,size=s;
      if(!lone){
        if(!d)continue;
        const t=Q()*6.28,q=Math.sqrt(Q())*d.r,m=Math.cos(t)*q*1.7,n=Math.sin(t)*q*.8;   // a long, soft-edged patch
        u=d.a+m*d.c-n*d.s;v=d.b+m*d.s+n*d.c;size=1.25-.45*q/d.r;
        if(!free(u,v)||trunks.some(([x,z])=>Math.hypot(x-u,z-v)<1))continue;
      }
      const patch=u===a?pal:palette(region(u,v));if(NEW.vesperlock&&nearPrints(u,v))continue;add(patch.flowers,u,v,size,yaw);add(patch.bed,u,v,size,yaw);
      if(clearing(u,v,GATE.arena.r+.6))for(const geo of [patch.flowers,patch.bed]){const list=batches.get(geo);duck.push({list,i:list.length-1,mat:list.at(-1)});}
    }
  }
  yield;
  for(const [geo,list] of batches){
    const batch=new T.InstancedMesh(geo,geo===shadow?shade:geo.userData.petals?petals:paintFor(geo),list.length);
    list.forEach((m,k)=>batch.setMatrixAt(k,m));
    batch.computeBoundingSphere();batch.frustumCulled=false;
    batch.userData={bounds:batch.boundingSphere,list,tree:crowns.has(geo)};
    batch.receiveShadow=isFinish(batch.material);
    group.add(batch);
  }
  return {group,duck,colliders:trunks.map(([x,z,r])=>({x,z,r})),dispose(){
    group.removeFromParent();bitmap?.close();mask?.close();floor.material.map.dispose();floor.userData.mask?.dispose();floor.material.dispose();
    for(const m of group.children)if(m.isInstancedMesh)m.dispose();
  }};
}

// Keep the nearest tiles warm, with a second, wider eviction boundary to avoid thrashing.
function terrain({scene,circles,player,enemies},clearings){
  const live=new Map();
  let queue=[],last='',worker=null,low=0;
  // VESPERLOCK: flowers in his circle sink into the grass, so nothing lies on top of a warning. k = 0 standing, 1 gone
  const flat=new T.Vector3();
  function lay(m){for(const d of m.duck)d.list[d.i]=low?d.mat.clone().scale(flat.setScalar(Math.max(.0001,1-low))):d.mat;m.group.userData.clipped=false;}
  function flowers(k){if(k===low)return;low=k;for(const m of live.values())if(m.duck.length)lay(m);}
  const pending=new Map(),ready=[];
  // SPEED: every kind of tree and flower is grown while loading, not when you first come near its part of the land
  for(const key in regions)palette(key);growLanternTrees();
  let laying=null;   // the piece of ground being laid right now
  function install(e,image,atOnce,mask){
    laying={e,work:tile(e.i,e.j,clearings,image,mask)};
    do lay1();while(laying&&atOnce);
  }
  function lay1(){
    const {e,work}=laying,{value,done}=work.next();
    if(!done)return;
    laying=null;const m=Object.assign(value,e);
    renderer.initTexture(m.group.children[0].material.map);
    live.set(e.id,m);if(NEW.demo)m.group.userData={tfLand:true,flat:e.id};/* DEMO: it stays flat beside the hill */scene.add(m.group);circles.push(...m.colliders);if(low)lay(m);
  }
  function fallback(){
    worker?.terminate();worker=null;pending.clear();last='';
  }
  // Workers don't inherit the game's import map. brush.js has no engine dependency.
  if(typeof OffscreenCanvas==='function'&&typeof Worker==='function'){
    try{
      worker=new Worker(new URL('./tileWorker.js',import.meta.url),{type:'module'});
      worker.onerror=fallback;
      worker.onmessage=({data})=>{
        if(!data.image){fallback();return;}
        if(!pending.has(data.id)){data.image.close();data.mask?.close();return;}
        ready.push(data);
      };
    }catch{fallback();}
  }
  // Keep both shores resident until the destination is ready. Never expose a half-painted floor.
  let crossing=null;
  function prepare(x,z,arrive){
    crossing={x,z,arrive};last='';
  }
  function cancel(){crossing=null;last='';}
  function update(){
    const {x,z}=crossing||player.position,u=Math.round(x/8),v=Math.round(z/8),key=u+','+v;
    if(last!==key){
      last=key;queue=[];
      // Warm the backdrop only while approaching a lookout.
      const viewing=!crossing&&near(x,z,perches,14);
      const backdrop=(i,j)=>viewing&&i>=0&&i<=2&&j>=-4&&j<=-2;
      const range=(i,j)=>Math.hypot((i+.5)*span-x,(j+.5)*span-z);
      for(const [id,m] of pending)if(!backdrop(m.i,m.j)&&range(m.i,m.j)>79)pending.delete(id);
      for(const [id,m] of live)if(!backdrop(m.i,m.j)&&range(m.i,m.j)>79&&!crossing){
        for(const c of m.colliders)circles.splice(circles.indexOf(c),1);
        m.dispose();live.delete(id);
      }
      const a=Math.floor(x/span),b=Math.floor(z/span);
      for(let i=a-2;i<=a+2;i++)for(let j=viewing?-4:b-2;j<=b+2;j++){
        const d=range(i,j),id=i+','+j;
        if(!live.has(id)&&laying?.e.id!==id&&(d<65||backdrop(i,j)||needed(i,j,x,z)))queue.push({id,i,j,d});
      }
      queue.sort((a,b)=>needed(b.i,b.j,x,z)-needed(a.i,a.j,x,z)||a.d-b.d);
    }
    // One install (including texture upload) per frame, also on the non-worker path.
    // While you are waiting for it (loading, crossing, or it is in the picture already) a piece is laid in one go.
    let installed=false;const rush=!live.size||crossing||!covered();
    if(laying){do lay1();while(laying&&rush);installed=true;}
    while(!installed&&ready.length){
      const {id,image,mask}=ready.shift(),e=pending.get(id);
      if(!e||live.has(id)){image.close();mask?.close();continue;}
      pending.delete(id);install(e,image,rush,mask);installed=true;break;
    }
    while(queue.length){
      const e=queue[0];
      if(live.has(e.id)){queue.shift();continue;}
      if(!worker){if(!installed)install(queue.shift(),undefined,rush);break;}
      if(pending.has(e.id)){queue.shift();continue;}
      if(pending.size>=3)break;
      queue.shift();pending.set(e.id,e);worker.postMessage({...e,rich:RICH});
    }
    if(crossing&&covered(x,z)){
      const {arrive}=crossing;cancel();arrive();
    }
  }
  // The roost vista sees past the first row of tiles. Warm its whole view before travel.
  function needed(i,j,x,z){
    const wide=Math.abs(x)<24&&z<-50&&z>-93;
    const dx=(i+.5)*span-x,dz=(j+.5)*span-z;
    return Math.abs(dx)<span/2+(wide?43:32)&&dz>-(span/2+(wide?41:28))&&dz<span/2+16;
  }
  function covered(x=player.position.x,z=player.position.z){
    const a=Math.floor(x/span),b=Math.floor(z/span);
    for(let i=a-2;i<=a+2;i++)for(let j=b-2;j<=b+2;j++)
      if(needed(i,j,x,z)&&!live.has(i+','+j))return false;
    return true;
  }
  return {covered,prepare,cancel,update,flowers,cull:clipping(live,player,enemies),count:()=>live.size};
}
export function createVale(env){
  const {scene,player}=env;
  if(NEW.valeGround)lightZone(scene,lookFor({id:'bellwake'}));else scene.fog.color.set(P.mist);
  sightline(player,petals);
  const land=terrain(env,[...finds.map(f=>f.at),...clues.map(c=>c.at),...perches,...clearVillage,...clearStops,...camps.map(c=>[c.x,c.z]),mouth,exit,secret,ford,...bridges.flatMap(({at:[a,b],yaw,long})=>[-5.5,-2.7,0,2.7,5.5].map(v=>[a+Math.sin(yaw)*v*long,b+Math.cos(yaw)*v*long])),...kites.map(k=>k.end),[94,37],[-8,104],...(NEW.wanderers?herdGround():[])/* PEACE: no trunks in the middle of a herd */,...(NEW.demo?demoSpots:[])]);
  const palace=castle(env);
  // CLOSE GROUND: tufts, flowers and stones around the hero. Not on floors, in front of doors, in arenas or where the bell boat lies
  const turf=CLOSE?carpet(scene,player,(a,b)=>!reserved(a,b)&&!byGate(a,b)&&Math.hypot(a+10,b-105)>=8.2&&!onBridge(a,b)&&!clearing(a,b,GATE.arena.r+.6)):null;land.turf=turf;
  const dress=landmarks(env),wind=breeze(env),flight=streamers(env);
  const trip=journey(env,land),doors=doorways(env);
  const hidden=discoveries(env,trip.state);
  const roam=wanderers(env,trip.state);
  const birds=aviary(env,trip.state);
  const vista=overlooks(env,trip.state);
  const quest=village(env,trip.state),hamlet=villageLooks(env,trip.state),told={lines:()=>trip.state.note||trip.state.reading||quest.lines(),act:id=>{if(!trip.strange.act(id)&&!roam.act(id)&&!birds.act(id))quest.act(id);}},talk=NEW.demo?null/* DEMO: js/demo/index.js makes it */:createValeTalk(env,()=>({told,state:trip.state})),kept={p:new T.Vector3(),q:new T.Quaternion(),on:false};   // kept: the camera as it was before a talk leaned in
  const foes=NEW.wanderers?createWildFoes(env,{land:'bellwake'}):null,herds=foes?createHerds(env):null;   // PEACE: creatures who leave you alone
  const draw=chart(env,trip),music=chorus(env,trip.state);
  const demo=trip.demo=NEW.demo?createDemoVale(env,trip,land,told):null;   // DEMO
  const squeeze=NEW.bloomland&&!NEW.demo?createPass(env,trip):null;   // BLOOM: the way to the Dandledown
  let bowed=0;const gate=NEW.vesperlock&&env.bossScene?.his?shutGate(env,trip.state):null;
  const fx=chimes(env),weather=eventLooks(env,trip.state);
  env.kits.orison=song;env.types.orison=whale;
  env.brains.orison=createOrison(env,trip.state,fx);
  // Leave room for both the lantern and the crest as the road reaches an arch.
  function approach(){
    const {x,z}=player.position;
    for(const {at} of gate&&env.boss()?.type!=='vesperlock'?[...DOORS,{at:GATE.door}]:DOORS){
      const d=dist(x,z,at);
      if(d<17)return 1-T.MathUtils.smoothstep(d,7,17);
    }
    return 0;
  }
  // Review links position a disposable Tester once. Retries still use the bells.
  const query=new URLSearchParams(location.search);
  const starts=new Map([
    ['view',perches[0]],['spire',perches[1]],['vessa',clues[0].at],
    ['gate',[court[0],court[1]+12]],['court',[court[0],court[1]+5]],
    ['brass',[giants[0].at[0],giants[0].at[1]+15]],
    ['mist',[giants[1].at[0],giants[1].at[1]+15]],
    ...(gate?[['vesper',[GATE.door[0]-3.5,GATE.door[1]+14]]]:[]),
    ...finds.map(f=>[f.id,[f.at[0],f.at[1]+4]])
    ,['meetBrass',[giants[0].at[0]+38,giants[0].at[1]+4]],['road',[court[0],court[1]+44]],...(NEW.wanderers?[['meadowbacks',[13,58]],['tiptoes',[22,29]]]:[])   // 38 m from Brasscap, and the road to Orren from its start (FLUTTER) · PEACE
  ]);
  let review=query.has('play')&&starts.get(query.get('valeSpot'));
  if(gate&&query.get('bossTest')==='vesperlock')review=[GATE.door[0],GATE.door[1]+12];
  if(birds.dusk&&query.get('bossTest')==='orren')review=ORREN.back;
  globalThis.tfVale={player,gate,dusk:birds.dusk,chunks:land.count,state:trip.state,giants:roam.brains};
  return {
    people:[...folk,...letters].map(n=>({x:n.at[0],z:n.at[1]})), // WASD: a click walks up to them
    sleepers:()=>birds.dusk?.stand?[birds.dusk.stand]:[],   // FLUTTER: a boss who only stands there
    gate,dusk:birds.dusk,waiting:()=>residentsWaiting()||!!foes?.waiting()||!!squeeze?.waiting(),...(squeeze?.half?{pace:()=>squeeze.pace()}:{}),...(foes?{foes,herds,plain:()=>foes.plain()}:{}),   // PEACE
    warm:()=>[...(foes?.warm()||[]),...(birds.dusk?.warm()||[]),...(warmResidents()||[]),...(demo?.warm?.()||[])]/* DEMO */, // SPEED: js/game/warmFight.js
    vista(cam){vista.frame(cam);demo?.frame(cam);if(talk?.focus){kept.p.copy(cam.position);kept.q.copy(cam.quaternion);kept.on=true;talk.camera(cam);}squeeze?.frame(cam);},restore(cam){squeeze?.restore(cam);if(kept.on){cam.position.copy(kept.p);cam.quaternion.copy(kept.q);kept.on=false;}demo?.restore(cam);vista.restore(cam);},
    clickAt:(p,e)=>!!demo?.clickAt(p,e)||!!talk?.clickAt(p,e,env.game?.moveTo||(()=>{}))||!!birds.dusk?.clickAt(e),demo,   // DEMO + THE GUARDIAN: a click on him while he sleeps
    struck:()=>birds.dusk?.struck()||[],cast(slot){birds.dusk?.cast(slot);},   // THE GUARDIAN: hitting him wakes him
    pollDoors:doors.poll,
    cull(camera){demo?.cull(camera,true);land.cull(camera,trip.state.event?.kind==='sunskip'?trip.state.event:null);demo?.cull(camera,false);},   // DEMO: the hill
    covered:land.covered,stream(){land.update();turf?.update();},   // ZONE TITLES: the ground keeps loading while the title is up
    
    // Open a view down the last stretch of road, easing back to combat framing before aggro.
    lookout(){
      {const k=squeeze?.lookout()||0;if(k>.01)return k;}   // SQUEEZE
      if(env.boss()?.type==='orren')return ORREN.north;   // THE GUARDIAN
      if(env.boss()?.type==='vesperlock')return GATE.north;
      const {x,z}=player.position,d=dist(x,z,den),road=birds.dusk?.view||0;   // THE GUARDIAN: all of him, before you are near
      return road*ORREN_ROAD.north+(1-road)*approach()*2.25+(3.1+5.2*T.MathUtils.smoothstep(d,12,24))*(1-T.MathUtils.smoothstep(d,32,51))
        *(1-T.MathUtils.smoothstep(Math.abs(x),7,22))*T.MathUtils.smoothstep(z-den[1],1,10);
    },
    sway(at,off){demo?.sway(at,off);},   // DEMO: leans toward the waterfall
    frameScale(zoom){
      {const near=demo?.zoom(zoom);if(near>zoom)return near/zoom;}   // DEMO
      if(env.boss()?.type==='vesperlock')return Math.max(zoom,GATE.view)/zoom;
      if(trip.state.event)return Math.max(zoom,1.44)/zoom;
      {const k=squeeze?.wide()||1;if(k>1.001)return k;}   // SQUEEZE: the whole gate in the picture
      // Fit the whole silhouette and warning before either giant can engage.
      for(const giant of giants){
        if(!roam.brains().some(b=>b.spec===giant))continue; // beaten and resting: keep the normal view
        const d=dist(player.position.x,player.position.z,giant.at);
        if(d<26)return T.MathUtils.lerp(Math.max(zoom,1.9),zoom,T.MathUtils.smoothstep(d,13,26))/zoom;
      }
      const range=dist(player.position.x,player.position.z,court),road=birds.dusk?.view||0;
      if(range<32){const near=T.MathUtils.lerp(Math.max(zoom,1.72),zoom,T.MathUtils.smoothstep(range,14,32));return T.MathUtils.lerp(near,Math.max(zoom,ORREN_ROAD.view),road)/zoom;}
      const gate=approach();
      if(gate)return T.MathUtils.lerp(zoom,Math.max(zoom,1.57),gate)/zoom;
      const {x,z}=player.position,d=dist(x,z,den),w=T.MathUtils.smoothstep(d,32,54);
      const vista=.5*T.MathUtils.smoothstep(d,13,25)*(1-T.MathUtils.smoothstep(Math.abs(x),7,22));
      return T.MathUtils.lerp(Math.max(zoom,1.69+vista),zoom,w)/zoom;
    },
    reset(){
      foes?.clear();herds?.reset();demo?.reset();gate?.reset();hidden.reset();roam.reset();birds.reset();vista.reset();quest.reset();
      if(trip.state.won)trip.state.heard.clear();
      land.cancel();trip.reset();
      if(review){env.travelTo(...review);review=null;}squeeze?.reset();/* BLOOM */
    },
    update(dt,t,boss,won){
      vista.update(dt);palace(t,vista.watching()||!!demo?.watching());if(gate){gate.update(dt);bowed=Math.max(0,Math.min(1,bowed+(boss?.type==='vesperlock'?dt*1.6:-dt*.8)));land.flowers(bowed);}
      quest.update();trip.update(dt,boss,won);if(turf)turf.group.visible=!trip.state.away;if(!trip.state.away){land.update();turf?.update();}/* DEMO: the Vale waits as it is while you are in the cave */hamlet(t,dt);doors.update(t,!!demo?.watching());
      birds.update(t,dt);roam.update(dt,t);hidden.update(t,dt);talk?.update(dt);
      demo?.update(t,dt);   // DEMO
      squeeze?.update(dt,t);   // BLOOM
      if(foes){herds.update(dt,!!boss||trip.state.cave||!!trip.state.crossing);foes.update(dt);}   // PEACE
      weather(t);music(t);wind(t,!!trip.state.away);flight(t,trip.state);dress(t,trip.state);draw(t);fx.preview(t,trip.state);
    }
  };
}
