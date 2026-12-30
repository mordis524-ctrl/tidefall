// Wires each boss brain in js/boss/ to the game (BRAINS[enemyType]).
import { R, camera, glowTex, hemi, scene, sun } from '../core.js';
import { sfx } from '../audio.js';
import * as THREE from 'three';
import { createIceGiant } from '../boss/iceGiant.js';
import { createDrownedCaptain } from '../boss/drownedCaptain.js';
import { captainProps } from '../boss/captainProps.js';
import { createForgeTyrant } from '../boss/forgeTyrant.js';
import { forgeFloor } from '../boss/forgeProps.js';
import { createVesperlock } from '../boss/vesperlock.js';
import { vesperProps } from '../boss/vesperProps.js';
import { VESPER_PLACE } from '../data/vesperlock.js';
import { createTollkeeper } from '../boss/tollkeeper.js';
import { tollProps } from '../boss/tollProps.js';
import { createLighthouseCrab } from '../boss/lighthouseCrab.js';
import { crabProps } from '../boss/crabProps.js';
import { crabLight } from '../boss/crabLight.js';
import { crabSkin } from '../fx/crabSkin.js';
import { CRAB_ROOM } from '../data/lighthouseCrab.js';
import { tollSkin } from '../fx/tollSkin.js';
import { tollWounds } from '../boss/tollWounds.js';
import { TOLL_ROOM } from '../data/tollkeeper.js';
import { createHush } from '../boss/hush.js';
import { hushProps } from '../boss/hushProps.js';
import { hushSkin } from '../fx/hushSkin.js';
import { hushFrost } from '../fx/hushFrost.js';
import { HUSH_ROOM } from '../data/hush.js';
import { quietWorld } from '../audio.js';
import { holdMusic } from '../music.js';
import { createUnfinished } from '../boss/unfinished.js';
import { unfinishedProps } from '../boss/unfinishedProps.js';
import { unfinishedBlaze } from '../boss/unfinishedBlaze.js';
import { unfinSkin } from '../fx/unfinishedSkin.js';
import { UNFIN_ROOM } from '../data/unfinished.js';
import { bossLooks } from '../boss/bossStandIns.js';
import { createOrren } from '../boss/orren.js';   // THE GUARDIAN
import { orrenProps } from '../boss/orrenProps.js'; import { createOrrenNew } from '../boss/orrenNew.js'; import { orrenNewProps } from '../boss/orrenNewProps.js'; import { orrenLight } from '../fx/orrenCage.js'; import { NEW_ORREN, ORREN_KIT } from '../data/orrenNow.js';   // THE NEW ORREN (switch newOrren)
import { orrenSkin } from '../fx/orrenSkin.js';
import { ORREN_PLACE } from '../data/duskGuardian.js';
import { spawnModel } from '../models.js';
import { BOSS_KITS } from '../data/bossKits.js';
import { ZONE, circles, collide, edgeDist, floorY, groundY, lifted, raised, walkable } from '../world.js';
import { createShine } from '../status/shineThrough.js';
import { status, HERO } from '../status/store.js';   // STATUS
import { coop } from '../coop/state.js';   // CO-OP
import { NEW } from '../data/newLooks.js';
import { MOST } from '../data/bossMoves.js';   // THE NEW KEEP: no blow takes more than half of you
import { G, seenBy, banner, buildAnchor, burst, enemies, heroModel, hurtPlayer, makeEnemy, player, ringFx, st, toast, treeCombat, visuals } from './index.js';

// ICE GIANT and future bosses with their own brain (js/boss/). BRAINS[enemyType] replaces the generic bossThink below.
// `looks` draws everything (Animation Library looks first, simple stand-ins until they exist).
const bossFxLooks = bossLooks({scene,groundY,play:(id,o)=>visuals.play(id,o),burst,ringFx,sfx,glowTex,colors:BOSS_KITS.iceTroll.colors,lights:{hemi,sun}});
// NEW LOOKS: he throws the anchor he holds (a copy of it, at the same size); the old model throws the old one
function thrownAnchor(){const held=G.boss?.anchor;if(!G.boss?.def.sculpt||!held){const a=buildAnchor();a.userData.stand=true;return a;}
  const g=new THREE.Group(),m=held.children[0].clone(true);m.position.set(0,0,0);m.scale.setScalar(held.getWorldScale(new THREE.Vector3()).x/1.6);g.add(m);return g;}   // 1.6 = the size js/boss/captainProps.js gives it
