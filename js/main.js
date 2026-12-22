import {createAtlas} from './map/atlas.js'; // MAP: shared charts
// STONES: item pictures are drawn by js/stones/bagUi.js now
// Tidefall main game: player, input, enemies, boss, combat, loot, inventory, UI and the game loop.
// GRAPHICS: session independent visual settings and wind.
import { graphics, graphicsKey } from './graphics/preferences.js';
import { lookFor } from './data/zoneLooks.js';
import { impactCamera } from './graphics/impactCamera.js';   // GRAPHICS
import { actorLight } from './graphics/actors.js';
import { breeze } from './graphics/materials.js';
import {createHero} from './heroModel.js';
import {saveHero,newHero} from './save.js';
// TRAVEL: zone handoffs keep the saved hero rather than creating a Tester.
import {createTravel,arrivingHero,routeHero,TOWN_ID} from './travel.js';
import {initMenus,openPause,menuOpen,toTitle,closeMenus,openClassMaster} from './menus.js';   // LOOKS: Class Master screen
import {titleFrame} from './title/titleScene.js';   // TITLESCENE: 3D title backdrop
import {createHeroStage} from './heroStage.js';
import {createBossChest} from './bossChest.js';
import {createBlueButterfly} from './secrets/blueButterfly.js';   // BUTTERFLY: the secret blue butterfly (looks only for now)   // BOSSCHEST: the glowing chest a boss leaves behind
import {createWeaponLooks} from './stones/weaponLooks.js';   // STONEFX:
import {OL_WIDTH} from './core.js';
import {sfx,cycleVolume,volumeLabel,volumeIcon} from './audio.js';
import {icon} from './ui/icons.js';   // ICONS: the drawn icon set
import {startMusic} from './music.js';
import {createPetFollow} from './pets/petFollow.js';
import {absorb} from './pets/petCombat.js';
import {updateCompanion} from './pets/petCombatView.js';
const companion={};
import {activePet,addXp,rewardKill} from './pets/petProgress.js';
import {createPetUi} from './pets/petUi.js';
import {rollEggs,petState,equip,grantAll} from './pets/eggs.js';
import {setBonusPet,bonus} from './pets/petBonuses.js';
import {PET_ORDER} from './data/eggDrops.js';
// ELITES + SOULS (js/elites.js, js/souls/): rare elite enemies, soul drops, the Soul Altar and the Spirit Medium.
import {createElites} from './elites.js';   // ELITES:
import {createRares} from './rares/rares.js';   // RARES: 1 in 100 wave spawns (js/data/rares.js)
import {createSouls} from './souls/souls.js';   // SOULS:
import {createSoulUi} from './souls/soulUi.js';   // SOULS:
import {soulBonus,addSoulStats,refreshBonuses,grantAllSouls,altarHint} from './souls/soulState.js';   // SOULS:
import {updLowHealth} from './lowHealth.js';
import * as THREE from 'three';
import { combatFx } from './combatFx.js';
import { createAbilityEngine } from './abilityEngine.js';
import { createMinions, testForm } from './minions/minions.js';   // MINIONS: summoned fighters (js/minions/)
import { createIceGiant } from './boss/iceGiant.js';
import { createDrownedCaptain } from './boss/drownedCaptain.js';
import { captainProps } from './boss/captainProps.js';
import { createForgeTyrant } from './boss/forgeTyrant.js';
import { forgeFloor } from './boss/forgeProps.js';
import { bossLooks } from './boss/bossStandIns.js';
import { openBossTestPanel } from './boss/bossTestPanel.js';
import { BOSS_KITS } from './data/bossKits.js';
import { modelFor } from './data/gear.js';
import './data/abilityOverrides.js';   // Ability Lab edits, applied over the default ability and animation data
import { openAbilityLab } from './abilityLab.js';
import { addBow, animateAttack } from './enemyMotion.js';
import { attachIceMace } from './iceMace.js';
import { gamePost } from "./graphics/post.js";  // GRAPHICS
import {isTouch,mulberry32,rng,R,H,$,renderer,scene,FOG,camera,sunDir,skyMat,skyGeo,sky,pmrem,skyScene,hemi,sun,makeTex,speckle,stone,texFlag,texWall,texWood,texNoise,glowTex,M,glowMat,toonRamp,toonCache,toonOf,OUTLINE_COL,olCache,outlineMat,outline,skinOlMat,outlineSkinned} from './core.js';
import {MODELS,gltfLoader,tintCache,spawnModel,attachToBone} from './models.js';
import {ARENA,ZONE,EDIT,BASE,zoneTick,shoreZ,heightAt,WATER_Y,boxes,circles,boxUV,rubbleSpots,driftPetals,rune,runeLight,lanterns,torches,banners,DOCK,wreck,sail,waterGeo,wBase,water,MOTES,moteGeo,motePos,moteSeed,motes,onDock,walkable,collide,groundY,edgeDist} from './world.js';
import { spawnStats, attackScale, legendaryChance, RULES } from './data/creatorStats.js';
import { ENEMIES } from './data/enemies.js';
import { RAR,SLOTS,TWO_HANDED } from './data/items.js';
import { CLASSES } from './data/classes.js';
import { gearStats } from './equip.js';
// STONES: one weapon + Tidestones (js/stones/, js/fx/stoneFx.js): Bag UI, combat effects, drops, the Stonecutter.
import {createBag} from './stones/bagUi.js';import {createStoneCombat} from './stones/stoneCombat.js';import {createStoneFx} from './fx/stoneFx.js';
import {bossLoot,makeWeapon} from './stones/weaponDrops.js';/* RARES: makeWeapon */import {unlockAura} from './looks/heroLooks.js';import {rollTidestone,stoneName} from './data/tidestones.js';import {giveStone} from './stones/stoneRules.js';import {renderStonecutter} from './stones/stoneUi.js';import {fitSockets} from './stones/stoneRules.js';import {stoneTestKit} from './stones/testKit.js';
import {firstBoss} from './save.js';
import {award,claimOverflow} from './treasure.js';
import {wallet,openTreasure,showBossEggs} from './treasureUi.js';
import {TREASURE} from './data/treasure.js';
let run;
import {loadout,rankUp,choose,refund,ward,tickWards,syncSkills,slotsFor} from './skills.js';
import {heroBase} from './heroStats.js';
import {xpToNext,convertXp,killGold,tierFor,tierOf,markBossBeaten,MAX_LEVEL,enemyLevel,chestGold,petKillXp} from './scaling.js';   // SCALING: XP curve, enemy levels, tiers (numbers: js/data/scaling.js)   // BALANCE: class base stats + level growth (js/data/classStats.js)
import {createLooksGame} from './looks/looksGame.js';   // LOOKS: class form model, dye, aura, Class Master, Wardrobe
import {createFireLooks} from './fire/fireLooks.js';   // FIRE: moving flames, embers and lava glow on the fire enemies
import {equipWeapon} from './weapons.js';import {createTreeCombat} from './skillTreeCombat.js';import {renderTree} from './skillTreeUi.js';import {learn as learnNode,takeBack as takeBackNode} from './skillTree.js';import {skillIconUrl} from './data/skillTree.js';   // SKILLTREE: Awakenings, Apex and passives in combat
import {createHub} from './hub.js';   // HUB: one inventory hub with tabs   // FIRE: enemies that hold a weapon (def.weapon)
import {RUNS} from './data/runs.js';import {layoutRun} from './runs/runLayout.js';import {pickRun} from './runs/runPicker.js';import {createRunDirector} from './runs/runDirector.js';import {createRunLooks} from './runs/runLooks.js';   // RUNS: dungeon runs (rooms, gates, treasure, boss)
let kit=loadout({lvl:1}),wards={};
// TRAVEL: missing kind on older custom zones means combat.
const IS_TOWN=ZONE.kind==='town';startMusic(ZONE);
// ================= player =================
const player=new THREE.Group();scene.add(player);
const steel=new THREE.MeshStandardMaterial({color:'#9fb0c8',metalness:.7,roughness:.3});
const gold=new THREE.MeshStandardMaterial({color:'#e0a83a',metalness:.8,roughness:.3});
const P={};
{const body=new THREE.Mesh(new THREE.CapsuleGeometry(.36,.6,6,14),steel);body.position.y=1.05;player.add(body);P.body=body;
  const belt=new THREE.Mesh(new THREE.TorusGeometry(.37,.06,6,18),gold);belt.rotation.x=Math.PI/2;belt.position.y=.82;player.add(belt);P.belt=belt;
  const head=new THREE.Mesh(new THREE.SphereGeometry(.27,16,12),steel);head.position.y=1.76;player.add(head);
  const crest=new THREE.Mesh(new THREE.BoxGeometry(.06,.25,.45),new THREE.MeshStandardMaterial({color:'#d43a4a'}));crest.position.y=2.02;player.add(crest);P.crest=crest;
  const visor=new THREE.Mesh(new THREE.BoxGeometry(.3,.05,.1),glowMat(.6,1.9,2.5));visor.position.set(0,1.77,.24);player.add(visor);
  for(const s of [-1,1]){const pad=new THREE.Mesh(new THREE.SphereGeometry(.24,12,8),gold);pad.scale.set(1.2,.8,1.1);pad.position.set(.42*s,1.47,0);player.add(pad);}
  const cape=new THREE.Mesh(new THREE.PlaneGeometry(.85,1.25,4,6).translate(0,-.62,0),new THREE.MeshStandardMaterial({color:'#c0304a',roughness:.8,side:THREE.DoubleSide}));cape.position.set(0,1.55,-.32);player.add(cape);P.cape=cape;
  for(const s of [-1,1]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.11,.09,.6,8),new THREE.MeshStandardMaterial({color:'#2d3a5a'}));leg.geometry.translate(0,-.3,0);leg.position.set(.15*s,.62,0);player.add(leg);P[s<0?'legL':'legR']=leg;}
  const arm=new THREE.Group();arm.position.set(.5,1.25,.05);player.add(arm);P.arm=arm;
  const sword=new THREE.Group();const blade=new THREE.Mesh(new THREE.BoxGeometry(.1,1.3,.03),glowMat(.7,1.9,2.6));blade.position.y=.7;sword.add(blade);
  sword.add(new THREE.Mesh(new THREE.BoxGeometry(.36,.06,.08),gold));sword.rotation.set(.9,0,-.2);sword.position.set(0,-.25,.1);arm.add(sword);
  player.traverse(o=>{if(o.isMesh)o.castShadow=true;});outline(player,.06);
  const ring=new THREE.Mesh(new THREE.RingGeometry(.58,.7,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#6fe0ff',transparent:true,opacity:.6,depthWrite:false}));ring.position.y=.04;ring.userData.keep=true;player.add(ring);
  const pl=new THREE.PointLight('#7fdcff',3,4,2);pl.position.set(.5,1.4,.4);player.add(pl);}
// The Meshy hero model (hides the code-built hero above once it has loaded).
const heroModel=createHero(player);const looks=createLooksGame({scene,texture:glowTex,player,heroModel,sfx,toast:m=>toast(m),zone:ZONE,groundY,circles,talk:()=>openClassMaster()});   // LOOKS:
let heroWalk=false;const stuck={t:0,want:0,x:0,z:0};   // STUCK: see the hero movement update
// Close-up hero view for character creation (and later the inventory): see js/heroStage.js.
const stage=createHeroStage({scene,camera,target:player,renderer});
const weaponLooks=createWeaponLooks({scene,heroModel,player,sfx});globalThis.tfWeaponLooks=weaponLooks;   // STONEFX: stoneword looks on the held weapon (js/stones/weaponLooks.js)

const st={hp:200,maxHp:200,lvl:1,xp:0,next:xpToNext(1)/* SCALING: was 60 */,gold:0,dmg:22,buff:0,invuln:0,dead:false,
  cd:{Q:0,W:0,E:0,R:0,S:0},crit:.12,ms:0,regen:2,gb:{dmg:0,hp:0,crit:0,ms:0,regen:0},inv:[],eq:{},kills:0,pick:null,pots:2,potCd:0,hit:null,spin:0,spinTick:0,jump:null,dodge:null,swing:0,atkCd:0,target:null};


// ================= input =================
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),gplane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3();
const moveTo=new THREE.Vector3().copy(player.position);let moving=false,held=false,steer=null;const aim=new THREE.Vector3();let hasAim=false;
function ground(e){ndc.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(ndc,camera);return ray.ray.intersectPlane(gplane,hit)?hit:null;}
const marker=new THREE.Mesh(new THREE.RingGeometry(.3,.42,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#bff0ff',transparent:true,opacity:0,depthWrite:false}));marker.position.y=.06;scene.add(marker);
function nearestTo(p,r){let best=null,bd=r;for(const e of enemies){if(e.dead||e.spawn<1)continue;const d=Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z);if(d<bd){bd=d;best=e;}}return best;}
function pickEnemy(p){let best=null,bd=1.4;for(const e of enemies){if(e.dead)continue;const d=Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z);if(d<bd){bd=d;best=e;}}return best;}
function press(e,first){if(!running)return;const p=ground(e);if(!p)return;aim.copy(p);hasAim=true;
  if(first)steer=null;   // STEER: set below, only when this press is about walking or fighting (not a chest or an NPC)
  if(first&&butterfly?.hitAt(e.clientX,e.clientY,camera))return;   // BUTTERFLY: a click on it only startles it
  if(first){const c=bossChest.clickAt(p);if(c){st.target=null;moveTo.set(c.x,0,c.z);moving=true;return;}}   // BOSSCHEST: click the chest = walk up and open it
  if(first){if(looks.clickAt?.(e.clientX,e.clientY,camera,p)){const n=looks.npcSpot();st.target=null;moveTo.set(n.x,0,n.z);moving=true;return;}looks.cancelTalk?.();}   // LOOKS: click the Class Master = walk over and talk (bumping him does nothing)
  if(first){const en=pickEnemy(p);if(en){st.target=en;moving=false;steer={clientX:e.clientX,clientY:e.clientY};return;}}
  if(st.target&&!first)return;
  st.target=null;moveTo.copy(p);moving=true;steer={clientX:e.clientX,clientY:e.clientY};if(first){marker.position.x=p.x;marker.position.z=p.z;marker.material.opacity=.9;marker.scale.setScalar(1);}}
const cv=renderer.domElement;
let zoom=1;try{zoom=+localStorage.getItem('tf_zoom')||1;}catch(e){}
const setZoom=z=>{zoom=Math.min(1.7,Math.max(.55,z));try{localStorage.setItem('tf_zoom',zoom);}catch(e){}};
cv.addEventListener('wheel',e=>{e.preventDefault();if(EDITING)return;setZoom(zoom*(1+e.deltaY*.0012));},{passive:false});
const touches=new Map();let pinchD=0;
cv.addEventListener('pointerdown',e=>{if(EDITING)return;touches.set(e.pointerId,[e.clientX,e.clientY]);if(touches.size===2){const [a,b]=[...touches.values()];pinchD=Math.hypot(a[0]-b[0],a[1]-b[1]);held=false;moving=false;return;}if(st.dead)return;held=true;cv.setPointerCapture(e.pointerId);press(e,true);});
cv.addEventListener('pointermove',e=>{if(touches.has(e.pointerId))touches.set(e.pointerId,[e.clientX,e.clientY]);if(touches.size===2){const [a,b]=[...touches.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinchD>0)setZoom(zoom*pinchD/d);pinchD=d;return;}const p=ground(e);if(p){aim.copy(p);hasAim=e.pointerType==='mouse'||held;}if(steer&&held)steer={clientX:e.clientX,clientY:e.clientY};if(held&&!st.target)press(e,false);});
for(const ev of ['pointerup','pointercancel'])cv.addEventListener(ev,e=>{touches.delete(e.pointerId);if(touches.size<2)pinchD=0;held=false;});
const keyMap={q:'Q',w:'W',e:'E',r:'R',' ':'S'};
addEventListener('keydown',e=>{if(EDITING||menuOpen()||$('treasure').open)return;const kl=e.key.toLowerCase();if(kl==='escape'){if(inv.classList.contains('open'))toggleInv(false);else if(running&&!st.dead)openPause();return;}const hk=HUB_KEYS[kl];if(hk&&(running||inv.classList.contains('open'))){hubKey(hk);return;}if(!running)return;graphicsKey(e,toast);
  if(kl==='n'){cycleVolume();sndLabel();return;} // MAP: M opens the map
  if(e.key==='2'){drink();return;}const k=keyMap[e.key.toLowerCase()];if(k){e.preventDefault();cast(k);}});
for(const k of ['Q','W','E','R','S'])$('a'+k).addEventListener('click',()=>cast(k));
$('aP').addEventListener('click',()=>drink());

// ================= enemies =================
const enemies=[];
const eMat={body:new THREE.MeshStandardMaterial({color:'#3d6ea8',roughness:.7}),stripe:new THREE.MeshStandardMaterial({color:'#e8e2d0',roughness:.7}),
  skin:new THREE.MeshStandardMaterial({color:'#7fc4a8',roughness:.6}),hat:new THREE.MeshStandardMaterial({color:'#3a2a2a',roughness:.8}),
  eye:glowMat(2.6,2.2,.4),blade:new THREE.MeshStandardMaterial({color:'#c8ccd4',metalness:.8,roughness:.3})};
