// THE STORIES OF A LAND, plugged into the game: people (people.js), quests (js/quests/world.js), the way on foot (paths.js), named fights
// (duels.js), the journal keys and the first film. js/land/land.js only calls what this gives back.
import {raise} from './lift.js';
import {createPaths} from './paths.js';
import {createPeople,posed} from './people.js';
import {createDuels} from './duels.js';
import {createFilm} from './film.js';
import {createQuests} from '../quests/world.js';
import {addLeaves} from '../games/chance.js';
import {know} from '../story/facts.js';
import {fighting} from '../bellwake/calm.js';
import {menuOpen} from '../menus.js';
import {getVolume} from '../audio.js';
import {addHelp,PAGE_KEYS} from '../data/controls.js';

// What each land has to tell. Loaded only when somebody goes there.
const TOLD={redmoon:()=>Promise.all([import('../data/quests/redmoon/index.js'),import('../data/people/redmoon.js'),import('../data/people/redmoonDress.js'),import('../data/land/redmoonFilm.js')])
  .then(([q,p,d,f])=>({quests:q.QUESTS,scenes:q.SCENES,dress:d.DRESS,people:p.PEOPLE.map(x=>({...x,look:{...x.look,scale:(x.look?.scale||1)*d.SIZE}})),film:f.ARRIVAL,look:'redmoon'}))};
export const tells=id=>TOLD[id]?.()||null;

export function createStory(env,land,H,views,told,rooms=null){
  const {scene,player,camera,st,enemies}=env,{G,moveTo}=env.game,params=new URLSearchParams(location.search);
  const ways=createPaths(H),folk=createPeople({scene,people:told.people,dress:told.dress,know:w=>!!hero&&know(hero,w,{zone:land.id})}),duels=createDuels(env,{folk});
  let hero=null,quests=null,due=0,film=null,waits=false,button=null;
  const live=()=>G.running&&!!G.hero&&!st.dead;

  // ---- walking to somebody: corner by corner ----
  let steps=null;
  function walkTo(x,z){const p=player.position;[x,z]=rooms?.toward([x,z])||[x,z];const w=rooms?.here?[[p.x,p.z],[x,z]]:ways.find([p.x,p.z],[x,z],H===views.H&&views.lift?.hero.under)||[[p.x,p.z],[x,z]];steps=w.slice(1);st.target=null;next();}
  function next(){if(!steps?.length){steps=null;return;}moveTo.set(steps[0][0],0,steps[0][1]);G.moving=true;}
  function follow(){
    if(!steps)return;const p=player.position,[x,z]=steps[0];
    if(Math.hypot(moveTo.x-x,moveTo.z-z)>.05||st.target){steps=null;return;}                       // he clicked somewhere else
    if(Math.hypot(p.x-x,p.z-z)<(steps.length>1?.7:.2)||!G.moving){if(!G.moving&&Math.hypot(p.x-x,p.z-z)>1.2){steps=null;return;}steps.shift();next();}
  }

  // ---- the hero of this visit ----
  function meet(h){
    quests?.dispose();hero=h;hero.gold=st.gold;hero.lvl=st.lvl;
    quests=createQuests({...told,scene,player,hero,camera,zone:land.id,sfx:env.sfx,toast:env.toast,banner:env.banner,raise,
      save(){hero.gold=st.gold;env.save();},walkTo,place:(x,z)=>[x,0,z],path:(a,b,who)=>who==='guide'&&(b=rooms?.toward(b)||b,rooms?.here)?[a,b]:ways.ask(who||'guide',a,b,who==='guide'&&views.lift?.hero.under),
      fight:spec=>{G.moving=false;return duels.fight(spec);},ownBody:true,
      give(r){if(r.gold)env.gold(r.gold);if(r.xp)env.game.xp(r.xp);if(r.xp&&hero.fairChance?.met)addLeaves(hero,60);hero.gold=st.gold;hero.lvl=st.lvl;},
      busy:()=>!live()||duels.on||duels.kneeling||enemies.some(e=>fighting(e)&&Math.hypot(e.g.position.x-player.position.x,e.g.position.z-player.position.z)<15),
      turn(a,dt){const d=a-player.rotation.y;player.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-dt*7));},
      pause(on){G.paused=on;G.running=!on&&!!G.hero&&!st.dead;if(on){G.moving=G.held=false;env.save();}},
      onEvent(e){if(e.type==='scene')G.moving=G.held=false;}});
    for(const p of folk.list)quests.body(p.id,p.root,{walk:p.walk});
  }
  // ---- the first time he sees it ----
  function arrive(){
    const seen=hero.story.done[told.film?.id];if(!told.film||film||!(params.has('film')||!seen&&!G.quickHero))return;
    hero.story.done[told.film.id]=1;env.save();
    film=createFilm({film:told.film,drive:views.drive,volume:getVolume,hold(on){document.documentElement.classList.toggle('landFilmOn',on);G.paused=on;G.running=!on&&!!G.hero&&!st.dead;},onEnd(){film=null;}});waits=true;
  }

  // ---- keys and the pause menu ----
  addHelp();
  function open(page){if(!quests||quests.talking||film)return;quests.openJournal(page);}
  addEventListener('keydown',e=>{const page=PAGE_KEYS[e.code];if(!page||e.repeat||e.ctrlKey||e.metaKey||e.altKey||!live()||menuOpen()||e.target.closest?.('input,textarea,[contenteditable]')||document.querySelector('dialog[open],#inv.open'))return;e.preventDefault();open(page);});
  {const after=document.getElementById('pSkills');if(after){button=document.createElement('button');button.type='button';button.id='pJournal';button.className='alt';button.textContent='Journal';button.onclick=()=>{document.getElementById('pResume').click();open('stories');};after.after(button);}}

  return {
    knows:w=>!!hero&&know(hero,w,{zone:land.id}),busy:()=>!live()||!!film||!!quests?.talking||duels.on||duels.kneeling,
    get quests(){return quests;},folk,ways,duels,get film(){return film;},people:folk.list,walkTo,
    reset(){if(!G.hero)return;duels.stop();steps=null;if(G.hero!==hero)meet(G.hero);else quests.refresh();arrive();},
    update(dt){due+=dt;hero&&(hero.gold=st.gold,hero.lvl=st.lvl);duels.update(dt);follow();},
    // after the camera has its place, every drawn frame
    frame(cam,dt){
      if(G.hero&&G.hero!==hero)meet(G.hero);if(!quests)return;
      if(film&&waits&&!document.getElementById('load')){waits=false;film.start();}                  // not under the loading screen
      film?.update(dt);ways.update();
      if(quests.talking){st.invuln=Math.max(st.invuln||0,.3);G.moving=G.held=false;}
      if(!film&&!views.far)quests.camera(cam);cam.updateMatrixWorld();
      quests.update(film?0:due);const step=Math.min(.1,due||(G.paused?0:dt));due=0;
      folk.update(film?dt:step,player.position.x,player.position.z);
      posed(player,duels.kneeling?'kneel':quests.talking&&/^down\.count/.test(quests.talk.state?.scene||'')?'floor':null,dt);
    },
    clickAt(p,e){return !!quests&&!film&&quests.clickAt({x:p.x,z:p.z,sx:e?.clientX,sy:e?.clientY});},
    fall:()=>duels.fall(),
    // Who must stay asleep because a story needs them quiet (js/land/... the giants ask this)
    asleep:id=>id==='shepherd'&&hero?.quests?.['redmoon.moor']?.step==='pasture'&&!hero.quests['redmoon.moor'].out
  };
}
