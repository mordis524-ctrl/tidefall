// Ability engine, minions, skill tree combat, Tidestone combat, and the Ability Lab dummies.
import { rng, scene } from '../core.js';
import { sfx } from '../audio.js';
import { bonus } from '../pets/petBonuses.js';
import * as THREE from 'three';
import { createAbilityEngine } from '../abilityEngine.js';
import { createMinions } from '../minions/minions.js';
import { MODELS, spawnModel } from '../models.js';
import { ABILITY_KIND, abilityKind, bossTakes } from '../data/bossRules.js';
import { collide, groundY, walkable } from '../world.js';
import { createMarkCombat } from '../items/markCombat.js';
import { glowTex } from '../core.js';
import { createMarkLooks } from '../items/markLooks.js';
import { createQuickDodge } from '../fx/quickDodge.js';import { NEW } from '../data/newLooks.js';import { RENAMED_CLASSES } from '../data/classLines.js';   // DODGE
import { createStoneCombat } from '../stones/stoneCombat.js';
import { learnVerse } from '../stones/stoneRules.js';
import { STONEWORDS } from '../data/stonewords.js';
import { createStoneFx } from '../fx/stoneFx.js';
import { createTreeCombat } from '../skillTreeCombat.js';
import { coop } from '../coop/state.js';   // CO-OP
import { status } from '../status/store.js';   // STATUS
import { TOUCH } from '../data/statuses.js';
import { share } from '../coop/sharedLooks.js';   // CO-OP: the friend sees what our upgrades look like (does nothing in solo)
import { shy } from '../peace/peace.js';   // PEACE
import { G, IS_TOWN, PARAMS, addFx, banner, burst, castAgain, companion, damageEnemy, dungeon, enemies, feelHit, heroModel, killEnemy, lastCut, makeEnemy, num, player, st, toast, 
  visuals, numLift } from './index.js';

// ABILITY ENGINE (js/abilityEngine.js): runs every ability whose effect type is not one of the Warrior's hand-built ones below.
export const engine = createAbilityEngine({
  targets:()=>enemies.filter(e=>!e.dead&&!e.away&&e.spawn>=1).map(e=>({ref:e,x:e.g.position.x,z:e.g.position.z,r:.45*((e.def&&e.def.size)||1),shy:shy(e,st.target)/* PEACE: a bolt meant for somebody else flies past */})).concat(G.vale?.demo?.props?.()||[],G.vale?.struck?.()||[]/* THE GUARDIAN */),   // DEMO: things in the Vale that answer when a bolt or an ability reaches them (e.prop, js/demo/finds/index.js)
  alive:e=>!e.dead&&!e.prop,
  hit:(e,amt,from,kb,stun,weight='light',id,basic)=>{if(e.prop)return e.hit();/* DEMO */const T=TOUCH[id];if(T)status.set(e,T.id,{seconds:T.seconds,from:nameOf(id)});/* STATUS */if(ABILITY_KIND[id]==='burn')e.ablaze?.();/* BLOOM: */const go=()=>damageEnemy(e,amt,from?new THREE.Vector3(from.x,0,from.z):null,kb||0,stun||0,false,null,weight,e.def?.boss?abilityKind(e.type,id):'hit');return basic?marks.strike(go):go();},   // TIDEMARKS: basic = a caster's basic attack
  feel:(weight,x,z)=>feelHit(weight,{x,z}),   // HITFEEL
  ended:(a,refs)=>lastCut(a,refs.filter(e=>!e.prop)),   // ULTIMATES: Nightfall
  solid:(x,z)=>{if(G.vale?.demo?.over?.(x,z))return false;/* DEMO: a shot may cross the brook to the bell */const p={x,z};collide(p,.05);return p.x!==x||p.z!==z||!walkable(x,z);},
  look:(id,o)=>{if(!id)return;const pos=new THREE.Vector3(o.x,groundY(o.x,o.z),o.z),f=o.follow;
    const actor=f?{get position(){return pos.set(f.x,groundY(f.x,f.z),f.z);},get done(){return f.done;}}:null;
    visuals.play(id,{origin:pos.clone(),actor,level:o.level,overrides:o.overrides});share.look(id,o);},
  sound:n=>{if(!n)return;sfx(n);share.sound(n);},
  // SLOW: an enemy moves slower for a while (Frost Nova). The original speed comes back when the timer runs out.
  slow:(e,f,sec,quiet,from)=>e.prop||slowEnemy(e,f,sec,quiet,from),told:(e,id,o)=>e.prop||status.set(e,id,o),   // STATUS
  canStand:(x,z)=>{const p={x,z};collide(p,.45);return Math.abs(p.x-x)<1e-3&&Math.abs(p.z-z)<1e-3&&walkable(x,z);},
  moveCaster:(x,z)=>{player.position.x=x;player.position.z=z;G.moving=false;st.target=null;},
});
// MINIONS: skeletons and other summoned fighters (Necromancer kit). Rules js/minions/minionRules.js, looks js/minions/minionView.js.
export const minions=createMinions({scene,spawnModel,MODELS,groundY,collide,walkable,sfx,player,st,enemies,damageEnemy:(...a)=>damageEnemy(...a),wards:()=>G.wards,toast,isTown:()=>IS_TOWN,draw:(id,at,mine,o)=>{visuals.play(id,{origin:new THREE.Vector3(at.x,groundY(at.x,at.z),at.z),overrides:{...o,...mine}});share.play(id,at,o);}/* SKILLS: the friend sees it too */,kit:()=>G.kit,blocked:(x,z)=>!!dungeon?.shutOut(x,z)});   // MINIONS: blocked = shut out by a sealed run gate (they blink in with the hero)
// SLOW: an enemy moves slower for a while (Frost Nova, Riptide Roll). The original speed comes back when the timer runs out.
const nameOf=id=>Object.values(G.kit).find(a=>a?.id===id)?.name||'';
function slowEnemy(e,f,sec,quiet,from=G.kit.S?.name){status.set(e,'chill',{seconds:sec,slow:Math.min(.9,f),from});/* STATUS */if(coop.guest)coop.tellFoe('slow',e,f,sec);e.baseSpd??=e.spd;e.slowT=Math.max(e.slowT||0,sec);e.spd=e.baseSpd*(1-Math.min(.9,f));if(quiet)return;/* an ultimate shows it in its own way */const c=new THREE.Color(.5,1.6,2.6);burst(e.g.position.x,1,e.g.position.z,c,6);share.burst(e.g.position.x,1,e.g.position.z,c,6);}
// SKILLTREE: what the Warrior's Awakenings, Apexes and passives do in a fight (js/skillTreeCombat.js; numbers js/data/skillTree.js)
export const treeCombat=createTreeCombat({st,enemies,player,kit:()=>G.kit,hero:()=>G.hero,damageEnemy:(...a)=>damageEnemy(...a),slowEnemy,kill:e=>killEnemy(e),
  engine:{cast:(a,c,aim)=>engine.cast(a,c,aim)},play:(id,at,o={})=>{visuals.play(id,{origin:at.clone?at.clone():new THREE.Vector3(at.x,0,at.z),overrides:o});share.play(id,at,o);},
  sfx:n=>{sfx(n);share.sound(n);},burst:(...a)=>{burst(...a);share.burst(...a);},num,minions,companion,
  takes:e=>e.def?.boss?bossTakes(e.type,'hit'):1,
  bled:(e,amt)=>{if(coop.guest)coop.sendHit(e,amt,null,0);},pulls:(...a)=>coop.guest&&coop.drag(...a)});   // CO-OP: the host owns health and places, so the guest's bleed and Cyclone go there
