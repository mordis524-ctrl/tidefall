import {paint as p,dist} from '../zones/bellwake.js';
import {LINES} from '../data/lines/index.js';
import {choose,heard,lineFor,picked,say} from '../story/facts.js';

export const square=[-40,44];
export const folk=[
  {job:'baker',name:'Pella · baker',at:[-35,47],color:p.rose,
    line:'Welcome home! Two buns, as usual. One for you, and one for… Oh. Is she still outside?',
    after:'Two buns again tomorrow. This time she can pick her own filling.'},
  {job:'cobbler',name:'Wick · cobbler',at:[-46,46],color:p.tile,
    line:'Someone left a pair of shoes on my step. Worn through on the insides. The soles have never touched the road.',
    after:'She took the red ones. I stitched a little map inside each toe.'},
  {job:'keeper',name:'Nim · bell keeper',at:[-40,40],color:p.violet,
    line:'At a fork, the bell catches the step you almost took. We keep the little sounds in jars. Lately, they’ve been asking for breakfast.',
    after:'I used to hear a hundred feet in there. Now I can pick out her laugh.'}
];
export const letters=[
  {name:'A flour print',at:[-21,46],line:'Two trails cross the flour. One turns west to the village. The other climbs straight up the signpost.'},
  {name:'An unsigned order',at:[-49,67],line:'“One pair of red shoes, please. I have walked every road that nobody chose. I’d like to try a real one.”'},
  {name:'A jar with a crack',at:[-34,40],line:'A tiny voice in the jar finishes your next footstep a heartbeat before you move.'}
];
export const ending={
  inn:{label:'Give Else a key',title:'A room of her own',line:'Else hangs a lantern over the bakery. “Knock twice. I want to hear you coming.”'},
  road:{label:'Give Else a map',title:'The first post route',line:'Else lights a line of blue lanterns to the east. “Save my bun. I’ll bring back news.”'}
};
const gift={gold:[120,150],stones:3,potions:2};
export function village(env,state){
  const {player,enemies,spawn,reward,toast,banner,sfx}=env;
  const story=state.story={met:new Set(),read:new Set(),pack:null,ending:null,free:false,seen:false};
  let near=null,open=false;
  const distance=at=>dist(player.position.x,player.position.z,at);
  // The answer about Else is kept on the hero (story.picks['bellwake.else'], js/story/facts.js): it is still true after
  // leaving, after a reload and after Orison falls. The hero can arrive later than the zone, so this also runs in update().
  let known=null,words=null;
  const ELSE='bellwake.else',WHO={baker:'pella',cobbler:'wick',keeper:'nim'};
  function recall(){
    const hero=env.hero?.();if(!hero||hero===known)return;
    if(known){story.ending=null;story.free=false;}   // another hero on the same page
    known=hero;const kept=picked(hero,ELSE);
    if(kept&&Object.hasOwn(ending,kept)){story.ending=kept;story.free=true;}
  }
  function reset(){
    open=false;near=null;story.pack=null;
    if(state.won&&!picked(env.hero?.(),ELSE)){
      story.met.clear();story.read.clear();
      story.free=story.seen=false;story.ending=null;
    }
  }
  function ready(){return story.met.size===folk.length&&story.read.size>=2;}
  function update(){
    recall();
    const d=distance(square);
    state.busy=d<15||!!story.pack;
    if(story.pack){
      if(d>16||state.won){
        for(const e of story.pack)if(!e.dead)e.dead=.001;
        story.pack=null;toast('Return to Nim to try again');
      }else if(story.pack.every(e=>e.dead)){
        story.free=true;story.pack=null;sfx('reveal3');banner('A fourth voice');
        toast('Speak to Else by the keeper');
      }
    }
    if(!story.seen&&d<11){story.seen=true;banner('Twicewelcome');}
    const safe=!state.won&&!state.event&&!state.crossing&&!env.st.dead&&!enemies.some(e=>!e.dead&&!e.calm);
    const npc=safe&&[...folk,...letters].find(n=>distance(n.at)<2.65);
    if(npc!==near){near=npc;open=false;}
  }
  function act(id){
    if(!near||distance(near.at)>=2.65||env.st.dead||enemies.some(e=>!e.dead&&!e.calm)||state.won)return;
    if(id==='close'){open=false;words=null;return;}
    if(id==='talk'){
      open=true;
      (folk.includes(near)?story.met:story.read).add(near);sfx('coin');
      // Everyone remembers what you decided, and brings it up in their own words.
      const hero=env.hero?.(),line=story.ending&&WHO[near.job]&&hero?lineFor(LINES,hero,WHO[near.job],{zone:'bellwake'}):null;
      words=line&&{who:near,text:say(line,hero)};
      if(line){heard(hero,line);env.save?.();}
      return;
    }
    if(!open||near!==folk[2]||!ready()||story.ending)return;
    if(id==='ring'&&!story.free&&!story.pack){
      open=false;
      story.pack=[spawn('crab',-40,48,2,true),spawn('crab',-44,49,2,false),spawn('crab',-36,49,2,false)];
      sfx('telegraph');banner('The brass bailiffs');toast('Break the bell’s spell · Stay in the square');
    }else if(story.free&&Object.hasOwn(ending,id)){
      story.ending=id;const hero=env.hero?.();if(hero){choose(hero,ELSE,id);env.save?.();}
      sfx('reveal5');banner(ending[id].title);reward(gift,...square);
    }
  }
  // The panel polls a small view model. All quest transitions stay here.
  function lines(){
    if(!near)return;
    const keeper=near===folk[2],item=letters.includes(near);
    const title=keeper&&story.free?'Else · the extra step':near.name;
    if(!open)return [title,'',[[item?'Inspect':'Talk','talk']]];
    const close=['Leave','close'];
    if(item)return [title,near.line,[close]];
    const voice=keeper&&story.free?'else':WHO[near.job];
    if(words?.who===near)return [title,words.text,[close],voice];
    if(story.ending)return [title,keeper?ending[story.ending].line:near.after,[close],voice];
    if(keeper&&story.free)return [title,'“I’m Else. All those steps became me. I’d like to stay for breakfast. After that… where do you think my feet should take me?”',
      [[ending.inn.label,'inn',true],[ending.road.label,'road',true],close],voice];
    if(keeper&&ready())return [title,'The jars are singing in one voice. “Let me out!” Nim grabs the rope. “One ring will do it. But the brass bailiffs will try to bottle her again.”',
      [['Ring the bell','ring'],close],voice];
    return [title,near.line,[close],voice];
  }
  return {update,reset,act,lines};
}
