// TWO PLAYERS IN A LAND: everything that is neither an enemy (js/game/coopFoes.js), a giant (js/boss/giantsTogether.js) nor a story fight
// (duelsTogether.js). Only made when a friend can be there, solo play never gets here. Numbers: COOP.lands in js/data/coop.js.
// The rule for stories: EVERYBODY HAS THEIR OWN. What you do with your hands counts for a friend who is near and on the same step (getting to a
// place, winning a fight). What you say is yours alone: each of you talks to people and gives your own answers. The friend reads who you are
// talking to and plays on. What the land looks like afterward (the moon, people who moved) is each player's own picture.
import {COOP} from '../data/coop.js';
import {coop} from '../coop/state.js';
import {forget} from '../boss/giantsTogether.js';

const R=COOP.lands.redmoon,PIN='#ffb27a';
export const notYet={                                                    // doors that open for one hero only, for now
  tower:'The tower takes one climber at a time for now. Come back on your own.',
  dungeon:'The Counter serves one customer at a time for now. Come back on your own.',
};
export function createTogether({player,camps,story,rooms,regionAt}){
  const P=player.position,quiet=new Set(),mail=[];let said='',hushed='',wait=0;
  const far=f=>Math.hypot(f.x-P.x,f.z-P.z),where=(x,z)=>rooms?.spaces.at(x,z)?.name||regionAt(x,z)?.name||'';
  function doing(){
    const q=story?.quests;if(q?.talking)return q.partner?'talking to '+q.partner:'listening';
    if(story?.duels.kneeling)return 'on one knee';if(rooms?.focus)return 'at a table';if(document.documentElement.classList.contains('landFilmOn'))return 'watching';return '';
  }
  coop.hears.camp=id=>{if(coop.guest&&camps.near(id))camps.cleared(id);};
  coop.hears.doing=t=>{const f=coop.friend;if(!f)return;if(/^talking to/.test(t)&&t!==f.doing&&far(f)<R.share)coop.note(f.name+' is '+t+'. You can keep playing.');f.doing=t;};
  coop.hears.quiet=list=>{quiet.clear();for(const id of list)quiet.add(id);};
  coop.hears.did=(id,step,action,name)=>{if(coop.friend&&far(coop.friend)<R.story)mail.push({id,step,action,name,t:20});};
  coop.met=()=>{said=hushed='-';coop.tellWins?.();story?.duels.again?.();};
  coop.gone=()=>{forget();quiet.clear();mail.length=0;};
  return {
    quiet:id=>quiet.has(id),
    did(id,step,action,name){if(coop.friend)coop.tell('did',id,step,action,name);},
    // the friend on the map: at the door of the house they are in
    pins(){const f=coop.friend;if(!f)return [];const r=rooms?.spaces.at(f.x,f.z),d=r&&(rooms.room(r.id)?.door||rooms.room('check.counter')?.door);return r&&!d?[]:[{at:d||[f.x,f.z],name:f.name,icon:'heart',color:PIN,edge:true}];},
    update(dt){
      const f=coop.friend;if(!f)return;
      for(const m of [...mail]){m.t-=dt;if(m.t<0||story.quests?.join(m.id,m.step,m.action)){if(m.t>=0)coop.note(f.name+' did that for both of you: '+m.name);mail.splice(mail.indexOf(m),1);}}
      f.place=far(f)>35?where(f.x,f.z):'';
      if((wait-=dt)>0)return;wait=.2;const d=doing();if(d!==said)coop.tell('doing',said=d);
      const h=['shepherd','longlegs'].filter(id=>story?.asleep(id)),k=h.join();if(k!==hushed){hushed=k;coop.tell('quiet',h);}
    }
  };
}
