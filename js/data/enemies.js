import { TOLL_BODY } from './tollkeeper.js';
import { HUSH_BODY } from './hush.js';
import { CRAB_BODY, CRAB_LEVEL } from './lighthouseCrab.js';
import { FAIR } from './bossFair.js';
import { BOSS_MOVES } from './bossMoves.js';
import { HEALTH as NEAR_HEALTH } from './captainNear.js'; import { HEALTH as OWN_HEALTH } from './captainOwn.js';   // CAPTAIN NEAR
import { UNFIN_BODY } from './unfinished.js';
import { VESPER_BODY, VESPER_LEVEL } from './vesperlock.js';
import { ORREN_LEVEL, ORREN_HEALTH, ORREN_BLOW } from './duskGuardian.js'; import { ORREN_BODY } from './orrenNow.js';   // THE GUARDIAN
import { redmoonFoes } from './land/redmoonFoes.js';   // LAND:
import { bloomFoes } from './land/bloomFoes.js';   // BLOOM:
import { raiderFoes } from './raiders.js'; import { dayFoes } from './dayOne/crabs.js';   // THREEDAYS
import { crabFoes } from './rockCrab.js';   // ROCKCRAB
import { valeFoes } from './land/newvale/foes.js';   // VALELIFE:
import { wanderFoes } from './wanderers.js';   // PEACE:
import { ICE_MOBS, SNAIL, NEW, NEW_BOSS, NEW_ENEMY } from './newLooks.js';
// One entry per enemy type. Change a value here and every copy of that enemy changes.
export const ENEMIES={
  sailor:{name:'Drowned Sailor',hp:40,hpW:8,spd:[2.8,3.8],dmg:6,dmgW:1.5,reach:1.25,atkCd:1.2,xp:12,size:1},
  archer:{name:'Puffer Gunner',hp:30,hpW:6,spd:[2.4,3],dmg:10,dmgW:2,range:8.5,atkCd:2.4,xp:18,size:1,ranged:true,
    // LOOK: tint can be a color or look overrides on the model (js/fx/enemyGlow.js): ghostly violet archers, apart from the teal sailors
    tint:{recolor:[{from:'#635b5c',to:'#7c6cc8',range:.24}],glow:{color:'#b9a0ff',strength:.5,pulse:.5,lo:.7,hi:.9,rim:.35},sparkles:{count:6,color:'#d8c8ff',size:.14,spread:.28}}},
  // js/data/vesperlock.js, js/boss/vesperlock.js. minLevel = he is never below it. aside = beating him ends nothing: the Vale goes on
  vesperlock:{name:'Vesperlock',hp:11000,hpW:0,spd:[2.9,2.9],dmg:26,dmgW:0,reach:3.6,atkCd:1.6,xp:1400,size:2.3,boss:true,kbMul:0,minLevel:VESPER_LEVEL,aside:true,...VESPER_BODY,bossText:{rise:'Vesperlock'}},
  // ORREN, the guardian of the castle gate (js/data/duskGuardian.js, js/boss/orren.js). Never under his level: a boss to come back for
  orren:{name:'Orren, Keeper of Dusk',hp:ORREN_HEALTH,hpW:0,spd:[2.8,2.8],dmg:ORREN_BLOW,dmgW:0,reach:3.9,atkCd:1.6,xp:1300,size:2.5,boss:true,kbMul:0,minLevel:ORREN_LEVEL,aside:true,starsUp:.6,...ORREN_BODY,bossText:{rise:'Orren wakes'}},
  captain:{name:'The Drowned Captain',hp:3000,hpW:0,spd:[2.3,2.3],dmg:16,dmgW:0,reach:2.8,atkCd:1.6,xp:400,size:2,boss:true,kbMul:0,model:'captain'},
  // THE HUSH, final boss of the Ice Caverns (js/data/hush.js, js/boss/hush.js). Only by ?bossTest=hush for now.
  hush:{name:'The Hush',hp:7000,hpW:0,spd:[3.1,3.1],dmg:20,dmgW:0,reach:3.5,atkCd:1.6,xp:1100,size:2.4,boss:true,kbMul:0,...HUSH_BODY,view:{from:[1.5,8],back:1.6,up:5},bossText:{rise:'The Hush turns around'}},
  // THE TOLLKEEPER, final boss of the Drowned Keep (js/data/tollkeeper.js, js/boss/tollkeeper.js). Only by ?bossTest=tollkeeper for now.
  tollkeeper:{name:'The Tollkeeper',hp:8000,hpW:0,spd:[2.7,2.7],dmg:20,dmgW:0,reach:3.4,atkCd:1.6,xp:900,size:2.6,boss:true,kbMul:0,...TOLL_BODY,view:{from:[1.5,9],back:1.42,up:4.2},bossText:{rise:'The Tollkeeper stands up'}},
  // THE UNFINISHED, final boss of the Ember Depths (js/data/unfinished.js, js/boss/unfinished.js). Only by ?bossTest=unfinished for now.
  unfinished:{name:'The Unfinished',hp:10000,hpW:0,spd:[2.6,2.6],dmg:20,dmgW:0,reach:3.6,atkCd:1.6,xp:1300,size:2.7,boss:true,kbMul:0,starsUp:.46,...UNFIN_BODY,view:{from:[1.5,9],back:1.42,up:4.2},bossText:{rise:'The Unfinished takes his sword'}},
  // THE LIGHTHOUSE CRAB, a secret boss (js/data/lighthouseCrab.js, js/boss/lighthouseCrab.js). Only by ?bossTest=lighthouseCrab for now.
  lighthouseCrab:{name:'The Lighthouse Crab',hp:12300,hpW:0,spd:[2.8,2.8],dmg:20,dmgW:0,reach:3.7,atkCd:1.6,xp:1400,size:2.7,boss:true,kbMul:0,minLevel:CRAB_LEVEL,...CRAB_BODY,view:{from:[1.5,9],back:1.42,up:4.2},bossText:{rise:'The Lighthouse Crab stands up'}},
  // Ice Caverns boss: a Meshy troll with an ice mace (js/iceMace.js). rig:'troll' = custom animation (js/trollMotion.js).
  // bossText = the lines the fight shows; crew = what the boss calls in when hurt.
  iceTroll:{name:'The Frost Troll',hp:4900,hpW:0,spd:[2.1,2.1],dmg:18,dmgW:0,reach:3.3,atkCd:1.8,xp:450,size:2.4,boss:true,kbMul:0,model:'iceTroll',rig:'troll',
    bossText:{rise:'The Frost Troll breaks free',crew:'Frozen sailors join the fight',final:'The ice cracks under him',tide:'Frost wave. Dodge (Space) through it'},crew:['sailor','archer']},
  // Ember Depths boss. STAND-IN look: the troll tinted molten with a magma mace, until the owner's Meshy fire boss arrives.
  emberTyrant:{name:'The Forge Tyrant',hp:5800,hpW:0,spd:[2.2,2.2],dmg:18,dmgW:0,reach:3.2,atkCd:1.8,xp:500,size:2.4,boss:true,kbMul:0,model:'forgeTyrant',rig:'tyrant',weapon:'forgeHammer',bossScale:1.35,
    bossText:{rise:'The Forge Tyrant heats up'},   // POLISH: his own entrance line (the generic one is "<name> rises!")
    // moves: [Meshy clip, from s, to s, hit at s, speed] per kit move (js/fire/tyrantMotion.js); W is stretched to land on the cone
    moves:{Q:['crouch_pull_and_throw',3.2,4.6,3.95,1.5],W:['reaping_swing',1.6,3.7,3.05],E:['charged_ground_slam',.7,2.7,1.95,1.25],R:['charged_spell_cast',0,2.7,1.9],
      melee:['heavy_hammer_swing',1,1.8,1.45],phase:['chest_pound_taunt',0,4.6]},
    // FIRE: the owner's Meshy brass knight. rig:'tyrant' = each move of his kit plays its own Meshy clip (js/fire/tyrantMotion.js).
    fire:{hot:{color:'#ff8a2a',lo:.7,hi:1.9,speed:1.6},sparksOnHit:30,emit:[{kind:'embers',bone:'Spine2',at:[0,.3,0],rate:10,spread:.45},
      {kind:'embers',bone:'Head',at:[0,.2,0],rate:4,spread:.3},{kind:'flame',bone:'@weapon',at:[0,0,0],rate:22,size:1.1,spread:.16}]}},
  // FIRE: Ember Depths enemies (owner's Meshy models, 2026-12-20). fire = moving flames, embers and the pulsing lava glow
  // (js/fire/fireLooks.js). rig:'scuttle' / 'float' move in code (js/fire/fireMotion.js); rig:'clips' plays their own clips.
  lavaBeetle:{name:'Lava Beetle',hp:22,hpW:5,spd:[3.8,4.8],dmg:5,dmgW:1.2,reach:1.2,atkCd:1,xp:9,size:.9,model:'lavaBeetle',rig:'scuttle',
    fire:{hot:{color:'#ff6a14',lo:.8,hi:2.4,speed:3.2},emit:[{kind:'drip',bone:'@body',at:[0,.35,-.25],rate:6,when:'move',spread:.25},{kind:'embers',bone:'@body',at:[0,.7,0],rate:2.5,spread:.3}]}},
  flameSkull:{name:'Flame Skull',hp:26,hpW:5,spd:[3.4,4.2],dmg:8,dmgW:1.6,reach:1.4,atkCd:1.3,xp:12,size:.9,model:'flameSkull',rig:'float',hover:1.05,
    fire:{hot:{color:'#ff9a3a',lo:.9,hi:2.2,speed:2.6},emit:[{kind:'flame',bone:'@body',at:[0,.78,-.04],rate:38,size:1.25,spread:.2},{kind:'flame',bone:'@body',at:[0,.55,-.32],rate:12,size:.7,spread:.14},{kind:'embers',bone:'@body',at:[0,.5,-.35],rate:9,spread:.2}]}},
  salamander:{name:'Salamander Fire-Caller',hp:30,hpW:6,spd:[2.4,3],dmg:11,dmgW:2.2,range:9,atkCd:2.6,xp:20,size:1.1,ranged:true,noBow:true,shot:'fireball',releaseAt:1.45,model:'salamander',rig:'clips',
    fire:{hot:{color:'#ff7a20',lo:.7,hi:1.9,speed:2.2},fireball:{bone:'RightHand',at:[0,.05,.1],size:1},
      emit:[{kind:'flame',bone:'Spine2',at:[0,.1,-.28],rate:16,size:.6,spread:.12},{kind:'flame',bone:'Spine',at:[0,0,-.32],rate:12,size:.5,spread:.1},{kind:'flame',bone:'Hips',at:[0,-.05,-.5],rate:10,size:.45,spread:.1}]}},
  basaltBrute:{name:'Basalt Hammer Brute',hp:160,hpW:26,spd:[1.5,1.9],dmg:16,dmgW:3,reach:2.4,atkCd:2.2,xp:40,size:1.6,kbMul:.3,model:'basaltBrute',rig:'clips',tauntOnSpawn:true,weapon:'forgeHammer',slamEvery:3,
    fire:{hot:{color:'#ff6a14',lo:.8,hi:2.1,speed:1.8},sparksOnHit:26,emit:[{kind:'embers',bone:'Spine2',at:[0,.25,0],rate:7,spread:.4},{kind:'embers',bone:'Head',at:[0,.15,0],rate:2,spread:.2}]}},
  // Ice Caverns enemies (owner's Meshy models). idleSpeed: their idle is a slowed walk (no Idle clip).
  frostTitan:{name:'Frost Titan',hp:170,hpW:26,spd:[1.5,1.9],dmg:14,dmgW:3,reach:2.3,atkCd:2,xp:42,size:1.9,kbMul:.3,model:'frostTitan',rig:'clips',idleSpeed:.25},
  frostColossus:{name:'Frostshard Colossus',hp:230,hpW:34,spd:[1.6,2],dmg:19,dmgW:4,reach:2.5,atkCd:2.4,xp:58,size:2.1,kbMul:.2,model:'frostColossus',rig:'clips',idleSpeed:.25},
  // rig:'clips' = plays the model's own Idle / Running / Attack clips (js/enemyMotion.js).
  skeleton:{name:'Rattling Skeleton',hp:32,hpW:7,spd:[3.2,4.2],dmg:7,dmgW:1.6,reach:1.3,atkCd:1.1,xp:14,size:1,model:'skeleton',rig:'clips'},
  crab:{name:'Plunder Crab',hp:130,hpW:24,spd:[1.4,1.8],dmg:14,dmgW:2.5,reach:1.9,atkCd:1.8,xp:32,size:1.5,frontArmor:.6,kbMul:.3},
  // Ice Caverns swarm and shooter (Dec 22). They stand in for the sailors, skeletons and archers there (STAND_INS in js/data/newLooks.js),
  // so their numbers are those enemies' numbers: the Imp halfway between sailor and skeleton, the Lobber the archer's.
  // soulOf = whose soul and eggs they can drop.
  snowglobeImp:{name:'Snowglobe Imp',hp:36,hpW:7.5,spd:[3,4],dmg:6.5,dmgW:1.55,reach:1.3,atkCd:1.15,xp:13,size:1,soulOf:'skeleton',...ICE_MOBS.imp},
  icicleLobber:{name:'Icicle Lobber',hp:30,hpW:6,spd:[2.4,3],dmg:10,dmgW:2,range:8.5,atkCd:2.4,xp:18,size:1,ranged:true,soulOf:'archer',...ICE_MOBS.lobber},
  // Ember Depths: one in three Lava Beetles is a Cinder Snail, with the beetle's own numbers.
  cinderSnail:{name:'Cinder Snail',hp:22,hpW:5,spd:[3.8,4.8],dmg:5,dmgW:1.2,reach:1.2,atkCd:1,xp:9,size:.9,soulOf:'lavaBeetle',...SNAIL}};
