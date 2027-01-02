// Boss arrival, the old generic boss moves, danger circles, tides, boss death and reset.
import { createBossClip } from '../share/clip.js';
import { firstBoss } from '../save.js';
import { $, rng, scene, renderer } from '../core.js';
import { sfx } from '../audio.js';
import * as THREE from 'three';
import { BOSS_KITS } from '../data/bossKits.js';
import { stageLamps } from '../boss/stageLamps.js';
import { attachIceMace } from '../iceMace.js';
import { attachToBone } from '../models.js';
import { ZONE, collide, groundY, walkable } from '../world.js';
import { RULES } from '../data/creatorStats.js';
import { CLASSES } from '../data/classes.js';
import { NEW } from '../data/newLooks.js'; import { KEEP_DEMO } from '../data/keepDemo.js';   // KEEPDEMO
import { bossLoot, firstSword } from '../stones/weaponDrops.js';
import { award } from '../treasure.js';
import { unlockAura } from '../looks/heroLooks.js';   // VESPERLOCK
import { AURAS } from '../data/auras.js';
import { BOSS_TABLES } from '../data/oranges.js';
import { VESPER_LOOT, VESPER_PLACE } from '../data/vesperlock.js';
import { ORREN_LOOT, ORREN_PLACE } from '../data/duskGuardian.js';   // THE GUARDIAN
const ASIDE={vesperlock:{aura:VESPER_LOOT.aura,chest:VESPER_PLACE.chest},orren:{aura:ORREN_LOOT.aura,chest:ORREN_PLACE.chest}};
import { markBossBeaten } from '../scaling.js';
import { coop } from '../coop/state.js';   // CO-OP
import { spoils/* NEWKEEP: ./bossSpoils.js */, BRAINS, G, bossScene, arrows, banner, bossChest, buildAnchor, burst, clearAim, dungeon, eggsFromBoss, enemies, heroSnapshot, 
  checkDeed, hurtPlayer, makeEnemy, player, poof, ringFx, safeSpot, saveNow, souls, st, toast, travel } from './index.js';

const teles=[],tides=[],lamps=stageLamps(scene);   // NEW LOOKS: lamps dim while a tall boss stands in them
export const bossType=()=>ZONE.boss||'captain';
const bossText=e=>({rise:e.def.name+' rises!',crew:'All hands on deck!',final:'The tide rises!',tide:'Tide incoming! Dodge (Space) through the waves',...e.def.bossText});
// quiet = no entrance (CO-OP: a friend who comes back into the fight)
export function spawnBoss(quiet,who/* VESPERLOCK: { type, at } = somebody else than the zone's own boss */){makeEnemy(who?.type||bossType(),...(who?.at||ZONE.bossSpawn));G.boss=enemies[enemies.length-1];G.boss.phase=1;G.boss.sumT=0;G.boss.tideT=4;G.boss.slam=null;G.boss.melee=0;
  G.boss.fg.visible=false;G.boss.g.children.forEach(c=>{if(c.isSprite)c.visible=false;});
  if(G.boss.mdl&&G.boss.def.sculpt){const held=n=>G.boss.mdl.body.getObjectByName(n);   // NEW LOOKS: right size already, weapons in hand (js/data/newLooks.js)
    G.boss.anchor=held('prop_anchor')||null;const core=held('head_hammer');if(core)G.boss.mace={mace:{userData:{core}}};}
  else if(G.boss.mdl&&G.boss.def.rig==='troll'){G.boss.mdl.body.scale.setScalar(2.2);G.boss.mace=attachIceMace(G.boss.mdl.body,1.1,G.boss.def.mace);}
  else if(G.boss.mdl&&G.boss.def.bossScale){G.boss.mdl.body.scale.setScalar(G.boss.def.bossScale);}   // FIRE: the Forge Tyrant carries his own hammer (def.weapon)
  else if(G.boss.mdl){G.boss.mdl.body.scale.setScalar(2);const an=buildAnchor();G.boss.anchor=attachToBone(G.boss.mdl.body,'mixamorigRightHand',an,{size:.55,rot:[Math.PI/2,0,0],offset:[0,-.5,0]});
    if(!G.boss.anchor){an.position.set(.6,1.1,.25);G.boss.mdl.body.add(an);}}
  else{G.boss.g.scale.setScalar(2);}
  BRAINS[G.boss.type]?.start?.(G.boss);
  {const at=BOSS_KITS[G.boss.type]?.phases.at||[.5,.25];$('bossBar').querySelectorAll('b').forEach((m,i)=>{m.style.left=(at[i]*100)+'%';});}   // phase marks on the health bar
  $('bossBar').querySelector('.nm').textContent=G.boss.def.name;$('bossBar').style.display='block';
  if(quiet!==true&&bossScene.enter(G.boss));else{sfx('boss');if(!ZONE.openVale)banner(bossText(G.boss).rise); // OPENWORLD: the boss bar leaves Orison visible
  G.shake=.4;}$('wave').textContent='Boss';}
