// Builds the open world if this zone is one, starts the game (js/game/boot.js) and runs the frame loop.
import { wearNecklace } from '../looks/necklace.js';   // DAYTHREE
import { createAtlas } from '../map/atlas.js';
import { graphics } from '../graphics/preferences.js';
import { failedPage } from '../soulBoard/failed.js';   // SOULBOARD
import { sendOne } from '../graphics/sendSoon.js';   // SPEED
import { softBuild } from '../graphics/softBuild.js';   // SPEED
import { say } from '../ui/say.js';   // SPEED
import { frameTime, tick } from '../graphics/frameTime.js';   // SPEED
import { drawOrder } from '../graphics/drawOrder.js';   // SPEED
import { depthPaint } from '../graphics/depthPaint.js';   // SPEED
import { boneTidy } from '../graphics/boneTidy.js';   // SPEED: long play
import { lookFor } from '../data/zoneLooks.js';
import { actorLight } from '../graphics/actors.js';
import { breeze } from '../graphics/materials.js';
import { menuOpen } from '../menus.js';
import { finish, step as loadStep, up as coverUp, waiting as coverWaits } from '../ui/loading.js';   // LOADING SCREEN
import { titleFrame, titleShown } from '../title/titleScene.js';
import { waterMenus } from '../menuWater/index.js';   // WATERMENUS
import { $, camera, renderer, rng, scene, sun, sunDir, toonOf } from '../core.js';
import { bossMusic } from '../music.js';
import { picked } from '../story/facts.js';
import { update as speakOn } from '../ui/spoken.js';   // FLUTTER + STORIES: words while the game goes on
import { reportFacts } from '../ui/report.js';   // REPORT
import { fetchSounds, getVolume, sfx, soundAllowed } from '../audio.js';
import { bonus } from '../pets/petBonuses.js';
import { soulBonus } from '../souls/soulState.js';
import * as THREE from 'three';
import { BOSS_KITS } from '../data/bossKits.js';
import { heroOnIsland } from '../kit/shoreKit.js';   // ISLAND
import { ARENA, EDIT, ZONE, circles, motes, water } from '../world.js';
import { ENEMIES } from '../data/enemies.js';
import { CLASSES } from '../data/classes.js';
import { TREASURE } from '../data/treasure.js';
import { makeWeapon, landOrange, firstSword } from '../stones/weaponDrops.js'; import { waiting as swordWaits, hold as holdWeapon } from '../tessSword/rules.js';   // TESSSWORD

import { status, HERO } from '../status/store.js';   // STATUS
import { NEW } from '../data/newLooks.js';
import '../data/tonightSwitches.js';   // MARKS + ORREN: puts tonight's switches into NEW
import { coop } from '../coop/state.js';   // CO-OP
import { holds as titleHolds, tick as titleTick } from '../zoneTitle/zoneTitle.js';   // ZONE TITLES
import { townCalm, basicAttack, bossScene, updateOffScreen, BOSS_WAVE, BRAINS, EDITING, G, IS_TOWN, LAB, SPAWNS, banner, bossChest, butterfly, composer, dropItem, dungeon, 
  elites, enemies, engine, fireFx, fx, heroModel, hurtPlayer, labTick, lens, looks, makeEnemy, marker, minions, 
  petFollow, pickType, player, rares, revealLater, revealTreasure, runTreasure, safeSpot, saveNow, souls, spawnBoss, 
  st, poof, clearAim, startGame, startWave, stones, tickHits, tickStatuses, toast, travel, updBossSys, updateArrows, updateCamera, updateEnemies, updateHero, 
  toggleInv, quickDodge, gainXp, moveTo, updateHud, lookAtHud, updatePickups, updateScenery, driftMotes, keepMotes, updateStatusLooks, updateHeroMark, updateHeroShadow, updateCrowd, updateSharpness, updateWarGlow, updateWater, warWeapon, visuals, warmFight, warmShare, WAIT, folk, horde, weaponLooks, keepShaders, PARAMS } from './index.js';

import { PICTURE_KEY } from '../data/controls.js';   // PHOTO
import { boatHere } from '../data/boat.js';   // ISLAND
import { MEMORIES } from '../data/memories.js';   // MEMORIES
import * as GAME from './index.js';import * as WORLD from '../world.js';import { createFavors } from '../favors/favors.js'; // FAVORS:

