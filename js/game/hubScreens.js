// The inventory hub tabs: skills, pets, souls, minions.
import { NEW } from '../data/newLooks.js';   // KEEPDEMO
import { $ } from '../core.js';
import { GLASS } from '../hud/glassTide.js';
import { minionPads } from '../hud/glassBag.js';
import { sfx } from '../audio.js';
import { createPetUi } from '../pets/petUi.js';
import { equip, petState } from '../pets/eggs.js';
import { createSoulUi } from '../souls/soulUi.js';
import { altarHint, refreshBonuses } from '../souls/soulState.js';
import { loadout, refund, slotsFor, syncSkills } from '../skills.js';
import { renderTree } from '../skillTreeUi.js';
import { learn as learnNode, takeBack as takeBackNode } from '../skillTree.js';
import { keyLabel } from '../controls/scheme.js';
import { createHub } from '../hub.js';
import { G, IS_TOWN, heroSnapshot, hideTip, inv, looks, minions, recalc, recalcStats, renderInv, saveNow, setActivePet, 
  setBarIcons, showSheetStage, st, stage, toast, toggleInv } from './index.js';

// SKILLTREE (Dec 20): the Skills tab is the Crystal Tree (js/skillTreeUi.js; rules js/skillTree.js). Learning works anywhere,
// taking back is free in town. Passives change stats, so stats are worked out again after every change.
export function showSkills(){
  heroSnapshot();syncSkills(G.hero);
  renderTree($('skillBody'),G.hero,{town:IS_TOWN,slots:slotsFor(G.hero),sfx,act:(op,node)=>{
    const sl=slotsFor(G.hero),ok=op==='learn'?(syncSkills(G.hero),learnNode(G.hero,sl,node,IS_TOWN)):op==='back'?takeBackNode(G.hero,sl,node,IS_TOWN):op==='backAll'?refund(G.hero,IS_TOWN):false;
    if(!ok)return false;
    sfx(op==='learn'?(node.kind==='apex'?'lootRare':'loot'):'swing');
    syncSkills(G.hero);G.kit=loadout(G.hero);setBarIcons();recalcStats();saveNow();showSkills();return true;
  }});
}
export const petUi=createPetUi({damage:()=>st.dmg,preview(pet,happy){
  if(inv.classList.contains('open')){showSheetStage();stage.preview(pet,happy);if(pet?.id===G.hero.pets.active)setActivePet(pet.id);return;}   // HUB: on the Pets tab the pet stands alone in the hero window
  stage.show({dom:$('pets'),avoid:$('pets').querySelector('.panel')});stage.preview(pet,happy);if(pet?.id===G.hero.pets.active)setActivePet(pet.id);
},getHero:()=>G.hero,equipPet(id){if(!G.hero)return;equip(G.hero,id);setActivePet(petState(G.hero).active);G.saveSoon=true;},save:()=>{saveNow();},setPaused:p=>{G.paused=p;G.running=!p&&!!G.hero;},toast:t=>toast(t)});
// SOULS: the Soul Altar / Spirit Medium / Soul Codex screen (Pause menu: Souls). Swaps, ranks and trades only in town.
export const soulUi=createSoulUi({getHero:()=>G.hero,inTown:()=>IS_TOWN,toast:t=>toast(t),save:()=>{saveNow();},
  changed:()=>{refreshBonuses(G.hero);recalc();renderInv();soulDot();}});
export function soulDot(){G.hub?.alert('souls',!G.soulBoard/* SOULBOARD: no altar there */&&IS_TOWN&&!!G.hero&&altarHint(G.hero));}   // SOULS: dot on the Souls tab in town while a soul waits for the altar
// HUB (Dec 20): the Bag screen is the inventory hub. Tabs: Bag, Skills, Souls, Pets, Minions, Looks (js/hub.js).
// The old screens are moved into it while their tab is open; the hero window stays on the left for every tab.
export const HUB_KEYS=NEW.keepDemo?{i:'bag'}/* KEEPDEMO */:{i:'bag',k:'skills',o:'souls',p:'pets'};
G.hub=createHub({inv,pages:{
  skills:{screen:'skills',open:showSkills},
  get souls(){return G.soulBoard?{screen:'soulBoardPage',open:()=>G.soulBoard.open()}/* SOULBOARD */:{screen:'souls',open:()=>soulUi.open()};},
  pets:{screen:'pets',open:()=>petUi.render()},
  minions:{screen:'minionsPage',open:renderMinionPage},
  looks:{screen:'wardrobe',open:()=>looks.wardrobe(G.hero,$('wardrobeBody'),()=>{saveNow();})},
},onTab(id){if(id!=='pets')stage.preview(null);hideTip();if(id==='bag')renderInv();
  if(inv.classList.contains('open'))requestAnimationFrame(()=>{if(G.hub.tab==='skills'||G.hub.tab==='souls'&&G.soulBoard/* SOULBOARD */)stage.hide();else showSheetStage();});}});   // the hero window moves when the right page changes width; the Skills tab is full screen (no hero window)
export function openHub(tab){if(!inv.classList.contains('open'))toggleInv(true);if(inv.classList.contains('open'))G.hub.select(tab);}
export function hubKey(tab){if(!inv.classList.contains('open'))openHub(tab);else if(G.hub.tab===tab)toggleInv(false);else G.hub.select(tab);}
// Minions tab: who is up right now and how many the hero can raise (living list from js/minions/minionRules.js)
function renderMinionPage(){const box=$('minionsBody');if(!box||!G.hero)return;
  const k=G.kit||{},key=Object.keys(k).find(x=>k[x]?.effect==='raiseMinions'),army=Object.keys(k).find(x=>k[x]?.effect==='armyOfDead'),up=minions.rules.living();
  const head=key?`<p class="mnHead"><b>${up.filter(m=>m.group==='q').length} of ${k[key].maxMinions??'?'}</b> skeletons raised<br><kbd>${keyLabel(key)}</kbd> raises more${army?`, <kbd>${keyLabel(army)}</kbd> calls the Army of the Dead`:''}</p>`
    :`<p class="mnHead">Your class has no minions yet. The Necromancer line raises the dead.</p>`;
  const rows=up.map(m=>`<li><span class="mnName">${m.def.name}${m.rank?` <i>Rank ${m.rank+1}</i>`:''}</span><span class="mnBar"><span style="width:${Math.round(100*m.hp/m.max)}%"></span></span><span class="mnHp">${Math.ceil(m.hp)} / ${Math.round(m.max)}</span>${m.life!=null?`<span class="mnLife">${Math.ceil(m.life)}s</span>`:''}</li>`).join('');
  clearTimeout(renderMinionPage.t);if(G.hub?.tab==='minions'&&inv.classList.contains('open'))renderMinionPage.t=setTimeout(renderMinionPage,500);   // live health while the tab is open
  if(GLASS&&key){box.innerHTML=head+minionPads(up,k[key].maxMinions??3);return;}
  box.innerHTML=head+(rows?`<ul class="mnList">${rows}</ul>`:key?'<p class="mnNone">None raised right now.'+(IS_TOWN?' Minions rest while you are in town.':'')+'</p>':'');}