function teleCircle(x,z,r,time){sfx('telegraph');const grp=new THREE.Group();
  const fill=new THREE.Mesh(new THREE.CircleGeometry(1,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(2.4,.35,.25),transparent:true,opacity:.28,depthWrite:false,toneMapped:false}));
  const edge=new THREE.Mesh(new THREE.RingGeometry(.94,1,64).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(3,.5,.3),transparent:true,opacity:.9,depthWrite:false,toneMapped:false}));
  edge.scale.setScalar(r);fill.scale.setScalar(.01);grp.add(fill,edge);grp.position.set(x,groundY(x,z)+.06,z);grp.userData.ui=true;/* PHOTO */scene.add(grp);
  const tl={grp,fill,edge,r,t:0,time};teles.push(tl);return tl;}
function clearTele(tl){scene.remove(tl.grp);tl.grp.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});teles.splice(teles.indexOf(tl),1);}
function launchTides(){const axis=rng()<.5?'x':'z',dir=rng()<.5?1:-1;
  for(let k=0;k<2;k++){const m=new THREE.Mesh(new THREE.BoxGeometry(axis==='x'?.9:40,1.7,axis==='x'?40:.9),
      new THREE.MeshBasicMaterial({color:new THREE.Color(.35,1.5,1.7),transparent:true,opacity:0,depthWrite:false,toneMapped:false}));
    const start=-22*dir;if(axis==='x')m.position.set(start,.85,0);else m.position.set(0,.85,start);scene.add(m);
    tides.push({damage:Math.round(RULES.tide*G.boss.def.specialScale),m,axis,dir,pos:start,delay:1.1+k*1.1,hit:false});}
  toast(bossText(G.boss).tide);}
export function bossThink(e,d,dx,dz,p,dt){const pp=player.position;const frac=e.hp/e.max;
  if(e.phase===1&&frac<.5){e.phase=2;banner(bossText(e).crew);summonCrew(e,6);}
  if(e.phase===2&&frac<.25){e.phase=3;banner(bossText(e).final);e.tideT=1.5;}
  if(e.phase>=2){e.sumT+=dt;if(e.sumT>16){e.sumT=0;if(enemies.filter(o=>!o.dead&&o!==e).length<3)summonCrew(e,4);}}
  if(e.phase>=3){e.tideT-=dt;if(e.tideT<=0){e.tideT=8;launchTides();}}
  e.melee=Math.max(0,e.melee-dt);
  if(e.slam){const s=e.slam;s.t+=dt;if(s.t>=s.time){sfx('slam');clearTele(s.tl);e.slam=null;e.swing=.25;e.atk=e.phase>=2?2.2:2.8;G.shake=.35;
      ringFx(s.x,s.z,.5,3.4,new THREE.Color(2.6,1.2,.6),.5);burst(s.x,.5,s.z,new THREE.Color(1.8,1.4,1.1),26);
      if(Math.hypot(pp.x-s.x,pp.z-s.z)<3.3&&!st.jump)hurtPlayer(Math.round((RULES.slam+(e.phase-1)*RULES.slamPerPhase)*e.def.specialScale));}
    return false;}
  if(e.stun>0||st.jump)return false;
  if(d<e.def.reach&&e.melee<=0){e.melee=e.def.atkCd;e.swing=.25;hurtPlayer(e.def.dmg);return false;}
  if(e.atk<=0&&d<9){const tl=teleCircle(pp.x,pp.z,3.3,1.15);e.slam={tl,x:pp.x,z:pp.z,t:0,time:1.15};return false;}
  if(d>e.def.reach*.9){p.x+=dx/d*e.spd*dt;p.z+=dz/d*e.spd*dt;return true;}
  return false;}
