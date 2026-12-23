// Runs one rare event at a time: the shout, then the event, then a note on the hero that it was seen (story.seen).
// The clock and the odds: js/bellwake/events.js and js/strange/dice.js. Test: ?strange=<id> (rainUp, honestThief,
// lanternWalk, everyoneStops). An event module: start(env, tools) -> { update(dt) -> still going?, stop() }, and if it
// needs something first, able(env) (can it happen here?) or waits(env) (ready this second?).
import {glowTex} from '../core.js';
import {NEW} from '../data/newLooks.js';
import {THINGS} from '../data/strangeThings.js';
import {dyeName,unlockDye} from './gifts.js';
import {rollStrange} from './dice.js';
import {callout,calloutTime} from './callout.js';

const LOAD={rainUp:()=>import('./rainUp.js'),honestThief:()=>import('./honestThief.js'),lanternWalk:()=>import('./lanternWalk.js'),everyoneStops:()=>import('./everyoneStops.js')};
export function strangeThings(game,state){
  const {player}=game,mods={};
  let live=null,armed=null,home=null,soon=0,patience=0,reader=null;
  const env={...game,glow:glowTex,
    give(gift){                                                           // a dye you don't own yet, or its gold alone
      const h=game.hero(),fresh=gift.dye&&unlockDye(h,gift.dye);
      if(gift.gift)game.reward(gift.gift,player.position.x,player.position.z);game.save();
      return fresh?'New dye · '+dyeName(gift.dye):null;
    },
    read(lines,done){state.note=lines;reader=done||null;}
  };
  const test=new URLSearchParams(location.search).get('strange');
  let testing=NEW.strangeThings&&THINGS[test]?test:null;
  // The events load once, in the background, so nothing is missing when the dice pick one.
  if(NEW.strangeThings)for(const id in LOAD)LOAD[id]().then(async m=>{await m.load?.();mods[id]=m;}).catch(()=>{});
  const hero=()=>game.hero?.();
  function arm(id){armed=id;soon=0;patience=mods[id].waits?300:20;}
  function begin(){
    const id=armed;armed=null;
    const run=mods[id].start(env,{random:Math.random,test:!!test});if(!run)return;
    live={id,run};home=[player.position.x,player.position.z];
    const h=hero();if(h){const s=((h.story??={}).seen??={});s[id]=(s[id]||0)+1;game.save();}
  }
  return {
    // The clock ticked. True = a rare event takes this turn.
    roll(){
      if(!NEW.strangeThings||live||armed)return false;
      const id=rollStrange(Math.random,hero()?.story?.seen,q=>mods[q]&&(!mods[q].able||mods[q].able(env,Math.random)));
      if(id)arm(id);return !!id;
    },
    get busy(){return !!live;},
    act(id){if(id==='keep'&&reader){reader();return true;}return false;},
    reset(){live?.run.stop();live=armed=null;state.note=null;},
    update(dt){
      if(testing&&mods[testing]&&state.time>2.5&&!mods[testing].waits){if(!mods[testing].able||mods[testing].able(env,Math.random)){arm(testing);testing=null;}}
      else if(testing&&mods[testing]?.waits){arm(testing);testing=null;}
      if(armed){
        const free=!state.active&&!state.won&&!state.cave&&!state.crossing&&!game.st.dead;
        const go=free&&(mods[armed].waits?mods[armed].waits(env):!state.event&&!state.busy&&!game.enemies.some(e=>!e.dead&&!e.calm));
        if(soon>0){if((soon-=dt)<=0)begin();}
        else if(go){callout(THINGS[armed].kind,game.shake);soon=mods[armed].waits?.55:calloutTime(THINGS[armed].kind)*.55;}
        else if((patience-=dt)<0)armed=null;
      }
      if(!live)return;
      const far=Math.hypot(player.position.x-home[0],player.position.z-home[1]);
      if(state.active||state.won||state.crossing||state.cave||game.st.dead||far>70||!live.run.update(dt)){live.run.stop();live=null;}
    }
  };
}
