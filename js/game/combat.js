// Damage in both directions: damageEnemy, killEnemy, egg drops, XP and level ups, hurtPlayer.
import { menuOpen } from '../menus.js';
import { $, R, rng } from '../core.js';
import { sfx } from '../audio.js';
import { absorb } from '../pets/petCombat.js';
import { activePet, addXp, rewardKill } from '../pets/petProgress.js';
import { rollEggs } from '../pets/eggs.js';
import { bonus } from '../pets/petBonuses.js';
import * as THREE from 'three';
import { ZONE } from '../world.js';
import { ENEMIES } from '../data/enemies.js';
import { showBossEggs } from '../treasureUi.js';
import { syncSkills } from '../skills.js';
import { resetStreak } from '../comboRules.js';
import { bossTakes, takesWord } from '../data/bossRules.js';
import { MAX_LEVEL, killGold, petKillXp, xpToNext } from '../scaling.js';
import { coop } from '../coop/state.js';   // CO-OP
import { struck } from '../peace/peace.js';   // PEACE
import { G, ailment, bareBody, bossScene, IS_TOWN, banner, burst, clearAim, companion, dropGold, dropPotion, elites, looks, maybeDropItem, minions, num, 
  dungeon, marks, markLooks, onBossDeath, petFollow, petUi, player, poof, rares, recalcStats, feelHit, interrupt, reactTo, tellHit, ringFx, saveNow, souls, st, stones, tmpV, toast, 
  treeCombat, learning } from './index.js';

// ================= combat =================
// Returns true when the hit did damage. style = a look for the number (COMBO: { color, outline, size }).
// weight = how heavy it feels (js/data/hitFeel.js); heavy hits and ultimates break off a normal enemy's attack.
// kind = hit, burn, poison, storm or frost: bosses shrug off some and hate others (js/data/bossRules.js).
export function damageEnemy(e,amt,kbFrom,kbForce=0,stun=0,petHit=false,style=null,weight=petHit?'none':'light',kind='hit'){if(e.dead||e.spawn<1||e.entering||e.dying||e.gone/* THE HUSH: nobody is there */)return;if(e.peace&&!struck(e,petHit))return;/* PEACE: helpers leave it alone, a hero's hit wakes its temper */   // BOSS SCENES
  if(e.elite&&elites.blocks(e)){if(coop.on)coop.blocked(e);return;}if(!petHit){souls.onHit(e);minions.heroHit(e);}/* MINIONS: they help on what the hero hits */   // ELITES: Warded blocks the first hits · SOULS: Forge Heat counts hero hits
  if(e.proof){const word=e.proof(petHit);if(word)num(word,e.g.position,'');return false;}   // RAID: nothing hurts him yet (js/land/newvale/raid/index.js)
  if(kind==='burn')e.ablaze?.();/* BLOOM: hay catches fire (js/land/foes/bloomBrains.js) */const crit=!petHit&&rng()<st.crit+bonus('critChance');let d=petHit?Math.round(amt*(st.petMul||1)):Math.round(amt*Math.max(st.buff>0?(st.buffA||G.kit.R).selfDamageMultiplier??1:1,coop.team?.mul||1/* CO-OP: the friend's War Cry */)*(crit?st.critMul||1.8:1)*R(.9,1.1));/* BALANCE: class crit damage, Summoner pet power */const df=e.def||ENEMIES.sailor;let blocked=false;
  if(e.exposed>0)d=Math.round(d*(e.exposedMul||1.5));   // free-hits window (gold shine)
  if(G.nell)d=G.nell.more(e,d);   // NELLCALL: Hard Fall
  if(e.takes)d=Math.max(1,Math.round(d*e.takes));   // LAND: somebody wears the Good Coat
  if(e.flip>0)d*=2;else if(df.frontArmor){const fx=Math.sin(e.g.rotation.y),fz=Math.cos(e.g.rotation.y),ax=player.position.x-e.g.position.x,az=player.position.z-e.g.position.z,al=Math.hypot(ax,az)||1;
    if((fx*ax+fz*az)/al>.3){d=Math.round(d*df.frontArmor);blocked=true;}}
  if(!petHit)d=Math.round(d*treeCombat.hitMul(e)*marks.hitMul(e)*(G.demo?.help?.(e)||1)/* DEMO: the class that needs it */);   // SKILLTREE: Open Wounds, Crusher, Executioner
  const takes=df.boss?bossTakes(e.type,kind):1;const full=d;if(takes!==1)d=Math.max(1,Math.round(d*takes));if(G.fists&&!petHit)d=1;/* TESSSWORD: bare fists */const word=df.boss?takesWord(e.type,kind):'';   // BOSS RULES
  e.hp-=d;if(coop.host)coop.blame(e,d,false);/* CO-OP: it remembers who */if(!petHit&&G.demo)G.demo.damage(d);/* DEMO: the hardest hit, for the closing page */if(!petHit){stones.onHit(e,d,crit,full);marks.onHit(e,d,crit);}else marks.onHelper(e);/* TIDEMARKS */   // STONES: on-hit Tidestones (procs come later, through stones.tick)
  num((blocked?'Blocked '+d:String(d))+word,e.g.position,!style&&(crit||d>60||e.def?.bigNumbers/* OPENING */)?'big':'',style);sfx(blocked?'blockNew|block':crit?'critNew|crit':'hitNew|hit');
  if(e.elite&&!coop.guest)elites.afterHit(e);   // ELITES: Splitting at half health
  if(kbFrom&&kbForce){tmpV.set(e.g.position.x-kbFrom.x,0,e.g.position.z-kbFrom.z).normalize().multiplyScalar(kbForce*((e.def&&e.def.kbMul)??1));e.kb.add(tmpV);}
  if(stun)e.stun=Math.max(e.stun,(e.def&&e.def.boss)?Math.min(stun,.35):stun);
  const by=kbFrom||player.position,hx=e.g.position.x-by.x,hz=e.g.position.z-by.z;   // HITFEEL: which way the blow went
  if(crit&&e.hp<=0&&weight!=='none'&&weight!=='ultimate'){weight='heavy';feelHit('heavy',e.g.position);}reactTo(e,weight,hx,hz);tellHit(e,weight,hx,hz);
  if(coop.guest){coop.sendHit(e,d,kbFrom&&kbForce?tmpV:null,stun,weight);return true;}   // CO-OP: the host's browser owns health and death
  if(e.hp<=0)killEnemy(e);else interrupt(e,weight);   // HITFEEL
  return true;}
