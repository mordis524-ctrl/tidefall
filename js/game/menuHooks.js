// What the title, pause and settings menus may ask the game to do.
import { TOWN_ID } from '../travel.js';
import { closeMenus, initMenus } from '../menus.js';
import { $ } from '../core.js';
import { ZONE, groundY } from '../world.js';
import { renderStonecutter } from '../stones/stoneUi.js';
import { loadout } from '../skills.js';
import { coop } from '../coop/state.js';   // CO-OP
import { scalingState } from '../scaling.js';   // STORY
import { G, IS_TOWN, TIER, applyLook, bag, clearRun, heroSnapshot, looks, openHub, petUi, playSaved, player, recalc, saveNow, 
  setBarIcons, showShop, showSkills, showTip, sndLabel, soulUi, st, stage, toast, travel } from './index.js';

initMenus({
  hero:()=>G.hero,   // STORIES
  openHub,   // HUB: pause menu Skills / Pets / Souls / Wardrobe open the hub on that tab
  souls:()=>soulUi.open(),   // SOULS: Pause menu > Souls
  play:playSaved,
  canReturnTown:()=>!IS_TOWN&&(!coop.on||coop.demo),   // DEMO: with a friend you may go home too
  returnTown:()=>coop.on?coop.leave():travel.go(TOWN_ID),
  keep:saveNow,   // EVERSHORE
  quit(){if(coop.on){coop.leave(true);return;}saveNow();clearRun();G.running=false;G.paused=false;G.hero=null;},
  // STORY: what the pause menu shows. The friend sees the host's choice and can't change it
  difficulty(){const h=G.hero;if(!h)return null;const s=scalingState(h),name=coop.friend?.name||coop.friendName||'Your friend';
    if(coop.guest)return {hero:h,now:TIER(),locked:name+' is hosting, so their choice counts for you both.'};
    if(!IS_TOWN)return {hero:h,now:TIER(),locked:coop.on?'Your choice counts for you both.':'You can change it in town.'};
    return {hero:h,now:s.tier,pick(id){s.tier=id;saveNow();coop.tierChanged?.();},locked:coop.on?'Your choice counts for you both.':''};},
  setPaused(p){G.paused=p;G.running=!p&&!!G.hero;if(p)saveNow();},
  openEditor(fresh){saveNow();const z=ZONE.id||'';location.href=(z.startsWith('my')?'?edit='+z:'?edit&zone='+(z||'drownedKeep'))+(fresh?'&new':'');},
  preview(look){G.showcase=look;for(const c of player.children)if(c.userData.keep)c.visible=!look;   // no ground ring on the character screen
   
    if(look){applyLook(look);const [x,z]=ZONE.playerStart;player.position.set(x,groundY(x,z),z);stage.show({dom:$('create'),avoid:$('create').querySelector('.panel'),exposure:IS_TOWN?.78:.95});}
    else stage.hide();},
  stonecutter(){renderStonecutter($('stoneBody'),{...bag.ctx,changed(){bag.ctx.changed();saveNow();},weaponTip:(w,e)=>showTip(w,e,false)});},   // STONES: town service
  shop(id){showShop(id);if(id==='stonecutter')this.stonecutter();},   // SHOPS
  skills(){stage.show({dom:$('skills'),avoid:$('skills').querySelector('.panel')});showSkills();},
  wardrobe(){stage.show({dom:$('wardrobe'),avoid:$('wardrobe').querySelector('.panel')});looks.wardrobe(G.hero,$('wardrobeBody'),()=>{saveNow();});},   // LOOKS: Wardrobe (dye, aura)
  classMaster(){heroSnapshot();   // LOOKS: Class Master (branch pick, evolution)
    looks.openMaster(G.hero,{box:$('classMasterBody'),town:IS_TOWN,close:closeMenus,committed(){recalc();/* BALANCE: branch/evolution stats */st.gold=G.hero.gold;$('gold').textContent=st.gold+' gold';G.kit=loadout(G.hero);setBarIcons();saveNow();}});
    stage.show({dom:$('classMaster'),frame:$('cmFrame'),facing:0,exposure:IS_TOWN?.8:.95});},
  renderPets:()=>petUi.render(),
  toast,
  volumeChanged(){sndLabel();},
});
addEventListener('beforeunload',saveNow);
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNow();});
