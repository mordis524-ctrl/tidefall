import {TREASURE as t} from './data/treasure.js';
import {rollEggs} from './pets/eggs.js';
import {giveStone} from './stones/stoneRules.js';
import {stoneItem} from './data/tidestones.js';
import {chestGold} from './scaling.js';   // SCALING: boss treasure gold follows the boss's level and tier

export function claimOverflow(h,bag){
  const extras=h.overflow??=[];
  bag.push(...extras.splice(0,Math.max(0,t.bagSize-bag.length)));
}
// event = {zone, zoneName, enemy, level, tier}: level and tier = the boss's (js/scaling.js chestGold).
// stones = [{stone, rank}] (1-2 Tidestones per boss): they go straight into the hero's stone pouch and show as treasure cards.
export function award(h,run,event,gear,first,random=Math.random,stones=[]){
  if(h.treasure?.id===run.id&&h.treasure.enemy===event.enemy)return null;   // two bosses in one dungeon: each has his own treasure (what the first one left unopened is in h.overflow already)
  const gold=chestGold(Array.from({length:t.goldRolls},()=>t.min+Math.floor(random()*(t.max-t.min))).reduce((a,b)=>a+b,0),event.level,event.tier);   // SCALING: x boss level and tier
  const sigils=run.test?0:(first?t.first:t.repeat)+(run.died?0:t.flawless);
  h.currency.bossSigils+=sigils;
  h.gold+=gold;
  (h.overflow??=[]).push(...gear);
  for(const s of stones)giveStone(h,s);
  const eggs=rollEggs(h,{...event,kind:'spin'},random);
  h.treasure={id:run.id,enemy:event.enemy,zone:event.zone,zoneName:event.zoneName,gold:run.gold+gold,sigils,
    items:[...gear,...stones.map(s=>stoneItem(s.stone,s.rank))].sort((a,b)=>t.order.indexOf(a.rar)-t.order.indexOf(b.rar)),eggs};
  return h.treasure;
}