// Test shortcuts (?wave=N, ?boss, ?hp=N, ?play) skip the menus with a throwaway hero that is never saved.
// Creator mode: the builder takes over the camera and builds the zone itself.
const atlas=EDIT||EDITING||LAB||NEW.keepDemo/* KEEPDEMO: no map */?null:createAtlas({zone:ZONE,arena:ARENA,dungeon,player,hero:()=>G.hero, // MAP:
  ready:()=>G.running&&!!G.hero&&!st.dead&&!menuOpen()&&!$('treasure').open&&!$('hatch').classList.contains('on'), // MAP:
  pause:on=>{G.paused=on;G.running=!on&&!!G.hero&&!st.dead;if(on)saveNow();}}); // MAP:
G.vale=NEW.soulDemo&&ZONE.id==='soulArena'?await (await import('../soulDemo/index.js')).createSoulDemo({...GAME,...WORLD,scene,player,camera,sfx,atlas})/* SOULDEMO: a small arena and two souls */:ZONE.openVale?(ZONE.land?.make==="northland"?(await import("../land/northland/index.js")).createHomeIsland:/* HOMEISLAND: */ZONE.land?.make==="fireisland"?(await import("../land/fireisland/index.js")).createFireIsland:/* FIREISLAND: */ZONE.land?.make==="hoist"?(await import("../land/hoist/index.js")).createHoist:/* HOIST: */ZONE.land?.make==="newvale"?(await import("../land/newvale/index.js")).createNewVale:/* NEWVALE: */ZONE.land?.make==="bloom"?(await import("../land/bloom/index.js")).createBloomland:/* BLOOM: */ZONE.land?(await import("../land/land.js")).createLand:/* LAND: */(await import("../bellwake/vale.js")).createVale)({told:ZONE.land?await (await import("../land/story.js")).tells(ZONE.id):null,/* LAND: its people and quests */scene,player,camera,circles,st,enemies,banner,toast,sfx, // OPENWORLD:
  bossScene,boss:()=>G.boss, // VESPERLOCK: the door scene and whether he is up (js/bellwake/shutGate.js)
  atlas, // MAP: give the chart access to this journey
  hero:()=>G.hero,save:saveNow,enter:(...a)=>G.photo?false:travel.enter(...a), // OPENWORLD: door discovery and run transfer
  walkTo(x,z){moveTo.set(x,0,z);G.moving=true;G.held=false;st.target=st.pick=null;}, // BLOOM: he goes on by himself (js/land/bloom/squeeze.js)
  travelTo(x,z){camera.position.x+=x-player.position.x;camera.position.z+=z-player.position.z;player.position.set(x,.02,z);G.moving=G.held=false;st.target=st.pick=null;}, // OPENWORLD:
  local(type,x,z,def){makeEnemy(type,x,z,def);return enemies.at(-1);}, // Bellwake named encounters
  reach:()=>basicAttack().rangeM, // THE GUARDIAN: from how far the hero strikes
  look:(id,o)=>visuals.play(id,o), // GIANTS: big looks of the world bosses (js/fx/valeGiantFx.js)
  shake(v){G.shake=Math.max(G.shake,v);},puff:(x,z)=>poof(x,z,1),clearAim, // STRANGE:
  gold(n=0){if(n){st.gold=Math.max(0,st.gold+n);$('gold').textContent=st.gold+' gold';G.saveSoon=true;}return st.gold;}, // STRANGE: the honest thief
  game:{G,moveTo,xp:v=>gainXp(v)}, // LAND: the stories pause, walk and reward (js/land/story.js)
  soul:(id,x,z)=>souls.dropOrb(id,x,z),paid:foe=>{G.runFoe=foe;}, // OPENWORLD: world boss rewards
  weapon(rar,level,x,z,from){const kinds=CLASSES[G.hero?.cls||'warrior']?.weapons,own=firstSword(from,G.hero,{kinds,level,rng});if(swordWaits(G.hero)){holdWeapon(G.hero,own||makeWeapon(rng,{rar,kinds,level}));return;}/* TESSSWORD: it comes once he has her sword */if(own&&st.inv.length<TREASURE.bagSize){st.inv.push(own);sfx('lootRare');toast('New sword in your Bag: '+own.name);GAME.num(own.name,player.position,'gold')/* a stone's own line may cover the other one */;GAME.renderInv();return;}/* FIRST SWORDS: into the Bag at once, he only gets it once */dropItem(own||makeWeapon(rng,{rar,kinds,level}),x,z);}, // OPENWORLD:
  landWeapon(land,boss,level,x,z,sure){const h=G.hero,book=(h.loot??={})[boss]??={},it=landOrange(land,boss,{kinds:CLASSES[h.cls||'warrior']?.weapons,level,book,sure});if(it)dropItem(it,x,z);return it;}, // LAND: the weapons only that land has
  bar(e,name,marks=[]){if(G.boss)return;G.barFoe=e||null;/* GLASS TIDE: whose bar it is */const b=$('bossBar');b.style.display=e?'block':'none';if(!e)return; // OPENWORLD: a world boss borrows the big health bar
    b.querySelector('.nm').textContent=name;b.querySelector('i').style.width=Math.max(0,e.hp/e.max)*100+'%';
    b.querySelectorAll('b').forEach((m,i)=>{m.style.left=(marks[i]??2)*100+'%';});},
  spawn(type,x,z,tier,elite,tune){G.wave=tier;makeEnemy(type,x,z);const e=enemies.at(-1);tune?.(e);/* LAND: its region's level */if(elite)elites.makeElite(e);else if(!rares.maybe(e))elites.maybe(e);/* RARES: rare roll first */return e;}, // OPENWORLD:
  reward:runTreasure,spawnBoss(){G.wave=4;spawnBoss();},brains:BRAINS,kits:BOSS_KITS,types:ENEMIES,hurt:d=>hurtPlayer(d),hud:t=>say($("wave"),t)/* SPEED: called in every picture */}):null; // OPENWORLD:
G.demo=NEW.demo&&!EDIT?(await import(coop.on?'../demo/coop.js':'../demo/index.js')).createDemo({...GAME,...WORLD,scene,camera,sfx,saveNow}):null; // DEMO: the first hour
G.favors=createFavors({...GAME,...WORLD}); // FAVORS: the people you helped, once in a fight (js/favors/)
if(boatHere(ZONE.id)&&!EDIT)G.boatTrip=(await import('../island/boatTrip.js')).createBoatTrip({zone:ZONE.id,scene,player,camera,G,st,moveTo,travel,sfx,coop,groundY:WORLD.groundY});   // ISLAND: Wendell and his boat, where he is
if(NEW.opening&&ZONE.id==='startIsland'&&!coop.on&&!EDIT)G.opening=(await import('../opening/index.js')).createOpening({...GAME,...WORLD,scene,camera,renderer,sfx});   // OPENING: waking on the beach
G.dangerMarks=NEW.dangerMarks&&!EDIT&&!EDITING&&!IS_TOWN?(await import('../marks/marks.js')).createMarks({G,st,scene,camera,renderer,enemies,player,atlas,sfx,zone:ZONE,bossScene,menuOpen,busy:()=>titleHolds()||coverUp()}):null;   // MARKS: how dangerous he is for you
G.flutter=NEW.butterflyFriend&&!EDIT&&!EDITING&&!LAB?(await import('../butterfly/friend.js')).createButterflyFriend({scene,player,G,st,enemies,zone:ZONE.id,groundY:WORLD.groundY,walkable:WORLD.walkable,sfx,atlas,bossScene,boat:()=>G.boatTrip,
  hidden:()=>!!G.opening&&!picked(G.hero,'opening.done')||document.documentElement.classList.contains('qTalking')||document.documentElement.classList.contains('landFilmOn')||titleHolds()||coverUp()}):null;   // FLUTTER: the blue butterfly at your side
G.select=NEW.wanderers&&!EDIT&&!EDITING?(await import('../peace/select.js')).createSelect({scene,camera,player,groundY:WORLD.groundY,sfx}):null;   // PEACE: the first click only picks a peaceful creature
G.stories=NEW.bossStories&&!EDIT&&!EDITING&&!LAB?(await import('../stories/bossStories.js')).createStories({G,demo:NEW.demo,test:PARAMS.get('bossStory'),
  isFree:()=>G.running&&!G.paused&&!st.dead&&!menuOpen()&&!bossScene.active&&!(G.bannerT>0)&&!titleHolds()&&!coverUp()&&!document.querySelector('dialog[open],#inv.open')&&!document.documentElement.classList.contains('qTalking')&&!enemies.some(e=>!e.dead&&!e.calm&&Math.hypot(e.g.position.x-player.position.x,e.g.position.z-player.position.z)<14)}):null;   // STORIES: who the boss was