for(const k in eMat)eMat[k]=toonOf(eMat[k]);
const eGeo={body:new THREE.CapsuleGeometry(.3,.45,4,10),stripe:new THREE.TorusGeometry(.31,.05,5,14),head:new THREE.SphereGeometry(.26,12,10),
  hat:new THREE.CylinderGeometry(.18,.24,.22,8),brim:new THREE.CylinderGeometry(.42,.42,.04,10),eye:new THREE.SphereGeometry(.05,6,6),blade:new THREE.BoxGeometry(.05,.6,.03)};
const hpBg=new THREE.SpriteMaterial({color:'#1a0f18',depthTest:false}),hpFgM=new THREE.SpriteMaterial({color:'#ff5a6e',depthTest:false});
// ================= enemy definitions (one entry per enemy type, used everywhere) =================

function buildSailorShape(){
  const g=new THREE.Group();
  const b=new THREE.Mesh(eGeo.body,eMat.body);b.position.y=.75;g.add(b);
  for(const y of [.6,.82]){const s=new THREE.Mesh(eGeo.stripe,eMat.stripe);s.rotation.x=Math.PI/2;s.position.y=y;g.add(s);}
  const h=new THREE.Mesh(eGeo.head,eMat.skin);h.position.y=1.38;g.add(h);
  const hat=new THREE.Mesh(eGeo.hat,eMat.hat);hat.position.y=1.62;g.add(hat);const brim=new THREE.Mesh(eGeo.brim,eMat.hat);brim.position.y=1.53;g.add(brim);
  for(const s of [-1,1]){const e=new THREE.Mesh(eGeo.eye,eMat.eye);e.position.set(.1*s,1.42,.22);g.add(e);}
  const arm=new THREE.Group();arm.position.set(.36,1,.05);const bl=new THREE.Mesh(eGeo.blade,eMat.blade);bl.position.y=.3;bl.rotation.x=.6;arm.add(bl);g.add(arm);
  g.traverse(o=>{if(o.isMesh)o.castShadow=true;});outline(g,.055);
  return {g,arm};}
const crabShell=toonOf(new THREE.MeshStandardMaterial({color:'#d0603e'})),crabBelly=toonOf(new THREE.MeshStandardMaterial({color:'#f2c79a'})),barnM=toonOf(new THREE.MeshStandardMaterial({color:'#e9e1cf'}));
// CRAB: the Crimson Crab model (assets/models/crimson_crab.glb, MODELS.crimsonCrab) when it has loaded; the code-built crab otherwise.
// c is the part that flips over (Jump Attack) and lunges; flipY lifts it so it lies on its back above the ground.
function buildCrab(){const m=spawnModel('crimsonCrab');
  if(m){const g=new THREE.Group(),c=new THREE.Group();g.add(c);c.add(m.body);c.userData.flipY=MODELS.crimsonCrab.height*.55;return {g,crab:c,legs:[],claws:[],mdl:m};}
  const g=new THREE.Group(),c=new THREE.Group();g.add(c);
  const shell=new THREE.Mesh(new THREE.DodecahedronGeometry(.85,1),crabShell);shell.scale.set(1.3,.55,1.05);shell.position.y=.78;c.add(shell);
  const belly=new THREE.Mesh(new THREE.CylinderGeometry(.85,.7,.22,12),crabBelly);belly.scale.set(1.25,1,1);belly.position.y=.52;c.add(belly);
  for(let k=0;k<7;k++){const bn=new THREE.Mesh(new THREE.ConeGeometry(R(.08,.16),R(.12,.25),6),barnM);const a=R(0,6.28),r=R(.1,.6);bn.position.set(Math.cos(a)*r,1.12+R(-.05,.05)-r*.25,Math.sin(a)*r*.8);c.add(bn);}
  for(const sx of [-1,1]){const st2=new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,.35,6),crabBelly);st2.position.set(.25*sx,1.15,.72);c.add(st2);
    const ey=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),glowMat(2.6,2.1,.4));ey.position.set(.25*sx,1.34,.74);c.add(ey);}
  const claws=[];for(const sx of [-1,1]){const cg=new THREE.Group();cg.position.set(.95*sx,.7,.75);
    const arm=new THREE.Mesh(new THREE.CylinderGeometry(.1,.12,.6,8),crabShell);arm.rotation.x=Math.PI/2;arm.position.z=.2;cg.add(arm);
    const pin=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),crabShell);pin.scale.set(.8,.6,1.3);pin.position.z=.65;cg.add(pin);
    const top=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),crabShell);top.scale.set(.7,.5,1.4);top.position.set(0,.18,.7);cg.add(top);cg.userData.top=top;c.add(cg);claws.push(cg);}
  const legs=[];for(const sx of [-1,1])for(let k=0;k<3;k++){const lg=new THREE.Mesh(new THREE.CylinderGeometry(.05,.035,.85,6),crabShell);lg.geometry.translate(0,-.42,0);
    lg.position.set(.8*sx,.65,(k-1)*.38);lg.rotation.z=sx*1.05;c.add(lg);legs.push(lg);}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true;});outline(g,.05);return {g,crab:c,legs,claws};}
const bowM=toonOf(new THREE.MeshStandardMaterial({color:'#6b4528'}));
function makeEnemy(type,x,z,local){const df=local??spawnStats(type,wave,[st.lvl],ZONE.id,TIER());/* SCALING: level = hero level (zone floor), room step = wave */let g,arm=null,mdl=null,crabMdl=null,crab=null,legs=null,claws=null,barY=2.15;
  if(ZONE.openVale&&type==='orison')g=new THREE.Group();else // OPENWORLD: the brain attaches the articulated whale
  if(type==='crab'){const c=buildCrab();g=c.g;crab=c.crab;legs=c.legs;claws=c.claws;barY=c.mdl?2.35:1.85;crabMdl=c.mdl;}
  else{mdl=spawnModel(df.model||'sailor',df.tint);if(mdl){g=new THREE.Group();g.add(mdl.body);mdl.arm = mdl.body.getObjectByName('mixamorigRightArm');
    mdl.rest = mdl.arm?.quaternion.clone();
    if(df.ranged&&!df.noBow) mdl.bow = addBow(mdl.body, bowM);   // FIRE: noBow = throws instead (salamander)
    if(df.weapon) equipWeapon(mdl.body, df.weapon, 'Right');   // FIRE: the forge hammer
    // health bar above tall models' heads
    if(!df.boss)barY=Math.max(barY,(MODELS[df.model||'sailor']?.height||1.8)+.4+(df.hover||0));}else{const f=buildSailorShape();g=f.g;arm=f.arm;barY=2.05;}}   // FIRE: floaters (df.hover) get their bar higher
  const bw=type==='crab'?1.5:1;
  const bg=new THREE.Sprite(hpBg);bg.scale.set(bw,.12,1);bg.position.set(0,barY,0);bg.renderOrder=10;g.add(bg);
  const fg=new THREE.Sprite(hpFgM);fg.scale.set(bw,.1,1);fg.position.set(0,barY,0);fg.renderOrder=11;g.add(fg);
  g.position.set(x,groundY(x,z),z);g.scale.setScalar(.01);scene.add(g);const hp=df.hp;
  enemies.push({type,def:df,g,arm,mdl,crabMdl,crab,legs,claws,fg,bw,hp,max:hp,spd:R(df.spd[0],df.spd[1]),atk:R(0,df.atkCd*.5),stun:0,kb:new THREE.Vector3(),dead:0,spawn:0,ph:R(0,6),aim:0,flip:0});
  fireFx.attach(enemies[enemies.length-1]);   // FIRE
  souls.seen(type);}   // SOULS: the Codex learns this enemy's name
function pickType(){const r=rng();
  if(PARAMS.get('enemy')&&ENEMIES[PARAMS.get('enemy')])return PARAMS.get('enemy');   // test shortcut: ?enemy=frostTitan spawns only that enemy
  // Ice Caverns: its own big enemies replace the crabs (Frost Titan from wave 2, Frostshard Colossus from wave 4)
  // FIRE: Ember Depths has its own fire enemies: beetle swarms and flame skulls, salamanders from wave 2, brutes from wave 3
  if(ZONE.id==='emberDepths'){if(wave>=3&&r<.12)return 'basaltBrute';if(wave>=2&&r<.3)return 'salamander';if(r<.55)return 'flameSkull';return 'lavaBeetle';}
  if(ZONE.id==='iceCaverns'){if(wave>=4&&r<.1)return 'frostColossus';if(wave>=2&&r<.24)return 'frostTitan';if(wave>=2&&r<.45)return 'archer';if(r>.7)return 'skeleton';return 'sailor';}
  if(wave>=3&&r<.15)return 'crab';if(wave>=2&&r<.4)return 'archer';if(r>.7)return 'skeleton';return 'sailor';}
// ----- archer aim lines + arrows -----
const aimGeo=new THREE.PlaneGeometry(1,.22).rotateX(-Math.PI/2).translate(.5,0,0);
const arrows=[];const arrowGeo=new THREE.CylinderGeometry(.03,.03,.9,5).rotateX(Math.PI/2),arrowM=glowMat(2.4,1.4,.6);
function startAim(e){e.aim=1;const tp=minions.aimAt(e)||player.position/* MINIONS */,dx=tp.x-e.g.position.x,dz=tp.z-e.g.position.z,l=Math.hypot(dx,dz)||1;e.ux=dx/l;e.uz=dz/l;
  const m=new THREE.Mesh(aimGeo,new THREE.MeshBasicMaterial({color:new THREE.Color(2.8,.7,.35),transparent:true,opacity:.2,depthWrite:false,toneMapped:false}));
  m.scale.set(15,1,1);m.rotation.y=Math.atan2(-e.uz,e.ux);m.position.set(e.g.position.x,groundY(e.g.position.x,e.g.position.z)+.08,e.g.position.z);scene.add(m);e.aimM=m;}
function updAim(e){if(!e.aimM)return;const k=1-Math.max(0,e.aim);e.aimM.material.opacity=.2+.6*k*(.75+.25*Math.sin(t*30));e.aimM.scale.z=.6+k*.8;e.aimM.position.x=e.g.position.x;e.aimM.position.z=e.g.position.z;}
function clearAim(e){if(e.aimM){scene.remove(e.aimM);e.aimM.material.dispose();e.aimM=null;}}
const fireballGeo=new THREE.SphereGeometry(.22,10,8),fireballM=glowMat(3.2,1.6,.35);   // FIRE: salamander fireballs
function fireArrow(e){sfx('arrow');clearAim(e);e.atk=e.def.atkCd;e.swing=.25;const m=e.def.shot==='fireball'?new THREE.Mesh(fireballGeo,fireballM):new THREE.Mesh(arrowGeo,arrowM);if(e.def.shot==='fireball')fireFx.follow(m,'flame',60,.9);m.position.set(e.g.position.x,1.1+groundY(e.g.position.x,e.g.position.z),e.g.position.z);
  m.rotation.y=Math.atan2(e.ux,e.uz);scene.add(m);arrows.push({m,ux:e.ux,uz:e.uz,dist:0,dmg:e.def.dmg,src:e});}   // ELITES: src = shooter (elite traits on hit)
const SPAWNS=ZONE.enemySpawns;
// SAFE SPOT: a jittered spawn point can land on a bank in a model zone; retry until it is walkable and clear of the edge (falls back to the exact point).
function safeSpot(x,z,jx,jz){if(!ZONE.walk)return[x+R(-jx,jx),z+R(-jz,jz)];for(let i=0;i<10;i++){const px=x+R(-jx,jx),pz=z+R(-jz,jz);if(walkable(px,pz)&&edgeDist(px,pz)>=1.3)return[px,pz];}return[x,z];}
let wave=0,waveTimer=1.5,toSpawn=0,spawnTick=0;
const START_WAVE=['boss','bossTest'].some(k=>new URLSearchParams(location.search).has(k))?6:Math.max(1,Math.min(50,parseInt(new URLSearchParams(location.search).get('wave'))||1));wave=START_WAVE-1;
// ================= the Drowned Captain (boss) =================
const BOSS_WAVE=5;const PARAMS=new URLSearchParams(location.search);
const TIER=()=>tierFor(hero,ZONE.id,PARAMS.get('tier'));   // SCALING: this visit's difficulty tier (hero's pick if unlocked here; ?tier=hard for tests)
// ABILITY LAB (?lab): practice room with training dummies that never die, no waves, and the Lab panel. Add &cls=mage for another class.
const LAB=PARAMS.has('lab');
// BOSS TEST MODE (?bossTest=iceTroll): straight to the boss, with a panel to jump phases, fire one attack, stop his brain, god mode.
const BOSS_TEST=PARAMS.has('bossTest');let godMode=false;
// GRIP EDITOR (?grip): position gear in the hands, curl fingers, tune holding poses (js/gripEditor.js).
const GRIP=PARAMS.has('grip');
// POSE EDITOR (?pose): bone corrections for the hero and pets (js/poseEditor.js). EDITING = either editor is open.
const POSE=PARAMS.has('pose'),EDITING=GRIP||POSE;
let boss=null,bossBeaten=false,shake=0;const teles=[],tides=[];
const anchorM=toonOf(new THREE.MeshStandardMaterial({color:'#4a4f5c',metalness:.6,roughness:.4}));
function buildAnchor(){const a=new THREE.Group();
  const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1.5,8),anchorM);a.add(shaft);
  const cross=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.7,8),anchorM);cross.rotation.z=Math.PI/2;cross.position.y=.5;a.add(cross);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.13,.04,6,14),anchorM);ring.position.y=.82;a.add(ring);
  const hook=new THREE.Mesh(new THREE.TorusGeometry(.5,.08,8,20,Math.PI),anchorM);hook.rotation.z=Math.PI;hook.position.y=-.55;a.add(hook);
  for(const sx of[-1,1]){const tip=new THREE.Mesh(new THREE.ConeGeometry(.12,.3,6),anchorM);tip.position.set(.5*sx,-.45,0);a.add(tip);}
  outline(a,.03);return a;}
const bossType=()=>ZONE.boss||'captain';
const bossText=e=>({rise:e.def.name+' rises!',crew:'All hands on deck!',final:'The tide rises!',tide:'Tide incoming! Dodge (Space) through the waves',...e.def.bossText});
function spawnBoss(){sfx('boss');makeEnemy(bossType(),ZONE.bossSpawn[0],ZONE.bossSpawn[1]);boss=enemies[enemies.length-1];boss.phase=1;boss.sumT=0;boss.tideT=4;boss.slam=null;boss.melee=0;
  boss.fg.visible=false;boss.g.children.forEach(c=>{if(c.isSprite)c.visible=false;});
  if(boss.mdl&&boss.def.rig==='troll'){boss.mdl.body.scale.setScalar(2.2);boss.mace=attachIceMace(boss.mdl.body,1.1,boss.def.mace);}
  else if(boss.mdl&&boss.def.bossScale){boss.mdl.body.scale.setScalar(boss.def.bossScale);}   // FIRE: the Forge Tyrant carries his own hammer (def.weapon)
  else if(boss.mdl){boss.mdl.body.scale.setScalar(2);const an=buildAnchor();boss.anchor=attachToBone(boss.mdl.body,'mixamorigRightHand',an,{size:.55,rot:[Math.PI/2,0,0],offset:[0,-.5,0]});
    if(!boss.anchor){an.position.set(.6,1.1,.25);boss.mdl.body.add(an);}}
  else{boss.g.scale.setScalar(2);}
  BRAINS[boss.type]?.start?.(boss);
  {const at=BOSS_KITS[boss.type]?.phases.at||[.5,.25];$('bossBar').querySelectorAll('b').forEach((m,i)=>{m.style.left=(at[i]*100)+'%';});}   // phase marks on the health bar
  $('bossBar').querySelector('.nm').textContent=boss.def.name;$('bossBar').style.display='block';
  if(!ZONE.openVale)banner(bossText(boss).rise); // OPENWORLD: the boss bar leaves Orison visible
  shake=.4;$('wave').textContent='Boss';}
function teleCircle(x,z,r,time){sfx('telegraph');const grp=new THREE.Group();
  const fill=new THREE.Mesh(new THREE.CircleGeometry(1,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(2.4,.35,.25),transparent:true,opacity:.28,depthWrite:false,toneMapped:false}));
  const edge=new THREE.Mesh(new THREE.RingGeometry(.94,1,64).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(3,.5,.3),transparent:true,opacity:.9,depthWrite:false,toneMapped:false}));
  edge.scale.setScalar(r);fill.scale.setScalar(.01);grp.add(fill,edge);grp.position.set(x,groundY(x,z)+.06,z);scene.add(grp);
  const tl={grp,fill,edge,r,t:0,time};teles.push(tl);return tl;}
