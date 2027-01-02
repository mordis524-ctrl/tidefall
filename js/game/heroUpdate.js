// One frame of the hero: movement, dodge, jump, basic attack, spin.
import { peace } from '../places/calm.js';   // TOWNCALM
import { sfx } from '../audio.js';
import { updateCompanion } from '../pets/petCombatView.js';
import { bonus } from '../pets/petBonuses.js';
import * as THREE from 'three';
import { collide, groundY, walkable } from '../world.js';
import { isWasd } from '../controls/scheme.js';
import { attackScale } from '../data/creatorStats.js';
import { tickWards } from '../skills.js';
import { coop } from '../coop/state.js';   // CO-OP
import { nextHand, nextHandCombo } from '../dualRules.js';   // DUAL
import { NEW } from '../data/newLooks.js'; import { BIG_SPIN } from '../data/flySlash.js';   // FLYSLASH
import { BRAINS, G, IS_TOWN, P, aim, basicAttack, basicHit, bigNext, burst, coins, companion, damageEnemy, dir, dungeon, enemies, engine, feelHit, 
  ground, hasAim, heroFence, heroModel, marks, moveTo, nearestTo, num, player, st, steer, stepHero, stones, stuck, 
  hasCombo, tickCombo, tickUltimate, treeCombat, visuals, warSwing, wasdStep, quickDodge } from './index.js';

// CLEAR SHOT: for classes whose basic attack flies. A wall, tree or pillar in the way = step to the nearest spot with a clear
// shot instead of firing into it (or walking into it) forever.
const probe={x:0,z:0};
export function openLine(ax,az,bx,bz,r,from,till){   // nothing solid between two points, for something r wide
  const d=Math.hypot(bx-ax,bz-az)||1;
  for(let s=from;s<=d-till;s+=.2){const x=ax+(bx-ax)*s/d,z=az+(bz-az)*s/d;probe.x=x;probe.z=z;collide(probe,r);if(probe.x!==x||probe.z!==z)return false;}
  return true;}
const clearShot=(x,z,at)=>openLine(x,z,at.x,at.z,.12,.6,.5);
const spot={e:null,x:0,z:0,left:0};   // where he is stepping to, for which enemy, and for how much longer
function stepAside(pp,e,dt,out){
  const at=e.g.position;spot.left-=dt;
  if(spot.e!==e||spot.left<=0||Math.hypot(spot.x-pp.x,spot.z-pp.z)<.12){
    spot.e=null;const face=Math.atan2(at.x-pp.x,at.z-pp.z),reach=basicAttack().rangeM;
    search:for(let r=.6;r<=6;r+=.6)for(const a of [0,.4,-.4,.8,-.8,1.2,-1.2,1.6,-1.6,2.1,-2.1,2.7,-2.7]){
      const x=pp.x+Math.sin(face+a)*r,z=pp.z+Math.cos(face+a)*r;
      if(!walkable(x,z)||Math.hypot(at.x-x,at.z-z)>reach||!openLine(pp.x,pp.z,x,z,.45,.2,0)||!clearShot(x,z,at))continue;
      spot.e=e;spot.x=x;spot.z=z;spot.left=.8;break search;}}
  const to=spot.e?spot:at,d=Math.hypot(to.x-pp.x,to.z-pp.z)||1;out.set((to.x-pp.x)/d,0,(to.z-pp.z)/d);}