// EGGS: bosses and mobs can drop pet eggs (chances live in data/eggDrops.js and the private drop-tuner.html page).
export function eggsFromBoss(e){const got=rollEggs(G.hero,{kind:'boss',zone:ZONE.id,enemy:e.type});if(got.length)showBossEggs(G.hero.treasure,got);if(got.length)setTimeout(()=>{if(G.running&&!menuOpen())petUi.hatchEggs(got);else petUi.eggToast(got);},2000);}
function eggsFromMob(e){if(!G.hero)return;const got=rollEggs(G.hero,{kind:'mob',zone:ZONE.id,enemy:e.soulOf||e.type});if(got.length){G.saveSoon=true;petUi.eggToast(got);}}
export function killEnemy(e){
  if(e.def?.yields?.(e))return;   // LAND: somebody with a name gives up instead
  if(e.def?.boss)bareBody(e);
  if(e.def?.boss&&!coop.guest&&dungeon?.spared?.(e))return;   // DUNGEON MAPS: the Ice Giant goes under the ice instead
  if(e.def?.boss&&!coop.guest&&bossScene.die(e))return;   // BOSS SCENES: his death scene first, then this again
  if(coop.on&&!coop.fell(e))return;   // CO-OP: the host tells the friend; the friend's browser only does this when told
  G.fame?.killed(e);   // FAME: js/fame/watch.js
  bareBody(e);   // STATUS: over at once, and his own paint back before a death scene copies it
  treeCombat.onKill(e);   // SKILLTREE: Second Wind
  if((e.elite||e.rare)&&marks.has('brightSpoils'))markLooks.dim();   // TIDEMARKS: its gold lights need a calm drop behind them
  souls.onKill(e);elites.onKill(e);rares.onKill(e);/* RARES: gold, Tidestone, weapon chance, drop beam */   // SOULS: soul orb roll + Ghost Shipmate · ELITES: extra gold + Tidestone hook
  if(G.hero && rewardKill(G.hero,e.def?.boss,rng)){toast('+ Sunapple Fruit');G.saveSoon=true;}
  stones.onKill(e);marks.onKill(e,!!(e.elite||e.rare));   // STONES: Wildfire · TIDEMARKS: Next!, Hungry Crown, Bright Spoils
  sfx('poof');if(e.def&&e.def.boss){onBossDeath(e);sfx('victory');}else eggsFromMob(e);e.dead=.001;e.fall=e.mdl?.acts[e.def?.sculpt?.fall?.clip]?e.def.sculpt.fall.seconds:0;/* a boss with a death clip lies down first */if(!e.fall)poof(e.g.position.x,e.g.position.z,1);burst(e.g.position.x,1,e.g.position.z,new THREE.Color(.6,2,1.8),8);clearAim(e);gainXp(e.def?.xp??12,petKillXp(e.def?.xp??12,e.def?.level,e.def?.tier,G.wave));/* SCALING: xp already scaled by level and tier (enemyStats); pets get it without the level bonus */if(e.def&&!e.def.boss)G.runFoe={level:e.def.level,tier:e.def.tier};/* SCALING: treasure-room gold level */if(e.def?.boss){saveNow();return;}
  if(rng()<.65)dropGold(e.g.position.x,e.g.position.z,killGold(e.def?.level,e.def?.tier,G.wave,rng()));   // SCALING: gold follows the enemy level
  if(rng()<.12)dropPotion(e.g.position.x+R(-.5,.5),e.g.position.z+R(-.5,.5));
  maybeDropItem(e.g.position.x+R(-.6,.6),e.g.position.z+R(-.6,.6));}