function clearTele(tl){scene.remove(tl.grp);tl.grp.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});teles.splice(teles.indexOf(tl),1);}
function launchTides(){const axis=rng()<.5?'x':'z',dir=rng()<.5?1:-1;
  for(let k=0;k<2;k++){const m=new THREE.Mesh(new THREE.BoxGeometry(axis==='x'?.9:40,1.7,axis==='x'?40:.9),
      new THREE.MeshBasicMaterial({color:new THREE.Color(.35,1.5,1.7),transparent:true,opacity:0,depthWrite:false,toneMapped:false}));
    const start=-22*dir;if(axis==='x')m.position.set(start,.85,0);else m.position.set(0,.85,start);scene.add(m);
    tides.push({damage:Math.round(RULES.tide*boss.def.specialScale),m,axis,dir,pos:start,delay:1.1+k*1.1,hit:false});}
  toast(bossText(boss).tide);}
function bossThink(e,d,dx,dz,p,dt){const pp=player.position;const frac=e.hp/e.max;
  if(e.phase===1&&frac<.5){e.phase=2;banner(bossText(e).crew);summonCrew(e,6);}
  if(e.phase===2&&frac<.25){e.phase=3;banner(bossText(e).final);e.tideT=1.5;}
  if(e.phase>=2){e.sumT+=dt;if(e.sumT>16){e.sumT=0;if(enemies.filter(o=>!o.dead&&o!==e).length<3)summonCrew(e,4);}}
  if(e.phase>=3){e.tideT-=dt;if(e.tideT<=0){e.tideT=8;launchTides();}}
  e.melee=Math.max(0,e.melee-dt);
  if(e.slam){const s=e.slam;s.t+=dt;if(s.t>=s.time){sfx('slam');clearTele(s.tl);e.slam=null;e.swing=.25;e.atk=e.phase>=2?2.2:2.8;shake=.35;
      ringFx(s.x,s.z,.5,3.4,new THREE.Color(2.6,1.2,.6),.5);burst(s.x,.5,s.z,new THREE.Color(1.8,1.4,1.1),26);
      if(Math.hypot(pp.x-s.x,pp.z-s.z)<3.3&&!st.jump)hurtPlayer(Math.round((RULES.slam+(e.phase-1)*RULES.slamPerPhase)*e.def.specialScale));}
    return false;}
  if(e.stun>0||st.jump)return false;
  if(d<e.def.reach&&e.melee<=0){e.melee=e.def.atkCd;e.swing=.25;hurtPlayer(e.def.dmg);return false;}
  if(e.atk<=0&&d<9){const tl=teleCircle(pp.x,pp.z,3.3,1.15);e.slam={tl,x:pp.x,z:pp.z,t:0,time:1.15};return false;}
  if(d>e.def.reach*.9){p.x+=dx/d*e.spd*dt;p.z+=dz/d*e.spd*dt;return true;}
  return false;}
function summonCrew(e,n){for(let i=0;i<n;i++){const a=i/n*Math.PI*2;{const sp=safeSpot(e.g.position.x+Math.cos(a)*3,e.g.position.z+Math.sin(a)*3,0,0);makeEnemy((e.def.crew||['sailor','archer'])[rng()<.25?1:0],sp[0],sp[1]);}}}
function updBossSys(dt){const pp=player.position;for(const b of Object.values(BRAINS))b.update(dt);
  for(const tl of teles){tl.t+=dt;const k=Math.min(1,tl.t/tl.time);tl.fill.scale.setScalar(tl.r*k);tl.fill.material.opacity=.18+.25*k;tl.edge.material.opacity=.6+.4*Math.sin(t*25);}
  for(let i=tides.length-1;i>=0;i--){const w=tides[i];
    if(w.delay>0){w.delay-=dt;w.m.material.opacity=.15+.15*Math.sin(t*20);continue;}
    w.m.material.opacity=.75;w.pos+=w.dir*11*dt;if(w.axis==='x')w.m.position.x=w.pos;else w.m.position.z=w.pos;
    const pc=w.axis==='x'?pp.x:pp.z;
    if(!w.hit&&Math.abs(pc-w.pos)<.8&&!st.dodge&&!st.jump){w.hit=true;hurtPlayer(w.damage);const push=w.dir*2.5;const q={x:pp.x+(w.axis==='x'?push:0),z:pp.z+(w.axis==='z'?push:0)};collide(q,.45);if(walkable(q.x,q.z)){pp.x=q.x;pp.z=q.z;}burst(pp.x,1,pp.z,new THREE.Color(.6,2,2.2),14);}
    if(Math.abs(w.pos)>23){scene.remove(w.m);w.m.geometry.dispose();w.m.material.dispose();tides.splice(i,1);}}
  if(boss){const f=Math.max(0,boss.hp/boss.max);$('bossBar').querySelector('i').style.width=(f*100)+'%';}}
function onBossDeath(e){const x=e.g.position.x,z=e.g.position.z;poof(x,z,3);burst(x,2,z,new THREE.Color(2.8,2.2,.8),50);ringFx(x,z,.5,9,new THREE.Color(2.8,2,.6),1);shake=.6;
  // STONES: weapons for the hero's class + 1-2 Tidestones (js/stones/weaponDrops.js)
  const loot=bossLoot(rng,{kinds:CLASSES[hero?.cls||'warrior']?.weapons,level:e.def.level||wave,/* SCALING: gear at the boss's level */legendary:legendaryChance(ZONE.id),run});
  award(heroSnapshot(),run,{zone:ZONE.id,zoneName:ZONE.name,enemy:e.type,level:e.def.level,tier:e.def.tier/* SCALING: treasure gold at the boss's level and tier */},loot.gear,!quickHero&&firstBoss(e.type),rng,loot.stones);
  st.inv=hero.inv;st.gold=hero.gold;$('gold').textContent=st.gold+' gold';
  while(teles.length)clearTele(teles[0]);for(const w of tides){scene.remove(w.m);}tides.length=0;for(const b of Object.values(BRAINS))b.clear();
  // The level is over: no more waves, every leftover enemy fades away, then the portal home opens near the rewards.
  toSpawn=0;for(const o of enemies)if(o!==e&&!o.dead){clearAim(o);poof(o.g.position.x,o.g.position.z,1);o.dead=.001;}
  for(const a of arrows)scene.remove(a.m);arrows.length=0;
  souls.onBossKill(e);   // SOULS: one boss token per boss kill + boss soul / legendary roll
  boss=null;bossBeaten=true;if(hero){hero.bossKills=(hero.bossKills||0)+1;markBossBeaten(hero,ZONE.id,e.def.tier);/* SCALING: unlocks Hard here */eggsFromBoss(e);saveNow();}$('bossBar').style.display='none';
  banner('Victory!','victory',4);dungeon?.won();/* RUNS: boss pip done */$('wave').textContent='Cleared';
  setTimeout(()=>{if(bossBeaten&&!st.dead){travel.addArena(x,z);bossChest.spawn(x,z,travel.arenaSpot());}},2200);}   // BOSSCHEST: a chest to open, not a button
// TRAVEL: retire the temporary victory portal when a run resets.
function resetBoss(){for(const b of Object.values(BRAINS))b.clear();$('treasureBtn').hidden=true;bossChest.clear();travel.reset();boss=null;bossBeaten=false;shake=0;while(teles.length)clearTele(teles[0]);for(const w of tides)scene.remove(w.m);tides.length=0;$('bossBar').style.display='none';$('win').style.display='none';}
$('winGo').addEventListener('click',()=>{$('win').style.display='none';});
function startWave(){sfx('wave');wave++;toSpawn=5+wave*3;banner(wave===2?'Wave 2 · Archers!':wave===3?'Wave 3 · Crimson Crabs!':'Wave '+wave);if(wave===3)toast('Jump Attack (E) flips Crimson Crabs over');$('wave').textContent='Wave '+wave;}

// ================= effects =================
const fx=[];
function addFx(mesh,life,upd){scene.add(mesh);fx.push({mesh,life,max:life,upd});}
function ringFx(x,z,r0,r1,col,life=.45,y=.1){const m=new THREE.Mesh(new THREE.RingGeometry(.85,1,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:col,transparent:true,toneMapped:false,depthWrite:false,side:THREE.DoubleSide}));
  m.position.set(x,y,z);addFx(m,life,(f,k)=>{m.scale.setScalar(r0+(r1-r0)*k);m.material.opacity=1-k;});}
const lens=impactCamera(scene,player);   // GRAPHICS
const visuals = combatFx(addFx, glowTex, lens.impact, player.position);
// ICE GIANT and future bosses with their own brain (js/boss/). BRAINS[enemyType] replaces the generic bossThink below.
// `looks` draws everything (Animation Library looks first, simple stand-ins until they exist).
const bossFxLooks = bossLooks({scene,groundY,play:(id,o)=>visuals.play(id,o),burst,ringFx,sfx,glowTex,colors:BOSS_KITS.iceTroll.colors,lights:{hemi,sun}});
const BRAINS = { iceTroll: createIceGiant({
  player, st, looks:bossFxLooks, sfx, banner, toast, groundY, rand:R,
  hurt:d=>hurtPlayer(d),
  shake:v=>{shake=Math.max(shake,v);},
  freeze:sec=>{if(st.invuln>0||st.dead||treeCombat.spinFree())return;   // SKILLTREE: Unstoppable
   st.frozen=Math.max(st.frozen||0,sec);st.jump=null;st.dodge=null;player.rotation.x=0;moving=false;},
  // push the player away from (x,z) by `force` metres, stopping at walls
  knock:(x,z,force)=>{const pp=player.position;let ux=pp.x-x,uz=pp.z-z;const d=Math.hypot(ux,uz)||1;ux/=d;uz/=d;
    for(let i=0;i<6;i++){const q={x:pp.x+ux*force/6,z:pp.z+uz*force/6};collide(q,.45);if(!walkable(q.x,q.z))break;pp.x=q.x;pp.z=q.z;}},
  canStand:(x,z)=>{const p={x,z};collide(p,.45);return Math.abs(p.x-x)<1e-3&&Math.abs(p.z-z)<1e-3&&walkable(x,z);},
}),
  captain: createDrownedCaptain({
    player, st, sfx, banner, toast, groundY, rand:R,
    looks:bossLooks({scene,groundY,play:(id,o)=>visuals.play(id,o),burst,ringFx,sfx,glowTex,colors:BOSS_KITS.captain.colors,lights:{hemi,sun}}),
    props:captainProps({scene,groundY,circles,burst,sfx,makeAnchor:buildAnchor}),
    hurt:d=>hurtPlayer(d),
    shake:v=>{shake=Math.max(shake,v);},
    knock:(x,z,force)=>BRAIN_KNOCK(x,z,force),
    push:(dx,dz)=>{const pp=player.position;for(let i=0;i<6;i++){const q={x:pp.x+dx/6,z:pp.z+dz/6};collide(q,.45);if(!walkable(q.x,q.z))break;pp.x=q.x;pp.z=q.z;}},
    canStand:(x,z)=>{const p={x,z};collide(p,.45);return Math.abs(p.x-x)<1e-3&&Math.abs(p.z-z)<1e-3&&walkable(x,z);},
    summon:(type,x,z)=>{makeEnemy(type,x,z);const e=enemies[enemies.length-1];e.spawn=.2;return e;},
    aliveCount:()=>enemies.filter(o=>!o.dead&&!o.def?.boss).length,
    tidePools:()=>(ZONE.pieces||[]).filter(p=>p.type==='tidePool').map(p=>({x:p.x,z:p.z})),
  }),
  emberTyrant: createForgeTyrant({
    player, st, sfx, banner, toast, groundY, rand:R,
    looks:bossLooks({scene,groundY,play:(id,o)=>visuals.play(id,o),burst,ringFx,sfx,glowTex,colors:BOSS_KITS.emberTyrant.colors,lights:{hemi,sun}}),
    makeFloor:()=>forgeFloor({scene,groundY,walkable,edgeDist,floor:BOSS_KITS.emberTyrant.floor}),
    vents:()=>(ZONE.pieces||[]).filter(p=>p.type==='steamVent').map(p=>({x:p.x,z:p.z})),
    hurt:d=>hurtPlayer(d),
    shake:v=>{shake=Math.max(shake,v);},
    canStand:(x,z)=>{const p={x,z};collide(p,.45);return Math.abs(p.x-x)<1e-3&&Math.abs(p.z-z)<1e-3&&walkable(x,z);},
  }),
};
// push the player away from (x,z) by `force` metres, stopping at walls
function BRAIN_KNOCK(x,z,force){const pp=player.position;let ux=pp.x-x,uz=pp.z-z;const d=Math.hypot(ux,uz)||1;ux/=d;uz/=d;
  for(let i=0;i<6;i++){const q={x:pp.x+ux*force/6,z:pp.z+uz*force/6};collide(q,.45);if(!walkable(q.x,q.z))break;pp.x=q.x;pp.z=q.z;}}
// ELITES + SOULS: one controller each (rules and looks in js/elites.js and js/souls/). Main.js only calls their marked hooks.
const fireFx=createFireLooks(scene);   // FIRE
const elites=createElites({scene,camera,glowTex,groundY,player,st,enemies,sfx,burst,ringFx,num,rng,addFx,toast,olWidth:OL_WIDTH,
  all:PARAMS.has('elite'),   // test shortcut ?elite: every normal wave spawn is an elite
  makeEnemy:(type,x,z)=>makeEnemy(type,x,z),hurt:d=>hurtPlayer(d),dropGold:(x,z,e)=>dropGold(x,z,killGold(e?.def?.level,e?.def?.tier,wave,rng())),/* SCALING: gold follows the enemy level */
  // ELITES + STONES: an elite kill can drop a Tidestone straight into the pouch
  onEliteStone:(e,x,z)=>{if(!hero)return;const t=rollTidestone(rng,{source:'elite'});giveStone(hero,t);sfx('lootRare');burst(x,1.2,z,new THREE.Color(1.2,.9,1.4),18);toast('+ '+stoneName(t.stone,t.rank));saveSoon=true;}});
// RARES: one controller (rules in js/rares/rareRules.js, looks in js/rares/rareLooks.js). ?rare: every normal wave spawn is a rare.
const rares=createRares({scene,glowTex,groundY,enemies,sfx,burst,ringFx,rng,addFx,toast,
  all:PARAMS.has('rare'),off:PARAMS.has('elite')&&!PARAMS.has('rare'),   // ?elite alone: every spawn an elite, so no rares
  dropGold:(x,z,e)=>dropGold(x,z,killGold(e?.def?.level,e?.def?.tier,wave,rng())),/* SCALING: gold follows the enemy level */
  onRareStone:(e,x,z)=>{if(!hero)return;const t=rollTidestone(rng,{source:'elite'});giveStone(hero,t);toast('+ '+stoneName(t.stone,t.rank));saveSoon=true;},
  onRareWeapon:(e,rar,x,z)=>dropItem(makeWeapon(rng,{rar,kinds:CLASSES[hero?.cls||'warrior']?.weapons,level:e.def?.level||wave}),x+R(-.4,.4),z+R(-.4,.4),true),   // quiet: the rare drop has its own sound
  itemOnGround:gi=>gLoot.includes(gi)});
globalThis.tfRares={rares,enemies,player,hero:()=>hero,gLoot:()=>gLoot.length,   // for automated checks
  list:()=>enemies.filter(e=>e.rare&&!e.dead).map(e=>({type:e.type,name:e.def.name,hp:e.hp,max:e.max,dmg:e.def.dmg,xp:e.def.xp,elite:!!e.elite})),
  kill:()=>{const e=enemies.find(e=>e.rare&&!e.dead);if(e)killEnemy(e);return !!e;},
  make:()=>{const e=enemies.find(e=>!e.dead&&!e.rare&&!e.elite&&!e.def?.boss);return e?rares.makeRare(e):false;},
  spawn:(type,x,z,kind)=>{makeEnemy(type,x,z);const e=enemies.at(-1);if(kind==='rare')rares.makeRare(e);else if(kind==='elite')elites.makeElite(e);return e.def.name;}};
const souls=createSouls({scene,glowTex,groundY,player,st,enemies,sfx,burst,ringFx,num,rng,toast,banner,toonRamp,spawnModel,
  damageEnemy:(...a)=>damageEnemy(...a),shake:v=>{shake=Math.max(shake,v);},hero:()=>hero,
  lucky:PARAMS.get('souls')==='lucky',   // test shortcut ?souls=lucky: every soul chance x50
  // SOULS + LOOKS: a cosmetic soul unlocks its aura in the Wardrobe (unknown aura ids do nothing until that aura is built)
  unlockAura:(h,id)=>unlockAura(h,id),
  changed:()=>{saveSoon=true;}});
