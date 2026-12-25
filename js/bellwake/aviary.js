import {clues,watch,warden} from '../data/larkglassWatch.js';
import {court,lacquer as p} from '../data/larkglass.js';
import {dist} from '../zones/bellwake.js';
import {resident} from './residents.js';
import {sculpture} from './carve.js';
import {named,retire} from './foes.js';
import {clockFight} from '../boss/larkglass.js';
import {NEW} from '../data/tonightSwitches.js';
import {duskGate} from './duskGate.js';   // THE GUARDIAN

function stand(){
  return sculpture((o,line,lamp)=>{
    o('rod',p.base,0,.12,0,.68,.24,.68);o('rod',p.gold,0,.69,0,.13,1.27,.13);
    o('box',p.hem,0,1.28,0,1.58,.17,1.02,.38);
    for(const s of [-1,1])o('box',p.ivory,s*.34,1.38,0,.64,.12,.91,.38,0,s*.1);
    line(p.gold,[0,1.5,0],[.44,2.34,0],.046);
    o('gem','+'+p.glass,.39,2.26,0,.19,.61,.13,0,0,-.55);
    lamp(-.58,1.91,-.23,.87);
  });
}
function flock(){
  return sculpture((o,line)=>{
    for(let i=0;i<14;i++){
      const a=i*2.4,x=Math.sin(a)*(3+i*.29),z=Math.cos(a)*(3+i*.29),y=3+.28*i;
      o('gem','+'+p.sun,x,y,z,.13,.15,.41);
      for(const s of [-1,1])line('+'+p.glass,[x,y,z],[x+s*.45,y+.25,z+.06],.087);
    }
  });
}

export function aviary(env,state){
  const cache=new Map();
  let guards=null,boss=null,clean,cleared=false,won=false,birds;
  const dusk=NEW.duskGuardian&&env.bossScene?.guard?duskGate(env,state):null;   // THE GUARDIAN: Orren's big fight. His watch before him and Vessa's quest stay here
  function reset(){
    guards?.forEach(retire);guards=null;retire(boss);boss=null;clean?.();clean=null;
    if(state.won&&!dusk){cleared=won=false;birds?.removeFromParent();}
    dusk?.reset();
    state.reading=null;
  }
  function update(t,dt){
    const {player,scene,enemies}=env;
    const range=at=>dist(player.position.x,player.position.z,at);
    const d=range(court);
    state.reading=null;
    for(const clue of clues){
      const distance=range(clue.at);
      let item=cache.get(clue);
      if(distance>32){item?.root.removeFromParent();continue;}
      if(!item){
        item=clue.job?resident(clue):{root:stand()};
        item.root.position.set(clue.at[0],0,clue.at[1]);cache.set(clue,item);
      }
      if(!item.root.parent)scene.add(item.root);
      if(item.update){
        item.update(dt);item.root.rotation.y=Math.atan2(player.position.x-clue.at[0],player.position.z-clue.at[1]);
      }
      if(distance<3.3&&!enemies.some(e=>!e.dead&&!e.calm))state.reading=[clue.name,won&&clue.after||clue.line,[]];
    }
    if(dusk){   // THE GUARDIAN: the quest ends when he is beaten. Then forty larks sing over the court, for good
      if(dusk.beaten&&!won){won=true;guards?.forEach(retire);guards=null;birds??=flock();birds.position.set(court[0],0,court[1]);if(dusk.fighting||dusk.gone)dusk.fell();}
      if(dusk.met)cleared=true;   // whoever has stood before him once doesn't fight his watch again
      dusk.update(t,dt,cleared);
      if(!won&&!cleared){
        if(d>18||state.active){if(guards){guards.forEach(retire);guards=null;}}
        else if(guards?.every(e=>e.dead&&e.hp<=0)){guards=null;cleared=true;env.toast('The clock at the gate ticks louder. Step closer');env.sfx('orrenTick');}
        else if(!guards&&d<9.8&&Math.abs(player.position.x-court[0])<=10&&!enemies.some(e=>!e.dead&&!e.calm)){guards=watch.map(spec=>named(env,spec));env.banner('The Lacquer Watch');}
      }
      if(!won)return;
    }
    if(won){
      if(d>36)birds.removeFromParent();
      else{if(!birds.parent)scene.add(birds);birds.rotation.y=t*.59;birds.position.y=.82*Math.sin(t*2);}
      return;
    }
    if(boss?.dead&&boss.hp<=0){
      won=true;clean();clean=null;boss=null;
      birds??=flock();birds.position.set(court[0],0,court[1]);
      env.reward(warden.loot,...court);env.sfx('victory');env.banner('Dawn breaks over Larkglass');
      env.toast('The dial opens. Forty stolen voices fly home to Vessa.');return;
    }
    if(d>18||state.active){if(guards||boss)reset();return;}
    if(guards?.every(e=>e.dead&&e.hp<=0)){
      guards=null;cleared=true;env.toast('The hands are moving · Approach the centre');
    }
    if(d>9.8||Math.abs(player.position.x-court[0])>10)return;
    if(!cleared&&!guards&&!enemies.some(e=>!e.dead&&!e.calm)){
      guards=watch.map(spec=>named(env,spec));env.banner('The Lacquer Watch');
    }else if(cleared&&!boss&&d<7){
      boss=named(env,warden);clean=clockFight(env,boss);env.banner(warden.name);env.sfx('telegraph');
    }
  }
  return {update,reset,dusk,act:id=>!!dusk?.act(id)};
}
