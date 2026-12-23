// The stand-in street for quest-test.html. Only this page uses it. See the page for its options.
import * as THREE from 'three';
import {camera,renderer,scene,toonOf} from '../core.js';
import {buildPiece,newZoneContext} from '../kit.js';
import {breeze,lightZone} from '../graphics/materials.js';
import {gamePost} from '../graphics/post.js';
import {TOWN_SHAPE} from '../zones/applebellGreen.js';
import {createPuppet} from '../looks/puppet.js';
import {spawnModel,needModel} from '../models.js';
import {sfx} from '../audio.js';
import {createQuests,styled} from './world.js';
import {join} from './guilds.js';
import {choose} from '../story/facts.js';
import * as demo from '../data/quests/demo/index.js';

const q=new URLSearchParams(location.search),toastBox=document.getElementById('toast');
// ---- which quest: the demo, or a real one moved to this street so its giver stands at the middle ----
let {PEOPLE,QUESTS,SCENES}=demo,at0=null;const wanted=q.get('quest')||'demo';
if(wanted!=='demo'){
  const [d,p]=await Promise.all([import('../data/quests/redmoon/index.js'),import('../data/people/redmoon.js')]),all=wanted==='all',mine=d.QUESTS.filter(x=>all||x.id.endsWith(wanted)),ids=new Set(),scenes=new Map(d.SCENES.map(s=>[s.id,s])),todo=mine.flatMap(x=>[x.offer,...Object.values(x.steps).map(s=>s.talk)]);
  for(const x of mine){ids.add(x.giver);for(const s of Object.values(x.steps)){if(typeof s.at==='string')ids.add(s.at);if(s.with)ids.add(s.with);}}
  const seen=new Set();while(todo.length){const s=scenes.get(todo.pop());if(!s||seen.has(s))continue;seen.add(s);s.lines.forEach(l=>ids.add(l.who));todo.push(s.next,...(s.choices||[]).map(c=>c.to));}
  at0=p.PEOPLE.find(x=>x.id===mine[0].giver).at;
  const move=o=>Array.isArray(o)?o.map(move):o&&typeof o==='object'?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,k==='at'&&Array.isArray(v)?[v[0]-at0[0],v[1]-at0[1]]:move(v)])):o;
  PEOPLE=move(p.PEOPLE.filter(x=>ids.has(x.id)));QUESTS=move(mine);SCENES=move([...seen]);
}
// ---- the street ----
const ctx=newZoneContext({id:'applebellGreen',size:34.5,shape:'town',pieces:[]},{scene,heightAt:TOWN_SHAPE.heightAt,shoreZ:()=>999,waterY:-1}),put=(type,x,z,o={})=>buildPiece(ctx,{type,x,z,village:true,...o});
buildPiece(ctx,{type:'coastTerrain',floor:.01});
for(let z=-3;z<=2;z++)for(let x=-4;x<=4;x++)put('townCobblestonePath',x*2.9,z*2.9-1,{verges:[]});
put('blossomTree',-9,-6,{seed:453,vines:false,skipRng:0,petals:80,scale:.75});put('blossomTree',12,-8,{seed:91,vines:false,skipRng:0,petals:80,scale:.7});
put('townLampPost',1.2,-6.6);put('townLampPost',-6.4,-3.4);put('townLampPost',9,-1.5);put('townFlowerBed',-4.6,-5.2);put('townFlowerBed',7.8,-4.6);put('townBench',4.8,-7);put('townSmallTree',-12,3);put('townSmallTree',14,3);put('townFlowerBed',5.6,3.4);
if(wanted!=='demo'){const far=new THREE.Mesh(new THREE.PlaneGeometry(500,500).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:'#c9a184'}));far.position.y=-.04;far.receiveShadow=true;scene.add(far);}
lightZone(scene,ctx.look);scene.traverse(o=>{if(o.isMesh&&!o.userData.ol&&!o.userData.painted)o.material=toonOf(o.material);});
const composer=gamePost(renderer,scene,camera,ctx.look);composer.setSize(innerWidth,innerHeight);