globalThis.tfWorld={walkable,collide,heightAt,groundY,zone:ZONE,camera,scene};   // LEVEL WALLS: for automated edge checks
globalThis.tfSouls={elites,souls,st,enemies,player,hero:()=>hero,hit:(e,a)=>damageEnemy(e,a,null),cast:k=>{st.cd[k]=0;cast(k);}};   // for automated checks
// RUNS: a zone with a run (Ember Depths) plays its rooms instead of the endless waves; the director (js/runs/) owns the
// rules, main.js only lends it these hooks. ?wave=N, ?boss, ?bossTest and the Lab keep the old waves. ?room=3 starts in room 3, ?room=boss at the boss.
// SHUFFLE (Dec 21): the rooms come from the run's pool, picked by the zone's seed (js/runs/runPicker.js; the zone file used the same
// seed for its floors). ?seed=123 replays a layout; a zone saved from the builder before shuffling has no seed and plays the classic run.
const RUN_DEF=!EDIT&&!LAB&&!BOSS_TEST&&!PARAMS.has('boss')&&!PARAMS.has('wave')&&RUNS[ZONE.run]?pickRun(RUNS[ZONE.run],ZONE.runSeed??null):null;
const START_ROOM=(()=>{const v=PARAMS.get('room');if(!RUN_DEF||!v)return 0;return v==='boss'?RUN_DEF.rooms.length-1:Math.max(0,(parseInt(v)||1)-1);})();
// SCALING: treasure-room gold follows the run's enemy level and tier (the last mob killed; no kill yet = the level a mob would spawn at)
let runFoe=null;
function runTreasure(L,x,z){const [g0,g1]=L.gold||[60,90],n=L.coins||10,foe=runFoe||{level:enemyLevel(st.lvl,ZONE.id),tier:TIER()},total=chestGold(R(g0,g1),foe.level,foe.tier,wave);   // SCALING: was x(1 + room x 10%) only
  for(let i=0;i<n;i++){const a=i/n*6.283,d=R(.5,1.7);dropGold(x+Math.cos(a)*d,z+Math.sin(a)*d,Math.max(1,Math.round(total/n)));}
  for(let i=0;i<(L.potions||0);i++)dropPotion(x+R(-1.4,1.4),z+R(.9,1.6));
  if(hero)for(let i=0;i<(L.stones||0);i++){const t=rollTidestone(rng,{source:'elite'});giveStone(hero,t);setTimeout(()=>{sfx('lootRare');toast('+ '+stoneName(t.stone,t.rank));},700+i*1000);}
  saveSoon=true;}
const dungeon=RUN_DEF?(()=>{const layout=layoutRun(RUN_DEF),looks=createRunLooks({scene,layout,groundY,burst,ringFx,sfx,gateLook:RUN_DEF.gates});
  const d=createRunDirector({run:RUN_DEF,layout,arena:ARENA,/* LEVEL WALLS: the same arena as the walk fence (js/world.js) */colliders:circles,rng,looks,hooks:{
    heroPos:()=>player.position,
    teleport:(x,z,yaw)=>{const ox=camera.position.x-player.position.x,oz=camera.position.z-player.position.z;player.position.set(x,groundY(x,z),z);player.rotation.set(0,yaw,0);camera.position.x=x+ox;camera.position.z=z+oz;moving=false;st.target=null;},
    spawn:(type,x,z,o)=>{const sp=safeSpot(x,z,.4,.4);makeEnemy(type,sp[0],sp[1]);const e=enemies[enemies.length-1];if(o.elite)elites.makeElite(e);else if(!rares.maybe(e))elites.maybe(e);/* RARES: rare roll first, never both */burst(sp[0],.6,sp[1],new THREE.Color(2.4,.9,.3),10);},
    alive:()=>enemies.filter(e=>!e.dead).length,setWave:n=>{wave=n;},
    banner:(t,c,dur)=>banner(t,c,dur),toast:t=>toast(t),sfx:n=>sfx(n),hud:t=>{$('wave').textContent=t;},
    bossName:()=>ENEMIES[bossType()]?.name,spawnBoss:()=>{if(!boss&&!bossBeaten)spawnBoss();},
    treasure:(Rm,x,z)=>runTreasure(Rm.def.loot||{},x,z)}});
  d.looks=looks;
  globalThis.tfRun={info:()=>({...d.info(),seed:RUN_DEF.seed,rooms:RUN_DEF.rooms.map(r=>r.name||r.type)}),/* SHUFFLE: + seed and room names */layout,player,enemies,start:i=>d.start(i),   // for automated checks
    killAll:()=>{for(const e of enemies)if(!e.dead&&!e.def?.boss)killEnemy(e);},go:(x,z)=>{player.position.set(x,0,z);}};
  return d;})():null;
// ABILITY ENGINE (js/abilityEngine.js): runs every ability whose effect type is not one of the Warrior's hand-built ones below.
const engine = createAbilityEngine({
  targets:()=>enemies.filter(e=>!e.dead&&e.spawn>=1).map(e=>({ref:e,x:e.g.position.x,z:e.g.position.z,r:.45*((e.def&&e.def.size)||1)})),
  alive:e=>!e.dead,
  hit:(e,amt,from,kb,stun)=>damageEnemy(e,amt,from?new THREE.Vector3(from.x,0,from.z):null,kb||0,stun||0),
  solid:(x,z)=>{const p={x,z};collide(p,.05);return p.x!==x||p.z!==z||!walkable(x,z);},
  look:(id,o)=>{if(!id)return;const pos=new THREE.Vector3(o.x,groundY(o.x,o.z),o.z),f=o.follow;
    const actor=f?{get position(){return pos.set(f.x,groundY(f.x,f.z),f.z);},get done(){return f.done;}}:null;
    visuals.play(id,{origin:pos.clone(),actor,level:o.level,overrides:o.overrides});},
  sound:n=>sfx(n),
  // SLOW: an enemy moves slower for a while (Frost Nova). The original speed comes back when the timer runs out.
  slow:(e,f,sec)=>slowEnemy(e,f,sec),
  canStand:(x,z)=>{const p={x,z};collide(p,.45);return Math.abs(p.x-x)<1e-3&&Math.abs(p.z-z)<1e-3&&walkable(x,z);},
  moveCaster:(x,z)=>{player.position.x=x;player.position.z=z;moving=false;st.target=null;},
});
// MINIONS: skeletons and other summoned fighters (Necromancer kit). Rules js/minions/minionRules.js, looks js/minions/minionView.js.
const minions=createMinions({scene,spawnModel,MODELS,groundY,collide,walkable,sfx,player,st,enemies,damageEnemy:(...a)=>damageEnemy(...a),wards:()=>wards,toast,isTown:()=>IS_TOWN,kit:()=>kit,blocked:(x,z)=>!!dungeon?.shutOut(x,z)});   // MINIONS: blocked = shut out by a sealed run gate (they blink in with the hero)
// SLOW: an enemy moves slower for a while (Frost Nova, Riptide Roll). The original speed comes back when the timer runs out.
function slowEnemy(e,f,sec){e.baseSpd??=e.spd;e.slowT=Math.max(e.slowT||0,sec);e.spd=e.baseSpd*(1-Math.min(.9,f));burst(e.g.position.x,1,e.g.position.z,new THREE.Color(.5,1.6,2.6),6);}
// SKILLTREE: what the Warrior's Awakenings, Apexes and passives do in a fight (js/skillTreeCombat.js; numbers js/data/skillTree.js)
const treeCombat=createTreeCombat({st,enemies,player,kit:()=>kit,hero:()=>hero,damageEnemy:(...a)=>damageEnemy(...a),slowEnemy,kill:e=>killEnemy(e),
  engine:{cast:(a,c,aim)=>engine.cast(a,c,aim)},play:(id,at,o={})=>visuals.play(id,{origin:at.clone?at.clone():new THREE.Vector3(at.x,0,at.z),overrides:o}),
  sfx,burst,num,minions,companion});
// STONES: Tidestone effects in combat (rules: js/stones/stoneCombat.js, looks: js/fx/stoneFx.js).
const stones=createStoneCombat({st,rng,
  origin:()=>({x:player.position.x,z:player.position.z}),
  targets:()=>enemies.filter(e=>!e.dead&&e.spawn>=1).map(e=>({ref:e,x:e.g.position.x,z:e.g.position.z,boss:!!e.def?.boss})),
  alive:e=>!e.dead,slowed:e=>e.slowT>0,
  hit:(e,amt)=>damageEnemy(e,amt,null,0,0,true),
  heal:v=>{st.hp=Math.min(st.maxHp,st.hp+v*(1+bonus('healingReceived')+stones.stat('heal')+(st.healBonus||0)));},   // BALANCE: class healing
  slow:(e,f,sec)=>{e.baseSpd??=e.spd;e.slowT=Math.max(e.slowT||0,sec);e.spd=Math.min(e.spd,e.baseSpd*(1-Math.min(.9,f)));},
  freeze:(e,sec)=>{e.stun=Math.max(e.stun,sec);sfx('freeze');},
  look:createStoneFx({play:(id,o)=>visuals.play(id,o),addFx,groundY,player}),toast,sfx});
// Lab dummies: a few Sailors that never die, never move and never attack, placed in front of the hero.
function labDummies(n){for(const e of enemies)if(e.lab){scene.remove(e.g);e.dead=1;}
  const px=player.position.x,pz=player.position.z;
  for(let i=0;i<n;i++){const x=px+(i-(n-1)/2)*1.6,z=pz-7-(i%2)*.8;makeEnemy('sailor',x,z);const e=enemies[enemies.length-1];Object.assign(e,{lab:true,labX:x,labZ:z,hp:99999,max:99999,spd:0,baseSpd:0});}}
function labTick(){st.invuln=999;st.hp=st.maxHp;for(const e of enemies)if(e.lab&&!e.dead){e.hp=e.max;e.atk=99;e.kb.set(0,0,0);e.g.position.x=e.labX;e.g.position.z=e.labZ;}}
function poof(x,z,size=1){const grp=new THREE.Group();const parts=[];
  for(let i=0;i<11;i++){const m=new THREE.SpriteMaterial({map:glowTex,color:i%3?'#d7eef2':'#8fe6dc',transparent:true,depthWrite:false,opacity:.9});
    const sp=new THREE.Sprite(m);const a=i/11*Math.PI*2;sp.position.set(Math.cos(a)*.25*size,(.4+R(0,1))*size,Math.sin(a)*.25*size);grp.add(sp);
    parts.push({sp,vx:Math.cos(a)*R(1,2.2)*size,vy:R(.6,1.6)*size,vz:Math.sin(a)*R(1,2.2)*size,s:R(.9,1.5)*size});}
  grp.position.set(x,groundY(x,z),z);
  addFx(grp,.65,(f,k,dt)=>{for(const p of parts){p.sp.position.x+=p.vx*dt;p.sp.position.y+=p.vy*dt;p.sp.position.z+=p.vz*dt;p.vx*=.9;p.vz*=.9;
    const sc=p.s*(.6+k*1.4);p.sp.scale.set(sc,sc,1);p.sp.material.opacity=.9*(1-k);}});}
function burst(x,y,z,col,n=14){const g=new THREE.BufferGeometry();const pos=new Float32Array(n*3),vel=[];for(let i=0;i<n;i++){pos.set([x,y,z],i*3);vel.push(new THREE.Vector3(R(-1,1),R(.5,2),R(-1,1)).multiplyScalar(R(2,5)));}
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));const p=new THREE.Points(g,new THREE.PointsMaterial({map:glowTex,color:col,size:.45,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
  p.frustumCulled=false;addFx(p,.7,(f,k,dt)=>{for(let i=0;i<n;i++){vel[i].y-=9*dt;pos[i*3]+=vel[i].x*dt;pos[i*3+1]+=vel[i].y*dt;pos[i*3+2]+=vel[i].z*dt;}g.attributes.position.needsUpdate=true;p.material.opacity=1-k;});}
// damage numbers
const dmgLayer=$('dmg'),nums=[];const tmpV=new THREE.Vector3();
function num(txt,pos,cls=''){const d=document.createElement('div');d.className='num '+cls;d.textContent=txt;dmgLayer.appendChild(d);nums.push({d,p:pos.clone().add(new THREE.Vector3(R(-.3,.3),2,R(-.3,.3))),t:0});}
let bannerT=0;function banner(t,cls='',dur=1.8){const b=$('banner');if(bannerT>0&&b.className==='victory'&&cls!=='victory'){toast(t);return;}   // nothing covers the victory banner
  b.textContent=t;b.className=cls;b.style.opacity=1;bannerT=dur;}

// ================= combat =================
function damageEnemy(e,amt,kbFrom,kbForce=0,stun=0,petHit=false){if(e.dead||e.spawn<1)return;
  if(e.elite&&elites.blocks(e))return;if(!petHit){souls.onHit(e);minions.heroHit(e);}/* MINIONS: they help on what the hero hits */   // ELITES: Warded blocks the first hits · SOULS: Forge Heat counts hero hits
  const crit=!petHit&&rng()<st.crit+bonus('critChance');let d=petHit?Math.round(amt*(st.petMul||1)):Math.round(amt*(st.buff>0?(st.buffA||kit.R).selfDamageMultiplier??1:1)*(crit?st.critMul||1.8:1)*R(.9,1.1));/* BALANCE: class crit damage, Summoner pet power */const df=e.def||ENEMIES.sailor;let blocked=false;
  if(e.exposed>0)d=Math.round(d*(e.exposedMul||1.5));   // free-hits window (gold shine)
  if(e.flip>0)d*=2;else if(df.frontArmor){const fx=Math.sin(e.g.rotation.y),fz=Math.cos(e.g.rotation.y),ax=player.position.x-e.g.position.x,az=player.position.z-e.g.position.z,al=Math.hypot(ax,az)||1;
    if((fx*ax+fz*az)/al>.3){d=Math.round(d*df.frontArmor);blocked=true;}}
  if(!petHit)d=Math.round(d*treeCombat.hitMul(e));   // SKILLTREE: Open Wounds, Crusher, Executioner
  e.hp-=d;if(!petHit)stones.onHit(e,d,crit);   // STONES: on-hit Tidestones (procs come later, through stones.tick)
  num(blocked?'Blocked '+d:String(d),e.g.position,crit||d>60?'big':'');sfx(blocked?'block':crit?'crit':'hit');
  if(e.elite)elites.afterHit(e);   // ELITES: Splitting at half health
  if(kbFrom&&kbForce){tmpV.set(e.g.position.x-kbFrom.x,0,e.g.position.z-kbFrom.z).normalize().multiplyScalar(kbForce*((e.def&&e.def.kbMul)??1));e.kb.add(tmpV);}
  if(stun)e.stun=Math.max(e.stun,(e.def&&e.def.boss)?Math.min(stun,.35):stun);
  if(e.hp<=0)killEnemy(e);}
// EGGS: bosses and mobs can drop pet eggs (chances live in data/eggDrops.js and the private drop-tuner.html page).
function eggsFromBoss(e){const got=rollEggs(hero,{kind:'boss',zone:ZONE.id,enemy:e.type});if(got.length)showBossEggs(hero.treasure,got);if(got.length)setTimeout(()=>{if(running&&!menuOpen())petUi.hatchEggs(got);else petUi.eggToast(got);},2000);}
function eggsFromMob(e){if(!hero)return;const got=rollEggs(hero,{kind:'mob',zone:ZONE.id,enemy:e.type});if(got.length){saveSoon=true;petUi.eggToast(got);}}
function killEnemy(e){
  treeCombat.onKill(e);   // SKILLTREE: Second Wind
  souls.onKill(e);elites.onKill(e);rares.onKill(e);/* RARES: gold, Tidestone, weapon chance, drop beam */   // SOULS: soul orb roll + Ghost Shipmate · ELITES: extra gold + Tidestone hook
  if(hero && rewardKill(hero,e.def?.boss,rng)){toast('+ Sunapple Fruit');saveSoon=true;}
  stones.onKill(e);   // STONES: Wildfire
  sfx('poof');if(e.def&&e.def.boss){onBossDeath(e);sfx('victory');}else eggsFromMob(e);e.dead=.001;poof(e.g.position.x,e.g.position.z,1);burst(e.g.position.x,1,e.g.position.z,new THREE.Color(.6,2,1.8),8);clearAim(e);gainXp(e.def?.xp??12,petKillXp(e.def?.xp??12,e.def?.level,e.def?.tier,wave));/* SCALING: xp already scaled by level and tier (enemyStats); pets get it without the level bonus */if(e.def&&!e.def.boss)runFoe={level:e.def.level,tier:e.def.tier};/* SCALING: treasure-room gold level */if(e.def?.boss){saveNow();return;}
  if(rng()<.65)dropGold(e.g.position.x,e.g.position.z,killGold(e.def?.level,e.def?.tier,wave,rng()));   // SCALING: gold follows the enemy level
  if(rng()<.12)dropPotion(e.g.position.x+R(-.5,.5),e.g.position.z+R(-.5,.5));
  maybeDropItem(e.g.position.x+R(-.6,.6),e.g.position.z+R(-.6,.6));}
// ================= items (one definition each, data-driven) =================
// STONES: weapons are made in js/stones/weaponDrops.js (one weapon slot, sockets by rarity).
// TEST SHORTCUT ?gear=Runeblade: equips that weapon (by base name) on the throwaway Tester hero (to see models in hand).
function testGear(){const name=(PARAMS.get('gear')||'').split(',').map(s=>s.trim()).find(n=>SLOTS.weapon.names.includes(n));
  if(name)st.eq.weapon=fitSockets({name,rar:'rare',slot:'weapon',icon:SLOTS.weapon.i,hands:TWO_HANDED.includes(name)?2:1,stats:{dmg:1,as:0}});
  if(PARAMS.has('stones')){stoneTestKit(hero,st,PARAMS.get('stones'),{kinds:CLASSES[hero.cls]?.weapons,rng});globalThis.tfStones={combat:stones,st,hero:()=>hero,enemies,player};}   // ?stones / ?stones=wildfire: test Tidestones
  recalc();renderInv();}
// BASIC ATTACK: range, speed and (for casters) the projectile come from the hero's class (basicAttack in js/data/classes.js).
const basicAttack=()=>CLASSES[hero?.cls||'warrior']?.basicAttack||CLASSES.warrior.basicAttack;
// STONES: the weapon is the only gear (no armor look); gearStats adds the socketed Tidestones (js/equip.js).
function recalc(){if(!GRIP)heroModel.setGear({weapon:modelFor(st.eq.weapon?.name),off:modelFor(st.eq.off?.name)});recalcStats();}
// BALANCE: the hero's own stats come from class + level + form (js/data/classStats.js via js/heroStats.js), worked out
// fresh every time (old saves' stored dmg/maxHp are replaced). Gear, Tidestones and souls go on top (st.gb).
// Extra fields: st.base (class part), st.critMul, st.as (class + weapon attack speed), st.dr (class armor), st.healBonus, st.petMul.
function recalcStats(){const b=heroBase(hero),g=gearStats(hero,st.eq),r3=v=>Math.round(v*1000)/1000;st.base=b;
  st.dmg=b.dmg;st.maxHp=b.maxHp;st.gb={dmg:0,hp:0,crit:0,ms:0,regen:0};   // BALANCE: soul % stats read the hero's base from st
  addSoulStats(g,st);   // SOULS: altar stats ride along with gear stats (st.gb keeps track)
  st.dmg=b.dmg+g.dmg;st.maxHp=b.maxHp+g.hp;st.crit=r3(b.crit+g.crit);st.ms=r3(b.ms+g.ms);st.regen=Math.round((b.regen+g.regen)*10)/10;st.gb=g;
  st.critMul=b.critMul;st.as=r3(b.as+(g.as||0));st.dr=b.dr;st.healBonus=b.heal;st.petMul=b.pet;
  st.maxHp=Math.round(st.maxHp*treeCombat.statMul('hpPct'));st.dmg=Math.round(st.dmg*treeCombat.statMul('dmgPct'));   // SKILLTREE: Thick Hide, Heavy Hands
  st.hp=Math.min(st.hp,st.maxHp);}
// gLoot loot
const gLoot=[];const lootL=$('lootL');
function dropItem(it,x,z,quiet){if(!quiet)sfx(['rare','epic','legendary'].includes(it.rar)?'lootRare':'loot');/* RARES: quiet = the caller plays its own sound */const col=new THREE.Color(RAR[it.rar].c);const g=new THREE.Group();
  const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.22),new THREE.MeshBasicMaterial({color:col.clone().multiplyScalar(1.8),toneMapped:false}));gem.position.y=.45;g.add(gem);
  const tall=it.rar==='common'?1.6:it.rar==='magic'?3:5.5;
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.12,.3,tall,10,1,true),new THREE.MeshBasicMaterial({color:col.clone().multiplyScalar(1.5),transparent:true,opacity:.45,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,side:THREE.DoubleSide}));
  beam.position.y=tall/2;g.add(beam);g.position.set(x,groundY(x,z),z);scene.add(g);
  const l=document.createElement('div');l.className='loot';l.textContent=it.name;l.style.color=RAR[it.rar].c;l.style.borderColor=RAR[it.rar].c;lootL.appendChild(l);
  const gi={it,g,gem,beam,l};l.addEventListener('pointerdown',e=>{e.stopPropagation();if(st.dead)return;st.pick=gi;st.target=null;moveTo.set(g.position.x,0,g.position.z);moving=true;});
  l.addEventListener('pointerenter',e=>showTip(it,e,true));l.addEventListener('pointerleave',hideTip);gLoot.push(gi);return gi;}   // RARES: returns the ground item
