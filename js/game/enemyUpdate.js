// One frame of every enemy, and of arrows and fireballs.
import { scene } from '../core.js';
import * as THREE from 'three';
import { animateAttack } from '../enemyMotion.js';
import { giveBody } from '../enemyPool.js';
import { ZONE, collide, edgeDist, groundY, walkable } from '../world.js';
import { ENEMIES } from '../data/enemies.js';
import { calmStep } from '../bellwake/calm.js';
import { status } from '../status/store.js';   // STATUS
import { NEW } from '../data/newLooks.js';
import { coop } from '../coop/state.js';   // CO-OP
import { ROOM, wayAround } from './spread.js';   // SPREAD OUT
import { BRAINS, G, arrows, mayStart, ready, windUp, bossThink, burst, clearAim, enemies, fireArrow, hurtPlayer, leanBody, minions, player, st, startAim, 
  updAim } from './index.js';

// One frame of every enemy: fade in and out, who it goes for, its brain, crowding, walls, facing, attack pose, health bar.
export function updateEnemies(dt){const pp=player.position;
  for(let i=enemies.length-1;i>=0;i--){const e=enemies[i],g=e.g;
    if(comeAndGo(e,i,dt))continue;
    if(e.staged||e.dying)continue;   // BOSS SCENES: js/boss/entrance.js moves him
    e.stun=Math.max(0,e.stun-dt);e.flinch=Math.max(0,(e.flinch||0)-dt);e.firm=Math.max(0,(e.firm||0)-dt);/* HITFEEL */e.atk=Math.max(0,e.atk-dt);
    if(e.lure&&(e.lure.t-=dt)<=0)e.lure=null;   // TIDEMARKS: it goes for a copy or a wink of light
    const mt=e.lure?{x:e.lure.x,z:e.lure.z,decoy:true}:minions.aggro(e,dt)||(coop.host?coop.prey(e,dt):null),air=mt?.friend?mt.jump:st.jump,dx=(mt?mt.x:pp.x)-g.position.x,dz=(mt?mt.z:pp.z)-g.position.z,d=Math.hypot(dx,dz);   // MINIONS: mt = the minion it goes for (null = hero)   // CO-OP: or the friend; air = that hero is in the middle of a jump
    const p={x:g.position.x+e.kb.x*dt,z:g.position.z+e.kb.z*dt};e.kb.multiplyScalar(Math.max(0,1-dt*6));
    const df=e.def||ENEMIES.sailor;e.flip=Math.max(0,e.flip-dt);let mvF=false;if(e.slowT>0){e.slowT-=dt;if(e.slowT<=0)e.spd=e.baseSpd;}
    if(!df.boss&&!df.ranged)windUp(e,d,dt);   // FAIR FIGHTS: how long its weapon has been up
    if(G.vale&&e.valeThink)mvF=e.valeThink(p,dt);
    else if(e.calm)mvF=calmStep(e,p,dt,pp,G.t);   // LIVING CAMPS (js/bellwake/calm.js)
    else if(df.boss){mvF=BRAINS[e.type]?BRAINS[e.type].think(e,d,dx,dz,p,dt):bossThink(e,d,dx,dz,p,dt);}
    else if(e.hold>0)e.hold-=dt;   // FIRE: a spawn taunt holds the enemy in place
    else if(df.puppet&&G.vale?.foes)mvF=G.vale.foes.think(e,p,dt,mt);   // LAND: a brain of its own (js/land/foes/)
    else if(e.stun<=0&&!air){
      if(df.ranged){
        if(e.aim>0){e.aim-=dt;updAim(e);if(e.aim<=0)fireArrow(e);}
        else if(d>df.range||(d>2.5&&e.atk<=0&&!mayStart(e))){/* FAIR FIGHTS: off the hero's screen it comes closer first */p.x+=dx/d*e.spd*dt;p.z+=dz/d*e.spd*dt;mvF=true;}
        else if(d<df.range-3.5){p.x-=dx/d*e.spd*.7*dt;p.z-=dz/d*e.spd*.7*dt;mvF=true;}
        else if(e.atk<=0)startAim(e);}
      else{if(d>df.reach){const w=wayAround(e,dx/d,dz/d,d,enemies,dt);p.x+=w[0]*e.spd*dt;p.z+=w[1]*e.spd*dt;mvF=true;}else if(e.atk<=0&&ready(e)){e.up=0;e.atk=df.atkCd;if(mt?.decoy);else if(mt?.friend)coop.strike(e,df.dmg);else if(mt)minions.hurt(mt,df.dmg,e);else hurtPlayer(df.dmg,e);e.swing=.25;}}}   // MINIONS: blow lands on its minion   // ELITES: e = attacker
    else if(e.aim>0){e.aim=0;clearAim(e);}
    e.mv=mvF;
    for(const o of enemies){if(o===e||o.dead||o.coat===e||e.coat===o/* LAND: one wears the other */)continue;const ox=p.x-o.g.position.x,oz=p.z-o.g.position.z,od=Math.hypot(ox,oz);const md=ROOM*((df.size||1)+((o.def&&o.def.size)||1));if(od<md&&od>1e-4){p.x+=ox/od*(md-od)*.5;p.z+=oz/od*(md-od)*.5;}}
    collide(p,.35*(df.size||1));
    {const mg=ZONE.walk?.9*(df.size||1):0,gx=g.position.x,gz=g.position.z,d0=mg?edgeDist(gx,gz):Infinity;
     // keep enemies off the banks: a step is fine if it stays clear of the edge, or at least moves away from it; if blocked, slide along one axis
     const lost=!walkable(gx,gz);   // off the floor (a Splitting elite's half can land there): let it walk back in, or it stands there forever and the room never clears
     const okAt=(x,z)=>lost||walkable(x,z,gx,gz,1)&&/* LAND: from where, and it is a foe */(!mg||edgeDist(x,z)>=mg||edgeDist(x,z)>=d0);
     if(okAt(p.x,p.z)){g.position.x=p.x;g.position.z=p.z;}else if(okAt(p.x,gz))g.position.x=p.x;else if(okAt(gx,p.z))g.position.z=p.z;}
    poseEnemy(e,df,d,dx,dz,!!air,dt);}
}
// Growing in when it spawns, shrinking away when it dies. True = it is dead, nothing more to do this frame.
export function comeAndGo(e,i,dt){const g=e.g;
    if(e.dead){clearAim(e);e.dead+=dt;g.scale.setScalar(Math.max(.01,1-e.dead*5));if(e.dead>.25){scene.remove(g);giveBody(e);enemies.splice(i,1);}return true;}
    if(e.spawn<1){e.spawn=Math.min(1,e.spawn+dt*2.5);g.scale.setScalar(e.spawn);}
    return false;}
