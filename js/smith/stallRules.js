// THE STALLS OF A LAND: rules only, no screen (goods: js/data/stalls.js). Small things for a little gold; they never make a hero stronger.
// Saved on the hero: h.stalls = { bet: { lemon: 3 } }, how many of each he has had. Checked by tools/check-shops.mjs.
import {STALLS} from '../data/stalls.js';
import {know} from '../story/facts.js';

export const had=(h,who,id)=>h.stalls?.[who]?.[id]||0;
export const goodsOf=(h,who,now={})=>(STALLS[who]?.goods||[]).filter(g=>know(h,g.when,now)&&(!g.needs||had(h,who,g.needs)));
export function buy(h,who,id,now={}){
  const g=goodsOf(h,who,now).find(x=>x.id===id);if(!g)return {error:'That isn’t for sale'};
  const n=had(h,who,id);if(g.once&&n)return {error:'There was only one'};
  if((h.gold||0)<g.price)return {error:`You need ${g.price} gold`};
  h.gold-=g.price;((h.stalls??={})[who]??={})[id]=n+1;return {good:g,text:g.after[n%g.after.length]};
}
// Something new on the counter? A short text that changes when the goods do. Same marks as the town's shops (h.shopSeen, smithRules.js).
export const stallNews=(h,who,now)=>goodsOf(h,who,now).map(g=>g.id).join();
export const newOnStall=(h,who,now)=>{const n=stallNews(h,who,now);return !!n&&h.shopSeen?.['stall.'+who]!==n;};
export const sawStall=(h,who,now)=>{(h.shopSeen??={})['stall.'+who]=stallNews(h,who,now);};