function summonCrew(e,n){for(let i=0;i<n;i++){const a=i/n*Math.PI*2;{const sp=safeSpot(e.g.position.x+Math.cos(a)*3,e.g.position.z+Math.sin(a)*3,0,0);makeEnemy((e.def.crew||['sailor','archer'])[rng()<.25?1:0],sp[0],sp[1]);}}}
export const bossClip=createBossClip(renderer.domElement,{toast:t=>toast(t),sfx});   // CLIP: save the fight as a video
export function updBossSys(dt){bossClip.watch(G.boss);const pp=player.position;for(const b of Object.values(BRAINS))b.update(dt);lamps.update(G.boss);
  for(const tl of teles){tl.t+=dt;const k=Math.min(1,tl.t/tl.time);tl.fill.scale.setScalar(tl.r*k);tl.fill.material.opacity=.18+.25*k;tl.edge.material.opacity=.6+.4*Math.sin(G.t*25);}
  for(let i=tides.length-1;i>=0;i--){const w=tides[i];
    if(w.delay>0){w.delay-=dt;w.m.material.opacity=.15+.15*Math.sin(G.t*20);continue;}
    w.m.material.opacity=.75;w.pos+=w.dir*11*dt;if(w.axis==='x')w.m.position.x=w.pos;else w.m.position.z=w.pos;
    const pc=w.axis==='x'?pp.x:pp.z;
    if(!w.hit&&Math.abs(pc-w.pos)<.8&&!st.dodge&&!st.jump){w.hit=true;hurtPlayer(w.damage);const push=w.dir*2.5;const q={x:pp.x+(w.axis==='x'?push:0),z:pp.z+(w.axis==='z'?push:0)};collide(q,.45);if(walkable(q.x,q.z)){pp.x=q.x;pp.z=q.z;}burst(pp.x,1,pp.z,new THREE.Color(.6,2,2.2),14);}
    if(Math.abs(w.pos)>23){scene.remove(w.m);w.m.geometry.dispose();w.m.material.dispose();tides.splice(i,1);}}
  if(G.boss){const f=Math.max(0,G.boss.hp/G.boss.max);$('bossBar').querySelector('i').style.width=(f*100)+'%';}}