function removeGround(gi){scene.remove(gi.g);gi.g.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});gi.l.remove();gLoot.splice(gLoot.indexOf(gi),1);}
function pickUp(gi){if(st.inv.length>=TREASURE.bagSize){toast('Bag is full');st.pick=null;return;}sfx('pickup');if(!bossBeaten)run.items.push(gi.it);st.inv.push(gi.it);removeGround(gi);st.pick=null;num(gi.it.name,player.position,'gold');renderInv();hideTip();}
let toastT=0;function toast(m){$('toast').textContent=m;$('toast').style.opacity=1;toastT=1.6;}
// STONES: the Bag (character sheet + weapon sockets + stone pouch + Stonewords book) lives in js/stones/bagUi.js.
const inv=$('inv');let hub=null;   // HUB: set up below (createHub)
// STATS: the real numbers from the last recalc, for the Bag's stats panel (js/stats/statsPanel.js splits them by source)
function statsInfo(){return {st,hero,gear:hero?gearStats(hero,st.eq):{},pet:bonus,soul:soulBonus};}
const bag=createBag({st,hero:()=>hero,recalc,toast,sfx,banner,wallet,stats:statsInfo,saveSoon:()=>{saveSoon=true;},   // STATS: stats
  drop:it=>dropItem(it,player.position.x+R(-1,1),player.position.z+R(-1,1))});
const fresh=bag.fresh,renderInv=bag.render,showTip=bag.showTip,hideTip=bag.hideTip,settleGear=bag.settleGear;
function toggleInv(force){const o=force??!inv.classList.contains('open');if(o===inv.classList.contains('open')||(o&&(!running||st.dead)))return;
  inv.classList.toggle('open',o);paused=o;running=!o&&!!hero&&!st.dead;
  if(o){held=false;showSheetStage();soulDot();}else{stage.hide();hub?.reset();}hideTip();if(o){settleGear();renderInv();inv.scrollTop=0;}}
function showSheetStage(){cutHeroWindow();stage.show({dom:$('heroWin'),frame:$('heroWin'),isolate:true,petOnly:hub?.tab==='pets'});}   // PETS TAB (Dec 20, owner): the pet alone, close up   // clean stage: only the hero (owner pick A, Dec 20)
// The hero window is a hole in the paper: a CSS mask on the page, sized from the window's own layout (offsets ignore the unfold animation).
function cutHeroWindow(){const sh=inv.querySelector('.sheet'),w=$('heroWin');if(!sh||!w||!inv.classList.contains('open'))return;
  let x=0,y=0;for(let e=w;e&&e!==sh;e=e.offsetParent){x+=e.offsetLeft;y+=e.offsetTop;}
  const sb=parseFloat(getComputedStyle(sh).borderLeftWidth)||0,wb=parseFloat(getComputedStyle(w).borderLeftWidth)||0;
  sh.style.setProperty('--hx',(x+sb+wb)+'px');sh.style.setProperty('--hy',(y+sb+wb)+'px');
  sh.style.setProperty('--hw',(w.offsetWidth-2*wb)+'px');sh.style.setProperty('--hh',(w.offsetHeight-2*wb)+'px');}
addEventListener('resize',cutHeroWindow);
let revealLater=false;
function revealTreasure(){
  if(!hero?.treasure)return;
  if(menuOpen()||$('hatch').classList.contains('on')||(!running&&!inv.classList.contains('open'))){revealLater=true;return;}   // BOSSCHEST: a menu or hatch screen is up; reveal once it closes
  revealLater=false;
  if(hero.treasure.seen&&!hero.overflow.length){$('treasureBtn').hidden=true;toast('Everything is already in your Bag');renderInv();return;}   // nothing left to pick up
  toggleInv(true);stage.hide();$('treasureBtn').hidden=true;   // the reveal plays over the dimmed world, not the Bag close-up
  const collect=()=>{const n=hero.overflow.length,before=new Set(st.inv);claimOverflow(hero,st.inv);const left=hero.overflow.length,got=n-left;
    for(const it of st.inv)if(!before.has(it))fresh.add(it);
    setTimeout(()=>{fresh.clear();if(inv.classList.contains('open'))renderInv();},6000);
    toast(!n?'Everything is already in your bag':left?got+' added to your Bag. Bag is full: '+left+' still waiting. Free some space, then press Treasure waiting':got+' item'+(got===1?'':'s')+' added to your Bag');
    renderInv();if(inv.classList.contains('open'))showSheetStage();saveNow();};
  openTreasure(hero,collect,()=>{collect();
    toggleInv(false);saveNow();if(!IS_TOWN)travel.go(TOWN_ID);
  });
  saveNow();
}
$('treasureBtn').onclick=$('pastTreasure').onclick=revealTreasure;
// BOSSCHEST: the chest a boss leaves (js/bossChest.js); opening it plays the treasure reveal
// BUTTERFLY: always somewhere quiet in town, sometimes in a combat zone (?butterfly forces one). It does nothing yet:
// clicking it only startles it; touched() is the hook for the secret the owner will decide later.
const butterfly=EDIT?null:createBlueButterfly({scene,groundY,walkable,zone:ZONE,isTown:IS_TOWN,hooks:{touched(){}}});globalThis.tfButterfly=butterfly;
const bossChest=createBossChest({scene,groundY,burst,ringFx,sfx,walkable,collide,onOpen:()=>revealTreasure()});globalThis.tfBossChest=bossChest;   // for automated checks
$('bagBtn').addEventListener('click',()=>toggleInv());const sndLabel=()=>{$('sndBtn').innerHTML=icon(volumeIcon())+volumeLabel();};sndLabel();$('sndBtn').addEventListener('click',()=>{cycleVolume();sndLabel();});$('invX').innerHTML=icon('close',{cls:'inherit'});$('invX').addEventListener('click',()=>toggleInv(false));
// Gear no longer drops from enemies: every piece comes from the boss treasure at the end of the run.
function maybeDropItem(){st.kills++;if(!bossBeaten)run.kills++;}
const pots=[];const potM=new THREE.MeshToonMaterial({color:'#e8364f',gradientMap:toonRamp,emissive:'#5a0010'}),corkM=new THREE.MeshToonMaterial({color:'#b88a5a',gradientMap:toonRamp});
const potG=new THREE.SphereGeometry(.22,14,10),neckG=new THREE.CylinderGeometry(.07,.09,.18,8),corkG=new THREE.CylinderGeometry(.08,.08,.08,8);
function dropPotion(x,z){const g=new THREE.Group();const b=new THREE.Mesh(potG,potM);g.add(b);const n=new THREE.Mesh(neckG,potM);n.position.y=.24;g.add(n);const c=new THREE.Mesh(corkG,corkM);c.position.y=.36;g.add(c);
  outline(g,.03);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:'#ff4a6a',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(1.2,1.2,1);g.add(sp);
  g.position.set(x,.5,z);scene.add(g);pots.push({g,t:0});}
function drink(){if(st.dead||st.pots<=0||st.potCd>0||st.hp>=st.maxHp)return;sfx('potion');st.pots--;st.potCd=1;const h=Math.round(st.maxHp*.4*(1+bonus('healingReceived')+stones.stat('heal')+soulBonus('healing')+(st.healBonus||0)));   // STONES: Bloom · SOULS: healing · BALANCE: class healing
 st.hp=Math.min(st.maxHp,st.hp+h);
  num('+'+h,player.position,'heal');visuals.cast('2',player);updPots();}
function updPots(){$('potN').textContent=st.pots;}
const coins=[];const coinG=new THREE.CylinderGeometry(.18,.18,.06,12),coinM=new THREE.MeshToonMaterial({color:'#ffc650',gradientMap:toonRamp,emissive:'#6a4500'});
function dropGold(x,z,v){const m=new THREE.Mesh(coinG,coinM);m.rotation.x=Math.PI/2;m.position.set(x,.5,z);scene.add(m);coins.push({m,v,t:0,vy:3});}
function gainXp(v,pv=v){   // SCALING: pv = the pet's share (js/scaling.js petKillXp)
  const pet=activePet(hero);
  if(addXp(pet,pv)){petFollow.happy();toast(pet.name+' · Lv '+pet.lvl);}
  st.xp+=v;while(st.xp>=st.next&&st.lvl<MAX_LEVEL/* SCALING: level cap */){sfx('levelup');st.xp-=st.next;st.lvl++;hero.lvl=st.lvl;syncSkills(hero);looks.levelUp(hero,IS_TOWN);/* LOOKS: Class Master hints at 20 and 40 */st.next=xpToNext(st.lvl);/* SCALING: flat curve (js/data/scaling.js) */recalcStats();st.hp=st.maxHp;/* BALANCE: growth per class (js/data/classStats.js) */
  banner('Level '+st.lvl+'!');saveSoon=true;ringFx(player.position.x,player.position.z,.5,4,new THREE.Color(2.6,2,.6),.8);burst(player.position.x,1.2,player.position.z,new THREE.Color(2.6,2,.7),26);$('lvl').textContent='Lv '+st.lvl;}if(st.lvl>=MAX_LEVEL)st.xp=st.next;/* SCALING: full bar at the cap */}
// TRAVEL: town is a safe zone even if damage is called by a future system.
function hurtPlayer(d,src){if(IS_TOWN||st.invuln>0||st.dead||st.dodge)return;d=Math.round(d*treeCombat.hurtMul());   // SKILLTREE: Iron Whirl, Iron Guard
  for(const w of Object.values(wards))d=absorb(w,d);d=absorb(companion,d);if(!d)return;d=stones.onHurt(d);if(!d)return;   // STONES: Bulwark, Undertow, Last Watch
  if(st.dr>0)d=Math.max(1,Math.round(d*(1-st.dr)));   // BALANCE: class armor (Warrior, Summoner, Emperor/Frostweaver forms)
  st.hp-=d;souls.onHurt(d);if(src)elites.onHitPlayer(src,d);   // SOULS: Frost Burst, Undying Tide · ELITES: Frostbound, Bloodthirsty
  num('-'+d,player.position,'hurt');sfx('hurt');if(st.hp<=0){st.hp=0;run.died=true;st.dead=true;sfx('death');$('dead').style.display='grid';}}
function facePoint(){if(hasAim&&!isTouch)return aim;let best=null,bd=12;for(const e of enemies){if(e.dead)continue;const d=e.g.position.distanceTo(player.position);if(d<bd){bd=d;best=e;}}
  if(best)return best.g.position;return tmpV.set(player.position.x+Math.sin(player.rotation.y)*3,0,player.position.z+Math.cos(player.rotation.y)*3);}
function inArc(e,ang,range,half){const dx=e.g.position.x-player.position.x,dz=e.g.position.z-player.position.z,d=Math.hypot(dx,dz);if(d>range)return false;let da=Math.atan2(dx,dz)-ang;da=Math.atan2(Math.sin(da),Math.cos(da));return Math.abs(da)<half||d<.8;}
// LEVEL WALLS (Dec 21): one step of hero movement. Tries the full step, then each axis alone, so a diagonal walk into
// a floor edge, wall or gate slides along it instead of stopping. Returns false only when no part of the step fits.
function stepHero(pp,x,z){const x0=pp.x,z0=pp.z,want=Math.hypot(x-x0,z-z0),ok=stepTo(pp,x,z);
  // TRUNKS: walking straight into a round thing (tree, pillar) pushed him straight back. If a step gets almost nowhere
  // and exactly one round collider is in the way, go round it on the nearer side. Not when the click is on the thing itself.
  if(want<1e-4||Math.hypot(pp.x-x0,pp.z-z0)>want*.35)return ok;
  const ux=(x-x0)/want,uz=(z-z0)/want;let hit=null,n=0;
  for(const c of circles){const dx=c.x-x0,dz=c.z-z0;if(Math.hypot(dx,dz)<c.r+.45+want+.03&&dx*ux+dz*uz>0){hit=c;n++;}}
  if(n!==1||(moving&&Math.hypot(moveTo.x-hit.x,moveTo.z-hit.z)<hit.r+.6))return ok;
  const dx=hit.x-x0,dz=hit.z-z0,d=Math.hypot(dx,dz)||1,side=ux*dz-uz*dx>0?1:-1;pp.x=x0;pp.z=z0;
  return stepTo(pp,x0+side*dz/d*want,z0-side*dx/d*want)||ok;}
