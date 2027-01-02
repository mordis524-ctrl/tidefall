// Starting up: editors, test links (?play, ?wave, ?boss, ?lab...), arriving heroes, or the title screen.
import { storyTest } from '../story/testLink.js'; import { unpack } from '../town/carry.js';
import { NEW } from '../data/newLooks.js';
import { dress } from '../keepDemo/hero.js';   // KEEPDEMO
import { listHeroes, newHero, saveHero } from '../save.js';
import { tester, wantsTester } from '../land/gate.js';   // LAND:
import { arrivingHero } from '../travel.js';
import { toTitle } from '../menus.js';
import { cancel as dropTitle } from '../zoneTitle/zoneTitle.js';
import { camera, renderer, scene } from '../core.js';
import { testForm } from '../minions/minions.js';
import { openBossTestPanel } from '../boss/bossTestPanel.js';
import { BOSS_KITS } from '../data/bossKits.js';
import { openAbilityLab } from '../abilityLab.js';
import { BASE, EDIT, ZONE } from '../world.js';
import { CLASSES } from '../data/classes.js';
import { loadout } from '../skills.js';
import { MAX_LEVEL, tierOf } from '../scaling.js';
import { coop } from '../coop/state.js';   // CO-OP
import { bossScene, BOSS_TEST, BRAINS, G, GRIP, IS_TOWN, LAB, PARAMS, POSE, TIER, applyHero, bossType, cast, clearAim, enemies, 
  heroModel, labDummies, playSaved, player, recalc, resetBoss, restartRun, revealTreasure, setBarIcons, spawnBoss, st, testGear, 
  toast } from './index.js';

export let editorTick=null;
// Runs once, after the zone is built: an editor, a quick test hero, the hero who just travelled here, or the title screen.
export function startGame(){
if(NEW.demo)document.body.classList.add('demo');   // DEMO
if(coop.on){coop.begin();return;}   // CO-OP: js/game/coopGame.js
if(GRIP){import('../gripEditor.js').then(m=>{editorTick=m.startGripEditor({scene,camera,dom:renderer.domElement,player,heroModel,toast,hero:()=>G.hero,
  setClass:cls=>applyHero(newHero({name:'Tester',cls})),
  swing:()=>{if(CLASSES[G.hero.cls]?.castPose)heroModel.cast();else st.swing=.25;}});}).catch(err=>{console.error(err);toast('Grip Editor failed to load');});}
if(POSE){import('../poseEditor.js').then(m=>{editorTick=m.startPoseEditor({scene,camera,dom:renderer.domElement,player,heroModel,toast});}).catch(err=>{console.error(err);toast('Pose Editor failed to load');});}
if(EDIT){import('../editor.js').then(m=>{editorTick=m.startEditor({scene,camera,dom:renderer.domElement,BASE,ZONE,player,toast});}).catch(err=>{console.error(err);toast('Creator mode failed to load');});}
else if(['wave','boss','bossTest','hp','play','lab','grip','pose'].some(k=>PARAMS.has(k))){G.quickHero=true;{const tf=testForm(PARAMS.get('cls'));/* MINIONS: ?cls=necromancer (any branch form) */const h=newHero({name:'Tester',cls:tf?tf.cls:CLASSES[PARAMS.get('cls')]?PARAMS.get('cls'):'warrior'});if(tf){h.line={...h.line,...tf.line};h.lvl=tf.lvl;}if(LAB)h.lvl=40;{const lv=parseInt(PARAMS.get('lvl'));if(lv>0)h.lvl=Math.min(MAX_LEVEL,lv);/* SCALING: the level cap (was 99) */}/* ?lvl=20 or 40: test the Class Master */if(LAB||BOSS_TEST||!PARAMS.has('lvl'))h.learned={v:1,all:true};/* UNLOCK: a test hero has every ability; &lvl=1 on the link = like a new hero */storyTest(h,PARAMS.get('story'));if(NEW.keepDemo)dress(h);/* KEEPDEMO */if(PARAMS.has('carry'))unpack(h);/* TOWNS: js/town/carry.js *//* STORY: ?story= */applyHero(h);testGear();globalThis.tfStats={st,hero:()=>G.hero,recalc,enemies};/* BALANCE: test hook for stat checks (test heroes only) */}restartRun();G.quickHero=true;
  if(PARAMS.has('reveal'))import('../revealTest.js').then(m=>{m.testTreasure(G.hero,CLASSES[G.hero.cls]?.weapons,PARAMS.get('reveal'),PARAMS.get('gear'));setTimeout(revealTreasure,900);}).catch(err=>console.error(err));   // 3D CARDS: ?play&reveal opens a treasure straight away
  if(LAB){labDummies(1);openAbilityLab({hero:()=>G.hero,kit:()=>G.kit,refresh:()=>{G.kit=loadout(G.hero);setBarIcons();},cast:k=>{st.cd[k]=0;const d=enemies.find(e=>e.lab&&!e.dead);cast(k,d?d.g.position:null);},dummies:labDummies,toast});}
  {const hp=parseFloat(PARAMS.get('hp'));if(hp>0&&hp<=100)st.hp=Math.round(st.maxHp*hp/100);}
  if(BOSS_TEST){const type=bossType(),brain=BRAINS[type];if(!bossScene.stand())player.position.set(ZONE.bossSpawn[0],0,ZONE.bossSpawn[1]+8);   // start close enough to see him
    globalThis.tfBossTest={brain,st,player};   // for automated checks
    if(brain){openBossTestPanel({name:BOSS_KITS[type].name,kit:BOSS_KITS[type],test:()=>brain.test,god:on=>{G.godMode=on;},
      scene:bossScene.on?what=>bossScene.show(what):null,   // BOSS SCENES
      respawn:()=>{resetBoss();if(!bossScene.stand())player.position.set(ZONE.bossSpawn[0],0,ZONE.bossSpawn[1]+8);for(const e of enemies){clearAim(e);scene.remove(e.g);}enemies.length=0;spawnBoss();}});
      if(bossScene.on&&PARAMS.get('viewer')!=='0'&&(PARAMS.has('viewer')||!navigator.webdriver))import('../boss/viewer.js').then(m=>m.openViewer(G,BOSS_KITS[type].name)).catch(err=>console.error(err));}   // SCENE VIEWER: play, stop and slide through his scenes. Off for the automatic checks, which play on their own
    else toast('No boss test panel for '+type+' yet (only the Ice Giant has one)');}}
// TRAVEL: consume the arrival flag and load that exact saved hero.
else {const arriving=arrivingHero(PARAMS,ZONE.id)||(wantsTester?tester({listHeroes,newHero,saveHero}):null)/* LAND: ?zone=redmoon&tester */;if(arriving){playSaved(arriving);G.opening?.home();/* OPENING */}else if(G.opening?.wants()){dropTitle();G.opening.begin();}else{dropTitle();toTitle();}}
// SCALING: say when this visit doesn't play on Normal
if(G.hero&&!IS_TOWN&&!EDIT&&TIER()!=='normal'){const T=tierOf(TIER());setTimeout(()=>toast(T.name+(T.xp>1?' difficulty: enemies are tougher, +'+Math.round((T.xp-1)*100)+'% XP and gold':' difficulty. '+T.blurb)),2800);}
}
