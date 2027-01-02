// The Bag window, the hero window in it, the boss treasure reveal, the boss chest and the blue butterfly.
import { BAG_FACING } from '../data/newScreens.js';   // SCREENS
import { GLASS } from '../hud/glassTide.js';
import { POND } from '../data/glassTide.js';
import { TOWN_ID } from '../travel.js';
import { menuOpen } from '../menus.js';
import { createBossChest } from '../bossChest.js';
import { createBlueButterfly } from '../secrets/blueButterfly.js';
import { $, R, scene } from '../core.js';
import { cycleVolume, sfx, volumeIcon, volumeLabel } from '../audio.js';
import { icon } from '../ui/icons.js';
import { bonus } from '../pets/petBonuses.js';
import { soulBonus } from '../souls/soulState.js';
import { EDIT, ZONE, collide, groundY, walkable } from '../world.js';
import { gearStats } from '../equip.js';
import { createBag } from '../stones/bagUi.js';
import { claimOverflow } from '../treasure.js';
import { openTreasure, wallet } from '../treasureUi.js';
import { coop } from '../coop/state.js';   // CO-OP
import { ENEMIES } from '../data/enemies.js';
import { CLASSES } from '../data/classes.js';
import { WEAPONS } from '../weapons.js';   // SCREENS
import { NEW, LOW_ROOM } from '../data/newLooks.js';
import { lowered } from '../looks/stand.js';   // LOWBLADE
import { G, IS_TOWN, banner, heroModel, bossType, burst, dropItem, player, recalc, ringFx, saveNow, soulDot, st, stage, toast, travel } from './index.js';

// STONES: the Bag (character sheet + weapon sockets + stone pouch + Stonewords book) lives in js/stones/bagUi.js.
export const inv=$('inv');
   // HUB: set up below (createHub)
// STATS: the real numbers from the last recalc, for the Bag's stats panel (js/stats/statsPanel.js splits them by source)
function statsInfo(){return {st,hero:G.hero,gear:G.hero?gearStats(G.hero,st.eq):{},pet:bonus,soul:soulBonus};}
export const bag=createBag({st,hero:()=>G.hero,recalc,toast,sfx,banner,wallet,stats:statsInfo,saveSoon:()=>{G.saveSoon=true;},drops:()=>IS_TOWN||G.vale?null:{boss:bossType(),name:ENEMIES[bossType()]?.name,kinds:CLASSES[G.hero?.cls||'warrior']?.weapons},/* LOOT TABLE */   // STATS: stats
  drop:it=>dropItem(it,player.position.x+R(-1,1),player.position.z+R(-1,1))});
export const fresh=bag.fresh,renderInv=bag.render,showTip=bag.showTip,hideTip=bag.hideTip,settleGear=bag.settleGear;
export function toggleInv(force){const o=force??!inv.classList.contains('open');if(o===inv.classList.contains('open')||(o&&(!G.running||st.dead)))return;
  inv.classList.toggle('open',o);G.paused=o;G.running=!o&&!!G.hero&&!st.dead;
  if(o){G.held=false;showSheetStage();soulDot();}else{stage.hide();G.hub?.reset();}hideTip();if(!o)bag.close3d();/* 3D ITEM: freed with the Bag */if(o&&GLASS)G.hub?.show('minions',Object.values(G.kit||{}).some(k=>k?.effect==='raiseMinions'));   // GLASS TIDE: only for a class that raises minions
  if(o){settleGear();renderInv();inv.scrollTop=0;}}
