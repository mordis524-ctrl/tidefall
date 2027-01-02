// Aiming, walking along walls, the safety fence, and cast(): one entry point for every ability.
import { isTouch } from '../core.js';
import { sfx } from '../audio.js';
import * as THREE from 'three';
import { ZONE, circles, collide, walkable } from '../world.js';
import { ward } from '../skills.js';
import { isWasd } from '../controls/scheme.js';
import { moveDir } from '../controls/moveKeys.js';
import { status, HERO } from '../status/store.js';   // STATUS
import { coop } from '../coop/state.js';   // CO-OP
import { peace } from '../places/calm.js';   // TOWNCALM
import { noSword } from './swordless.js';   // TESSSWORD
import { NEW } from '../data/newLooks.js'; import { FLY_SLASH } from '../data/flySlash.js';   // FLYSLASH
import { G, afterBlow, aim, banner, beginUltimate, damageEnemy, enemies, engine, feelHit, hasAim, heroModel, marks, minions, moveTo, nightStep, player, refreshAim, souls, st, stones, tmpV, 
  quickDodge, toast, treeCombat, ultimateOf, visuals, learning } from './index.js';

function facePoint(){if(hasAim&&!isTouch){if(isWasd())refreshAim();return aim;}let best=null,bd=12;for(const e of enemies){if(e.dead)continue;const d=e.g.position.distanceTo(player.position);if(d<bd){bd=d;best=e;}}
  if(best)return best.g.position;return tmpV.set(player.position.x+Math.sin(player.rotation.y)*3,0,player.position.z+Math.cos(player.rotation.y)*3);}
function inArc(e,ang,range,half){const dx=e.g.position.x-player.position.x,dz=e.g.position.z-player.position.z,d=Math.hypot(dx,dz);if(d>range)return false;let da=Math.atan2(dx,dz)-ang;da=Math.atan2(Math.sin(da),Math.cos(da));return Math.abs(da)<half||d<.8;}
// LEVEL WALLS (Dec 21): one step of hero movement. Tries the full step, then each axis alone, so a diagonal walk into
// a floor edge, wall or gate slides along it instead of stopping. Returns false only when no part of the step fits.
export function stepHero(pp,x,z){const x0=pp.x,z0=pp.z,want=Math.hypot(x-x0,z-z0),ok=stepTo(pp,x,z);
  // TRUNKS: walking straight into a round thing (tree, pillar) pushed him straight back. If a step gets almost nowhere
  // and exactly one round collider is in the way, go round it on the nearer side. Not when the click is on the thing itself.
  if(want<1e-4||Math.hypot(pp.x-x0,pp.z-z0)>want*.35)return ok;
  const ux=(x-x0)/want,uz=(z-z0)/want;let hit=null,n=0;
  for(const c of circles){const dx=c.x-x0,dz=c.z-z0;if(Math.hypot(dx,dz)<c.r+.45+want+.03&&dx*ux+dz*uz>0){hit=c;n++;}}
  if(n!==1||(G.moving&&Math.hypot(moveTo.x-hit.x,moveTo.z-hit.z)<hit.r+.6))return ok;
  const dx=hit.x-x0,dz=hit.z-z0,d=Math.hypot(dx,dz)||1,side=ux*dz-uz*dx>0?1:-1;pp.x=x0;pp.z=z0;
  return stepTo(pp,x0+side*dz/d*want,z0-side*dx/d*want)||ok;}
function stepTo(pp,x,z){const x0=pp.x,z0=pp.z;let edge=false;
  for(const [tx,tz] of [[x,z],[x,pp.z],[pp.x,z]]){const p={x:tx,z:tz};collide(p,.45);if(walkable(p.x,p.z,x0,z0)/* LAND: from where */){const moved=Math.hypot(p.x-pp.x,p.z-pp.z)>1e-4;pp.x=p.x;pp.z=p.z;if(moved)return true;if(tx===x&&tz===z&&ZONE.onDock?.(x0,z0))return true;/* DOCK: he stands at its rail or in its corner. Trying each axis alone made him shake there */}else edge=true;}
  // SLANTED EDGE: on a floor edge that runs at an angle, neither axis alone fits and the hero stopped dead. Follow the edge:
  // turn the step a little either way (up to 70 degrees). Only for floor edges, so walking straight into a wall never drifts.
  if(edge)for(const a of SLIDE){const c=Math.cos(a),s=Math.sin(a),k=Math.max(.45,c),dx=(x-x0)*k,dz=(z-z0)*k,p={x:x0+dx*c-dz*s,z:z0+dx*s+dz*c};collide(p,.45);
    if(walkable(p.x,p.z,x0,z0)&&Math.hypot(p.x-x0,p.z-z0)>1e-4){pp.x=p.x;pp.z=p.z;return true;}}
  return false;}