export function gainXp(v,pv=v){   // SCALING: pv = the pet's share (js/scaling.js petKillXp)
  const pet=activePet(G.hero);
  if(addXp(pet,pv)){petFollow.happy();toast(pet.name+' · Lv '+pet.lvl);}
  st.xp+=v;while(st.xp>=st.next&&st.lvl<MAX_LEVEL/* SCALING: level cap */){sfx('levelup');st.xp-=st.next;st.lvl++;G.hero.lvl=st.lvl;learning.levelUp(st.lvl);/* UNLOCK */syncSkills(G.hero);looks.levelUp(G.hero,IS_TOWN);/* LOOKS: Class Master hints at 20 and 40 */st.next=xpToNext(st.lvl);/* SCALING: flat curve (js/data/scaling.js) */recalcStats();st.hp=st.maxHp;/* BALANCE: growth per class (js/data/classStats.js) */
  banner('Level '+st.lvl+'!');G.saveSoon=true;ringFx(player.position.x,player.position.z,.5,4,new THREE.Color(2.6,2,.6),.8);burst(player.position.x,1.2,player.position.z,new THREE.Color(2.6,2,.7),26);$('lvl').textContent='Lv '+st.lvl;}if(st.lvl>=MAX_LEVEL)st.xp=st.next;/* SCALING: full bar at the cap */}
// TRAVEL: town is a safe zone even if damage is called by a future system.
// noRoll = rolling doesn't get you out of this one (the Captain's wave).
export function hurtPlayer(d,src,noRoll){if(G.photo)return;/* PHOTO: nothing takes damage */if(st.dodge&&!st.dead&&!noRoll){marks.onDodged();if(G.t-(G.run.dodgedAt||-9)>.6){G.run.dodgedAt=G.t;G.run.dodged=(G.run.dodged||0)+1;}}   // TIDEMARKS: Close Call
  if(IS_TOWN||bossScene.active||st.invuln>0||G.nell?.safe/* NELLCALL: behind her wave */||st.gather>0||st.dead||(st.dodge&&!noRoll))return;d=Math.round(d*treeCombat.hurtMul());   // SKILLTREE: Iron Whirl, Iron Guard
  const whole=d;for(const w of Object.values(G.wards))d=absorb(w,d);d=absorb(companion,d);if(d<whole)marks.broke=true;if(!d)return;d=stones.onHurt(d);if(!d)return;   // STONES: Bulwark, Undertow, Last Watch
  if(st.dr>0)d=Math.max(1,Math.round(d*(1-st.dr)));   // BALANCE: class armor (Warrior, Summoner, Emperor/Frostweaver forms)
  if(G.nell)d=G.nell.guard(d);/* NELLCALL: Safe Water */if(G.demo)d=G.demo.guard(d);/* DEMO */d=marks.onHurt(d);if(!d)return;   // TIDEMARKS: Grudge, Second Wind, Not Yet
  st.hp-=d;souls.onHurt(d);if(src){elites.onHitPlayer(src,d);ailment(src);/* STATUS: ?new=heroAilments */}   // SOULS: Frost Burst, Undying Tide · ELITES: Frostbound, Bloodthirsty
  num('-'+d,player.position,'hurt');sfx('hurt');if(st.hp<=0){st.hp=0;if(G.vale?.fall?.()||G.demo?.fall())return;/* LAND: a fight that ends on one knee */G.run.died=true;G.fame?.fell();/* FAME */if(coop.on){coop.goDown();return;}/* CO-OP: a friend can raise you */st.dead=true;sfx('death');$('dead').style.display='grid';bossScene.fell()||dungeon?.fell?.();/* BOSS SCENES: back at his door in a moment · DUNGEON MAPS: or at the door of this room */resetStreak(st.streak);/* COMBO */}}
