import {petAction} from './petCombat.js';
import {activePet} from './petProgress.js';
import {bonus} from './petBonuses.js';

export function updateCompanion(state,hero,dt,stats,pos,enemies,coins,hit,flash,num){
  const pet=activePet(hero);
  if(!pet)return;
  const ready=!(state.cooldown>dt);
  const foes=ready?enemies.filter(e=>!e.dead&&!e.calm&&e.spawn>=1).map(e=>({e,distance:e.g.position.distanceTo(pos)})):[];
  const drops=ready?coins.map(c=>({c,distance:c.m.position.distanceTo(pos)})):[];
  const action=petAction(state,pet,dt,stats,foes,drops);
  if(!action)return;
  const {targets,effect,amount}=action;
  const target=effect==='damage'?targets[0].e.g.position:pos;
  flash(target,effect);
  if(effect==='damage')hit(targets[0].e,amount,null,0,0,true);
  if(effect==='heal'){
    const heal=Math.min(stats.maxHp-stats.hp,Math.round(amount*(1+bonus('healingReceived'))));
    stats.hp+=heal;num('+'+Math.ceil(heal),pos);
  }
  if(effect==='shield')num('Ward +'+amount,pos);
  if(effect==='collectGold')for(const {c} of targets)c.m.position.copy(pos);
}