// ---- a throwaway hero ----
const player=new THREE.Group();player.position.set(-1.2,0,1.6);scene.add(player);
const body=createPuppet({model:'heroM',weapon:'oathblade'});player.add(body.root);
const hero={name:'Wren',cls:q.get('cls')||'warrior',lvl:12,gold:40,xp:0,line:{branch:null},quests:{},rep:{letgo:12,holdon:-6},guilds:{}};
if(q.get('guild'))join(hero,q.get('guild'));
// a made-up past: only here, to fill the pages
const made=[];
if(q.has('full')){
  const quest=(id,name,kind,land,guild,tale,steps,memory)=>({id,name,giver:'demo.oriel',land,kind,guild,level:1,needs:{},tale,steps:Object.fromEntries(steps.map((n,i)=>[i?'s'+i:'start',{note:n,at:[0,0]}])),end:{done:{memory}}});
  made.push(quest('fake.bell','The Bell That Rang Twice','main','redmoon',null,'Someone up in the tower is ringing for a person who is not dead yet.',['The bell rang a second time. Nobody in the square will look up.','Climb to the tower and ask who it was for.','The rope is still warm.'],''),
    quest('fake.villa','A House Set for Six','main','redmoon',null,'The villa has been empty for years. The table is laid every night.',['Look through the window of the empty villa.'],'You sat down at the sixth chair. In the morning there were seven.'),
    quest('fake.wall','Somebody Has to Stand There','guild','redmoon','fighters','The Fighters lost a wall. Not a battle. A wall.',['Ask at the hall what a wall is worth.','Stand where the wall was until morning.'],'You held the gap until sunrise. They built the wall around the spot where you stood.'),
    quest('fake.club','Minutes of the Monster Club','guild','redmoon','monsters','Someone keeps eating the snacks before the meeting.',['Attend the meeting. Bring snacks.'],''),
    quest('fake.hat','The Green One','side','redmoon',null,'Oriel was not joking about the hat.',['Do not put it on.'],'You put it on. It still hums when you are lying.'));
  let t=1;const on=(id,step,out=null)=>{const x=made.find(m=>m.id===id);hero.quests[id]={step,out,t:t++,was:Object.keys(x.steps).slice(0,Object.keys(x.steps).indexOf(step)+1)};};
  on('fake.villa','start','done');on('fake.wall','s1','done');on('fake.hat','start','done');on('fake.club','start');on('fake.bell','s2');
  join(hero,'fighters');Object.assign(hero.guilds.fighters,{rank:1,done:3});join(hero,'monsters');join(hero,'keepers');hero.guilds.keepers={rank:2,done:4};hero.rep={letgo:46,holdon:-23};
}
{const n=QUESTS[0].needs?.quest;if(n)hero.quests[n[0]]={step:'start',out:n[1]&&n[1]!=='done'?n[1]:'told',t:0,was:[]};}   // a quest that needs another one first
if(q.get('at')){const s=Object.keys(QUESTS[0].steps);hero.quests[QUESTS[0].id]={step:q.get('at'),out:null,t:99,was:s.slice(0,s.indexOf(q.get('at'))+1)};}
if(q.get('end')){hero.quests['demo.lamp']={step:'tell',out:q.get('end'),t:99,was:Object.keys(QUESTS[0].steps)};choose(hero,'demo.lamp',q.get('end')==='dark'?'told':'kept');}

// ---- walking and a small stand-in fight ----
let goal=null;const crabs=[];
function brawl(spec){
  toastBox.textContent=spec.name||'';if(globalThis.tfQuests?.auto)return Promise.resolve(true);
  return new Promise(done=>{const n=spec.n||3,left={n};
    for(let i=0;i<n;i++){const g=new THREE.Group();g.position.set(spec.at[0]+(i-1)*1.5,0,spec.at[1]-1.4+Math.abs(i-1)*.5);scene.add(g);crabs.push({g,mdl:null,hp:1,key:spec.foe,t:i*.4,over(){if(--left.n===0)setTimeout(()=>done(true),500);}});}
    needModel(spec.foe);toastBox.textContent=(spec.name?spec.name+'. ':'')+'A stand-in fight: walk into them';setTimeout(()=>toastBox.textContent='',3000);});
}
const quests=createQuests({scene,player,hero,camera,sfx,toast(t){toastBox.textContent=t;setTimeout(()=>toastBox.textContent='',2600);},save(){},
  walkTo(x,z){goal=[x,z];},place:(x,z)=>[x,0,z],fight:brawl,give(r){hero.gold+=r.gold||0;hero.xp+=r.xp||0;},people:PEOPLE,quests:[...QUESTS,...made],scenes:SCENES,zone:wanted==='demo'?'demo':'redmoon',look:q.get('look')||'tide',busy:()=>crabs.length>0,turn(a,dt){const d=a-player.rotation.y;player.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-dt*7));},
  onEvent(e){if(e.type==='end'&&e.out==='dark')lampOn=0;}});
let lampOn=q.get('end')==='dark'?0:1;
// ---- people ----
const actors=[];
for(const p of PEOPLE){if(!p.look?.model)continue;                       // a voice without a body
  const g=new THREE.Group();if(p.at)g.position.set(p.at[0],0,p.at[1]);g.rotation.y=p.face||0;scene.add(g);
  if(!p.look.model.startsWith('hero')){const key=p.look.model;needModel(key);actors.push({g,mdl:null,update(dt){if(!this.mdl){this.mdl=spawnModel(key);if(this.mdl){const a=this.mdl.acts,k=a.idle||a.run;for(const x in a)if(a[x]!==k)a[x].stop();if(k){k.play();k.timeScale=.35;}g.add(this.mdl.body);}}else this.mdl.mixer.update(dt);}});}
  else{const b=createPuppet({weapon:null,...p.look});g.add(b.root);actors.push(b);}
  g.scale.setScalar(p.look.scale||1);quests.body(p.id,g);
}
const glow=new THREE.PointLight('#ffc46a',14,9);glow.position.set(1.2,3,-5.6);scene.add(glow);