Object.assign(ENEMIES,redmoonFoes(ENEMIES));   // LAND: the Redmoon Coast's own creatures
Object.assign(ENEMIES,wanderFoes(ENEMIES));   // PEACE: Bellwake's peaceful creatures
Object.assign(ENEMIES,raiderFoes(ENEMIES));   // RAID: the Drowned Captain's crew (js/data/raiders.js)
Object.assign(ENEMIES,valeFoes(ENEMIES));   // VALELIFE: Halfstorm's own creatures
Object.assign(ENEMIES,crabFoes(ENEMIES));   // ROCKCRAB: js/data/rockCrab.js
Object.assign(ENEMIES,dayFoes(ENEMIES));   // THREEDAYS: the two crabs of Nolan's first day
Object.assign(ENEMIES,bloomFoes(ENEMIES));   // BLOOM: the windy flower hills' own creatures
// NEW LOOKS (Dec 22): puts the Blender models on, one switch each in js/data/newLooks.js. Numbers above stay as they are.
// OLD_LOOKS = the entries as they were, for named foes switched back to their old model (js/bellwake/foes.js).
export const OLD_LOOKS=Object.fromEntries(Object.entries(ENEMIES).map(([id,d])=>[id,{...d}]));
for(const id in NEW_ENEMY)if(NEW[id])Object.assign(ENEMIES[id],NEW_ENEMY[id]);
for(const id of ['captain','iceTroll','emberTyrant'])if(NEW[id])Object.assign(ENEMIES[id],NEW_BOSS[id]);
// FAIR FIGHTS: health that fits the new fights (js/data/bossFair.js)
if(NEW.movingBosses)for(const id in BOSS_MOVES)ENEMIES[id].hp=Math.round(ENEMIES[id].hp*(id==='captain'&&NEW.captainNear?NEW.newCaptain?OWN_HEALTH:NEAR_HEALTH:BOSS_MOVES[id].health));   // THE NEW KEEP (js/data/bossMoves.js)
if(NEW.fairFights)for(const id in FAIR.bosses)if(ENEMIES[id])ENEMIES[id].hp=Math.round(ENEMIES[id].hp*(FAIR.bosses[id].health||1));