// STONES: Tidestone effects in combat (rules: js/stones/stoneCombat.js, looks: js/fx/stoneFx.js).
export const stones=createStoneCombat({st,rng,
  origin:()=>({x:player.position.x,z:player.position.z}),
  targets:()=>enemies.filter(e=>!e.dead&&!e.away&&!e.peace&&e.spawn>=1).map(e=>({ref:e,x:e.g.position.x,z:e.g.position.z,boss:!!e.def?.boss})),
  alive:e=>!e.dead,slowed:e=>e.slowT>0,
  hit:(e,amt,kind)=>damageEnemy(e,amt,null,0,0,true,null,'none',kind),
  push:(e,amt,from,force,kind)=>damageEnemy(e,amt,new THREE.Vector3(from.x,0,from.z),e.def?.boss?0:force,0,true,null,'none',kind),
  soul:()=>G.hero?.souls?.altar?.boss||null,helpers:n=>minions.shieldAll(n,6),
  verse:id=>{if(!G.hero||!learnVerse(G.hero,id))return;G.saveSoon=true;sfx('lootRare');banner('A second verse','verse',2.4);const say=()=>G.bannerT>0?setTimeout(say,250):toast('The rest of '+STONEWORDS[id].name+' is in your Stonewords book');setTimeout(say,500);   // the message waits until the title is gone
  },
  heal:v=>{st.hp=Math.min(st.maxHp,st.hp+v*(1+bonus('healingReceived')+stones.stat('heal')+(st.healBonus||0)));},   // BALANCE: class healing
  told:(e,id,o)=>status.set(e,id,e.def?.boss&&o.hurt?{...o,hurt:()=>o.hurt()*bossTakes(e.type,id)}:o),   // STATUS
  slow:(e,f,sec)=>{status.set(e,'chill',{seconds:sec,slow:Math.min(.9,f),from:'Frost'});if(coop.guest)coop.tellFoe('slow',e,f,sec);e.baseSpd??=e.spd;e.slowT=Math.max(e.slowT||0,sec);e.spd=Math.min(e.spd,e.baseSpd*(1-Math.min(.9,f)));},
  freeze:(e,sec)=>{status.set(e,'freeze',{seconds:sec,from:STONEWORDS.frostbiteEdge.name});if(coop.guest)coop.tellFoe('freeze',e,sec);e.stun=Math.max(e.stun,sec);sfx('freeze');share.sound('freeze');},
  look:share.stones(createStoneFx({play:(id,o)=>visuals.play(id,o),addFx,groundY,player})),toast,sfx:n=>{sfx(n);share.sound(n);}});