if(NEW.freeSounds&&!EDIT&&!EDITING){const[{createFootsteps},{createFloor},{createMenuSounds}]=await Promise.all([import('../audio/footsteps.js'),import('../audio/floor.js'),import('../audio/menuSounds.js')]);createMenuSounds();G.steps=createFootsteps({G,st,player,heroModel,sfx,floor:await createFloor({G,ZONE})});}   // FREESOUNDS: his feet and the menus (js/data/freeSounds.js)
G.ambience=G.vale&&ZONE.openVale&&!ZONE.land&&NEW.valeSounds&&!EDIT?(await import('../audio/ambience.js')).createAmbience({player,foes:()=>enemies,demo:NEW.demo,here:()=>G.hero&&!G.film&&!coverUp()&&!document.body.classList.contains('inMenu')}):null;   // VALE SOUNDS: birds, wind and water
if(NEW.controller)(await import('../controls/padRun.js')).padRun.join(G.pad=(await import('./pad.js')).createPadPlay());   // CONTROLLER: the buttons in the world
if(NEW.openCamera&&(ZONE.id==='bloomland'||ZONE.id==='newBellwake'/* NEWVALE */||ZONE.id==='hoist'/* HOIST */||ZONE.id==='homeIsland'/* HOMEISLAND */||ZONE.land?.make==='fireisland'/* FIREISLAND */||NEW.soulDemo&&ZONE.id==='soulArena'/* SOULDEMO */||NEW.openKeep&&!!ZONE.map&&ZONE.id==='drownedKeep')&&!coop.on&&!EDIT&&!EDITING&&!LAB)G.open=(await import('../openCamera/index.js')).createOpen({...GAME,...WORLD,scene,camera,renderer,sfx,coop,NEW,openPause:(await import('../menus.js')).openPause});   // OPENCAM
if(NEW.nellCall&&NEW.soulBoard&&!NEW.soulDemo&&G.open&&ZONE.id!=='hoist'&&ZONE.id!=='homeIsland')G.nell=await (await import('../nellCall/index.js')).createNell(G.open,{saveNow,test:PARAMS.has('soulTest')});   // NELLCALL: she comes when he calls
if(NEW.memories&&NEW.nellCall&&NEW.soulBoard&&G.open&&dungeon&&ZONE.map&&MEMORIES.some(m=>m.land===ZONE.map.id))G.memories=(await import('../memories/index.js')).createMemories(G.open,{land:ZONE.map.id,run:globalThis.tfRun,saveNow,openSouls:()=>GAME.openHub('souls'),test:PARAMS.has('memoryTest')});   // MEMORIES: what makes souls stronger, hidden or from bosses
if((NEW.soulDemo||NEW.evershore)&&!EDIT)(await import('../ui/controlsPage.js')).addControlsPage();   // CONTROLS: a page of its own in the pause menu
if(NEW.newScreens&&G.open)G.screens=(await import('../screens/fightScreen.js')).createFightScreen({G,st,O:G.open,heroBar:GAME.heroBar,toast,menuOpen});   // SCREENS
if(G.open)renderer.setOpaqueSort(drawOrder);   // SPEED: the ground last
if(NEW.soulBoard&&!EDIT&&!EDITING&&!LAB)G.soulBoard=await import('../soulBoard/bagPage.js').then(m=>m.createBagPage({G,saveNow,close:()=>toggleInv(false),test:PARAMS.has('soulTest')})).catch(failedPage);   // SOULBOARD: two souls and their memories, in the Bag
if(PARAMS.has('photo')&&!coop.on&&!EDIT&&!EDITING&&!LAB)G.photo=(await import('../photo/index.js')).createPhoto({...GAME,...WORLD,scene,camera,renderer,zone:ZONE.id});   // PHOTO: a flying camera for the owner's pictures, only with its own link (docs/PHOTO.md)
startGame();
if(NEW.keepDemo)G.keepDemo=(await import('../keepDemo/index.js')).createKeepDemo({game:{...GAME,sfxOf:sfx},zone:ZONE,params:PARAMS,covered:()=>coverUp()||titleHolds()});   // KEEPDEMO
heroOnIsland.at=player.position;   // ISLAND: so tall things can open a view on the hero

scene.traverse(o=>{if(o.isMesh&&o!==water&&!o.userData.ol&&!o.userData.painted)o.material=toonOf(o.material);});
// ================= loop =================
if(!G.hero)player.position.set(ZONE.playerStart[0],0,ZONE.playerStart[1]);
camera.position.set(0,17,21);
if(G.vale)camera.position.set(player.position.x,12.5,player.position.z+9.5); // OPENWORLD: start on the ferry
// REPORT ("Report a problem", js/ui/report.js): what only the game knows. No hero name, no address of the page (a password can be in it).
if(globalThis.tfErrors)tfErrors.canvas=renderer.domElement;   // the one picture whose end is the end (small stages let go of theirs on purpose)
reportFacts(()=>{const P=player.position,n=enemies.filter(e=>!e.dead).length,gl=renderer.getContext(),card=gl.getExtension('WEBGL_debug_renderer_info');return [
  ['Where',G.hero?`${ZONE.name}${NEW.demo?', demo':''} (${Math.round(P.x)}, ${Math.round(P.z)})`:'the title screen'],
  ...(G.hero?[['Hero',`${CLASSES[G.hero.cls||'warrior']?.name}, level ${st.lvl}, health ${Math.round(st.hp)} of ${Math.round(st.maxHp)}${st.dead?', down':''}`],['Enemies nearby',n+(G.boss?', fighting '+G.boss.def.name:'')]]:[]),
  ['Two players',coop.on?(coop.host?'yes, hosting':'yes, joined'):'no'],['Graphics',`${graphics.high?'High':'Low'}, ${card?gl.getParameter(card.UNMASKED_RENDERER_WEBGL):'unknown card'}`]];});
