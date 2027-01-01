// Making enemies: makeEnemy, which type a wave picks, safe spawn spots, archer aim lines and shots, waves.
import { $, R, glowMat, rng, scene } from '../core.js';
import { sfx } from '../audio.js';
import * as THREE from 'three';
import { MODELS } from '../models.js';
import { buildBody, takeBody } from '../enemyPool.js';
import { ZONE, edgeDist, groundY, walkable } from '../world.js';
import { spawnStats } from '../data/creatorStats.js';
import { ENEMIES } from '../data/enemies.js';
import { standIn } from '../data/newLooks.js';
import { SHOTS, makeShot } from '../fx/enemyShots.js';
import { coop } from '../coop/state.js';   // CO-OP
import { G, PARAMS, TIER, banner, bowM, buildCrab, buildSailorShape, enemies, fireFx, hpBg, hpFgM, minions, player, souls, 
  st, toast } from './index.js';

export function makeEnemy(type,x,z,local){const slot=type;if(!local)type=standIn(type,ZONE.id,rng());/* NEW LOOKS: Ice Caverns has its own small enemies */const df=local??spawnStats(type,G.wave,coop.on?coop.levels():[st.lvl],ZONE.id,TIER());/* SCALING: level = hero level (zone floor), room step = wave */let g,arm=null,mdl=null,crabMdl=null,crab=null,legs=null,claws=null,barY=2.15;
  if(ZONE.openVale&&type==='orison')g=new THREE.Group();else // OPENWORLD: the brain attaches the articulated whale
  if(type==='crab'){const c=buildCrab(takeBody(type,df)||undefined,df.flipY);g=c.g;crab=c.crab;legs=c.legs;claws=c.claws;barY=c.mdl?2.35:1.85;crabMdl=c.mdl;}
  else if(df.puppet&&(G.vale?.foes||G.crew)){mdl=(G.vale?.foes||G.crew/* KEEPCREW */).body(type);g=new THREE.Group();g.add(mdl.body);barY=df.tall+.35;}   // LAND: a body of its own (js/land/foes/)
  else{mdl=local?buildBody(type,df,bowM):takeBody(type,df,bowM);if(mdl){g=new THREE.Group();g.add(mdl.body);   // SPEED: a ready body (js/enemyPool.js); named foes get their own
    // health bar above tall models' heads
    if(!df.boss)barY=Math.max(barY,(MODELS[df.model||'sailor']?.height||1.8)+.4+(df.hover||0));}else{const f=buildSailorShape();g=f.g;arm=f.arm;barY=2.05;}}   // FIRE: floaters (df.hover) get their bar higher
  const bw=type==='crab'?1.5:1;
  const bg=new THREE.Sprite(hpBg);bg.scale.set(bw,.12,1);bg.position.set(0,barY,0);bg.renderOrder=10;g.add(bg);
  const fg=new THREE.Sprite(hpFgM);fg.scale.set(bw,.1,1);fg.position.set(0,barY,0);fg.renderOrder=11;g.add(fg);
  g.position.set(x,groundY(x,z),z);g.scale.setScalar(.01);scene.add(g);const hp=coop.on?coop.health(df):df.hp;/* CO-OP: more health for two */
  enemies.push({type,soulOf:slot!==type?slot:df.soulOf||type,def:df,g,arm,mdl,crabMdl,crab,legs,claws,fg,bw,hp,max:hp,spd:R(df.spd[0],df.spd[1]),atk:R(0,df.atkCd*.5),stun:0,kb:new THREE.Vector3(),dead:0,spawn:0,ph:R(0,6),aim:0,flip:0,pooled:!local&&!df.puppet/* LAND: */});
  fireFx.attach(enemies[enemies.length-1]);   // FIRE
  souls.seen(enemies[enemies.length-1].soulOf);}   // SOULS: the Codex learns this enemy's name
export function pickType(){const r=rng();
  if(PARAMS.get('enemy')&&ENEMIES[PARAMS.get('enemy')])return PARAMS.get('enemy');   // test shortcut: ?enemy=frostTitan spawns only that enemy
  // Ice Caverns: its own big enemies replace the crabs (Frost Titan from wave 2, Frostshard Colossus from wave 4)
  // FIRE: Ember Depths has its own fire enemies: beetle swarms and flame skulls, salamanders from wave 2, brutes from wave 3
  if(ZONE.id==='emberDepths'){if(G.wave>=3&&r<.12)return 'basaltBrute';if(G.wave>=2&&r<.3)return 'salamander';if(r<.55)return 'flameSkull';return 'lavaBeetle';}
  if(ZONE.id==='iceCaverns'){if(G.wave>=4&&r<.1)return 'frostColossus';if(G.wave>=2&&r<.24)return 'frostTitan';if(G.wave>=2&&r<.45)return 'archer';if(r>.7)return 'skeleton';return 'sailor';}
  if(G.wave>=3&&r<.15)return 'crab';if(G.wave>=2&&r<.4)return 'archer';if(r>.7)return 'skeleton';return 'sailor';}