// TIDEMARKS + ORANGES: what the weapon's magic does (rules js/items/markCombat.js, looks js/items/markLooks.js, numbers js/data/tidemarks.js).
export const quickDodge=NEW.quickDodge?createQuickDodge({scene,player,heroModel,addFx,groundY,st,lineOf:()=>RENAMED_CLASSES[G.hero?.cls]||G.hero?.cls}):null;   // DODGE
export const markLooks=createMarkLooks({scene,player,groundY,addFx,glowTex,body:()=>heroModel.body,play:(id,at,o)=>{visuals.play(id,{origin:new THREE.Vector3(at.x,groundY(at.x,at.z)+(at.y||0),at.z),overrides:o});share.play(id,at,o);}});
export const marks=createMarkCombat({st,rng,test:(PARAMS.get('marks')||'').split(',').filter(Boolean),
  hero:()=>({x:player.position.x,z:player.position.z,yaw:player.rotation.y}),
  targets:()=>enemies.filter(e=>!e.dead&&!e.away&&!e.peace&&e.spawn>=1).map(e=>({ref:e,x:e.g.position.x,z:e.g.position.z,boss:!!e.def?.boss,ordinary:!e.def?.boss&&!e.elite&&!e.rare&&!e.miniBoss,full:e.hp>=e.max})),
  // a mark's own number stands a little higher than the blow that set it off
  hit:(e,amt,from,push)=>{numLift.up=.75;try{damageEnemy(e,amt,from?new THREE.Vector3(from.x,0,from.z):null,push||0,0,true);}finally{numLift.up=0;}},
  again:castAgain,free:()=>!st.dead&&!st.jump&&!(st.frozen>0)&&!(st.gather>0)&&G.running,
  stagger:(e,sec)=>{if(coop.guest)coop.tellFoe('freeze',e,sec);e.stun=Math.max(e.stun,sec);},
  shield:(id,amount,sec)=>{G.wards[id]={shield:Math.round(amount),time:sec};},shields:()=>Object.values(G.wards).reduce((a,w)=>a+(w.shield||0),0),
  helpers:(amount,sec)=>minions.shieldAll(amount,sec),heal:v=>{st.hp=Math.min(st.maxHp,st.hp+v*(1+stones.stat('heal')+(st.healBonus||0)));},
  // ordinary enemies go for a spot instead of the hero for a moment (js/game/enemyUpdate.js reads e.lure)
  lure:(p,sec,reach)=>{for(const e of enemies)if(!e.dead&&!e.calm&&!e.def?.boss&&!e.miniBoss&&!e.valeThink&&Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z)<reach)e.lure={x:p.x,z:p.z,t:e.elite||e.rare?sec/2:sec};},
  // Just for Now: an ordinary enemy is put away for a moment: nobody can hit it, and it can't do anything
  away:(e,sec)=>{if(e.valeThink||coop.guest)return;e.stun=Math.max(e.stun,sec+.4);e.g.visible=false;e.away=1;setTimeout(()=>{e.g.visible=true;e.away=0;},sec*1000);},
  look:(kind,p,o)=>{markLooks.show(kind,p,o);share.mark(kind,p,o);},sfx:n=>{sfx(n);share.sound(n);}});
markLooks.watch(marks.isMarked);globalThis.tfMarks=marks;
// Lab dummies: a few Sailors that never die, never move and never attack, placed in front of the hero.
export function labDummies(n){for(const e of enemies)if(e.lab){scene.remove(e.g);e.dead=1;}
  const px=player.position.x,pz=player.position.z;
  for(let i=0;i<n;i++){const x=px+(i-(n-1)/2)*1.6,z=pz-7-(i%2)*.8;makeEnemy('sailor',x,z);const e=enemies[enemies.length-1];Object.assign(e,{lab:true,labX:x,labZ:z,hp:99999,max:99999,spd:0,baseSpd:0});}}
export function labTick(){st.invuln=999;st.hp=st.maxHp;for(const e of enemies)if(e.lab&&!e.dead){e.hp=e.max;e.atk=99;e.kb.set(0,0,0);e.g.position.x=e.labX;e.g.position.z=e.labZ;}}
