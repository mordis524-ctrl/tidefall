// One frame of coins, loot being walked to, and potions.
import { $, scene } from '../core.js';
import { sfx } from '../audio.js';
import { bonus } from '../pets/petBonuses.js';
import { soulBonus } from '../souls/soulState.js';
import { G, coins, gLoot, num, pickUp, player, pots, st, stones, updPots } from './index.js';

// Coins fly to the hero, picked gear is collected on arrival, potions on touch.
const LONG=240,FAR=70;let look=0;   // SPEED, long play: in a big open land, coins and potions that have been lying around for four minutes and are far behind him go away, or they pile up all evening
function sweep(dt){if((look-=dt)>0)return;look=3;const pp=player.position;for(const [L,m] of [[coins,c=>c.m],[pots,q=>q.g]])for(let i=L.length-1;i>=0;i--){const o=m(L[i]);if(L[i].t>LONG&&Math.hypot(o.position.x-pp.x,o.position.z-pp.z)>FAR){scene.remove(o);L.splice(i,1);}}}
export function updatePickups(dt){const pp=player.position;if(G.vale)sweep(dt);
  for(let i=coins.length-1;i>=0;i--){const c=coins[i];c.t+=dt;c.m.rotation.z+=dt*5;
    if(c.vy>-9&&c.m.position.y>.35){c.vy-=12*dt;c.m.position.y=Math.max(.35,c.m.position.y+c.vy*dt);}
    const d=c.m.position.distanceTo(pp);if(d<4&&c.t>.4)c.m.position.lerp(pp,Math.min(1,dt*8));
    if(d<.8&&c.t>.4){const gv=Math.round(c.v*(1+bonus('goldGain')+stones.stat('gold')+soulBonus('gold')));/* STONES + SOULS: gold */sfx('coinNew|coin');if(!G.bossBeaten)G.run.gold+=gv;st.gold+=gv;$('gold').textContent=st.gold+' gold';num('+'+gv,c.m.position,'gold');scene.remove(c.m);coins.splice(i,1);}}
  if(st.pick){if(!gLoot.includes(st.pick))st.pick=null;else if(Math.hypot(st.pick.g.position.x-pp.x,st.pick.g.position.z-pp.z)<1.5)pickUp(st.pick);}
  for(let i=pots.length-1;i>=0;i--){const q=pots[i];q.t+=dt;q.g.rotation.y+=dt*2;q.g.position.y=.5+Math.sin(G.t*3+i)*.08;
    if(q.t>.4&&st.pots<5&&q.g.position.distanceTo(pp)<1.1){sfx('itemNew|pickup');st.pots++;updPots();num('+1 potion',q.g.position,'heal');scene.remove(q.g);pots.splice(i,1);}}
}
