// THE BLACKSMITH AND THE GAMBLER'S TABLE: rules only, no screen. Every function changes the hero and returns what happened, or { error }.
// Pure (pass the rng), so the host of a co-op game could run them. Prices: js/data/smith.js. hero.scrap = scrap in the purse.
import {SMITH,DEEDS} from '../data/smith.js';
import {NAMED,RAR} from '../data/items.js';
import {GAMBLER} from '../data/gambler.js';
import {rollTidestone} from '../data/tidestones.js';
import {makeWeapon} from '../stones/weaponDrops.js';
import {giveStone,moveStones} from '../stones/stoneRules.js';
import {weighted} from '../stones/gambler.js';

export const orangeId=it=>Object.keys(NAMED).find(k=>NAMED[k].name===it?.name)||null;
// ---- break down ----
export const scrapFor=it=>it?.slot==='weapon'?SMITH.scrap[it.rar]||0:0;
export function breakDown(h,items){
  let scrap=0,n=0;
  for(const it of items){const i=h.inv.indexOf(it);if(i<0||it.kept||!scrapFor(it))continue;h.inv.splice(i,1);moveStones(h,it,null);scrap+=scrapFor(it);n++;}
  h.scrap=(h.scrap||0)+scrap;return {scrap,n};
}
export const spares=(h,colors=['common','magic'])=>h.inv.filter(it=>it?.slot==='weapon'&&!it.kept&&!it.power&&colors.includes(it.rar));
// ---- raise a weapon to your level, one level at a time ----
const at=lv=>4+1.5*lv;   // WEAPON.damage in js/data/items.js: base + per level
export function raisePrice(it,levels=1){const from=it.ilvl||1;let scrap=0,gold=0;for(let i=0;i<levels;i++){scrap+=SMITH.raise[it.rar]||1;gold+=Math.round(SMITH.gold*(1+(from+i)*.35));}return {scrap,gold};}
export function raise(h,it,levels=1){
  const from=it.ilvl||1,n=Math.min(levels,h.lvl-from);if(n<=0)return {error:'It is already at your level'};
  const p=raisePrice(it,n);if((h.scrap||0)<p.scrap)return {error:`You need ${p.scrap} scrap`};if((h.gold||0)<p.gold)return {error:`You need ${p.gold} gold`};
  const old=it.stats.dmg;h.scrap-=p.scrap;h.gold-=p.gold;it.ilvl=from+n;it.stats={...it.stats,dmg:Math.max(old+1,Math.round(old*at(it.ilvl)/at(from)))};
  return {from:old,to:it.stats.dmg,level:it.ilvl};
}
// ---- wake an orange ----
export const deedOf=it=>it?.power&&DEEDS[it.id||orangeId(it)]||null;
// After a won boss: did the weapon in his hand get what it wanted? True the moment it does.
export function deedDone(it,facts){const d=deedOf(it);if(!d||it.awake||it.deed||!d.done(facts))return false;it.deed=true;return true;}
export function wake(h,it){if(!it?.deed||it.awake)return {error:'It is still asleep'};it.awake=true;delete it.deed;it.powerText=deedOf(it).better+' It is awake.';return {ok:true};}
// ---- move a power: the orange is gone, its power lives on in another weapon ----
export function canMove(from,to){return !!from?.power&&!!from.awake&&!!to&&to!==from&&!to.power&&to.rar!=='named';}
export function movePower(h,from,to){
  if(!canMove(from,to))return {error:'Only an awake power can move, and only to a weapon without one'};
  const i=h.inv.indexOf(from);if(i<0)return {error:'Take it out of your hand first'};
  h.inv.splice(i,1);moveStones(h,from,null);
  Object.assign(to,{power:from.power,powerName:from.powerName,powerText:from.powerText,awake:true,powerOf:from.name});return {ok:true};
}
// ---- the Gambler: three cards, all rolled before you choose, so every card is honest. They stay on the table until you pick. ----
export function deal(h,what,rng=Math.random,{kinds,level=h.lvl||1}={}){
  const g=h.gambler??={misses:0};if(g.table)return {error:'Pick one of the three first'};
  const cost=GAMBLER.costBySlot[what];if(!cost)return {error:'Weapons and Tidestones only'};
  if((h.currency?.bossSigils||0)<cost)return {error:`You need ${cost} Boss Sigils`};
  h.currency.bossSigils-=cost;
  const row=GAMBLER.odds.find(o=>(g.misses||0)>=o.misses)||GAMBLER.odds.at(-1);
  g.table={what,cards:[0,1,2].map(()=>what==='stone'
    ?rollTidestone(rng,{rank:+weighted(rng,Object.fromEntries(GAMBLER.stoneRanks.map((w,i)=>[i+1,w])))})
    :makeWeapon(rng,{rar:weighted(rng,row.weights),kinds,level}))};
  return {table:g.table};
}
export function pick(h,i){
  const g=h.gambler,t=g?.table,card=t?.cards[i];if(!card)return {error:'No cards on the table'};
  delete g.table;
  if(t.what==='stone')giveStone(h,card);
  else{(h.overflow??=[]).push(card);g.misses=GAMBLER.rarityOrder.indexOf(card.rar)>=GAMBLER.rarityOrder.indexOf(GAMBLER.pity.minimum)?0:(g.misses||0)+1;}
  return {card,others:t.cards.filter((_,k)=>k!==i),what:t.what};
}
// ---- is there something new for you here? A short text that changes when the news does; '' = nothing ----
export const NEWS={
  smith(h){const all=[h.eq?.weapon,...(h.inv||[])];if(all.some(w=>w?.deed&&!w.awake))return 'wake';const w=h.eq?.weapon;
    if(w&&h.lvl>(w.ilvl||1)){const p=raisePrice(w);if((h.scrap||0)>=p.scrap&&h.gold>=p.gold)return 'raise'+h.lvl;}
    return spares(h).length>=6?'spares':'';},
  gambler(h){return h.gambler?.table?'table':(h.currency?.bossSigils||0)>=Math.min(...Object.values(GAMBLER.costBySlot))?'sigils'+h.bossKills:'';}
};
export const hasNews=(h,id)=>{const n=NEWS[id]?.(h);return !!n&&h.shopSeen?.[id]!==n;};
export const sawNews=(h,id)=>{(h.shopSeen??={})[id]=NEWS[id]?.(h)||'';};
export const colorOf=it=>RAR[it.rar]?.c||'#fff';