// How it looks this frame: height, facing (dx,dz = toward its target; null = CO-OP, already turned), attack pose, crab legs, health bar.
export function poseEnemy(e,df,d,dx,dz,air,dt){const g=e.g;
    g.position.y=groundY(g.position.x,g.position.z)+(e.stun>0||df.ownMoves?0:Math.abs(Math.sin(G.t*8+e.ph))*.08)+(df.sculpt?.ownLift?0:e.lift||0);
    if(df.sculpt?.ownLift){const up=!(e.lift<-1.5);if(up!==e.tagsUp){e.tagsUp=up;for(const c of g.children)if(c.isSprite)c.visible=up;}}   // NEW LOOKS: his name goes under with him
    if(dx===null);else if(e.face!=null&&(!(e.stun>0)||df.steady))g.rotation.y=e.face;else if(e.aim>0)g.rotation.y=Math.atan2(e.ux,e.uz);else if(!(e.flip>0))g.rotation.y=e.stun>0?g.rotation.y+(df.sculpt||e.flinch>0||(NEW.statusLooks&&status.has(e,'freeze'))/* STATUS: stiff in the ice */?0:dt*6):Math.atan2(dx,dz);   // NEW LOOKS: ownMoves = the clips already bob; sculpt = the dizzy clip sways, so no spinning on top
    e.swing=Math.max(0,(e.swing||0)-dt);
    animateAttack(e, d, air, G.t, NEW.statusLooks&&status.has(e,'freeze')?0:dt);
    leanBody(e,dt);   // HITFEEL
    if(e.crab){e.crab.rotation.z+=((e.flip>0?Math.PI:0)-e.crab.rotation.z)*Math.min(1,dt*10);e.crab.position.y=e.flip>0?(e.crab.userData.flipY??1.45):0;
      const sc=e.mv?Math.sin(G.t*16+e.ph):0;e.legs.forEach((l,k)=>{l.rotation.x=(k%2?1:-1)*sc*.45;});
    }
    e.fg.scale.x=Math.max(0,e.hp/e.max)*e.bw;}
// Enemy arrows, fireballs and the other shots (js/fx/enemyShots.js) in flight.
const arrowHit=new THREE.Color(2.4,1.2,.5);
export function updateArrows(dt){const pp=player.position;
  for(let i=arrows.length-1;i>=0;i--){const a=arrows[i];const sp=20*dt;if(a.look)a.look.spin(a.m,dt);a.m.position.x+=a.ux*sp;a.m.position.z+=a.uz*sp;a.dist+=sp;
    if(Math.hypot(a.m.position.x-pp.x,a.m.position.z-pp.z)<.7&&!st.dodge&&!st.jump){hurtPlayer(a.dmg,a.src);burst(a.m.position.x,1,a.m.position.z,a.look?.hit||arrowHit,a.look?10:6);scene.remove(a.m);arrows.splice(i,1);continue;}   // ELITES: a.src = shooter
    if(minions.shot(a.m.position,a.dmg,a.src)){burst(a.m.position.x,1,a.m.position.z,a.look?.hit||arrowHit,a.look?10:6);scene.remove(a.m);arrows.splice(i,1);continue;}   // MINIONS: minions block shots
    if(coop.on&&coop.arrowStops(a.m.position)){burst(a.m.position.x,1,a.m.position.z,a.look?.hit||arrowHit,6);scene.remove(a.m);arrows.splice(i,1);continue;}   // CO-OP: it hit the friend (their browser counts the damage)
    if(a.dist>17){scene.remove(a.m);arrows.splice(i,1);}}
}