export function showSheetStage(){cutHeroWindow();stage.show({dom:$('heroWin'),frame:$('heroWin'),isolate:true,facing:GLASS&&G.hub&&!['bag','pets'].includes(G.hub.tab)?POND.aside:NEW.newScreens&&G.hub?.tab!=='pets'?BAG_FACING:0/* SCREENS: turned a little, so the weapon in his hand stays in the picture */,whole:NEW.newScreens&&G.hub?.tab==='bag'?()=>(WEAPONS[heroModel.weaponId]?.length||1)+(lowered(heroModel.weaponId,heroModel.modelKey)?LOW_ROOM:0)/* LOWBLADE */:null,petOnly:G.hub?.tab==='pets'});}   // PETS TAB (Dec 20, owner): the pet alone, close up   // clean stage: only the hero (owner pick A, Dec 20)
// The hero window is a hole in the paper: a CSS mask on the page, sized from the window's own layout (offsets ignore the unfold animation).
function cutHeroWindow(){const sh=inv.querySelector('.sheet'),w=$('heroWin');if(!sh||!w||!inv.classList.contains('open'))return;
  let x=0,y=0;for(let e=w;e&&e!==sh;e=e.offsetParent){x+=e.offsetLeft;y+=e.offsetTop;}
  const sb=parseFloat(getComputedStyle(sh).borderLeftWidth)||0,wb=parseFloat(getComputedStyle(w).borderLeftWidth)||0;
  sh.style.setProperty('--hx',(x+sb+wb)+'px');sh.style.setProperty('--hy',(y+sb+wb)+'px');
  sh.style.setProperty('--hw',(w.offsetWidth-2*wb)+'px');sh.style.setProperty('--hh',(w.offsetHeight-2*wb)+'px');}
addEventListener('resize',cutHeroWindow);
export let revealLater=false;
export function revealTreasure(){
  if(!G.hero?.treasure)return;
  if(menuOpen()||$('hatch').classList.contains('on')||(!G.running&&!inv.classList.contains('open'))){revealLater=true;return;}   // BOSSCHEST: a menu or hatch screen is up; reveal once it closes
  revealLater=false;
  if(G.hero.treasure.seen&&!G.hero.overflow.length){$('treasureBtn').hidden=true;toast('Everything is already in your Bag');renderInv();return;}   // nothing left to pick up
  toggleInv(true);stage.hide();bag.close3d();$('treasureBtn').hidden=true;   // the reveal plays over the dimmed world, not the Bag close-up
  const collect=()=>{const n=G.hero.overflow.length,before=new Set(st.inv);claimOverflow(G.hero,st.inv);const left=G.hero.overflow.length,got=n-left;
    for(const it of st.inv)if(!before.has(it)){fresh.add(it);if(coop.on)coop.found(it);}
    setTimeout(()=>{fresh.clear();if(inv.classList.contains('open'))renderInv();},6000);
    toast(!n?'Everything is already in your bag':left?got+' added to your Bag. Bag is full: '+left+' still waiting. Free some space, then press Treasure waiting':got+' item'+(got===1?'':'s')+' added to your Bag');
    renderInv();if(inv.classList.contains('open'))showSheetStage();saveNow();};
  openTreasure(G.hero,collect,()=>{collect();
    toggleInv(false);saveNow();if(!IS_TOWN&&!coop.on)travel.go(TOWN_ID);
  });
  saveNow();
}
$('treasureBtn').onclick=$('pastTreasure').onclick=revealTreasure;
// BOSSCHEST: the chest a boss leaves (js/bossChest.js); opening it plays the treasure reveal
// BUTTERFLY: always somewhere quiet in town, sometimes in a combat zone (?butterfly forces one). It does nothing yet:
// clicking it only startles it; touched() is the hook for the secret the owner will decide later.
export const butterfly=EDIT||NEW.butterflyFriend/* FLUTTER: it comes along, so nobody else sits in town */||ZONE.id==='homeIsland'/* the island's story has a butterfly of its own: Blue, or the guide of the crab fight. Never two */?null:createBlueButterfly({scene,groundY,walkable,zone:ZONE,isTown:IS_TOWN,hooks:{touched(){}}});
globalThis.tfButterfly=butterfly;
export const bossChest=createBossChest({scene,groundY,burst,ringFx,sfx,walkable,collide,onOpen:()=>revealTreasure()});
globalThis.tfBossChest=bossChest;   // for automated checks
$('bagBtn').addEventListener('click',()=>toggleInv());
export const sndLabel=()=>{$('sndBtn').innerHTML=icon(volumeIcon())+volumeLabel();};
sndLabel();
$('sndBtn').addEventListener('click',()=>{cycleVolume();sndLabel();});
$('invX').innerHTML=icon('close',{cls:'inherit'});
$('invX').addEventListener('click',()=>toggleInv(false));