export function onBossDeath(e){G.stories?.won(e.type);   // STORIES: who he was, told once
  const x=e.g.position.x,z=e.g.position.z;poof(x,z,3);burst(x,2,z,new THREE.Color(2.8,2.2,.8),50);ringFx(x,z,.5,9,new THREE.Color(2.8,2,.6),1);G.shake=.6;
  // STONES: weapons for the hero's class + 1-2 Tidestones (js/stones/weaponDrops.js)
  if(e.type==='orren'&&ORREN_LOOT.orangeFirst&&G.hero&&!G.hero.worldBosses?.orren)((G.hero.loot??={}).orren??={}).dry=Object.fromEntries((BOSS_TABLES.orren?.oranges||[]).map(id=>[id,99]));   // THE GUARDIAN: the first win gives one of his orange weapons for sure
  const loot=bossLoot(rng,{kinds:CLASSES[G.hero?.cls||'warrior']?.weapons,level:e.def.level||G.wave,/* SCALING: gear at the boss's level */run:G.run,boss:e.type,book:(G.hero?((G.hero.loot??={})[e.type]??={}):{})});
  const own=firstSword(e.type,G.hero,{kinds:CLASSES[G.hero?.cls||'warrior']?.weapons,level:NEW.keepDemo&&KEEP_DEMO.gifts[e.type]||e.def.level||G.wave,rng});if(own)loot.gear[0]=own;if(NEW.keepDemo)loot.gear.length=1;/* KEEPDEMO: his own sword and nothing else */   // FIRST SWORDS: the first win gives his own sword
  const won=award(heroSnapshot(),G.run,{zone:ZONE.id,zoneName:ZONE.name,enemy:e.type,level:e.def.level,tier:e.def.tier/* SCALING: treasure gold at the boss's level and tier */},loot.gear,!G.quickHero&&firstBoss(e.type),rng,loot.stones);
  st.inv=G.hero.inv;st.gold=G.hero.gold;$('gold').textContent=st.gold+' gold';
  if(ZONE.map?.drops&&won)spoils.drop(x,z,won);   // NEWKEEP: he drops it all, no chest and no portal afterwards
  while(teles.length)clearTele(teles[0]);for(const w of tides){scene.remove(w.m);}tides.length=0;for(const b of Object.values(BRAINS))b.clear();
  // The level is over: no more waves, every leftover enemy fades away, then the portal home opens near the rewards.
  G.toSpawn=0;for(const o of enemies)if(o!==e&&!o.dead){clearAim(o);poof(o.g.position.x,o.g.position.z,1);o.dead=.001;}
  for(const a of arrows)scene.remove(a.m);arrows.length=0;
  checkDeed(e.type);   // SHOPS: what a sleeping orange wanted
  souls.onBossKill(e);   // SOULS: one boss token per boss kill + boss soul / legendary roll
  if(e.def.aside)return asideWon(e);   // VESPERLOCK: the Vale goes on
  bossClip.won();G.boss=null;G.bossBeaten=true;if(G.hero){G.hero.bossKills=(G.hero.bossKills||0)+1;if(!(ZONE.map?.last?.boss&&e.type!==ZONE.map.last.boss))/* THE NEW KEEP: the Captain is only halfway */markBossBeaten(G.hero,ZONE.id,e.def.tier);/* SCALING: unlocks Hard here */eggsFromBoss(e);saveNow();}$('bossBar').style.display='none';
  if(dungeon?.miniDown?.(e))return;   // DUNGEON MAPS: halfway through a map, the dungeon goes on
  banner('Victory!','victory',4);dungeon?.won();/* RUNS: boss pip done */$('wave').textContent='Cleared';
  if(coop.on)coop.won();   // CO-OP: a hero who was down gets up for the treasure; no portal home, the end card takes its place
  if(ZONE.map?.drops)return;
  setTimeout(()=>{if(G.bossBeaten&&!st.dead){if(!coop.on)travel.addArena(x,z);bossChest.spawn(x,z,travel.arenaSpot());}},2200);}   // BOSSCHEST: a chest to open, not a button
// VESPERLOCK: a boss who is not the end of his zone. Remembered in hero.worldBosses, a chest, no portal, no Hard unlock.
function asideWon(e){bossClip.won();G.boss=null;$('bossBar').style.display='none';const first=!(G.hero?.worldBosses?.[e.type]>0);
  if(G.hero){(G.hero.worldBosses??={})[e.type]=(G.hero.worldBosses[e.type]||0)+1;G.hero.bossKills=(G.hero.bossKills||0)+1;eggsFromBoss(e);
    const aura=ASIDE[e.type].aura;if(first&&unlockAura(G.hero,aura))setTimeout(()=>toast('New aura in your Wardrobe: '+AURAS[aura].name),e.type==='orren'?7600:5200);saveNow();}
  banner('Victory!','victory',4);setTimeout(()=>{if(!st.dead)bossChest.spawn(...ASIDE[e.type].chest);},1500);}
// TRAVEL: retire the temporary victory portal when a run resets.
export function resetBoss(){bossScene.clear();for(const b of Object.values(BRAINS))b.clear();$('treasureBtn').hidden=true;bossChest.clear();travel.reset();G.boss=null;G.bossBeaten=false;G.shake=0;while(teles.length)clearTele(teles[0]);for(const w of tides)scene.remove(w.m);tides.length=0;$('bossBar').style.display='none';$('win').style.display='none';}
$('winGo').addEventListener('click',()=>{$('win').style.display='none';});