if(NEW.hoist&&!coop.on&&!EDIT)G.fame=(await import('../fame/watch.js')).createWatch({G});   // FAME: what he does is remembered, and towns talk about it
// FPS METER: F8 or ?fps (js/graphics/fpsMeter.js)
let meter=null;const meterOn=yes=>{try{localStorage.setItem('tf_fps',yes?'1':'0');}catch{/* storage blocked */}if(meter)meter.show(yes);else if(yes)import('../graphics/fpsMeter.js').then(m=>{meter=m.fpsMeter;meter.show(true);});};
addEventListener('keydown',e=>{if(e.code==='F8'&&!e.repeat){e.preventDefault();meterOn(!meter?.on);}});
if(NEW.sturdyShow)import('../looks/sturdyShow.js').then(m=>m.createSturdyShow({player,body:()=>heroModel.body}));   // STURDY: the key 9, before and after
{let was='0';try{was=localStorage.getItem('tf_fps');}catch{/* storage blocked */}if(PARAMS.has('fps')||was==='1')meterOn(true);}
// SCENE VIEWER (js/boss/viewer.js, test links only): one short step of only what a boss scene is made of, undrawn
function sceneStep(dt){G.t+=dt;G.vale?.update(dt,G.t,G.boss,G.bossBeaten);updBossSys(dt);updateEnemies(dt);fireFx.update(dt,G.t,enemies);bossScene.update(dt);tickFx(dt);
  heroModel.update(dt,{walking:false,speed:1,swing:0,spin:0});bossScene.hands();updateCamera(dt);lens.render(camera,dt,()=>visuals.render(camera,dt,()=>{}));driftMotes(dt*60);}
const tickFx=dt=>{for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.life-=dt;const k=1-f.life/f.max;f.upd(f,Math.min(k,1),dt);if(f.life<=0)dropFx(i);}};
const dropFx=i=>{const f=fx[i];scene.remove(f.mesh);f.mesh.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.material)o.material.dispose();if(o.geometry&&!o.isSprite&&!o.userData.shared)o.geometry.dispose();});fx.splice(i,1);};
G.filmKit={step:sceneStep,clearFx(){while(fx.length)dropFx(0);fireFx.clear();lens.drop();visuals.calm();},lens,scenes:bossScene.scenes,door:bossScene.door,hero:heroModel,player,brains:BRAINS,canvas:renderer.domElement,keepMotes};
// SPEED (switch `softBuild`, js/graphics/softBuild.js): effects are built beside the game. Automated browsers step the game by hand and want every picture whole, so there it is off (&soft = on)
const soft=NEW.softBuild&&(!navigator.webdriver||PARAMS.has('soft'))?softBuild(renderer,scene):null;globalThis.tfSoft=soft;
const again=()=>{soft.on=true;try{lens.render(camera,0,()=>visuals.render(camera,0,()=>composer.render()));}finally{soft.on=false;}};
// PHOTO: the picture key, everywhere. Nothing of it is loaded before it is pressed the first time (js/photo/shoot.js)
let shoot=null;addEventListener('keydown',e=>{if(e.code!==PICTURE_KEY||e.repeat||e.ctrlKey||e.altKey||e.metaKey||G.photo)return;e.preventDefault();const next=e.shiftKey;
  import('../photo/shoot.js').then(m=>{shoot??=m.createShoot({G,scene,camera,renderer,composer,lens,visuals,enemies,player,zone:ZONE.id.toLowerCase()});if(next){shoot.next();shoot.peek();}else shoot.ask();}).catch(err=>console.warn('photo',err));});