thrownAnchor.real=()=>!!(G.boss?.def.sculpt&&G.boss.anchor);
// VESPERLOCK: your shape shines through his body when he stands in front of you
const HIS_SHINE=createShine([.35,1.25,1.3]),unveil=k=>{if(NEW.heroMark)return;/* HERO MARK: js/game/heroMark.js */if(k>.02||HIS_SHINE.parts)HIS_SHINE.show(heroModel.body,k);};
// for every brain: CO-OP (both players see it, who he goes for) and whether the hero he is after can see him (js/game/inView.js)
const cap=d=>NEW.movingBosses?Math.min(d,Math.max(1,Math.round(st.maxHp*MOST))):d;
const CO={...(NEW.fairFights?{seen:e=>seenBy(e)}:{}),...(coop.on?{share:(name,a)=>coop.tell('boss',name,...a),prey:e=>coop.prey(e),heroes:()=>coop.heroes(),strike:(e,d)=>coop.strike(e,d)}:{})};
export const BRAINS = { iceTroll: createIceGiant({
  player, st, looks:bossFxLooks, sfx, banner, toast, groundY, rand:R,
  ...CO,
  hurt:(d,noRoll)=>hurtPlayer(d,undefined,noRoll),
  shake:v=>{G.shake=Math.max(G.shake,v);},
  freeze:sec=>{if(st.invuln>0||st.gather>0||st.dead||treeCombat.spinFree())return;   // SKILLTREE: Unstoppable
   st.frozen=Math.max(st.frozen||0,sec);status.set(HERO,'freeze',{left:()=>st.frozen,from:G.boss?.def.name});/* STATUS */st.jump=null;st.dodge=null;player.rotation.x=0;G.moving=false;},
  // push the player away from (x,z) by `force` metres, stopping at walls
  knock:(x,z,force)=>{const pp=player.position;let ux=pp.x-x,uz=pp.z-z;const d=Math.hypot(ux,uz)||1;ux/=d;uz/=d;
    for(let i=0;i<6;i++){const q={x:pp.x+ux*force/6,z:pp.z+uz*force/6};collide(q,.45);if(!walkable(q.x,q.z))break;pp.x=q.x;pp.z=q.z;}},
  canStand:(x,z)=>{const p={x,z};collide(p,.45);return Math.abs(p.x-x)<1e-3&&Math.abs(p.z-z)<1e-3&&walkable(x,z);},
}),
  vesperlock: createVesperlock({
    player, st, sfx, banner, toast, groundY, rand:R, ...CO,
    unveil,
    looks:bossLooks({scene,groundY,play:(id,o)=>visuals.play(id,o),burst,ringFx,sfx,glowTex,colors:BOSS_KITS.vesperlock.colors,lights:{hemi,sun}}),
    props:vesperProps({scene,groundY,K:BOSS_KITS.vesperlock,unveil}),
    arena:()=>ZONE.id==='bellwake'?VESPER_PLACE.arena:{x:0,z:0,r:16},
    hurt:(d,noRoll)=>hurtPlayer(d,undefined,noRoll),
    shake:v=>{G.shake=Math.max(G.shake,v);},
    knock:(x,z,force)=>BRAIN_KNOCK(x,z,force),
    canStand:(x,z)=>{const p={x,z};collide(p,.45);return Math.abs(p.x-x)<1e-3&&Math.abs(p.z-z)<1e-3&&walkable(x,z);},
  }),
  captain: createDrownedCaptain({
    player, st, sfx, banner, toast, groundY, rand:R,
    looks:bossLooks({scene,groundY,play:(id,o)=>visuals.play(id,o),burst,ringFx,sfx,glowTex,colors:BOSS_KITS.captain.colors,lights:{hemi,sun}}),
    props:captainProps({scene,groundY,circles,burst,sfx,makeAnchor:thrownAnchor,eye:()=>camera,hero:()=>player.position}),
    scene,eye:()=>camera,high:()=>st.jump?Math.sin(Math.min(1,st.jump.t)*Math.PI)*2:G.open?.jump.air?G.open.jump.y-groundY(player.position.x,player.position.z):0,splash:(x,z,n)=>burst(x,groundY(x,z)+.3,z,new THREE.Color(.5,1.5,1.4),n),sparks:(x,y,z,c,n)=>burst(x,groundY(x,z)+y,z,c,n) /* NEWCAPTAIN */,   // CAPTAIN NEAR: how high the hero is right now, the camera, water where he hits
    hurt:(d,noRoll)=>hurtPlayer(cap(d),undefined,noRoll),
    shake:v=>{G.shake=Math.max(G.shake,v);},
    knock:(x,z,force)=>BRAIN_KNOCK(x,z,force),
    push:(dx,dz)=>{if(st.dead)return;const pp=player.position;for(let i=0;i<6;i++){const q={x:pp.x+dx/6,z:pp.z+dz/6};collide(q,.45);if(!walkable(q.x,q.z))break;pp.x=q.x;pp.z=q.z;}},
    ...CO,
    canStand:(x,z)=>{const p={x,z};collide(p,.45);return Math.abs(p.x-x)<1e-3&&Math.abs(p.z-z)<1e-3&&walkable(x,z);},
    summon:(type,x,z)=>{makeEnemy(type,x,z);const e=enemies[enemies.length-1];e.spawn=.2;return e;},
    aliveCount:()=>enemies.filter(o=>!o.dead&&!o.def?.boss).length,
    tidePools:()=>(ZONE.pieces||[]).filter(p=>p.type==='tidePool').map(p=>({x:p.x,z:p.z})),
  }),
  tollkeeper: createTollkeeper({
    hint:(id,text)=>{if(told.has(id))return;told.add(id);toast(text);},   // said once
    player, st, sfx, banner, toast, groundY, rand:R, ...CO, skin:tollSkin, wounds:tollWounds({scene,groundY}),
    looks:bossLooks({scene,groundY,floorY,lifted,play:(id,o)=>visuals.play(id,o),burst,ringFx,sfx,glowTex,colors:BOSS_KITS.tollkeeper.colors,lights:{hemi,sun}}),
    props:tollProps({scene,groundY,circles,raised,burst,sfx,K:BOSS_KITS.tollkeeper,room:()=>ZONE.tollRoom||TOLL_ROOM}),
    hurt:(d,noRoll)=>hurtPlayer(cap(d),undefined,noRoll),
    shake:v=>{G.shake=Math.max(G.shake,v);},
    knock:(x,z,force)=>BRAIN_KNOCK(x,z,force),
    pull:(dx,dz)=>{if(st.dead)return;const pp=player.position,q={x:pp.x+dx,z:pp.z+dz};collide(q,.45);if(walkable(q.x,q.z)){pp.x=q.x;pp.z=q.z;}},
    hold:sec=>{if(st.invuln>0||st.gather>0||st.dead||treeCombat.spinFree())return;st.frozen=Math.max(st.frozen||0,sec);G.moving=false;},
    burst:(x,y,z,n)=>{burst(x,y,z,new THREE.Color(1.1,.85,.4),n);burst(x,y,z,new THREE.Color(.45,1.4,1.3),n);},   // bronze and light fly off his bell
    coin:()=>!!G.run?.coin,   // a coin was left in the stone hand on the way here: he bows first
    canStand:(x,z)=>{const p={x,z};collide(p,.45);return Math.abs(p.x-x)<1e-3&&Math.abs(p.z-z)<1e-3&&walkable(x,z);},
  }),
  hush: createHush({
    player, st, sfx, banner, toast, groundY, rand:R, ...CO, skin:hushSkin, glass:hushFrost,
    looks:bossLooks({scene,groundY,floorY,play:(id,o)=>visuals.play(id,o),burst,ringFx,sfx,glowTex,colors:BOSS_KITS.hush.colors,lights:{hemi,sun}}),
    props:hushProps({scene,groundY,circles,burst,sfx,K:BOSS_KITS.hush,room:()=>ZONE.hushRoom||HUSH_ROOM}),
    hurt:(d,noRoll)=>hurtPlayer(d,undefined,noRoll),
    shake:v=>{G.shake=Math.max(G.shake,v);},
    knock:(x,z,force)=>BRAIN_KNOCK(x,z,force),
    hint:(id,text)=>{if(told.has(id))return;told.add(id);toast(text);},   // said once
    quiet:quietWorld, music:on=>holdMusic(!on),   // no music in her fight until phase 3, and no sound at all in Silence
    unseen:e=>{if(st.target===e)st.target=null;},
    rolls:()=>coop.on&&coop.friend&&!coop.friend.dead&&coop.friend.dodge?[coop.friend.at]:[],   // CO-OP: the friend can send a feather back too
    canStand:(x,z)=>{const p={x,z};collide(p,.45);return Math.abs(p.x-x)<1e-3&&Math.abs(p.z-z)<1e-3&&walkable(x,z);},
  }),
  emberTyrant: createForgeTyrant({
    player, st, sfx, banner, toast, groundY, rand:R,
    looks:bossLooks({scene,groundY,play:(id,o)=>visuals.play(id,o),burst,ringFx,sfx,glowTex,colors:BOSS_KITS.emberTyrant.colors,lights:{hemi,sun}}),
    ...CO,
    makeFloor:()=>forgeFloor({scene,groundY,walkable,edgeDist,floor:BOSS_KITS.emberTyrant.floor}),
    vents:()=>(ZONE.pieces||[]).filter(p=>p.type==='steamVent').map(p=>({x:p.x,z:p.z})),
    hurt:(d,noRoll)=>hurtPlayer(d,undefined,noRoll),
    shake:v=>{G.shake=Math.max(G.shake,v);},
    canStand:(x,z)=>{const p={x,z};collide(p,.45);return Math.abs(p.x-x)<1e-3&&Math.abs(p.z-z)<1e-3&&walkable(x,z);},
  }),
  lighthouseCrab: createLighthouseCrab({
    player, st, sfx, banner, toast, groundY, rand:R, ...CO, skin:crabSkin, light:crabLight({scene,camera,groundY}), room:()=>ZONE.crabRoom||CRAB_ROOM, vector:()=>new THREE.Vector3(),
    looks:bossLooks({scene,groundY,floorY,play:(id,o)=>visuals.play(id,o),burst,ringFx,sfx,glowTex,colors:BOSS_KITS.lighthouseCrab.colors,lights:{hemi,sun}}),
    props:crabProps({scene,groundY,circles,burst,sfx,K:BOSS_KITS.lighthouseCrab,room:()=>ZONE.crabRoom||CRAB_ROOM}),
    hurt:(d,noRoll)=>hurtPlayer(d,undefined,noRoll),
    shake:v=>{G.shake=Math.max(G.shake,v);},
    knock:(x,z,force)=>BRAIN_KNOCK(x,z,force),
    hold:sec=>{if(st.invuln>0||st.gather>0||st.dead||treeCombat.spinFree())return;st.frozen=Math.max(st.frozen||0,sec);G.moving=false;},
    carry:(x,z)=>{const pp=player.position;if(walkable(x,z)){pp.x+=(x-pp.x)*.35;pp.z+=(z-pp.z)*.35;}},   // the hero hangs in his claw
    burst:(x,y,z,n)=>{burst(x,y,z,new THREE.Color(1.2,.75,.25),n);burst(x,y,z,new THREE.Color(.85,.72,.75),n);},
    open:(x,z)=>walkable(x,z),
    canStand:(x,z)=>{const p={x,z};collide(p,.45);return Math.abs(p.x-x)<1e-3&&Math.abs(p.z-z)<1e-3&&walkable(x,z);},
  }),
};
// THE UNFINISHED (js/data/unfinished.js)
const told=new Set();
BRAINS.unfinished = createUnfinished({
  archer:()=>G.hero?.cls==='ranger',
  hint:(id,text)=>{if(told.has(id))return;told.add(id);toast(text);},
  player, st, sfx, banner, toast, groundY, rand:R, ...CO, skin:unfinSkin, blaze:unfinishedBlaze({scene,groundY}),
  looks:bossLooks({scene,groundY,floorY,play:(id,o)=>visuals.play(id,o),burst,ringFx,sfx,glowTex,colors:BOSS_KITS.unfinished.colors,lights:{hemi,sun}}),
  props:unfinishedProps({scene,groundY,circles,burst,sfx,K:BOSS_KITS.unfinished,room:()=>ZONE.forgeRoom||UNFIN_ROOM}),
  hurt:(d,noRoll)=>hurtPlayer(d,undefined,noRoll),
  shake:v=>{G.shake=Math.max(G.shake,v);},
  knock:(x,z,force)=>BRAIN_KNOCK(x,z,force),
  burn:(hurt,left)=>status.set(HERO,'burn',{...(left>0?{seconds:left}:{hold:true}),hurt:Math.round(hurt),every:.5,from:left>0?'The Unfinished':'Fire on the floor'}),   // STATUS
  canStand:(x,z)=>{const p={x,z};collide(p,.45);return Math.abs(p.x-x)<1e-3&&Math.abs(p.z-z)<1e-3&&walkable(x,z);},
});
// THE GUARDIAN: Orren, Keeper of Dusk, in front of the castle gate (js/data/duskGuardian.js)
{ const at=()=>{const r=ORREN_PLACE.room,[x,z]=ZONE.id==='bellwake'||ZONE.id==='newBellwake'?ORREN_PLACE.center:[0,0];return {x,z,w:r.x,north:r.north,south:r.south};};
BRAINS.orren = (NEW_ORREN?createOrrenNew:createOrren)({
  hint:(id,text)=>{if(told.has(id))return;told.add(id);toast(text);},
  player, st, sfx, banner, toast:(m,s)=>{toast(m);if(s)G.toastT=s;}, groundY, rand:R, ...CO, skin:NEW_ORREN?orrenLight:orrenSkin, unveil, room:at, knock:(x,z,force)=>BRAIN_KNOCK(x,z,force),
  looks:bossLooks({scene,groundY,play:(id,o)=>visuals.play(id,o),burst,ringFx,sfx,glowTex,colors:ORREN_KIT.colors,lights:{hemi,sun}}),
  props:(NEW_ORREN?orrenNewProps:orrenProps)({scene,groundY,K:ORREN_KIT,room:at,sfx,body:()=>spawnModel('bossOrrenDusk')}),
  hurt:(d,noRoll)=>hurtPlayer(d,undefined,noRoll),
  shake:v=>{G.shake=Math.max(G.shake,v);},
  canStand:(x,z)=>{const p={x,z};collide(p,.45);return Math.abs(p.x-x)<1e-3&&Math.abs(p.z-z)<1e-3&&walkable(x,z);},
}); }
// push the player away from (x,z) by `force` metres, stopping at walls
export function BRAIN_KNOCK(x,z,force){if(st.dead)return;const pp=player.position;let ux=pp.x-x,uz=pp.z-z;const d=Math.hypot(ux,uz)||1;ux/=d;uz/=d;
  for(let i=0;i<6;i++){const q={x:pp.x+ux*force/6,z:pp.z+uz*force/6};collide(q,.45);if(!walkable(q.x,q.z))break;pp.x=q.x;pp.z=q.z;}}
