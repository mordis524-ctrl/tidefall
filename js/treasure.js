import {TREASURE as t} from './data/treasure.js';
import {rollEggs} from './pets/eggs.js';

export function claimOverflow(h,bag){
  const extras=h.overflow??=[];
  bag.push(...extras.splice(0,Math.max(0,t.bagSize-bag.length)));
}
export function award(h,run,event,gear,first,random=Math.random){
  if(h.treasure?.id===run.id)return null;
  const gold=Array.from({length:t.goldRolls},()=>t.min+Math.floor(random()*(t.max-t.min))).reduce((a,b)=>a+b,0);
  const sigils=run.test?0:(first?t.first:t.repeat)+(run.died?0:t.flawless);
  h.currency.bossSigils+=sigils;
  h.gold+=gold;
  (h.overflow??=[]).push(...gear);
  claimOverflow(h,h.inv);
  const eggs=rollEggs(h,{...event,kind:'spin'},random);
  h.treasure={id:run.id,enemy:event.enemy,zone:event.zone,zoneName:event.zoneName,gold:run.gold+gold,sigils,
    items:[...run.items,...gear].sort((a,b)=>t.order.indexOf(a.rar)-t.order.indexOf(b.rar)),eggs};
  return h.treasure;
}