function frame(at,hidden){tick(hidden?0:G.photo?G.photo.at(at):at);/* SPEED: js/graphics/frameTime.js */lookAtHud();/* SPEED: js/game/hud.js */if(!coverUp())/* OPENCAM: behind the loading screen things are being built on purpose; that is no hiccup */meter?.begin();   // FPS METER
  if(coverWaits()){requestAnimationFrame(frame);return;}   // LOADING SCREEN: "Click to begin", the world stands still behind it
  if(G.film&&!hidden){const go=G.film.turn();if(go!=='step'){if(go==='draw'){lens.render(camera,0,()=>visuals.render(camera,0,()=>composer.render()));G.film.drawn();}requestAnimationFrame(frame);return;}}   // SCENE VIEWER: stopped = the picture stays as it is
  if(soft){soft.loading=coverUp()&&!!G.hero;if(!soft.loading)soft.takeMissed();
    else if(soft.busy()){requestAnimationFrame(frame);return;}   // SPEED: the browser is still building what the last picture needs
    else if(soft.takeMissed()){again();requestAnimationFrame(frame);return;}}   // SPEED: now it is all there: the same picture again, whole
  const dt=G.film?G.film.dt:Math.min(frameTime.dt,.05);   // CO-OP: hidden = this tab is in the background; the fight goes on, undrawn
  if((atlas?.isOpen()||G.soulBoard?.isOpen/* SOULBOARD: it covers the whole picture */)&&!coop.on){requestAnimationFrame(frame);return;} // MAP: freeze simulation and effects
  G.t+=dt;if(G.photo){if(!titleHolds()&&!coverUp()&&G.warm)G.photo.begin();G.photo.step();}   // PHOTO: the camera flies, also while the world is frozen
  if((titleHolds()||coverUp())&&G.hero)G.vale?.stream?.();   // ZONE TITLES: Bellwake's ground streams in behind the title
  if(titleTick(!!G.hero&&!!G.warm&&heroModel.ready&&(!G.vale||G.vale.covered()),menuOpen()))G.saveSoon=true;   // ZONE TITLES: leaves when all is built; the first visit is saved
  G.ambience?.update(dt);bossMusic(G.hero&&G.boss?.type||null);   // VALE SOUNDS · MUSIC: a boss with a song of his own (js/data/music.js)
  if(waterMenus.frame(renderer,dt)){if(G.toastT>0&&(G.toastT-=dt)<=0)$('toast').style.opacity=0;requestAnimationFrame(frame);return;}   // WATERMENUS: the water covers the world
  if(titleFrame(renderer,dt)){requestAnimationFrame(frame);return;}   // TITLESCENE: the title backdrop covers the world, so skip the game's frame
  if(G.running&&G.hero){G.hero.playTime=(G.hero.playTime||0)+dt;G.saveT-=dt;if(G.saveT<=0||G.saveSoon)saveNow();}
  const w=G.nell&&!coop.on?dt*G.nell.still(dt):dt;   // NELLCALL: her big wave lands and the fight stands still for a blink. w = the fight's seconds, dt = the picture's and the camera's
  if((coop.on?coop.live:G.running&&!st.dead&&!titleHolds()&&!(coverUp()&&(!G.vale||G.vale.stream||G.vale.covered())))&&G.warm){   // SPEED: nothing moves or spawns until the zone's models are here (js/game/warmFight.js) and the loading screen is gone. LAND: a land loads its ground in its own update, so that one runs behind the screen until the ground is there
    for(const k in st.cd)st.cd[k]=Math.max(0,st.cd[k]-w);st.buff=Math.max(0,st.buff-w);st.atkCd=Math.max(0,st.atkCd-w);st.potCd=Math.max(0,st.potCd-w);st.swing=Math.max(0,st.swing-w);
    if(!st.dead)st.hp=Math.min(st.maxHp,st.hp+w*st.regen*(1+bonus('healingReceived')+stones.stat('heal')+soulBonus('healing')+(st.healBonus||0)));   // STONES: Bloom · SOULS: healing · BALANCE: class healing
    // TRAVEL: town movement and abilities run normally, but never spawn enemies or bosses.
    if(!IS_TOWN){
    const alive=enemies.filter(e=>!e.dead).length;
    if(G.vale)G.vale.update(w,G.t,G.boss,G.bossBeaten);else // OPENWORLD: camps instead of waves
    if(dungeon){if(!coop.guest&&!G.photo)dungeon.update(w);dungeon.looks.update(w,G.t);}   // RUNS: rooms instead of the wave loop
    else if(horde)horde.update(w);   // HORDES: the test room instead of the endless waves
    else if(!LAB&&G.toSpawn===0&&alive===0&&!G.boss&&!G.bossBeaten){G.waveTimer-=w;if(G.waveTimer<=0){if(G.wave===BOSS_WAVE&&!G.bossBeaten)spawnBoss();else startWave();G.waveTimer=3;}}
    updBossSys(w);
    elites.update(w,G.t);rares.update(w,G.t);/* RARES: glow pulse, drop beams */souls.update(w,G.t);   // ELITES: glow, fire patches, hero slow · SOULS: orbs and powers (after the boss brains, before the hero moves)
    if(G.toSpawn>0){G.spawnTick-=w;if(G.spawnTick<=0){const s=SPAWNS[Math.floor(rng()*SPAWNS.length)];{const sp=safeSpot(s[0],s[1],1.5,1);makeEnemy(pickType(),sp[0],sp[1]);if(!rares.maybe(enemies[enemies.length-1]))elites.maybe(enemies[enemies.length-1]);}/* RARES: 1 in 100 first (?rare: all), then the elite roll */   // ELITES: 1 in 40 wave spawns (?elite: all)
   G.toSpawn--;G.spawnTick=.35;}}
    }
    if(!st.dead&&!G.photo)updateHero(w);
    if(coop.guest)coop.updateFoes(w);else if(!G.photo?.rests())updateEnemies(w);
    fireFx.update(w,G.t,enemies);   // FIRE
    tickStatuses(w);   // STATUS
    updateArrows(w);
    if(!st.dead&&!G.photo)updatePickups(w);
    // TRAVEL: collision-based arrival in the portal; paused while choosing.
    if(G.photo);else G.vale?.pollDoors(); // OPENWORLD: check the final position after movement and combat
    if(!G.photo&&(!coop.on||coop.gate&&IS_TOWN))travel.poll();   // TOGETHER IN TOWN: the portal asks both
  }
  if(coop.on)coop.update(dt);   // CO-OP: the friend, raising, messages
  bossScene.update(w);updateOffScreen(w);   // BOSS SCENES · FAIR FIGHTS: marks on the edge
  // fx
  atlas?.update(G.t); // MAP: sample after movement
  tickHits(w);   // HITFEEL
  engine.update(w);if(G.running&&!G.paused)minions.update(w);/* MINIONS */if(LAB)labTick();if(G.godMode&&!st.dead)st.hp=st.maxHp;
  tickFx(w);
  if(marker.material.opacity>0){marker.material.opacity=Math.max(0,marker.material.opacity-w*1.6);marker.scale.multiplyScalar(1+w*.8);}
  // camera
  folk?.update(dt,!!G.hero&&G.running&&!G.paused&&!menuOpen());   // SHOPS
  player.userData.dodging=!!st.dodge;   // for an aura that opens on a dodge
  looks.update(dt,!!G.hero||!!G.showcase,!!G.hero&&G.running&&!G.paused&&!menuOpen());   // LOOKS: worn aura, Class Master NPC
  townCalm();   // TOWNCALM
  heroModel.update(NEW.statusLooks&&G.running&&st.frozen>0&&status.has(HERO,'freeze')?0:w/* STATUS: stiff in the ice */,{walking:G.heroWalk&&G.running&&!st.dead,speed:1.15*(1+st.ms+bonus('moveSpeed')),swing:st.swing,spin:st.spin});
  if(NEW.dayThree)wearNecklace(heroModel.body,!!G.hero?.story?.done?.['dayThree.necklace']);   // DAYTHREE: he keeps it on, wherever he is
  G.steps?.update(G.running&&!G.paused?dt:0);   // FREESOUNDS
  quickDodge?.after(G.running&&!G.paused?w:0);   // DODGE: his body leans into it, after his own animation
  updateStatusLooks(G.running&&!G.paused?w:0);   // STATUS
  updateWarGlow(dt,coop.friend&&coop.friendBody?.());weaponLooks.update(dt,{weapon:bossScene.sheathed||heroModel.bare/* TOWNCALM */?null:st.eq.weapon,left:st.two&&!bossScene.sheathed&&!heroModel.bare?st.eq.left:null/* DUAL */,boost:st.spin>0,power:warWeapon()});   // STONEFX: on/off live as stones or weapons change
  G.opening?.update(dt);   // OPENING
  G.boatTrip?.update(dt);   // ISLAND: before the camera, which follows the hero on board
  bossScene.hands();updateCamera(dt);   // BOSS SCENES
  updateHeroMark(G.running&&!G.paused?dt:0);updateHeroShadow();   // HERO MARK: after the camera
  G.fame?.update(dt); // FAME
  G.favors.update(dt); // FAVORS: after the camera has moved, before the picture
  G.demo?.update(dt);G.demo?.frame(camera); // DEMO: people, quests, the talk's camera
  G.vale?.vista(camera);
  if(NEW.newOrren&&G.open&&bossScene.active&&!G.photo)bossScene.camera(0);   // THE NEW ORREN: vista() put the camera back behind the hero in the middle of a boss scene (js/openCamera settle), so the scene has the last word
  G.vale?.cull(camera); // OPENWORLD: draw only visible grove instances
  G.dangerMarks?.update(dt);   // MARKS: after the camera
  {const at=bossScene.focus||player.position;sun.position.set(at.x,0,at.z).addScaledVector(sunDir,70);sun.target.position.set(at.x,0,at.z);}
  updateSharpness();updateCrowd(dt);   // SPEED: lighter bodies and the lamps that matter, after the camera
  const warm=warmFight();if(warm){G.warm=true;sendOne();}   // SPEED: one drawn frame of everything a fight needs
  // GRAPHICS: continuous world time, including while the camera moves.
  breeze.value=G.t; actorLight(lookFor(ZONE),G.running);
  if(motes)motes.visible=graphics.high;
  updateWater();
  // TRAVEL: dynamically spawned victory portal uses the same animation kit.
  travel.tick(G.t);
  bossChest.update(dt,G.t,player.position,G.running);
  if(revealLater&&G.running&&!titleHolds()&&!menuOpen()&&!$('hatch').classList.contains('on'))revealTreasure();
  butterfly?.update(G.running?dt:0,player.position);G.flutter?.update(G.running&&!G.paused?dt:0);G.stories?.update(dt);G.select?.update(G.running&&!G.paused?dt:0);speakOn(dt,G.running&&!G.paused&&!menuOpen()&&!bossScene.active);   // BUTTERFLY + FLUTTER   // BOSSCHEST: glow, walk-up / click to open
  updateScenery();
  G.screens?.step(dt);updateHud(dt);
  petFollow.update(dt,!!G.hero&&!G.showcase&&!G.paused);
  bossScene.clean();   // THE NEW KEEP: a dying boss is alone in the picture
  G.keepDemo?.update(dt);   // KEEPDEMO
  if(G.open)depthPaint(scene,dt);   // SPEED
  const back=G.photo?.before();   // PHOTO
  if(soft)soft.on=!G.photo;
  try{
  if(!hidden)lens.render(camera,dt,()=>visuals.render(camera,dt,()=>composer.render()));   // GRAPHICS (this line stays as it is: the test bots look for it, tools/bots, tools/coop)
  }finally{if(soft)soft.on=false;}   // SPEED
  if(!hidden)waterMenus.after(renderer);   // WATERMENUS: it spreads over the game or goes back
  back?.();(G.photo?.shoot||shoot)?.after();   // PHOTO: the camera still stands where the picture was drawn from
  boneTidy(dt);
  if(!hidden)G.film?.drawn();   // SCENE VIEWER
  keepShaders();   // SPEED
  G.vale?.restore(camera);G.demo?.restore(camera);
  meter?.end();
  if(!hidden)requestAnimationFrame(frame);}
