import {happenings} from './events.js';
import {strangeThings} from '../strange/director.js';
import {NEW} from '../data/newLooks.js';
import {settle,goHome,fighting} from './calm.js';
import {pickTrouble,trouble} from './quarrel.js';
import {callHelp,demoCamp,less} from '../demo/camps.js';   // DEMO
import {CAMP_XP} from '../data/demo/fights.js';
import {kites,ford,gifts,camps,posts,fields as F,den,grotto,mouth,exit,secret,firm} from '../zones/bellwake.js';

// Progress belongs to this test visit. A retry keeps discoveries and collected rewards.
// Only the combat engine grants kills. Fading a pack at its leash never pays it out.
export function journey(env,view){
  const {player,st,travelTo,reward,spawn,toast,banner,sfx}=env;
  const state={known:new Set([0]),freed:new Set(),claimed:new Set(),bells:0,checkpoint:0,near:-1,
    found:false,won:false,active:false,cave:false};
  const strange=strangeThings(env,state),events=happenings(env,state,strange);
  const pos=()=>player.position;
  const range=([x,z])=>Math.hypot(x-pos().x,z-pos().z);
  let packs=[],gate=0,clock=0;
  function reset(){
    events.reset();strange.reset();for(const c of packs)c.trouble?.stop();
    packs=camps.map(c=>({...(NEW.demo?demoCamp(c):c),group:null,ready:0}));
    if(state.won){hints.clear();state.claimed.clear();state.freed.clear();state.bells=0;state.found=state.won=false;state.checkpoint=0;}
    state.chime=null;state.active=false;state.cave=false;clock=0;
    const [x,z]=posts[state.checkpoint];travelTo(x,z+1.8);
    state.near=state.checkpoint;gate=2;
    state.crossing=false;banner(posts[state.checkpoint][2]);
  }
  function jump(x,z,arrive){
    if(state.crossing||st.jump||st.dodge||st.dead)return;
    state.crossing=true;
    const origin=[pos().x,pos().z];
    sfx('reveal1');
    view.prepare(x,z,()=>{
      state.crossing=false;
      if(range(origin)>4||st.dead||st.jump||st.dodge||state.active||env.enemies.some(fighting))return;
      travelTo(x,z);gate=2;
      arrive?.();sfx('lootRare');
    });
  }
  function visit(i){
    if(state.crossing||i===state.near)return;
    if(!state.known.has(i))return toast('Reach this bell on foot first');
    if(state.near<0)return toast('Stand by a bell to travel');
    if(state.event)return toast('Finish the event or walk away to travel');
    if(state.active||env.enemies.some(fighting))return toast('Finish the fight to travel');
    const [x,z,name]=posts[i];
    jump(x,z+1.8,()=>{state.near=state.checkpoint=i;banner(name);});
  }
  function ring(x,z,guard=false){
    state.chime={x,z,at:clock};sfx(guard?'reveal5':'reveal3');
  }
  function rescue(){
    for(const [i,{start,end,name}] of kites.entries()){
      if(state.freed.has(i))continue;
      if(range(start)<3.1&&!hints.has(i)){
        hints.add(i);toast('Follow the moths to a tangled wind-koi');
      }
      if(range(end)>1.95)continue;
      state.freed.add(i);ring(...end);
      const all=state.freed.size===kites.length;
      banner(all?'Flight of the wind-koi':name+' flies free  ·  '+state.freed.size+' / '+kites.length);
      reward(all?gifts.flock:gifts.kite,...end);
    }
  }
  const hints=new Set();
  // LIVING CAMPS: they stand there long before you can see them, and beating them pays as before.
  function livingCamp(c,dt){
    const d=range([c.x,c.z]),open=!state.active&&(!c.title||!state.claimed.has(c.id));
    if(c.trouble){c.trouble.update(dt);if(!c.group&&c.trouble.done()){c.trouble.stop();c.trouble=null;}}
    if(!c.group){
      // far enough away that nobody sees them arrive, or right after a bell brought the hero here
      if(open&&d<F.place&&clock>=c.ready&&(d>F.place-7||gate>1.4)){
        c.group=c.foes.map((foe,i)=>spawn(foe,...firm(c.x+Math.sin(i*2.4)*2.2,c.z+Math.cos(i*2.4)*2.2,c.x,c.z),NEW.demo?Math.min(2,c.tier):c.tier,!!c.title&&i===0));
        if(NEW.demo){c.wave=0;for(const e of c.group)less(e,CAMP_XP);}
        settle(c.group,c);c.said=false;
        const kind=pickTrouble(c);if(kind)c.trouble=trouble(kind,c.group,c,env);
      }
      return;
    }
    if(NEW.demo&&callHelp(c,{spawn,firm,player,sfx}))return;   // DEMO
    if(c.group.every(e=>e.dead)){
      c.trouble?.won();c.group=null;c.ready=clock+F.again;prize(c);if(NEW.demo)globalThis.tfDemo?.()?.beaten(c);/* DEMO */
    }else if(d>F.remove||!open){
      for(const e of c.group)if(!e.dead)e.dead=.001;
      c.trouble?.stop();c.trouble=null;c.group=null;c.ready=clock+1;
    }else if(c.group.some(fighting)){
      if(c.title&&!c.said){c.said=true;banner(c.title);toast('Clear the flag to weaken Orison');}
      if(d>F.leash)goHome(c.group,c);
    }
  }
  function prize(c){
    if(state.claimed.has(c.id))return;
    state.claimed.add(c.id);
    if(c.title){
      state.bells++;ring(c.x,c.z,true);banner(c.title+'  ·  '+state.bells+' / 4');
      toast('Orison weakened · Less health and longer warnings');
      reward(F.bellLoot,c.x,c.z);
    }else reward(F.cache,c.x,c.z);
  }
  function camp(c,dt){
    if(NEW.livingCamps)return livingCamp(c,dt);
    const d=range([c.x,c.z]);
    if(c.group){
      if(c.group.every(e=>e.dead)){
        c.group=null;c.ready=clock+F.rest;
        prize(c);
      }else if(d>F.campLeash){
        for(const e of c.group)if(!e.dead)e.dead=.001;
        c.group=null;c.ready=clock+3;
      }
    }else if(d<F.campWake&&clock>=c.ready&&!state.active&&(!c.title||!state.claimed.has(c.id))){
      c.group=c.foes.map((foe,i)=>spawn(foe,...firm(c.x+Math.sin(i*2.4)*2.2,c.z+Math.cos(i*2.4)*2.2,c.x,c.z),c.tier,!!c.title&&i===0));
      if(c.title){banner(c.title);toast('Clear the flag to weaken Orison');}
    }
  }
  function update(dt,boss,won){
    clock+=dt;gate-=dt;state.time=clock;state.won=won;state.active=!!boss;
    state.cave=pos().x<-160||!!state.away;   // DEMO: away = in a pocket of the demo, [x,z] of its door in the Vale (js/demo/places/cave.js)
    state.near=posts.findIndex(p=>range(p)<F.postRange);
    if(state.near>=0&&state.checkpoint!==state.near){
      const i=state.checkpoint=state.near;
      if(!state.known.has(i)){
        state.known.add(i);if(i!==6)banner(posts[i][2]);ring(...posts[i].slice(0,2));
        reward(gifts.bell,posts[i][0],posts[i][1]);
        if(i!==6)toast('Waypoint lit · Click gold to travel');
      }
    }
    if(!boss&&gate<=0&&!env.enemies.some(fighting)){
      if(range(mouth)<1.7)jump(grotto[0],8);
      else if(range(exit)<1.7)jump(mouth[0]+3,mouth[1]+2);
    }
    if(won){events.update();return;}
    if(!state.found&&range(secret)<1.8){
      state.found=true;banner('The Foxfire Hoard');sfx('lootRare');reward(F.secret,...secret);
    }
    if(!hints.has('ford')&&range(ford)<5){
      hints.add('ford');sfx('sparkles');
      toast('Lantern Ford · Cross to Threewinds');
    }
    if(!NEW.demo)rescue();   // DEMO: no tangled kites, their places belong to the things to find
    for(const c of packs)camp(c,dt);
    events.update();strange.update(dt);
    if(!boss&&range(den)<12){state.active=true;env.spawnBoss();}
  }
  return {state,visit,reset,update,strange,packs:()=>packs};
}