function stepTo(pp,x,z){for(const [tx,tz] of [[x,z],[x,pp.z],[pp.x,z]]){const p={x:tx,z:tz};collide(p,.45);if(walkable(p.x,p.z)){const moved=Math.hypot(p.x-pp.x,p.z-pp.z)>1e-4;pp.x=p.x;pp.z=p.z;if(moved)return true;}}return false;}
// Last safety net: if anything put the hero off the walkable floor, put them back where they last stood on it.
let heroSafe=null;
function heroFence(pp){if(walkable(pp.x,pp.z)){if(!heroSafe)heroSafe={x:pp.x,z:pp.z};else{heroSafe.x=pp.x;heroSafe.z=pp.z;}}else if(heroSafe&&!st.jump){pp.x=heroSafe.x;pp.z=heroSafe.z;}}
// Each ability runs by its effect type (data), not by its key, so any ability can sit on any key or class.
function cast(k,at){if(st.dead||st.cd[k]>0||st.jump||st.frozen>0)return;const a=kit[k];const fp=(at||facePoint()).clone();const ang=Math.atan2(fp.x-player.position.x,fp.z-player.position.z);const eff=a.effect;
  if(eff==='arcDamage'){sfx('cleave');player.rotation.y=ang;st.swing=.25;visuals.cast('Q',player,a,ang);const hits=[];for(const e of enemies)if(!e.dead&&inArc(e,ang,a.rangeM,a.arcDegrees*Math.PI/360)){hits.push(e);damageEnemy(e,st.dmg*a.damageMultiplier,player.position,a.knockback);}
    treeCombat.afterCleave(hits,a,fp);}   // SKILLTREE: Rending Cleave bleed, Tidal Cleave wave
  else if(eff==='movingPulseDamage'){st.spinA=a;sfx('spin');st.spin=a.durationSeconds;st.spinTick=0;visuals.cast('W',player,a);}
  else if(eff==='leapImpact'){st.jumpA=a;const from=player.position.clone();const to=fp.clone();const d=Math.hypot(to.x-from.x,to.z-from.z);if(d>a.rangeM){to.x=from.x+(to.x-from.x)/d*a.rangeM;to.z=from.z+(to.z-from.z)/d*a.rangeM;}
    const p={x:to.x,z:to.z};collide(p,.45);if(!walkable(p.x,p.z)){p.x=from.x;p.z=from.z;}sfx('jump');player.rotation.y=ang;st.jump={from,to:new THREE.Vector3(p.x,0,p.z),t:0};}
  else if(eff==='rallyImpact'){st.buffA=a;sfx('warcry');const p=player.position;visuals.cast('R',player,a);
    for(const e of enemies)if(!e.dead&&e.g.position.distanceTo(p)<a.radiusM)damageEnemy(e,st.dmg*a.damageMultiplier,p,a.knockback,a.stunSeconds);st.buff=a.selfBuffSeconds;banner('War Cry!');}
  else if(eff==='dodge'){let dx=Math.sin(player.rotation.y),dz=Math.cos(player.rotation.y);if(moving){const v=tmpV.set(moveTo.x-player.position.x,0,moveTo.z-player.position.z);if(v.lengthSq()>.01){v.normalize();dx=v.x;dz=v.z;}}
    sfx('dodge');visuals.cast('Space',player,a,Math.atan2(dx,dz));st.dodge={dx,dz,t:0};moving=false;}
  else if(minions.handles(eff)){if(!minions.cast(a,fp))return;player.rotation.y=ang;st.swing=.25;}   // MINIONS: Necromancer kit
  else if(engine.handles(eff)){player.rotation.y=ang;st.swing=.25;engine.cast(a,{x:player.position.x,z:player.position.z,dmg:st.dmg,level:a.rank+1},fp);}
  else{toast(a.name+' is not built yet');return;}
  if(eff==='rallyImpact'||eff==='leapImpact'||(eff==='blinkImpact'&&a.selfShieldDamageMultiplier>0))ward(wards,eff==='blinkImpact'?'E':k,st,a);
  heroModel.ability(a.id,a.durationSeconds);   // HEROCLIPS: the class model's own move for this ability (if it has one)
  souls.onCast(k,eff,fp);   // SOULS: Ghost Cannon Salvo (R), Icicle Chunks (area abilities)
  st.cd[k]=a.cooldownSeconds*stones.cdMul();stones.onCast(k,a);treeCombat.afterCast(k,a);}   // SKILLTREE: Momentum, Battle Rhythm, Double Step   // STONES: Echo, Thunderspin, Stormcaller's Crown

// ================= post =================
const composer=gamePost(renderer,scene,camera,lookFor(ZONE));   // GRAPHICS
function onResize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight);}
addEventListener('resize',onResize);

// ================= heroes, saving, runs =================
const petFollow=createPetFollow({scene,getPlayer:()=>player,groundY:(x,z)=>groundY(x,z)});
// The pet that is out: shows beside the hero and its small bonus applies (see pets/petBonuses.js).
function setActivePet(id){if(id!==petFollow.current())companion.shield=0;petFollow.setPet(id,activePet(hero)?.form);setBonusPet(id);}
let hero=null,quickHero=false,saveT=15,saveSoon=false,paused=false,showcase=null;
const HERO_KEYS=['lvl','xp','next','gold','dmg','maxHp','crit','ms','regen','gb','pots','inv','eq','kills','hasLW'];
// Hero colors: armor (body+helmet), trim (belt, shoulder pads, sword guard), cape + plume.
function applyColors(c){if(!c)return;P.body.material.color.set(c.armor);P.belt.material.color.set(c.trim);P.cape.material.color.set(c.cape);P.crest.material.color.set(c.cape);}
// look = { body:'m'|'f', outfit, hair } picks and recolors the Meshy hero model
function applyLook(h){looks.apply(h);if(h.colors)applyColors(h.colors);}   // LOOKS: model from the class form (js/data/classLines.js)
// TRAVEL: only real heroes record the current preset.
// ABILITY BAR PICTURES: each ability's `icon` in js/data/abilityUpgrades.js is a file in assets/icons/.
function setBarIcons(){for(const k of ['Q','W','E','R','S']){const a=kit[k],img=$('a'+k)?.querySelector('img');if(!img||!a)continue;img.src=a.skillIcon?skillIconUrl(a.skillIcon):a.icon?'assets/icons/'+a.icon+'.png':img.src;img.classList.toggle('painted',!!a.skillIcon);}}   // SKILLTREE: the owner's painted icons (an Awakening shows its own)
function applyHero(h){hero=h;souls.setHero(h);if(PARAMS.get('souls')==='all'){grantAllSouls(h,PARAMS.get('altar'));refreshBonuses(h);}   // SOULS: altar bonuses (?souls=all fills the altar too; &altar=captain picks the center) // SOULFIX:
  kit=loadout(h);setBarIcons();if(!quickHero)hero.zone=ZONE.id;for(const k of HERO_KEYS)st[k]=JSON.parse(JSON.stringify(h[k]));{const c=convertXp(st.lvl,st.xp,st.next);if(st.next!==c.next){st.xp=c.xp;st.next=c.next;}if(st.lvl>=MAX_LEVEL)st.xp=st.next;}/* SCALING: old saves keep their bar share on the new curve */settleGear();applyLook(h);if(PARAMS.get('pets')==='all')grantAll(h,PET_ORDER);{const ps=petState(h);if(ps.active&&!ps.owned.some(o=>o.id===ps.active))ps.active=null;setActivePet(ps.active);}
  $('heroName').textContent=h.name;$('gold').textContent=st.gold+' gold';$('lvl').textContent='Lv '+st.lvl;updPots();renderInv();
  // STONES: one-time message after the save conversion (js/stones/migrate.js)
  if(h.stonesNote){const n=h.stonesNote;delete h.stonesNote;saveSoon=true;setTimeout(()=>{toast(`Armor is gone: your ${n.pieces} piece${n.pieces>1?'s':''} became ${n.gold} gold${n.stones?' and '+n.stones+' Tidestone'+(n.stones>1?'s':'')+(n.set?' (set in your weapon, see Bag)':' (Bag › Tidestones)'):''}`);toastT=7;},1800);}}
function heroSnapshot(){for(const k of HERO_KEYS)hero[k]=JSON.parse(JSON.stringify(st[k]));hero.bestWave=Math.max(hero.bestWave||0,wave);return hero;}
// TRAVEL: report failed saves so travel can cancel rather than lose progress.
function saveNow(){if(!hero||quickHero)return true;heroSnapshot();const ok=saveHero(hero);saveT=15;saveSoon=false;return ok;}
// Clear the current run (enemies, loot on the ground, boss) but keep the hero.
function clearRun(){stones.clear();treeCombat.clear();/* SKILLTREE *//* STONES */minions.clear();/* MINIONS */elites.clear();rares.clear();/* RARES */souls.clear();/* ELITES + SOULS */st.frozen=0;st.slowMul=1;wards={};companion.shield=companion.cooldown=0;resetBoss();st.dead=false;st.buff=0;st.invuln=0;for(const k in st.cd)st.cd[k]=0;st.spin=0;st.jump=null;st.dodge=null;st.target=null;st.potCd=0;st.hit=null;st.pick=null;
  for(const a of arrows)scene.remove(a.m);arrows.length=0;while(gLoot.length)removeGround(gLoot[0]);toggleInv(false);for(const q of pots)scene.remove(q.g);pots.length=0;
  for(const e of enemies){clearAim(e);scene.remove(e.g);}enemies.length=0;for(const c of coins)scene.remove(c.m);coins.length=0;wave=START_WAVE-1;waveTimer=1.5;toSpawn=0;$('wave').textContent='Wave 1';
  player.position.set(ZONE.playerStart[0],0,ZONE.playerStart[1]);// TRAVEL: face north towards the expedition gate on arrival.
  vale?.reset(); // OPENWORLD: new expedition
  player.rotation.set(0,IS_TOWN?Math.PI:0,0);moving=false;$('dead').style.display='none';}
function restartRun(){engine.clear();run={id:hero.id+'-'+Date.now(),gold:0,items:[],kills:0,test:quickHero,died:false};runFoe=null;/* SCALING */clearRun();if(dungeon)dungeon.start(START_ROOM);/* RUNS: back to the first room (or ?room=) */st.hp=st.maxHp;updPots();running=true;paused=false;saveNow();}
$('again').addEventListener('click',restartRun);$('winAgain').addEventListener('click',restartRun);
let running=false;
// TRAVEL: a single controller owns portal detection, navigation, and the arena portal.
const travel=createTravel({zone:ZONE,base:BASE,circles,walkable,collide,groundY,player,
  hero:()=>hero,quickHero:()=>quickHero,
  saveTo(id){collectOnLeave();const previous=hero.zone;hero.zone=id;if(saveNow())return true;hero.zone=previous;return false;},
  stop(){moving=false;held=false;st.target=null;st.pick=null;heroWalk=false;toggleInv(false);},
  pause(){running=false;paused=true;},
  unpause(){paused=false;running=!!hero&&!st.dead;},
  toast
});
$('wave').hidden=IS_TOWN;
$('winTown').onclick=()=>travel.go(TOWN_ID);
// BOSSCHEST: leaving through the portal without opening the boss treasure never loses it: the gear goes into the Bag
// for you (anything that doesn't fit waits behind the Bag's "Treasure waiting" button) and a note shows on arrival.
function collectOnLeave(){if(!hero?.treasure||hero.treasure.seen||!bossBeaten)return;const n=hero.overflow?.length||0;
  if(n)claimOverflow(hero,st.inv);hero.treasure.seen=true;hero.lootNote={got:n-(hero.overflow?.length||0),left:hero.overflow?.length||0,gold:hero.treasure.gold||0};}
function lootNoteToast(h){const n=h.lootNote;if(!n)return;delete h.lootNote;saveSoon=true;
  setTimeout(()=>toast('Boss treasure collected: '+(n.got?n.got+' item'+(n.got===1?'':'s')+' in your Bag':'')+(n.got&&n.left?', ':'')+(n.left?n.left+' waiting (Bag is full)':'')+(!n.got&&!n.left?n.gold+' gold':'')),1800);}
function playSaved(h){
  quickHero=false;
  const route=routeHero(h,ZONE.id);
  if(route==='here'){applyHero(h);restartRun();looks.arrive(h,IS_TOWN);lootNoteToast(h);}   // LOOKS: branch reminder in town
  else if(route==='failed'){toTitle();toast('Could not save your hero. Please try again.');}
}
// SKILLTREE (Dec 20): the Skills tab is the Crystal Tree (js/skillTreeUi.js; rules js/skillTree.js). Learning works anywhere,
// taking back is free in town. Passives change stats, so stats are worked out again after every change.
function showSkills(){
  heroSnapshot();syncSkills(hero);
  renderTree($('skillBody'),hero,{town:IS_TOWN,slots:slotsFor(hero),sfx,act:(op,node)=>{
    const sl=slotsFor(hero),ok=op==='learn'?(syncSkills(hero),learnNode(hero,sl,node,IS_TOWN)):op==='back'?takeBackNode(hero,sl,node,IS_TOWN):op==='backAll'?refund(hero,IS_TOWN):false;
    if(!ok)return false;
    sfx(op==='learn'?(node.kind==='apex'?'lootRare':'loot'):'swing');
    syncSkills(hero);kit=loadout(hero);setBarIcons();recalcStats();saveNow();showSkills();return true;
  }});
}
const petUi=createPetUi({damage:()=>st.dmg,preview(pet,happy){
  if(inv.classList.contains('open')){showSheetStage();stage.preview(pet,happy);if(pet?.id===hero.pets.active)setActivePet(pet.id);return;}   // HUB: on the Pets tab the pet stands alone in the hero window
  stage.show({dom:$('pets'),avoid:$('pets').querySelector('.panel')});stage.preview(pet,happy);if(pet?.id===hero.pets.active)setActivePet(pet.id);
},getHero:()=>hero,equipPet(id){if(!hero)return;equip(hero,id);setActivePet(petState(hero).active);saveSoon=true;},save:()=>{saveNow();},setPaused:p=>{paused=p;running=!p&&!!hero;},toast:t=>toast(t)});
// SOULS: the Soul Altar / Spirit Medium / Soul Codex screen (Pause menu: Souls). Swaps, ranks and trades only in town.
const soulUi=createSoulUi({getHero:()=>hero,inTown:()=>IS_TOWN,toast:t=>toast(t),save:()=>{saveNow();},
  changed:()=>{refreshBonuses(hero);recalc();renderInv();soulDot();}});
function soulDot(){hub?.alert('souls',IS_TOWN&&!!hero&&altarHint(hero));}   // SOULS: dot on the Souls tab in town while a soul waits for the altar
// HUB (Dec 20): the Bag screen is the inventory hub. Tabs: Bag, Skills, Souls, Pets, Minions, Looks (js/hub.js).
// The old screens are moved into it while their tab is open; the hero window stays on the left for every tab.
const HUB_KEYS={i:'bag',k:'skills',o:'souls',p:'pets'};
hub=createHub({inv,pages:{
  skills:{screen:'skills',open:showSkills},
  souls:{screen:'souls',open:()=>soulUi.open()},
  pets:{screen:'pets',open:()=>petUi.render()},
  minions:{screen:'minionsPage',open:renderMinionPage},
  looks:{screen:'wardrobe',open:()=>looks.wardrobe(hero,$('wardrobeBody'),()=>{saveNow();})},
},onTab(id){if(id!=='pets')stage.preview(null);hideTip();if(id==='bag')renderInv();
  if(inv.classList.contains('open'))requestAnimationFrame(()=>{if(hub.tab==='skills')stage.hide();else showSheetStage();});}});   // the hero window moves when the right page changes width; the Skills tab is full screen (no hero window)
function openHub(tab){if(!inv.classList.contains('open'))toggleInv(true);if(inv.classList.contains('open'))hub.select(tab);}
function hubKey(tab){if(!inv.classList.contains('open'))openHub(tab);else if(hub.tab===tab)toggleInv(false);else hub.select(tab);}
// Minions tab: who is up right now and how many the hero can raise (living list from js/minions/minionRules.js)
function renderMinionPage(){const box=$('minionsBody');if(!box||!hero)return;
  const k=kit||{},key=Object.keys(k).find(x=>k[x]?.effect==='raiseMinions'),army=Object.keys(k).find(x=>k[x]?.effect==='armyOfDead'),up=minions.rules.living();
  const head=key?`<p class="mnHead"><b>${up.filter(m=>m.group==='q').length} of ${k[key].maxMinions??'?'}</b> skeletons raised<br><kbd>${key}</kbd> raises more${army?`, <kbd>${army}</kbd> calls the Army of the Dead`:''}</p>`
    :`<p class="mnHead">Your class has no minions yet. The Necromancer line raises the dead.</p>`;
  const rows=up.map(m=>`<li><span class="mnName">${m.def.name}${m.rank?` <i>Rank ${m.rank+1}</i>`:''}</span><span class="mnBar"><span style="width:${Math.round(100*m.hp/m.max)}%"></span></span><span class="mnHp">${Math.ceil(m.hp)} / ${Math.round(m.max)}</span>${m.life!=null?`<span class="mnLife">${Math.ceil(m.life)}s</span>`:''}</li>`).join('');
  clearTimeout(renderMinionPage.t);if(hub?.tab==='minions'&&inv.classList.contains('open'))renderMinionPage.t=setTimeout(renderMinionPage,500);   // live health while the tab is open
  box.innerHTML=head+(rows?`<ul class="mnList">${rows}</ul>`:key?'<p class="mnNone">None raised right now.'+(IS_TOWN?' Minions rest while you are in town.':'')+'</p>':'');}