const SLIDE=[.45,-.45,.85,-.85,1.22,-1.22];
// Last safety net: if anything put the hero off the walkable floor, put them back where they last stood on it.
let heroSafe=null;
export function heroFence(pp){if(walkable(pp.x,pp.z)){if(!heroSafe)heroSafe={x:pp.x,z:pp.z};else{heroSafe.x=pp.x;heroSafe.z=pp.z;}}else if(heroSafe&&!st.jump&&!G.open?.flying/* OPENCAM */){pp.x=heroSafe.x;pp.z=heroSafe.z;}}
// Each ability runs by its effect type (data), not by its key, so any ability can sit on any key or class.
export function cast(k,at){if(G.vale?.hands?.(k,at||facePoint()))return;/* LAND: hands full, so this throws it or puts it down */if(peace.on&&k!=='S')return;/* TOWNCALM: no weapons here */if(G.fists&&k!=='S'){noSword();return;}/* TESSSWORD */if(k==='R'&&nightStep())return;   // ULTIMATES: Nightfall, the key pressed again
  if(!learning.allows(k))return;   // UNLOCK: not remembered yet
  if(st.dead||st.cd[k]>0||st.jump||st.frozen>0||st.gather>0)return;const a=G.kit[k];const fp=(at||facePoint()).clone();const ang=Math.atan2(fp.x-player.position.x,fp.z-player.position.z);const U=ultimateOf(a);
  if(U&&beginUltimate(k,a,U,fp,ang))return;   // ULTIMATES: the wind-up first; js/game/ultimates.js calls landAbility after it
  landAbility(k,a,fp,ang);}
// TIDEMARKS: Echoing Q. The same ability once more, weaker, without touching its cooldown.
export function castAgain(k,a,to,share){const cd=st.cd[k],dmg=st.dmg,fp=new THREE.Vector3(to.x,0,to.z),ang=Math.atan2(to.x-player.position.x,to.z-player.position.z);
  st.dmg=Math.max(1,Math.round(dmg*share));try{landAbility(k,a,fp,ang);}finally{st.dmg=dmg;st.cd[k]=cd;}}
// FLYSLASH: the crescent off his blade. Who the swing has hit already it flies past; everybody else on its way takes the same hit once (js/data/flySlash.js)
function throwCrescent(a,ang,hits){const F=FLY_SLASH,p=player.position;for(const [n,how] of F.sounds)sfx(n,how);
  engine.cast({id:a.id,effect:'lineProjectile',rangeM:F.range,widthM:F.wide,maxTargets:99,speedMps:F.speed,damageMultiplier:a.damageMultiplier,knockback:a.knockback,weight:F.weight,skip:hits,onHit:e=>{if(a.tree?.bleedFraction)treeCombat.afterCleave([e],{...a,tree:{...a.tree,waveDamageMultiplier:0}},null);},
    look:{travel:'flyCrescent',sound:'',more:{flies:F.range/F.speed,duration:F.range/F.speed}}},{x:p.x,z:p.z,dmg:st.dmg,level:(a.rank||0)+1},{x:p.x+Math.sin(ang)*F.range,z:p.z+Math.cos(ang)*F.range});}