const SPIN_WIDE=NEW.flySlash?BIG_SPIN.radius:1;   // FLYSLASH
const WAR_SLASH='#ffb33a';   // TWO HANDS: the slash is gold while War Cry lasts
// One frame of the hero: wards, companion, frozen / jump / dodge / walk, the basic attack, spin, stuck check.
export function updateHero(dt){const pp=player.position;
  if(st.invuln>0&&st.invuln<60)st.invuln=Math.max(0,st.invuln-dt);   // LAND: whoever makes the hero safe says for how many seconds (a door, a talk, Not Yet), and it ends here. It never ended before. 60 and more = a test mode
  tickWards(G.wards,dt);if(!IS_TOWN)stones.tick(dt);   // STONES
  if(peace.on)st.target=st.hit=null;   // TOWNCALM: no weapons here
  let walking=false;tickUltimate(dt);   // ULTIMATES
  if(!IS_TOWN)updateCompanion(companion,G.hero,dt,st,pp,enemies,coins,damageEnemy,
    (p,effect)=>burst(p.x,p.y+1,p.z,new THREE.Color(effect==='damage'?'#ff9330':'#57ffee'),10),num);
  if(st.frozen>0){st.frozen-=dt;G.moving=false;st.target=null;}   // frozen solid (Ice Giant's Avalanche)
  else if(st.gather>0){st.target=G.held?st.target:null;}   // ULTIMATES: stands still for the wind-up
  else if(st.jump){const j=st.jump;j.t+=dt/(st.jumpA||G.kit.E).durationSeconds;const k=Math.min(j.t,1);pp.x=j.from.x+(j.to.x-j.from.x)*k;pp.z=j.from.z+(j.to.z-j.from.z)*k;pp.y=groundY(pp.x,pp.z)+Math.sin(k*Math.PI)*(st.jumpA||G.kit.E).heightM;
    if(k>=1){st.jump=null;treeCombat.landed(st.jumpA||G.kit.E,pp);   // SKILLTREE: Earthshaker, Aftershock, Stand Together
      sfx('landBig|land');visuals.cast('E',player,(st.jumpA||G.kit.E));if(coop.on)coop.tell('land',(st.jumpA||G.kit.E).rank||0,(st.jumpA||G.kit.E).radiusM);for(const e of enemies)if(!e.dead&&e.g.position.distanceTo(pp)<(st.jumpA||G.kit.E).radiusM){if(e.type==='crab'){e.flip=(st.jumpA||G.kit.E).crabFlipSeconds;e.stun=Math.max(e.stun,e.flip);if(coop.guest)coop.tellFoe('flip',e,e.flip);num('Flipped!',e.g.position,'big');}damageEnemy(e,st.dmg*(st.jumpA||G.kit.E).damageMultiplier,pp,(st.jumpA||G.kit.E).knockback,(st.jumpA||G.kit.E).stunSeconds,false,null,(st.jumpA||G.kit.E).weight);}feelHit((st.jumpA||G.kit.E).weight,pp);/* HITFEEL */}}
  else if(st.dodge){const d=st.dodge;d.t+=dt;treeCombat.dodgeFrame(d);   // SKILLTREE: Riptide Roll
    stepHero(pp,pp.x+d.dx*G.kit.S.moveSpeedMps*dt,pp.z+d.dz*G.kit.S.moveSpeedMps*dt);   // LEVEL WALLS: slides along the edge
    if(!quickDodge)/* DODGE */player.rotation.x=.5*Math.sin(Math.min(d.t/G.kit.S.durationSeconds,1)*Math.PI);if(d.t>=G.kit.S.durationSeconds){st.dodge=null;player.rotation.x=0;}}
  else{
    // STEER: the mouse button is held: keep running toward the cursor even when the mouse itself is still
    // (the target used to update only when the mouse moved, so the hero caught up with it and stopped)
    if(G.held&&steer&&!st.target){const p=ground(steer);if(p){moveTo.copy(p);aim.copy(p);G.moving=true;}}
    const keys=wasdStep();   // WASD: held direction or null (always null in click mode)
    dir.set(0,0,0);
    if(st.target){const e=st.target;if(e.dead){st.target=G.held?nearestTo(hasAim?aim:pp,5):null;}else{const dx=e.g.position.x-pp.x,dz=e.g.position.z-pp.z,d=Math.hypot(dx,dz);
        const ang=Math.atan2(dx,dz);let da=ang-player.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));
        const B=basicAttack();
        if(d>B.rangeM){dir.set(dx/d,0,dz/d);}
        else if(B.bolt&&!isWasd()&&!clearShot(pp.x,pp.z,e.g.position))stepAside(pp,e,dt,dir);   // CLEAR SHOT (WASD: the player picks the spot)
        else{if(st.spin<=0)player.rotation.y+=da*Math.min(1,dt*18);/* a spin turns the body: the target doesn't pull him back */if(st.atkCd<=0){st.atkCd=B.intervalSeconds/(1+(st.as??st.gb.as??0));/* STONES: weapon attack speed · BALANCE: + class attack speed */st.swing=.25;
          if(B.bolt)engine.cast({effect:'projectileSplash',basic:true,...B.bolt,rangeM:B.hitRangeM,damageMultiplier:B.damageMultiplier*attackScale('basic')},{x:pp.x,z:pp.z,dmg:st.dmg,level:1},e.g.position);
          else{heroModel.slashColor=warSwing()?WAR_SLASH:null;const big=bigNext(),hand=st.two?(hasCombo()?nextHandCombo:nextHand)(st.hands??={n:0},big,G.t):null;/* DUAL: right, left, both */const heavy=heroModel.heavyHit(st.atkCd,big,hand);/* TWO HANDS: the hit lands when the blade does */st.hit={e,t:heavy??.1,swoosh:heavy?1:0,hand};if(!heavy)sfx('swingNew|swing');}}}}}
    else if(G.moving){dir.set(moveTo.x-pp.x,0,moveTo.z-pp.z);const d=dir.length();if(d<.15){G.moving=G.held;dir.set(0,0,0);}else dir.divideScalar(d);}
    if(keys)dir.set(keys.x,0,keys.z);   // WASD: the keys steer, the target only gets hit
    if(dir.lengthSq()>0){const sp=(st.spin>0?(st.spinA||G.kit.W).moveSpeedMps:6.5)*(1+st.ms+bonus('moveSpeed'))*(treeCombat.spinFree()?1:(st.slowMul??1)*(dungeon?.moveScale?.()??1)/* DUNGEON MAPS: water */)*treeCombat.moveMul()*marks.moveMul()*(G.vale?.pace?.()??1);/* SKILLTREE: Unstoppable, Momentum */if(G.moving&&!st.target)stuck.want=sp*dt;if(!stepHero(pp,pp.x+dir.x*sp*dt,pp.z+dir.z*sp*dt))G.moving=false;   // LEVEL WALLS: slides along a floor edge instead of stopping dead
      if(st.spin<=0&&!(keys&&st.target)&&!G.open?.aiming/* OPENCAM */){const ang=Math.atan2(dir.x,dir.z);let da=ang-player.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));player.rotation.y+=da*Math.min(1,dt*12);}walking=true;G.walkT+=dt*9;}
    pp.y=groundY(pp.x,pp.z)+(walking&&!heroModel.ready?Math.abs(Math.cos(G.walkT))*.06:0);}
  for(const b of Object.values(BRAINS))b.constrain(pp);
  dungeon?.constrain(pp);   // RUNS: closed gates hold the hero (walk, dodge or jump)
  heroFence(pp);   // LEVEL WALLS: nothing (boss shove, blink, knockback) leaves the hero off the floor
  // STUCK (Dec 20): a click past a wall, tree, gate or NPC no longer leaves the hero walking in place forever.
  // If he makes under a third of his normal progress for 0.3 s, he stops (holding the mouse still steers him).
  if(stuck.want>0){const got=Math.hypot(pp.x-stuck.x,pp.z-stuck.z);stuck.t=got<stuck.want*.33?stuck.t+dt:0;if(stuck.t>.3&&!G.held){G.moving=false;stuck.t=0;}}
  stuck.want=0;stuck.x=pp.x;stuck.z=pp.z;
  if(st.hit){st.hit.t-=dt;if(st.hit.swoosh&&st.hit.t<=.09){st.hit.swoosh=0;sfx('swingNew|swing');}if(st.hit.t<=0){const e=st.hit.e,hand=st.hit.hand;st.hit=null;if(!e.dead&&e.g.position.distanceTo(pp)<basicAttack().hitRangeM)basicHit(e,hand);}}   // COMBO: the hit itself is in js/game/heroCombo.js
  tickCombo(dt);
  if(st.spin>0){st.spin-=dt;player.rotation.y+=dt*18;st.spinTick-=dt;treeCombat.spinFrame(dt);/* SKILLTREE: Cyclone */if(st.spinTick<=0){st.spinTick=(st.spinA||G.kit.W).tickSeconds;sfx('swingNew|swing');let n=0;const last=st.spin<=st.spinTick,w=last?'heavy':'light';   // HITFEEL: the last turn lands heavy
      for(const e of enemies)if(!e.dead&&e.g.position.distanceTo(pp)<(st.spinA||G.kit.W).radiusM*SPIN_WIDE){n++;damageEnemy(e,st.dmg*(st.spinA||G.kit.W).damageMultiplierPerTick,pp,(st.spinA||G.kit.W).knockback,0,false,null,w);}if(n&&(last||!st.spinFelt)){st.spinFelt=true;feelHit(last?'heavy':(st.spinA||G.kit.W).weight,pp);}treeCombat.spinHits(n);}}   // SKILLTREE: Iron Whirl heal
  marks.tick(dt,walking);   // TIDEMARKS
  treeCombat.tick(dt);   // SKILLTREE: bleeds, Aftershock, Eye of the Storm, dodge charges, Momentum
  const sw=walking?Math.sin(G.walkT):0;P.legL.rotation.x=sw*.6;P.legR.rotation.x=-sw*.6;P.cape.rotation.x=.12+(walking?.35:0)+Math.sin(G.t*3)*.05;
  P.arm.rotation.x=st.swing>0?-1.8*Math.sin((st.swing/.25)*Math.PI):(st.spin>0?-1.2:0);G.heroWalk=walking;
}