initMenus({
  openHub,   // HUB: pause menu Skills / Pets / Souls / Wardrobe open the hub on that tab
  souls:()=>soulUi.open(),   // SOULS: Pause menu > Souls
  play:playSaved,
  canReturnTown:()=>!IS_TOWN,
  returnTown:()=>travel.go(TOWN_ID),
  quit(){saveNow();clearRun();running=false;paused=false;hero=null;},
  setPaused(p){paused=p;running=!p&&!!hero;if(p)saveNow();},
  openEditor(fresh){saveNow();const z=ZONE.id||'';location.href=(z.startsWith('my')?'?edit='+z:'?edit&zone='+(z||'drownedKeep'))+(fresh?'&new':'');},
  preview(look){showcase=look;for(const c of player.children)if(c.userData.keep)c.visible=!look;   // no ground ring on the character screen
   
    if(look){applyLook(look);const [x,z]=ZONE.playerStart;player.position.set(x,groundY(x,z),z);stage.show({dom:$('create'),avoid:$('create').querySelector('.panel'),exposure:IS_TOWN?.78:.95});}
    else stage.hide();},
  stonecutter(){renderStonecutter($('stoneBody'),{...bag.ctx,changed(){bag.ctx.changed();saveNow();},weaponTip:(w,e)=>showTip(w,e,false)});},   // STONES: town service
  skills(){stage.show({dom:$('skills'),avoid:$('skills').querySelector('.panel')});showSkills();},
  wardrobe(){stage.show({dom:$('wardrobe'),avoid:$('wardrobe').querySelector('.panel')});looks.wardrobe(hero,$('wardrobeBody'),()=>{saveNow();});},   // LOOKS: Wardrobe (dye, aura)
  classMaster(){heroSnapshot();   // LOOKS: Class Master (branch pick, evolution)
    looks.openMaster(hero,{box:$('classMasterBody'),town:IS_TOWN,close:closeMenus,committed(){recalc();/* BALANCE: branch/evolution stats */st.gold=hero.gold;$('gold').textContent=st.gold+' gold';kit=loadout(hero);setBarIcons();saveNow();}});
    stage.show({dom:$('classMaster'),frame:$('cmFrame'),facing:0,exposure:IS_TOWN?.8:.95});},
  renderPets:()=>petUi.render(),
  toast,
  volumeChanged(){sndLabel();},
});
addEventListener('beforeunload',saveNow);
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNow();});
// Test shortcuts (?wave=N, ?boss, ?hp=N, ?play) skip the menus with a throwaway hero that is never saved.
// Creator mode: the builder takes over the camera and builds the zone itself.
const atlas=EDIT||EDITING||LAB?null:createAtlas({zone:ZONE,arena:ARENA,dungeon,player,hero:()=>hero, // MAP:
  ready:()=>running&&!!hero&&!st.dead&&!menuOpen()&&!$('treasure').open&&!$('hatch').classList.contains('on'), // MAP:
  pause:on=>{paused=on;running=!on&&!!hero&&!st.dead;if(on)saveNow();}}); // MAP:
const vale=ZONE.openVale?(await import("./bellwake/vale.js")).createVale({scene,player,camera,circles,st,enemies,banner,toast,sfx, // OPENWORLD:
  atlas, // MAP: give the chart access to this journey
  hero:()=>hero,save:saveNow,enter:travel.go, // OPENWORLD: door discovery and run transfer
  travelTo(x,z){camera.position.x+=x-player.position.x;camera.position.z+=z-player.position.z;player.position.set(x,.02,z);moving=held=false;st.target=st.pick=null;}, // OPENWORLD:
  local(type,x,z,def){makeEnemy(type,x,z,def);return enemies.at(-1);}, // Bellwake named encounters
  shake(v){shake=Math.max(shake,v);},soul:(id,x,z)=>souls.dropOrb(id,x,z),paid:foe=>{runFoe=foe;}, // OPENWORLD: world boss rewards
  weapon(rar,level,x,z){dropItem(makeWeapon(rng,{rar,kinds:CLASSES[hero?.cls||'warrior']?.weapons,level}),x,z);}, // OPENWORLD:
  bar(e,name,marks=[]){if(boss)return;const b=$('bossBar');b.style.display=e?'block':'none';if(!e)return; // OPENWORLD: a world boss borrows the big health bar
    b.querySelector('.nm').textContent=name;b.querySelector('i').style.width=Math.max(0,e.hp/e.max)*100+'%';
    b.querySelectorAll('b').forEach((m,i)=>{m.style.left=(marks[i]??2)*100+'%';});},
  spawn(type,x,z,tier,elite){wave=tier;makeEnemy(type,x,z);const e=enemies.at(-1);if(elite)elites.makeElite(e);else if(!rares.maybe(e))elites.maybe(e);/* RARES: rare roll first */return e;}, // OPENWORLD:
  reward:runTreasure,spawnBoss(){wave=4;spawnBoss();},brains:BRAINS,kits:BOSS_KITS,types:ENEMIES,hurt:d=>hurtPlayer(d),hud:t=>{$("wave").textContent=t;}}):null; // OPENWORLD:
let editorTick=null;
if(GRIP){import('./gripEditor.js').then(m=>{editorTick=m.startGripEditor({scene,camera,dom:renderer.domElement,player,heroModel,toast,hero:()=>hero,
  setClass:cls=>applyHero(newHero({name:'Tester',cls})),
  swing:()=>{if(CLASSES[hero.cls]?.castPose)heroModel.cast();else st.swing=.25;}});}).catch(err=>{console.error(err);toast('Grip Editor failed to load');});}
if(POSE){import('./poseEditor.js').then(m=>{editorTick=m.startPoseEditor({scene,camera,dom:renderer.domElement,player,heroModel,toast});}).catch(err=>{console.error(err);toast('Pose Editor failed to load');});}
if(EDIT){import('./editor.js').then(m=>{editorTick=m.startEditor({scene,camera,dom:renderer.domElement,BASE,ZONE,player,toast});}).catch(err=>{console.error(err);toast('Creator mode failed to load');});}
else if(['wave','boss','bossTest','hp','play','lab','grip','pose'].some(k=>PARAMS.has(k))){quickHero=true;{const tf=testForm(PARAMS.get('cls'));/* MINIONS: ?cls=necromancer (any branch form) */const h=newHero({name:'Tester',cls:tf?tf.cls:CLASSES[PARAMS.get('cls')]?PARAMS.get('cls'):'warrior'});if(tf){h.line={...h.line,...tf.line};h.lvl=tf.lvl;}if(LAB)h.lvl=40;{const lv=parseInt(PARAMS.get('lvl'));if(lv>0)h.lvl=Math.min(MAX_LEVEL,lv);/* SCALING: the level cap (was 99) */}/* ?lvl=20 or 40: test the Class Master */applyHero(h);testGear();globalThis.tfStats={st,hero:()=>hero,recalc,enemies};/* BALANCE: test hook for stat checks (test heroes only) */}restartRun();quickHero=true;
  if(LAB){labDummies(1);openAbilityLab({hero:()=>hero,kit:()=>kit,refresh:()=>{kit=loadout(hero);setBarIcons();},cast:k=>{st.cd[k]=0;const d=enemies.find(e=>e.lab&&!e.dead);cast(k,d?d.g.position:null);},dummies:labDummies,toast});}
  {const hp=parseFloat(PARAMS.get('hp'));if(hp>0&&hp<=100)st.hp=Math.round(st.maxHp*hp/100);}
  if(BOSS_TEST){const type=bossType(),brain=BRAINS[type];player.position.set(ZONE.bossSpawn[0],0,ZONE.bossSpawn[1]+8);   // start close enough to see him
    globalThis.tfBossTest={brain,st,player};   // for automated checks
    if(brain)openBossTestPanel({name:BOSS_KITS[type].name,kit:BOSS_KITS[type],test:()=>brain.test,god:on=>{godMode=on;},
      respawn:()=>{resetBoss();player.position.set(ZONE.bossSpawn[0],0,ZONE.bossSpawn[1]+8);for(const e of enemies){clearAim(e);scene.remove(e.g);}enemies.length=0;spawnBoss();}});
    else toast('No boss test panel for '+type+' yet (only the Ice Giant has one)');}}
// TRAVEL: consume the arrival flag and load that exact saved hero.
else {const arriving=arrivingHero(PARAMS,ZONE.id);if(arriving){playSaved(arriving);}else toTitle();}
// SCALING: say when this visit plays above Normal
if(hero&&!IS_TOWN&&!EDIT&&TIER()!=='normal'){const T=tierOf(TIER());setTimeout(()=>toast(T.name+' difficulty: enemies are tougher, +'+Math.round((T.xp-1)*100)+'% XP and gold'),2800);}

scene.traverse(o=>{if(o.isMesh&&o!==water&&!o.userData.ol&&!o.userData.painted)o.material=toonOf(o.material);});
// ================= loop =================
const clock=new THREE.Clock();let t=0,walkT=0;
const camOff=new THREE.Vector3(),camPos=new THREE.Vector3(),dir=new THREE.Vector3();
if(!hero)player.position.set(ZONE.playerStart[0],0,ZONE.playerStart[1]);camera.position.set(0,17,21);
if(vale)camera.position.set(player.position.x,12.5,player.position.z+9.5); // OPENWORLD: start on the ferry

const hpI=$('hpb').querySelector('i'),hpS=$('hpb').querySelector('span'),xpI=$('xpb').querySelector('i');
const potCdEl=$('aP').querySelector('.cd');const cdEls={};for(const k of ['Q','W','E','R','S'])cdEls[k]=$('a'+k).querySelector('.cd');