// ---- hands ----
const ray=new THREE.Raycaster(),floor=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3();
renderer.domElement.addEventListener('pointerdown',e=>{ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);if(!ray.ray.intersectPlane(floor,hit))return;
  if(!quests.clickAt({x:hit.x,z:hit.z,sx:e.clientX,sy:e.clientY}))goal=[hit.x,hit.z];});
addEventListener('keydown',e=>{if(e.code==='KeyJ')quests.openJournal('stories');if(e.code==='KeyG')quests.openJournal('guilds');});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight);});

// ---- the clock ----
const clock=new THREE.Clock(),cam=new THREE.Vector3(),look=new THREE.Vector3(),smooth=player.position.clone();
function tick(dt){
  const p=player.position;
  if(goal&&!quests.talking){const dx=goal[0]-p.x,dz=goal[1]-p.z,l=Math.hypot(dx,dz);if(l<.12)goal=null;else{const s=Math.min(l,dt*5.2);p.x+=dx/l*s;p.z+=dz/l*s;player.rotation.y=Math.atan2(dx,dz);}}
  if(quests.talking){goal=null;}
  for(let i=crabs.length;i--;){const c=crabs[i];c.mdl??=(()=>{const m=spawnModel(c.key);if(m)c.g.add(m.body);return m;})();c.mdl?.mixer.update(dt);c.t+=dt;
    const dx=p.x-c.g.position.x,dz=p.z-c.g.position.z,l=Math.hypot(dx,dz);c.g.rotation.y=Math.atan2(dx,dz);if(l>1.3&&c.t>1){c.g.position.x+=dx/l*dt*2;c.g.position.z+=dz/l*dt*2;}
    if(l<1.9&&c.mdl){c.g.removeFromParent();crabs.splice(i,1);sfx('crit');sfx('poof');c.over();}}
  for(const a of actors)a.update(dt);body.update(dt);glow.intensity+=((lampOn?14:0)-glow.intensity)*Math.min(1,dt*1.5);
  quests.update(dt);breeze.value+=dt;
  smooth.lerp(p,1-Math.exp(-dt*6));cam.set(smooth.x,12.5,smooth.z+9.5);look.set(smooth.x,1,smooth.z);quests.frame(cam,look);camera.position.copy(cam);camera.lookAt(look);camera.updateMatrixWorld();
}
await styled;await document.fonts.load('700 20px Nunito').catch(()=>{});await document.fonts.load('700 20px Fraunces').catch(()=>{});
if(q.get('open'))quests.openJournal(q.get('open'));
renderer.setAnimationLoop(()=>{tick(Math.min(clock.getDelta(),.05));composer.render();});
// For checks: tfQuests.step(seconds) runs the clock without drawing. tfQuests.play(pick) walks through the whole quest by itself
// (pick(texts) says which answer; without it a different one each time) and gives back everything that happened.
const T={quests,hero,player,auto:false,crabs,step(s){for(let t=0;t<s;t+=.05)tick(.05);return quests.state();},
  async play(pick=null){
    T.auto=true;const log=[],Q=QUESTS[0],told=new Set();let n=0,idle=0,spin=0;const wait=ms=>new Promise(r=>setTimeout(r,ms));
    while(n++<900&&idle<40){
      tick(.05);tick(.05);const st=quests.state(),r=hero.quests[Q.id];
      if(r&&log.at(-1)!==(r.out?'END '+r.out:r.step)&&!st.talk)log.push(r.out?'END '+r.out:r.step);
      if(st.talk){idle=0;const t=st.talk;if(t.answers.length){const open=quests.talk.open_();let i=pick?pick(t.answers):open[Math.floor(Math.abs(Math.sin(++spin*12.9898)*43758.5453)%1*open.length)];if(i==null||i<0)i=open[0];quests.talk.pick(i);tick(.05);for(let k=0;k<14;k++)tick(.05);}else quests.talk.next();continue;}
      if(r?.out){tick(.05);if(idle++>4)break;await wait(0);continue;}
      if(st.fighting){await wait(5);continue;}
      const s=r&&Q.steps[r.step],to=r?s.at:Q.giver;idle++;
      if(typeof to==='string'){const p=PEOPLE.find(p=>p.id===to),b=quests.where(to);player.position.set(b[0]+1,0,b[1]+1);for(let k=0;k<8;k++)tick(.05);if(!quests.talking)quests.talkTo(to);}
      else if(to){player.position.set(to[0]+6,0,to[1]);tick(.05);player.position.set(to[0]+.6,0,to[1]+.4);}
      await wait(0);
    }
    T.auto=false;return {log,out:hero.quests[Q.id]?.out,rep:hero.rep,guilds:hero.guilds,picks:hero.story.picks,n};
  }};
globalThis.tfQuests=T;
