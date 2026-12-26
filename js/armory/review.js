// Standalone assembly. Load the game equipment module only after staging the test rows.
import * as T from 'three';
import {NEW, NEW_ARMS, ARMS} from '../data/newLooks.js';
import {selection,adjustments} from './selection.js';
import {awaken} from './effects.js';
import {scene, camera, renderer, sun, sunDir, OL_WIDTH} from '../core.js';
import {createRig} from '../openCamera/rig.js';
import {SWINGS} from '../data/openCombat.js';
const $=id=>document.getElementById(id), params=new URLSearchParams(location.search);
const manual=params.has('manual'), dark=params.get('zone')==='ice';
const id=Object.hasOwn(selection,params.get('item'))?params.get('item'):'secondPulse';
const existing=ARMS[id], row={...selection[id],...existing};
if(!existing){ NEW_ARMS[id]=row; ARMS[id]=row; }
NEW.heroRuns=true;
const {GRIPS}=await import('../data/grips.js');
if(!existing && adjustments[id]) GRIPS.items[id]=adjustments[id];
const {createHero}=await import('../heroModel.js');
const {formAt}=await import('../data/classLines.js');
const {createBody}=await import('../openCamera/body.js');
const {buildZone}=await import('../kit.js');
const {actorLight}=await import('../graphics/actors.js');
const {loadWeaponModel}=await import('../weapons.js');
const necro=row.owner==='necromancer', form=necro?formAt('summoner','necromancer',1):formAt('warrior');
const pieces=dark?[{type:'iceTerrain'},{type:'iceArch',x:0,z:-14,width:7,height:6},
  ...[-1,1].flatMap(k=>[{type:'crystalCluster',x:k*5,z:-6,size:2},{type:'iceWallRun',axis:'x',at:-17,from:k<0?-20:3,to:k<0?-3:20,height:8}])]
  :[{type:'coastTerrain'}, {type:'wallRun',axis:'x',at:-14,from:-21,to:21,height:[2.5,3.1]},
  {type:'blossomTree',x:-5,z:-7,petals:100},{type:'tower',x:7,z:-13,height:8,roof:'A'},
  {type:'torch',x:4,z:-6},{type:'torch',x:-4,z:-6}];
const stage=buildZone({id:dark?'iceCaverns':'applebellGreen',size:19,pieces,playerStart:[0,0]},
  {scene,heightAt:()=>0,shoreZ:()=>50,groundY:()=>0});
actorLight(stage.look,true);
sun.position.copy(sunDir).multiplyScalar(70);
const player=new T.Group();scene.add(player);player.rotation.y=Math.PI;player.position.y=dark?0:.02;
const hero=createHero(player);
hero.setGear({weapon:id,rar:row.rarity==='orange'?'legendary':row.rarity==='purple'?'named':'common'});
hero.setLook({model:form.model,weapon:id,caster:necro});
const body=necro?null:createBody({player,game:{heroModel:hero,warSwing:()=>false},run:{pace:1,lean:{ahead:0,side:0}},jump:{air:false},st:{hp:100,maxHp:100},lift:{}});
await loadWeaponModel(id);
let root;
for(let n=0;n<800;n++){
  hero.update(.016,{walking:false,speed:1});
  root=player.getObjectByName('gripAdj');
  if(root&&(!body||body.ready))break;
  await new Promise(r=>setTimeout(r,15));
}
if(!root||body&&!body.ready)throw Error('Hero, moves or grip unavailable');
const fx=row.alive?null:awaken(id,root,scene);
const frame=root.getObjectByName('Frame'), rig=createRig(()=>0);
const center=new T.Vector3(), p=new T.Vector3(),q=new T.Quaternion();
let t=0,paused=false, strike=-1;
function step(dt,pose='Idle'){
  t+=dt;
  const time=t%2.65, swing=pose==='Swing', idx=!swing||time<.68||time>=2.18?-1:time<1.1?0:time<1.52?1:2;
  const attack=idx!==strike&&idx>=0;
  if(attack&&body){const clip='light'+(idx+1);body.swing(clip,SWINGS[clip].long);}
  strike=idx;
  hero.update(dt,{walking:pose==='Run',speed:1,swing:attack?1:0});
  player.updateMatrixWorld(true);fx?.update(dt,idx>=0,attack);
}
function draw(view='Follow'){
  const o=rig.step(1/60,{...player.position,fight:strike>=0});
  camera.fov=o.fov;camera.near=.03;
  camera.position.set(o.x,o.y,o.z);camera.rotation.set(-o.pitch*Math.PI/180,-o.yaw*Math.PI/180,0,'YXZ');
  OL_WIDTH.value=.0025;
  if(view!=='Follow'){
    const hand=view==='Fist',side=view==='Side';
    if(side){camera.position.set(necro?4.55:3.7,1.65,2.15);camera.lookAt(0,necro?1.48:1.1,0);camera.fov=38;}
    else {
      frame.getWorldQuaternion(q);
      const [x,y,z,dist]=hand?[0,row.grip,0,.44]:(row.focus||[0,.103,0,1.72]);
      frame.localToWorld(center.set(x,y,z));
      const back=view==='Reverse'?-1:1;
      camera.position.copy(center).add(p.set((id==='hook'?.34:.16)*dist,.055*dist,dist*back).applyQuaternion(q));
      camera.up.set(0,1,0).applyQuaternion(q);camera.lookAt(center);camera.up.set(0,1,0);
      camera.fov=46;OL_WIDTH.value=.0011;
    }
  }
  camera.updateProjectionMatrix();renderer.render(scene,camera);
}
for(let i=0;i<48;i++)step(1/60);
for(const [k,v] of Object.entries(selection))$('item').add(new Option(v.item,k));
$('item').value=id;$('zone').value=dark?'ice':'sun';$('who').textContent=form.title;
const gripY=root.getObjectByName('Grip')?.userData.gripY ?? row.grip;
$('mark').textContent='Grip Y '+gripY.toFixed(3) + (Math.abs(gripY-row.grip)>.0001?' · legacy '+row.grip.toFixed(3):'');
for(const field of ['item','zone'])$(field).onchange=()=>{params.set(field,$(field).value);location.search=params;};
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'Play':'Pause';};
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;});
if(manual)document.querySelector('nav').remove();
draw();
window.armory={step,draw,root,frame,player,hero,camera,renderer,form};
let last=performance.now();
function loop(now){
  if(!paused)step(Math.min(.05,(now-last)/1000),$('pose').value);
  draw($('view').value);last=now;requestAnimationFrame(loop);
}
if(!manual)requestAnimationFrame(loop);