function frame(){const dt=Math.min(clock.getDelta(),.05);
  if(atlas?.isOpen()){requestAnimationFrame(frame);return;} // MAP: freeze simulation and effects
  t+=dt;
  if(titleFrame(renderer,dt)){requestAnimationFrame(frame);return;}   // TITLESCENE: the title backdrop covers the world, so skip the game's frame
  if(running&&hero){hero.playTime=(hero.playTime||0)+dt;saveT-=dt;if(saveT<=0||saveSoon)saveNow();}
  if(running&&!st.dead){
    for(const k in st.cd)st.cd[k]=Math.max(0,st.cd[k]-dt);st.buff=Math.max(0,st.buff-dt);st.atkCd=Math.max(0,st.atkCd-dt);st.potCd=Math.max(0,st.potCd-dt);st.swing=Math.max(0,st.swing-dt);
    st.hp=Math.min(st.maxHp,st.hp+dt*st.regen*(1+bonus('healingReceived')+stones.stat('heal')+soulBonus('healing')+(st.healBonus||0)));   // STONES: Bloom · SOULS: healing · BALANCE: class healing
    // TRAVEL: town movement and abilities run normally, but never spawn enemies or bosses.
    if(!IS_TOWN){
    const alive=enemies.filter(e=>!e.dead).length;
    if(vale)vale.update(dt,t,boss,bossBeaten);else // OPENWORLD: camps instead of waves
    if(dungeon){dungeon.update(dt);dungeon.looks.update(dt,t);}   // RUNS: rooms instead of the wave loop
    else if(!LAB&&toSpawn===0&&alive===0&&!boss&&!bossBeaten){waveTimer-=dt;if(waveTimer<=0){if(wave===BOSS_WAVE&&!bossBeaten)spawnBoss();else startWave();waveTimer=3;}}
    updBossSys(dt);
    elites.update(dt,t);rares.update(dt,t);/* RARES: glow pulse, drop beams */souls.update(dt,t);   // ELITES: glow, fire patches, hero slow · SOULS: orbs and powers (after the boss brains, before the hero moves)
    if(toSpawn>0){spawnTick-=dt;if(spawnTick<=0){const s=SPAWNS[Math.floor(rng()*SPAWNS.length)];{const sp=safeSpot(s[0],s[1],1.5,1);makeEnemy(pickType(),sp[0],sp[1]);if(!rares.maybe(enemies[enemies.length-1]))elites.maybe(enemies[enemies.length-1]);}/* RARES: 1 in 100 first (?rare: all), then the elite roll */   // ELITES: 1 in 40 wave spawns (?elite: all)
   toSpawn--;spawnTick=.35;}}
    }
    // player movement
    tickWards(wards,dt);if(!IS_TOWN)stones.tick(dt);   // STONES
    let walking=false;const pp=player.position;
    if(!IS_TOWN)updateCompanion(companion,hero,dt,st,pp,enemies,coins,damageEnemy,
      (p,effect)=>burst(p.x,p.y+1,p.z,new THREE.Color(effect==='damage'?'#ff9330':'#57ffee'),10),num);
    if(st.frozen>0){st.frozen-=dt;moving=false;st.target=null;}   // frozen solid (Ice Giant's Avalanche)
    else if(st.jump){const j=st.jump;j.t+=dt/(st.jumpA||kit.E).durationSeconds;const k=Math.min(j.t,1);pp.x=j.from.x+(j.to.x-j.from.x)*k;pp.z=j.from.z+(j.to.z-j.from.z)*k;pp.y=groundY(pp.x,pp.z)+Math.sin(k*Math.PI)*(st.jumpA||kit.E).heightM;
      if(k>=1){st.jump=null;treeCombat.landed(st.jumpA||kit.E,pp);   // SKILLTREE: Earthshaker, Aftershock, Stand Together
        sfx('land');visuals.cast('E',player,(st.jumpA||kit.E));for(const e of enemies)if(!e.dead&&e.g.position.distanceTo(pp)<(st.jumpA||kit.E).radiusM){if(e.type==='crab'){e.flip=(st.jumpA||kit.E).crabFlipSeconds;e.stun=Math.max(e.stun,e.flip);num('Flipped!',e.g.position,'big');}damageEnemy(e,st.dmg*(st.jumpA||kit.E).damageMultiplier,pp,(st.jumpA||kit.E).knockback,(st.jumpA||kit.E).stunSeconds);}}}
    else if(st.dodge){const d=st.dodge;d.t+=dt;treeCombat.dodgeFrame(d);   // SKILLTREE: Riptide Roll
      stepHero(pp,pp.x+d.dx*kit.S.moveSpeedMps*dt,pp.z+d.dz*kit.S.moveSpeedMps*dt);   // LEVEL WALLS: slides along the edge
      player.rotation.x=.5*Math.sin(Math.min(d.t/kit.S.durationSeconds,1)*Math.PI);if(d.t>=kit.S.durationSeconds){st.dodge=null;player.rotation.x=0;}}
    else{
      // STEER: the mouse button is held: keep running toward the cursor even when the mouse itself is still
      // (the target used to update only when the mouse moved, so the hero caught up with it and stopped)
      if(held&&steer&&!st.target){const p=ground(steer);if(p){moveTo.copy(p);aim.copy(p);moving=true;}}
      dir.set(0,0,0);
      if(st.target){const e=st.target;if(e.dead){st.target=held?nearestTo(hasAim?aim:pp,5):null;}else{const dx=e.g.position.x-pp.x,dz=e.g.position.z-pp.z,d=Math.hypot(dx,dz);
          const ang=Math.atan2(dx,dz);let da=ang-player.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));
          const B=basicAttack();
          if(d>B.rangeM){dir.set(dx/d,0,dz/d);}else{player.rotation.y+=da*Math.min(1,dt*18);if(st.atkCd<=0){st.atkCd=B.intervalSeconds/(1+(st.as??st.gb.as??0));/* STONES: weapon attack speed · BALANCE: + class attack speed */st.swing=.25;
            if(B.bolt)engine.cast({effect:'projectileSplash',...B.bolt,rangeM:B.hitRangeM,damageMultiplier:B.damageMultiplier*attackScale('basic')},{x:pp.x,z:pp.z,dmg:st.dmg,level:1},e.g.position);
            else{st.hit={e,t:.1};sfx('swing');}}}}}
      else if(moving){dir.set(moveTo.x-pp.x,0,moveTo.z-pp.z);const d=dir.length();if(d<.15){moving=held;dir.set(0,0,0);}else dir.divideScalar(d);}
      if(dir.lengthSq()>0){const sp=(st.spin>0?(st.spinA||kit.W).moveSpeedMps:6.5)*(1+st.ms+bonus('moveSpeed'))*(treeCombat.spinFree()?1:(st.slowMul??1))*treeCombat.moveMul();/* SKILLTREE: Unstoppable, Momentum */if(moving&&!st.target)stuck.want=sp*dt;if(!stepHero(pp,pp.x+dir.x*sp*dt,pp.z+dir.z*sp*dt))moving=false;   // LEVEL WALLS: slides along a floor edge instead of stopping dead
        if(st.spin<=0){const ang=Math.atan2(dir.x,dir.z);let da=ang-player.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));player.rotation.y+=da*Math.min(1,dt*12);}walking=true;walkT+=dt*9;}
      pp.y=groundY(pp.x,pp.z)+(walking&&!heroModel.ready?Math.abs(Math.cos(walkT))*.06:0);}
    for(const b of Object.values(BRAINS))b.constrain(pp);
    dungeon?.constrain(pp);   // RUNS: closed gates hold the hero (walk, dodge or jump)
    heroFence(pp);   // LEVEL WALLS: nothing (boss shove, blink, knockback) leaves the hero off the floor
    // STUCK (Dec 20): a click past a wall, tree, gate or NPC no longer leaves the hero walking in place forever.
    // If he makes under a third of his normal progress for 0.3 s, he stops (holding the mouse still steers him).
    if(stuck.want>0){const got=Math.hypot(pp.x-stuck.x,pp.z-stuck.z);stuck.t=got<stuck.want*.33?stuck.t+dt:0;if(stuck.t>.3&&!held){moving=false;stuck.t=0;}}
    stuck.want=0;stuck.x=pp.x;stuck.z=pp.z;
    if(st.hit){st.hit.t-=dt;if(st.hit.t<=0){const e=st.hit.e;st.hit=null;if(!e.dead&&e.g.position.distanceTo(pp)<basicAttack().hitRangeM){visuals.strike(pp, e.g.position, 1+Math.min(3,Math.floor(st.lvl/10)));damageEnemy(e,st.dmg*attackScale('basic'),pp,1.5);burst(e.g.position.x,1,e.g.position.z,new THREE.Color(1.6,2,2.6),5);}}}
    if(st.spin>0){st.spin-=dt;player.rotation.y+=dt*18;st.spinTick-=dt;treeCombat.spinFrame(dt);/* SKILLTREE: Cyclone */if(st.spinTick<=0){st.spinTick=(st.spinA||kit.W).tickSeconds;sfx('swing');let n=0;
        for(const e of enemies)if(!e.dead&&e.g.position.distanceTo(pp)<(st.spinA||kit.W).radiusM){n++;damageEnemy(e,st.dmg*(st.spinA||kit.W).damageMultiplierPerTick,pp,(st.spinA||kit.W).knockback);}treeCombat.spinHits(n);}}   // SKILLTREE: Iron Whirl heal
    treeCombat.tick(dt);   // SKILLTREE: bleeds, Aftershock, Eye of the Storm, dodge charges, Momentum
    const sw=walking?Math.sin(walkT):0;P.legL.rotation.x=sw*.6;P.legR.rotation.x=-sw*.6;P.cape.rotation.x=.12+(walking?.35:0)+Math.sin(t*3)*.05;
    P.arm.rotation.x=st.swing>0?-1.8*Math.sin((st.swing/.25)*Math.PI):(st.spin>0?-1.2:0);heroWalk=walking;
    // enemies
    for(let i=enemies.length-1;i>=0;i--){const e=enemies[i],g=e.g;
      if(e.dead){clearAim(e);e.dead+=dt;g.scale.setScalar(Math.max(.01,1-e.dead*5));if(e.dead>.25){scene.remove(g);enemies.splice(i,1);}continue;}
      if(e.spawn<1){e.spawn=Math.min(1,e.spawn+dt*2.5);g.scale.setScalar(e.spawn);}
      e.stun=Math.max(0,e.stun-dt);e.atk=Math.max(0,e.atk-dt);
      const mt=minions.aggro(e,dt),dx=(mt?mt.x:pp.x)-g.position.x,dz=(mt?mt.z:pp.z)-g.position.z,d=Math.hypot(dx,dz);   // MINIONS: mt = the minion it goes for (null = hero)
      const p={x:g.position.x+e.kb.x*dt,z:g.position.z+e.kb.z*dt};e.kb.multiplyScalar(Math.max(0,1-dt*6));
      const df=e.def||ENEMIES.sailor;e.flip=Math.max(0,e.flip-dt);let mvF=false;if(e.slowT>0){e.slowT-=dt;if(e.slowT<=0)e.spd=e.baseSpd;}
      if(vale&&e.valeThink)mvF=e.valeThink(p,dt);
      else if(df.boss){mvF=BRAINS[e.type]?BRAINS[e.type].think(e,d,dx,dz,p,dt):bossThink(e,d,dx,dz,p,dt);}
      else if(e.hold>0)e.hold-=dt;   // FIRE: a spawn taunt holds the enemy in place
      else if(e.stun<=0&&!st.jump){
        if(df.ranged){
          if(e.aim>0){e.aim-=dt;updAim(e);if(e.aim<=0)fireArrow(e);}
          else if(d>df.range){p.x+=dx/d*e.spd*dt;p.z+=dz/d*e.spd*dt;mvF=true;}
          else if(d<df.range-3.5){p.x-=dx/d*e.spd*.7*dt;p.z-=dz/d*e.spd*.7*dt;mvF=true;}
          else if(e.atk<=0)startAim(e);}
        else{if(d>df.reach){p.x+=dx/d*e.spd*dt;p.z+=dz/d*e.spd*dt;mvF=true;}else if(e.atk<=0){e.atk=df.atkCd;if(mt)minions.hurt(mt,df.dmg,e);else hurtPlayer(df.dmg,e);e.swing=.25;}}}   // MINIONS: blow lands on its minion   // ELITES: e = attacker
      else if(e.aim>0){e.aim=0;clearAim(e);}
      e.mv=mvF;
      for(const o of enemies){if(o===e||o.dead)continue;const ox=p.x-o.g.position.x,oz=p.z-o.g.position.z,od=Math.hypot(ox,oz);const md=.4*((df.size||1)+((o.def&&o.def.size)||1));if(od<md&&od>1e-4){p.x+=ox/od*(md-od)*.5;p.z+=oz/od*(md-od)*.5;}}
      collide(p,.35*(df.size||1));
      {const mg=ZONE.walk?.9*(df.size||1):0,gx=g.position.x,gz=g.position.z,d0=mg?edgeDist(gx,gz):Infinity;
       // keep enemies off the banks: a step is fine if it stays clear of the edge, or at least moves away from it; if blocked, slide along one axis
       const okAt=(x,z)=>walkable(x,z)&&(!mg||edgeDist(x,z)>=mg||edgeDist(x,z)>=d0);
       if(okAt(p.x,p.z)){g.position.x=p.x;g.position.z=p.z;}else if(okAt(p.x,gz))g.position.x=p.x;else if(okAt(gx,p.z))g.position.z=p.z;}
      g.position.y=groundY(g.position.x,g.position.z)+(e.stun>0?0:Math.abs(Math.sin(t*8+e.ph))*.08)+(e.lift||0);
      if(e.face!=null&&(!(e.stun>0)||df.steady))g.rotation.y=e.face;else if(e.aim>0)g.rotation.y=Math.atan2(e.ux,e.uz);else if(!(e.flip>0))g.rotation.y=e.stun>0?g.rotation.y+dt*6:Math.atan2(dx,dz);
      e.swing=Math.max(0,(e.swing||0)-dt);
      animateAttack(e, d, !!st.jump, t, dt);
      if(e.crab){e.crab.rotation.z+=((e.flip>0?Math.PI:0)-e.crab.rotation.z)*Math.min(1,dt*10);e.crab.position.y=e.flip>0?(e.crab.userData.flipY??1.45):0;
        const sc=e.mv?Math.sin(t*16+e.ph):0;e.legs.forEach((l,k)=>{l.rotation.x=(k%2?1:-1)*sc*.45;});
      }
      e.fg.scale.x=Math.max(0,e.hp/e.max)*e.bw;}
    fireFx.update(dt,t,enemies);   // FIRE
    for(let i=arrows.length-1;i>=0;i--){const a=arrows[i];const sp=20*dt;a.m.position.x+=a.ux*sp;a.m.position.z+=a.uz*sp;a.dist+=sp;
      if(Math.hypot(a.m.position.x-pp.x,a.m.position.z-pp.z)<.7&&!st.dodge&&!st.jump){hurtPlayer(a.dmg,a.src);burst(a.m.position.x,1,a.m.position.z,new THREE.Color(2.4,1.2,.5),6);scene.remove(a.m);arrows.splice(i,1);continue;}   // ELITES: a.src = shooter
      if(minions.shot(a.m.position,a.dmg,a.src)){burst(a.m.position.x,1,a.m.position.z,new THREE.Color(2.4,1.2,.5),6);scene.remove(a.m);arrows.splice(i,1);continue;}   // MINIONS: minions block shots
      if(a.dist>17){scene.remove(a.m);arrows.splice(i,1);}}
    // coins
    for(let i=coins.length-1;i>=0;i--){const c=coins[i];c.t+=dt;c.m.rotation.z+=dt*5;
      if(c.vy>-9&&c.m.position.y>.35){c.vy-=12*dt;c.m.position.y=Math.max(.35,c.m.position.y+c.vy*dt);}
      const d=c.m.position.distanceTo(pp);if(d<4&&c.t>.4)c.m.position.lerp(pp,Math.min(1,dt*8));
      if(d<.8&&c.t>.4){const gv=Math.round(c.v*(1+bonus('goldGain')+stones.stat('gold')+soulBonus('gold')));/* STONES + SOULS: gold */sfx('coin');if(!bossBeaten)run.gold+=gv;st.gold+=gv;$('gold').textContent=st.gold+' gold';num('+'+gv,c.m.position,'gold');scene.remove(c.m);coins.splice(i,1);}}
    if(st.pick){if(!gLoot.includes(st.pick))st.pick=null;else if(Math.hypot(st.pick.g.position.x-pp.x,st.pick.g.position.z-pp.z)<1.5)pickUp(st.pick);}
    for(let i=pots.length-1;i>=0;i--){const q=pots[i];q.t+=dt;q.g.rotation.y+=dt*2;q.g.position.y=.5+Math.sin(t*3+i)*.08;
      if(q.t>.4&&st.pots<5&&q.g.position.distanceTo(pp)<1.1){sfx('pickup');st.pots++;updPots();num('+1 potion',q.g.position,'heal');scene.remove(q.g);pots.splice(i,1);}}
    // TRAVEL: collision-based arrival in the portal; paused while choosing.
    vale?.pollDoors(); // OPENWORLD: check the final position after movement and combat
    travel.poll();
  }
  // fx
  atlas?.update(t); // MAP: sample after movement
  engine.update(dt);if(running&&!paused)minions.update(dt);/* MINIONS */if(LAB)labTick();if(godMode&&!st.dead)st.hp=st.maxHp;
  for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.life-=dt;const k=1-f.life/f.max;f.upd(f,Math.min(k,1),dt);if(f.life<=0){scene.remove(f.mesh);f.mesh.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.material)o.material.dispose();if(o.geometry&&!o.isSprite)o.geometry.dispose();});fx.splice(i,1);}}
  if(marker.material.opacity>0){marker.material.opacity=Math.max(0,marker.material.opacity-dt*1.6);marker.scale.multiplyScalar(1+dt*.8);}
  // camera
  looks.update(dt,!!hero||!!showcase,!!hero&&running&&!paused&&!menuOpen());   // LOOKS: worn aura, Class Master NPC
  heroModel.update(dt,{walking:heroWalk&&running&&!st.dead,speed:1.15*(1+st.ms+bonus('moveSpeed')),swing:st.swing,spin:st.spin});
  weaponLooks.update(dt,{weapon:st.eq.weapon,boost:st.spin>0});   // STONEFX: on/off live as stones or weapons change
  if(editorTick){editorTick(dt,t);}
  else if(stage.update(dt)){/* hero creation close-up: the stage moves the camera and turns the hero */}
  else{
  const portrait=innerHeight>innerWidth;camOff.set(0,(portrait?18:12.5)*zoom,(portrait?12.5:9.5)*zoom);
  if(vale)camOff.multiplyScalar(vale.frameScale(zoom)); // OPENWORLD: keep Orison and the safe bell in view
  camPos.set(player.position.x,0,player.position.z).add(camOff);
  if(vale)camPos.z-=vale.lookout(); // OPENWORLD: see the crown from the approach road
  camera.position.lerp(camPos,1-Math.exp(-dt*6));
  camera.lookAt(camera.position.x,camera.position.y-camOff.y+1,camera.position.z-camOff.z);}if(shake>0){camera.position.x+=R(-1,1)*shake*(graphics.reduceShake?0:.5);camera.position.y+=R(-1,1)*shake*(graphics.reduceShake?0:.5);shake=Math.max(0,shake-dt*1.5);}sky.position.copy(camera.position);
  // thinner hero outlines when the camera is close (gameplay distance keeps the full width)
  {const d=camera.position.distanceTo(player.position);OL_WIDTH.value=.0045*Math.min(1,Math.max(.35,(d-1.5)/7.5));}
  vale?.vista(camera);
  vale?.cull(camera); // OPENWORLD: draw only visible grove instances
  sun.position.set(player.position.x,0,player.position.z).addScaledVector(sunDir,70);sun.target.position.set(player.position.x,0,player.position.z);
  // GRAPHICS: continuous world time, including while the camera moves.
  breeze.value=t; actorLight(lookFor(ZONE),running);
  if(motes)motes.visible=graphics.high;
  // ambience
  if(waterGeo){const wp=waterGeo.attributes.position;for(let i=0;i<wp.count;i++){const x=wBase[i*3],z=wBase[i*3+2];wp.array[i*3+1]=.12*Math.sin(x*.16+t*1.1)+.09*Math.sin(z*.22+t*1.4+x*.05);}
  wp.needsUpdate=true;waterGeo.computeVertexNormals();}wreck.position.y=WATER_Y+Math.sin(t*.7)*.08;zoneTick(t);
  // TRAVEL: dynamically spawned victory portal uses the same animation kit.
  travel.tick(t);
  bossChest.update(dt,t,player.position,running);
  if(revealLater&&running&&!menuOpen()&&!$('hatch').classList.contains('on'))revealTreasure();
  butterfly?.update(running?dt:0,player.position);   // BUTTERFLY   // BOSSCHEST: glow, walk-up / click to open
  driftPetals(t);
  rune.rotation.y=t*.15;runeLight.intensity=12+Math.sin(t*2.2)*4;
  for(const tc of torches){const f=.75+.25*Math.sin(t*13+tc.ph)*Math.sin(t*7.3+tc.ph*2);tc.l.intensity=20+f*12;tc.fl.scale.set(1,.8+f*.4,1);tc.sp.material.opacity=.55+f*.35;}
  for(const l of lanterns)l.m.position.y+=Math.sin(t*1.5+l.ph)*.0015;
  for(const b of banners){const p=b.m.geometry.attributes.position;for(let i=0;i<p.count;i++){const y=b.base[i*3+1],x=b.base[i*3];p.array[i*3+2]=b.base[i*3+2]+Math.sin(t*2.4+y*1.6+x)*.14*(lookFor(ZONE)?.wind??1)*(-y/2.8);}p.needsUpdate=true;}
  if(sail){const p=sail.geometry.attributes.position,s=sail.userData.base;for(let i=0;i<p.count;i++){const y=s[i*3+1],x=s[i*3];p.array[i*3+2]=s[i*3+2]+Math.sin(t*1.8+x*1.2+y)*.25*(lookFor(ZONE)?.wind??1)*(-y/3);}p.needsUpdate=true;}
  for(let i=0;i<MOTES;i++){const s=moteSeed[i];motePos[i*3+1]+=Math.sin(t*.7+s)*.004;motePos[i*3]+=Math.cos(t*.3+s)*.006;
    if(Math.abs(motePos[i*3]-player.position.x)>30)motePos[i*3]=player.position.x+R(-28,28);if(Math.abs(motePos[i*3+2]-player.position.z)>30)motePos[i*3+2]=player.position.z+R(-28,28);}
  if(moteGeo)moteGeo.attributes.position.needsUpdate=true;
  // ui
  updLowHealth(st,dt);hpI.style.width=(st.hp/st.maxHp*100)+'%';hpS.textContent=Math.ceil(st.hp)+' / '+st.maxHp;xpI.style.width=(st.xp/st.next*100)+'%';
  for(const k in cdEls)cdEls[k].style.setProperty('--p',(st.cd[k]/kit[k].cooldownSeconds*100)+'%');potCdEl.style.setProperty('--p',(st.potCd*100)+'%');
  for(let i=nums.length-1;i>=0;i--){const n=nums[i];n.t+=dt;n.p.y+=dt*1.6;tmpV.copy(n.p).project(camera);n.d.style.left=((tmpV.x+1)/2*innerWidth)+'px';n.d.style.top=((1-tmpV.y)/2*innerHeight)+'px';n.d.style.opacity=1-n.t/.9;
    if(n.t>.9){n.d.remove();nums.splice(i,1);}}
  for(const gi of gLoot){gi.gem.rotation.y+=dt*2;gi.gem.position.y=.45+Math.sin(t*3)*.06;tmpV.copy(gi.g.position);tmpV.y+=1;tmpV.project(camera);
    const vis=tmpV.z<1&&Math.abs(tmpV.x)<1.1&&Math.abs(tmpV.y)<1.1;gi.l.style.display=vis?'block':'none';if(vis){gi.l.style.left=((tmpV.x+1)/2*innerWidth)+'px';gi.l.style.top=((1-tmpV.y)/2*innerHeight)+'px';}}
  if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').style.opacity=0;}
  if(bannerT>0){bannerT-=dt;if(bannerT<=0)$('banner').style.opacity=0;}
  petFollow.update(dt,!!hero&&!showcase&&!paused);
  lens.render(camera,dt,()=>visuals.render(camera,dt,()=>composer.render()));   // GRAPHICS
  vale?.restore(camera);
  requestAnimationFrame(frame);}
// Keep the loading screen up until the hero's model is ready (no hero to show, or 10 s at most), so no stand-in appears.
{const l=$('load'),t0=performance.now();requestAnimationFrame(frame);
  (function lift(){
    if(vale&&!vale.covered()&&performance.now()-t0<10000){requestAnimationFrame(lift);return;} // OPENWORLD: wait for the streamed landing
    if(heroModel.ready||(!hero&&!showcase)||EDIT||performance.now()-t0>10000){l.style.opacity=0;setTimeout(()=>l.remove(),700);}else requestAnimationFrame(lift);})();}