if(coop.on)coop.keepGoing(()=>frame(0,true));   // CO-OP
// LOADING SCREEN (js/ui/loading.js): it leaves when the hero, the zone, its models and its effects are here and drawn (or the title is),
// 10 s after the warm-up at most. Nothing in the world moves before that (coverUp above).
{const t0=performance.now(),sound=soundAllowed();let calm=0;
  const ask=!coop.on&&!EDIT&&getVolume()>0;fetchSounds();
  loadStep('game');requestAnimationFrame(frame);let first=true;
  (function lift(){
    const late=performance.now()-t0,share=G.hero?warmShare():0;if(!first)loadStep('warm',.35+.65*share);first=false;   // .35 = the first picture of the world is drawn, the longest single wait
    const wait=G.vale&&!G.vale.covered()&&late<(ZONE.land?30000:10000)/* LAND: a whole city to load */ // OPENWORLD: wait for the streamed landing
      ||(ZONE.ready||G.boatTrip)&&!(ZONE.ready||G.boatTrip.ready)()&&late<15000 // ISLAND: its models first
      ||G.opening?.waiting&&late<20000 // OPENING: its crab, its pool and its effects are drawn once
      ||!(EDIT||(G.hero?heroModel.ready&&G.warm&&waterMenus.warm(renderer,ZONE.id)!==false:!G.showcase&&titleShown()&&waterMenus.shown())||late>(G.warm||!G.hero?30000:WAIT+1000));
    if(wait||++calm<2){requestAnimationFrame(lift);return;}   // one quiet picture more, so the last things are on the graphics card
    sound.then(v=>finish({sound:v,ask}));})();}
