// One frame of every enemy, and of arrows and fireballs.
import { scene } from '../core.js';
import * as THREE from 'three';
import { animateAttack } from '../enemyMotion.js';
import { giveBody } from '../enemyPool.js';
import { ZONE, collide, edgeDist, groundY, walkable } from '../world.js';
import { ASIDE } from '../data/openCamera.js';
import { ENEMIES } from '../data/enemies.js';
import { calmStep } from '../bellwake/calm.js';
import { status } from '../status/store.js';   // STATUS
import { NEW } from '../data/newLooks.js';
import { coop } from '../coop/state.js';   // CO-OP
import { ROOM, wayAround } from './spread.js';   // SPREAD OUT
import { sfx } from '../audio.js';
import { animateFall } from '../boss/sculptMotion.js';   // MISTRALUNE UP CLOSE
import { openLine, BRAINS, G, arrows, mayStart, ready, windUp, bossThink, burst, clearAim, enemies, fireArrow, hurtPlayer, leanBody, minions, player, st, startAim, 
  updAim } from './index.js';

// One frame of every enemy: fade in and out, who it goes for, its brain, crowding, walls, facing, attack pose, health bar.
// ROUND THE CORNER: a crate or a pillar right between an enemy and the hero, and it walked into it forever; the room never got clear.
// Hardly any headway for half a second = it goes sideways for a moment, the other way the next time, a little longer every time.
function jammed(e,dt,got,at){if(got>.3){e.jam=Math.max(0,(e.jam||0)-dt);if(got>.8&&!(e.round>0))e.detours=0;return;}
  if((e.jam=(e.jam||0)+dt)<.4)return;e.jam=0;e.detours=(e.detours||0)+1;e.side=-(e.side||((e.ph||0)%2<1?1:-1));e.round=Math.min(2.4,.55+.35*e.detours);e.via=corner(e,at);if(e.via)e.round=3;}
// the shortest way with one bend in it: a spot he can see from here, and that sees the hero
function corner(e,at){const {x,z}=e.g.position,size=e.def?.size||1,r=.38*size,rim=ZONE.walk?.92*size:0,been=e.been=(e.detours>1?e.been:null)||[];let best=null,least=1e9;
  for(let i=0;i<20;i++)for(const far of [1.3,2.2,3.4,5]){const a=i*.31416,X=x+Math.cos(a)*far,Z=z+Math.sin(a)*far,all=far+Math.hypot(at.x-X,at.z-Z);if(all>=least||!walkable(X,Z)||rim&&edgeDist(X,Z)<rim||been.some(b=>Math.hypot(b[0]-X,b[1]-Z)<.9)||!openLine(x,z,X,Z,r,.2,0)||!openLine(X,Z,at.x,at.z,r,.2,.6))continue;least=all;best=[X,Z];}
  if(best){been.push(best);if(been.length>6)been.shift();}return best;}   // been = tried already, and it didn't get him there
function roundIt(e,dt,ux,uz){if(!(e.round>0))return null;e.round-=dt;
  if(e.via){const x=e.via[0]-e.g.position.x,z=e.via[1]-e.g.position.z,l=Math.hypot(x,z);if(l<.25){e.via=null;e.round=0;return null;}return [x/l,z/l];}
  return [-uz*e.side*.97+ux*.24,ux*e.side*.97+uz*.24];}
export function updateEnemies(dt){
  for(let i=enemies.length-1;i>=0;i--){const e=enemies[i],g=e.g,pp=G.photo?G.photo.seen(e):player.position;   // PHOTO: nobody is there, but for the one whose attacks are looked at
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
    else if(df.puppet&&(G.vale?.foes||G.crew))mvF=(G.vale?.foes||G.crew/* KEEPCREW */).think(e,p,dt,mt);   // LAND: a brain of its own (js/land/foes/)
    else if(e.stun<=0&&!air){
      if(df.ranged){
        if(e.aim>0){e.aim-=dt;updAim(e);if(e.aim<=0)fireArrow(e);}
        else if(d>df.range||(d>2.5&&e.atk<=0&&!mayStart(e))){/* FAIR FIGHTS: off the hero's screen it comes closer first */const w=roundIt(e,dt,dx/d,dz/d)||[dx/d,dz/d];p.x+=w[0]*e.spd*dt;p.z+=w[1]*e.spd*dt;mvF=true;}
        else if(d<df.range-3.5){p.x-=dx/d*e.spd*.7*dt;p.z-=dz/d*e.spd*.7*dt;mvF=true;}
        else if(e.atk<=0)startAim(e);}
      else{if(d>df.reach){const w=roundIt(e,dt,dx/d,dz/d)||wayAround(e,dx/d,dz/d,d,enemies,dt);p.x+=w[0]*e.spd*dt;p.z+=w[1]*e.spd*dt;mvF=true;}else if(e.atk<=0&&ready(e)){e.up=0;e.atk=df.atkCd;if(mt?.decoy);else if(mt?.friend)coop.strike(e,df.dmg);else if(mt)minions.hurt(mt,df.dmg,e);else hurtPlayer(df.dmg,e);e.swing=.25;}}}   // MINIONS: blow lands on its minion   // ELITES: e = attacker
    else if(e.aim>0){e.aim=0;clearAim(e);}
    e.mv=mvF;
    for(const o of enemies){if(o===e||o.dead||o.coat===e||e.coat===o/* LAND: one wears the other */)continue;const ox=p.x-o.g.position.x,oz=p.z-o.g.position.z,od=Math.hypot(ox,oz);const md=ROOM*((df.size||1)+((o.def&&o.def.size)||1));if(od<md&&od>1e-4){p.x+=ox/od*(md-od)*.5;p.z+=oz/od*(md-od)*.5;}}
    collide(p,.35*(df.size||1));if(!(e.lift>1.5))ZONE.land?.H?.keepOff?.(p,df.half??ASIDE.half*(df.size||1),mvF?mt||pp:null);   // TRUNKS: claws and shoulders don't go into a tree
    {const mg=ZONE.walk?.9*(df.size||1):0,gx=g.position.x,gz=g.position.z,d0=mg?edgeDist(gx,gz):Infinity;
     // keep enemies off the banks: a step is fine if it stays clear of the edge, or at least moves away from it; if blocked, slide along one axis
     const lost=!walkable(gx,gz);   // off the floor (a Splitting elite's half can land there): let it walk back in, or it stands there forever and the room never clears
     const okAt=(x,z)=>lost||walkable(x,z,gx,gz,1)&&/* LAND: from where, and it is a foe */(!mg||edgeDist(x,z)>=mg||edgeDist(x,z)>=d0);
     if(okAt(p.x,p.z)){g.position.x=p.x;g.position.z=p.z;}else if(okAt(p.x,gz))g.position.x=p.x;else if(okAt(gx,p.z))g.position.z=p.z;
     if(mvF&&!df.boss&&!e.calm&&e.stun<=0&&!e.valeThink)jammed(e,dt,Math.hypot(g.position.x-gx,g.position.z-gz)/(e.spd*dt||1),mt||pp);}
    poseEnemy(e,df,d,dx,dz,!!air,dt);}
}
// Growing in when it spawns, shrinking away when it dies. True = it is dead, nothing more to do this frame.
export function comeAndGo(e,i,dt){const g=e.g;
    if(e.dead&&e.fall>0){clearAim(e);e.fall-=dt;for(const c of g.children)if(c.isSprite)c.visible=false;const s=animateFall(e,dt);if(s)sfx(s);g.position.y=groundY(g.position.x,g.position.z);return true;}   // MISTRALUNE UP CLOSE: he falls first, then he fades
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