export function landAbility(k,a,fp,ang){const eff=a.effect;
  if(eff==='arcDamage'){const flies=NEW.flySlash&&!coop.on,heft=flies?FLY_SLASH.weight:a.weight,wait=coop.on?0:heroModel.blowIn?.(a.id)||0,dmg=st.dmg;player.rotation.y=ang;st.swing=.25;if(!wait){sfx('cleave');visuals.cast('Q',player,a,ang);}
    // NEAR: the new Warrior goes down first and rips the blade up: the same hit, the moment the blade is there, with a small wave in front of him
    const blow=()=>{if(wait){if(st.dead)return;sfx('cleave');visuals.play('riseWave',{origin:player.position,facing:ang,level:(a.rank||0)+1,overrides:{radius:a.rangeM,span:a.arcDegrees*Math.PI/180}});}
      const was=st.dmg,echo=wait&&dmg<was*.99;if(echo)st.dmg=dmg;/* TIDEMARKS: Echoing Q is weaker */
      try{const hits=[];for(const e of enemies)if(!e.dead&&inArc(e,ang,a.rangeM,a.arcDegrees*Math.PI/360)){hits.push(e);damageEnemy(e,st.dmg*a.damageMultiplier,player.position,a.knockback,0,false,null,heft);}
      if(hits.length)feelHit(heft,hits[0].g.position);   // HITFEEL
      if(flies)throwCrescent(a,ang,hits);treeCombat.afterCleave(hits,a,fp);}finally{if(echo&&st.dmg===dmg)st.dmg=was;}};
    afterBlow(wait,blow);}   // SKILLTREE: Rending Cleave bleed, Tidal Cleave wave
  else if(eff==='movingPulseDamage'){st.spinA=a;sfx('spin');st.spin=a.durationSeconds;st.spinTick=0;st.spinFelt=false;visuals.cast('W',player,a);}
  else if(eff==='leapImpact'){st.jumpA=a;const from=player.position.clone();const to=fp.clone();const d=Math.hypot(to.x-from.x,to.z-from.z);if(d>a.rangeM){to.x=from.x+(to.x-from.x)/d*a.rangeM;to.z=from.z+(to.z-from.z)/d*a.rangeM;}
    const p={x:to.x,z:to.z};collide(p,.45);if(!walkable(p.x,p.z)){p.x=from.x;p.z=from.z;}sfx('jumpNew|jump');player.rotation.y=ang;st.jump={from,to:new THREE.Vector3(p.x,0,p.z),t:0};}
  else if(eff==='rallyImpact'){st.buffA=a;const p=player.position;if(!a.quiet){sfx('warcry');visuals.cast('R',player,a);}
    for(const e of enemies)if(!e.dead&&e.g.position.distanceTo(p)<a.radiusM)damageEnemy(e,st.dmg*a.damageMultiplier,p,a.knockback,a.stunSeconds,false,null,a.weight);st.buff=a.selfBuffSeconds;status.set(HERO,'warCry',{left:()=>st.buff,mul:a.selfDamageMultiplier??1,from:a.name});/* STATUS */coop.team?.cast('cry',a,st.dmg);/* CO-OP */if(!a.quiet)banner('War Cry!');}
  else if(eff==='dodge'){let dx=Math.sin(player.rotation.y),dz=Math.cos(player.rotation.y);const keys=isWasd()&&moveDir();if(keys){dx=keys.x;dz=keys.z;}/* WASD: dodge the way the keys point */else if(G.moving){const v=tmpV.set(moveTo.x-player.position.x,0,moveTo.z-player.position.z);if(v.lengthSq()>.01){v.normalize();dx=v.x;dz=v.z;}}
    if(quickDodge){sfx('dodgeNew|quickDash');quickDodge.start(dx,dz,a.durationSeconds,a.moveSpeedMps);}/* DODGE */else{sfx('dodgeNew|dodge');visuals.cast('Space',player,a,Math.atan2(dx,dz));}st.dodge={dx,dz,t:0};G.moving=false;}
  else if(minions.handles(eff)){if(!minions.cast(a,fp))return;player.rotation.y=ang;st.swing=.25;}   // MINIONS: Necromancer kit
  else if(engine.handles(eff)){player.rotation.y=ang;st.swing=.25;engine.cast(a,{x:player.position.x,z:player.position.z,dmg:st.dmg,level:a.rank+1},fp);}
  else{toast(a.name+' is not built yet');return;}
  if(eff==='rallyImpact'||eff==='leapImpact'||(eff==='blinkImpact'&&a.selfShieldDamageMultiplier>0))afterBlow(a.delaySeconds,()=>{ward(G.wards,eff==='blinkImpact'?'E':k,st,a);if(a.id==='wildheartBloom')coop.team?.cast('bloom',a,st.dmg);/* CO-OP */});
  if(coop.on)coop.cast(k,a,ang);   // CO-OP: the friend sees it
  if(!a.quiet)heroModel.ability(a.id,a.durationSeconds);   // HEROCLIPS: the class model's own move for this ability (if it has one)
  G.vale?.cast?.(k);   // THE GUARDIAN: an ability right in front of him while he sleeps
  souls.onCast(k,eff,fp);   // SOULS: Ghost Cannon Salvo (R), Icicle Chunks (area abilities)
  st.cd[k]=a.cooldownSeconds*stones.cdMul();stones.onCast(k,a);treeCombat.afterCast(k,a);marks.onCast(k,a,fp);if(k==='R')G.run.ultimateAt=G.t;}   // TIDEMARKS   // SKILLTREE: Momentum, Battle Rhythm, Double Step   // STONES: Echo, Thunderspin, Stormcaller's Crown