// ----- archer aim lines + arrows -----
const aimGeo=new THREE.PlaneGeometry(1,.22).rotateX(-Math.PI/2).translate(.5,0,0);
export const arrows=[];
const arrowGeo=new THREE.CylinderGeometry(.03,.03,.9,5).rotateX(Math.PI/2),arrowM=glowMat(2.4,1.4,.6);
export function startAim(e,at){e.aim=1;const tp=at||e.lure/* TIDEMARKS */||minions.aimAt(e)||(coop.host&&coop.prey(e))||player.position/* MINIONS + CO-OP */,dx=tp.x-e.g.position.x,dz=tp.z-e.g.position.z,l=Math.hypot(dx,dz)||1;e.ux=dx/l;e.uz=dz/l;
  const m=new THREE.Mesh(aimGeo,new THREE.MeshBasicMaterial({color:new THREE.Color(2.8,.7,.35),transparent:true,opacity:.2,depthWrite:false,toneMapped:false}));
  m.scale.set(15,1,1);m.rotation.y=Math.atan2(-e.uz,e.ux);m.position.set(e.g.position.x,groundY(e.g.position.x,e.g.position.z)+.08,e.g.position.z);m.userData.ui=true;/* PHOTO */scene.add(m);e.aimM=m;if(coop.host)coop.tellFoe('aim',e,e.ux,e.uz);}
export function updAim(e){if(!e.aimM)return;const k=1-Math.max(0,e.aim);e.aimM.material.opacity=.2+.6*k*(.75+.25*Math.sin(G.t*30));e.aimM.scale.z=.6+k*.8;e.aimM.position.x=e.g.position.x;e.aimM.position.z=e.g.position.z;}
export function clearAim(e){if(e.aimM){scene.remove(e.aimM);e.aimM.material.dispose();e.aimM=null;}}
const fireballGeo=new THREE.SphereGeometry(.22,10,8),fireballM=glowMat(3.2,1.6,.35);   // FIRE: salamander fireballs
export function fireArrow(e){if(coop.host)coop.tellFoe('shot',e,e.ux,e.uz,e.g.position.x,e.g.position.z);sfx('arrow');clearAim(e);e.atk=e.def.atkCd;e.swing=.25;const S=SHOTS[e.def.shot],m=S?makeShot(e.def.shot):e.def.shot==='fireball'?new THREE.Mesh(fireballGeo,fireballM):new THREE.Mesh(arrowGeo,arrowM);if(e.def.shot==='fireball')fireFx.follow(m,'flame',60,.9);if(S)fireFx.follow(m,S.trail,S.rate,S.size);m.position.set(e.g.position.x,(S?.y??1.1)+groundY(e.g.position.x,e.g.position.z),e.g.position.z);
  m.rotation.y=Math.atan2(e.ux,e.uz);scene.add(m);arrows.push({m,ux:e.ux,uz:e.uz,dist:0,dmg:e.def.dmg,src:e,look:S});}   // ELITES: src = shooter (elite traits on hit)
export const SPAWNS=ZONE.enemySpawns;
// SAFE SPOT: a jittered spawn point can land on a bank in a model zone; retry until it is walkable and clear of the edge (falls back to the exact point).
export function safeSpot(x,z,jx,jz){if(!ZONE.walk)return[x+R(-jx,jx),z+R(-jz,jz)];for(let i=0;i<10;i++){const px=x+R(-jx,jx),pz=z+R(-jz,jz);if(walkable(px,pz)&&edgeDist(px,pz)>=1.3)return[px,pz];}return[x,z];}

export const START_WAVE=['boss','bossTest'].some(k=>new URLSearchParams(location.search).has(k))?6:Math.max(1,Math.min(50,parseInt(new URLSearchParams(location.search).get('wave'))||1));
G.wave=START_WAVE-1;
// ================= the Drowned Captain (boss) =================
export const BOSS_WAVE=5;
export function startWave(){sfx('wave');G.wave++;G.toSpawn=5+G.wave*3;banner(G.wave===2?'Wave 2 · Puffer Gunners!':G.wave===3?'Wave 3 · Plunder Crabs!':'Wave '+G.wave);if(G.wave===3)toast('Jump Attack (E) flips Plunder Crabs over');$('wave').textContent='Wave '+G.wave;}
