// THE STORIES OF A LAND, plugged into the game: people (people.js), quests (js/quests/world.js), the way on foot (paths.js), named fights
// (duels.js), the journal keys and the first film. js/land/land.js only calls what this gives back.
import {raise} from './lift.js';
import {boxDist} from './heights.js';
import {seen} from './looks.js';
import {createPaths} from './paths.js';
import {indoorWay} from './indoorPaths.js';
import {createPeople,posed} from './people.js';
import {createDuels} from './duels.js';
import {HITCH,HITCH_COURT} from '../data/land/hitch.js';
import {createFilm} from './film.js';
import {createScenePlayer} from '../scenes/scenePlayer.js';   // SCENES: people act a story out in the game's own picture
import {createQuests} from '../quests/world.js';
import {addLeaves} from '../games/chance.js';
import {know,storyState} from '../story/facts.js';
import {words} from '../quests/rules.js';
import {fighting} from '../bellwake/calm.js';
import {menuOpen} from '../menus.js';
import {isWasd} from '../controls/scheme.js';
import {getVolume} from '../audio.js';
import {addHelp,PAGE_KEYS} from '../data/controls.js';
import {STALLS} from '../data/stalls.js';
import {newOnStall} from '../smith/stallRules.js';
import {hasNews} from '../smith/smithRules.js';

// What each land has to tell. Loaded only when somebody goes there.
const TOLD={redmoon:()=>Promise.all([import('../data/quests/redmoon/index.js'),import('../data/people/redmoon.js'),import('../data/people/redmoonDress.js'),import('../data/land/redmoonFilm.js'),import('../data/land/redmoonIndoors.js'),import('../data/tower/index.js'),import('../data/petHandlers.js')/* PET BATTLES */,import('../data/land/redmoonShots.js'),import('../data/ring/words.js')])
  .then(([q,p,d,f,n,t,h,c,w])=>{const all=n.indoors({quests:q.QUESTS,people:p.PEOPLE});all.people=[...all.people,...t.towerPeople(),...h.PEOPLE,...w.ringPeople()];return {crowd:n.CROWD.map(x=>({...x,look:{...x.look,scale:x.look.scale*d.SIZE}})),quests:all.quests,scenes:[...n.placed(q.SCENES),...t.SCENES,...h.SCENES,...w.SCENES],dress:{...d.DRESS,...t.DRESS,...h.DRESS,...w.DRESS},people:all.people.map(x=>({...x,look:{...x.look,scale:(x.look?.scale||1)*d.SIZE}})),film:f.ARRIVAL,shots:c.SHOTS,look:'redmoon'};})};
export const tells=id=>TOLD[id]?.()||null;

export function createStory(env,land,H,views,told,rooms=null){
  const {scene,player,camera,st,enemies}=env,{G,moveTo}=env.game,params=new URLSearchParams(location.search);
  const ways=createPaths(H),folk=createPeople({scene,people:[...told.people,...(told.crowd||[])],dress:{...told.dress,...Object.fromEntries((told.crowd||[]).map(c=>[c.id,{wear:c.wear,build:c.build,poses:c.pose?[{pose:c.pose,y:c.y||0}]:[]}]))},know:w=>!!hero&&know(hero,w,{zone:land.id})}),duels=createDuels(env,{folk});
  let guests=null/* the Tower: js/tower/tower.js */,pets=null/* js/battles/corner.js */,hero=null,quests=null,due=0,film=null,waits=false,button=null;
  // Is a house between the camera and somebody? a and b in the picture's own heights (y = 0 is where the hero stands).
  const walls=(land.plots||[]).filter(p=>p.kind!=='none').map(p=>({...p,top:(p.y??H.groundAt(p.x,p.z))+(p.h||land.tall?.[p.kind]||6)+(p.flat||p.kind==='stall'?.3:1.4),r:Math.hypot(p.w,p.d)/2}));
  function clear(a,b){
    const base=views.lift.base,l=Math.hypot(a[0]-b[0],a[2]-b[2]);
    for(const p of walls){if(Math.hypot((a[0]+b[0])/2-p.x,(a[2]+b[2])/2-p.z)>l/2+p.r+1)continue;
      for(let k=.06;k<=1.12;k+=.08){const x=b[0]+(a[0]-b[0])*k,z=b[2]+(a[2]-b[2])*k,y=b[1]+(a[1]-b[1])*k+base;if(y<p.top&&boxDist(x,z,p)<.25)return false;}}
    return true;
  }
  // Inside a room the camera stays between its side walls (the south side is open, and over the walls there is only air).
  function within(p){const r=rooms?.here,b=r?.shape.walk;if(!b||p.y>5.2)return;p.x=Math.min(r.x+b[2]-.15,Math.max(r.x+b[0]+.15,p.x));}
  const live=()=>G.running&&!!G.hero&&!st.dead,quiet=g=>!!g?.spec&&(g.state==='asleep'||g.state==='remains'||asleep(g.spec.id));   // a giant who sleeps, or is part of a story, is no fight
  // Who must stay asleep because a story needs them quiet (js/boss/redmoonGiants.js asks this)
  function asleep(id){const on=(q,...steps)=>{const r=hero?.quests?.['redmoon.'+q];return !!r&&!r.out&&(!steps.length||steps.includes(r.step));};
    return id==='shepherd'?on('moor','pasture')||on('coveredNail','count'):id==='longlegs'?on('dues'):false;}

  // ---- walking to somebody: corner by corner ----
  let steps=null,tap=0;
  // Inside a room: around the furniture.
  const inRoom=(a,b)=>indoorWay(a,b,{free:(x,z,need)=>H.walk(x,z)&&H.clearAt(x,z)>=need});
  let led={t:0,to:null,way:null};
  function ledInRoom(a,b){const t=performance.now();if(!led.way||t-led.t>400||Math.hypot(led.to[0]-b[0],led.to[1]-b[1])>.5)led={t,to:b,way:inRoom(a,b)};return [a,...led.way.slice(1)];}
  // A click on the ground behind a corner, a lamp or a wall: he walks around it. Straight ways and long detours stay as they always were.
  function goTo(p){
    if(isWasd()||!live()||enemies.some(e=>!e.dead&&Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z)<4))return false;
    const a=[player.position.x,player.position.z],b=[p.x,p.z];if(rooms?.here){const w=inRoom(a,b);if(w.length<3)return false;steps=w.slice(1);st.target=null;tap=.35;next();return true;}
    const l=Math.hypot(a[0]-b[0],a[1]-b[1]),under=views.lift?.hero.under;if(l>45||ways.straight(a,b,under))return false;
    const w=ways.find(a,b,under);if(!w)return false;let long=0;for(let i=1;i<w.length;i++)long+=Math.hypot(w[i][0]-w[i-1][0],w[i][1]-w[i-1][1]);if(long>(l<5?l*2+6:l*4+18))return false;   // a near click never sends him far away, a far one finds the stairs
   
    steps=w.slice(1);st.target=null;tap=.35;next();return true;
  }
  function walkTo(x,z){const p=player.position;[x,z]=rooms?.toward([x,z])||[x,z];const w=rooms?.here?inRoom([p.x,p.z],[x,z]):ways.find([p.x,p.z],[x,z],H===views.H&&views.lift?.hero.under)||[[p.x,p.z],[x,z]];steps=w.slice(1);st.target=null;next();}
  function next(){if(!steps?.length){steps=null;return;}moveTo.set(steps[0][0],0,steps[0][1]);G.moving=true;}
  function follow(dt){
    if(!steps)return;if((tap-=dt)>0&&env.game.G.held){moveTo.set(steps[0][0],0,steps[0][1]);G.moving=true;}      // a hand that shakes a little while it clicks
    const p=player.position,[x,z]=steps[0];
    if(Math.hypot(moveTo.x-x,moveTo.z-z)>.05||st.target){steps=null;return;}                       // he clicked somewhere else
    if(Math.hypot(p.x-x,p.z-z)<(steps.length>1?rooms?.here?.25:.7:.2)||!G.moving){if(!G.moving&&Math.hypot(p.x-x,p.z-z)>1.2){steps=null;return;}steps.shift();next();}
  }

  // ---- nobody walks through people ----
  const bumps=new Map();
  function bump(){for(const m of folk.list){let c=bumps.get(m);if(!c){bumps.set(m,c={x:0,z:9999,r:.34});env.circles.push(c);}const on=m.root.visible&&m.mdl&&!m.on&&m.id!==duels.man&&!m.root.userData.along;/* who walks along never pins him against a wall */c.x=on?m.root.position.x:0;c.z=on?m.root.position.z:9999;c.r=rooms?.here?.08:.34;}}   // in a small room they make way: Dora Lusk could shut him in behind the counter

  // the background people who are only there at times (when): they come at once, and leave when nobody is looking
  const now_=folk.list.filter(m=>m.id.startsWith('crowd.')&&m.person.when);for(const m of now_)m.root.visible=false;let ask=0;
  function crowd(dt){if((ask-=dt)>0||!hero)return;ask=.5;for(const m of now_){const on=know(hero,m.person.when,{zone:land.id}),p=m.root.position;if(on||Math.hypot(p.x-player.position.x,p.z-player.position.z)>24)m.root.visible=on;}}

  // The door between two places: [x,z] on a's side, null = no door between, false = the rooms of a dungeon, which show the way themselves.
  function between(a,b){
    const s=rooms?.spaces;if(!s)return null;const g=s.at(...b),h=s.at(...a);if(g?.id===h?.id)return null;
    if(h?.dungeon)return h.door&&!g?.dungeon?rooms.room(h.id).inner:false;
    return h?rooms.room(h.id).inner:rooms.room(g.id).door||rooms.room('check.counter').door;
  }
  // The Hitch needs the whole court: whoever stands in it steps back to the edge until he lies still.
  const aside=new Map(),EDGE=HITCH.radius+.6;
  function apart(id,to,from){
    if(!duels.boss||!duels.on){aside.clear();return null;}const [cx,cz]=HITCH_COURT.at,far=p=>Math.hypot(p[0]-cx,p[1]-cz);
    if(aside.has(id))return aside.get(id);if(far(to)>EDGE&&far(from)>EDGE)return null;
    const p=far(from)<EDGE?from:to,a=Math.atan2(p[0]-cx,p[1]-cz);let spot=null;
    for(let i=0;i<40&&!spot;i++){const w=a+(i%2?1:-1)*Math.ceil(i/2)*.16,x=cx+Math.sin(w)*(EDGE+.6),z=cz+Math.cos(w)*(EDGE+.6);if(H.walk(x,z)&&H.clearAt(x,z)>.35&&![...aside.values()].some(q=>q&&Math.hypot(q[0]-x,q[1]-z)<1.1))spot=[x,z];}
    aside.set(id,spot);return spot;
  }
  // What a scene does to the world while it is told.
  let telling='',line='',away=false;
  function tell(){
    const t=quests.talk.state,s=t?.scene||'',at=t?s+'/'+t.n:'';if(at===line)return;line=at;
    const shot=told.shots?.[at]??(s!==telling?told.shots?.[s]:undefined);if(s!==telling){telling=s;if(s==='when.loop.open')duels.boss?.undo?.();}
    // the camera looks at what is told, and what is told happens (js/data/land/redmoonShots.js)
    if(shot?.room){const r=rooms?.here;if(r?.id===shot.room){away=true;if(shot.piece)rooms.piece(r.id,shot.piece,true);const to=p=>[r.x+p[0],p[1],r.z+p[2]];views.look({...shot,from:to(shot.from),to:to(shot.to)});}}
    else if(shot&&!rooms?.here){away=true;views.look(shot);const V=env.game.G.vale;if(shot.go==='dawn')V.moon?.sunrise();else if(shot.go==='sail')V.moon?.sail();else if(shot.go)V.moon?.turn(shot.go);}
    else if((!t||shot===false)&&away){away=false;views.look(null,{seconds:1.7}).then(()=>rooms?.piece(null));}
  }

  // ---- who keeps a shop here: the one shop window of the game (js/data/stalls.js) ----
  function shop(p){
    const s=STALLS[p.id];if(!s||!know(hero,s.when,{zone:land.id}))return null;
    return {ask:s.ask,sign:(s.opens==='wares'?newOnStall(hero,p.id,{zone:land.id}):hasNews({...hero,inv:st.inv,eq:st.eq},s.opens))?s.opens:null,open:line=>import('../game/shops.js').then(m=>m.openStall(p,s,line))};
  }

  // ---- the hero of this visit ----
  function meet(h){
    quests?.dispose();hero=h;storyState(h).met.gambler??=h.shopSeen?.gambler===undefined?0:1;/* somebody who was at Merry's table before the game wrote that down */hero.gold=st.gold;hero.lvl=st.lvl;
    quests=createQuests({...told,scene,player,hero,camera,zone:land.id,sfx:env.sfx,toast:env.toast,banner:env.banner,raise,
      save(){hero.gold=st.gold;env.save();},walkTo,place:(x,z)=>[x,0,z],path:(a,b,who)=>who==='guide'&&between(a,b)===false?null:who==='guide'&&(b=rooms?.toward(b)||b,rooms?.here)?ledInRoom(a,b):ways.ask(who||'guide',a,b,who==='guide'&&views.lift?.hero.under),
      clear,within,apart,free:(x,z)=>H.walk(x,z,null,null,true)&&H.clearAt(x,z)>.3,through:between,fight:spec=>{G.moving=false;return duels.fight(spec);},ownBody:true,
      give(r){if(r.gold)env.gold(r.gold);if(r.xp)env.game.xp(r.xp);if(r.xp&&hero.fairChance?.met)addLeaves(hero,60);hero.gold=st.gold;hero.lvl=st.lvl;},
      busy:()=>!live()||duels.on||duels.kneeling||enemies.some(e=>fighting(e)&&!quiet(e.giant||e.brain)&&Math.hypot(e.g.position.x-player.position.x,e.g.position.z-player.position.z)<15),
      turn(a,dt){const d=a-player.rotation.y;player.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-dt*7));},
      pause(on){G.paused=on;G.running=!on&&!!G.hero&&!st.dead;if(on){G.moving=G.held=false;env.save();}},
      greet:(p,asking)=>guests?.greet(p,asking)||pets?.greet(p,asking)||null,away:p=>!!guests?.away(p),shop,pages:()=>G.favors?.unlocked().length?[{name:'People who owe you one',open:()=>G.favors.openPage()}]:[],onEvent(e){if(e.type==='scene')G.moving=G.held=false;guests?.hear(e);pets?.hear(e);}});
    const named=new Set(told.people.map(p=>p.id));for(const p of folk.list)if(named.has(p.id))quests.body(p.id,p.root,{walk:p.walk});
  }
  // ---- the first time he sees it ----
  function arrive(){
    const seen=hero.story.done[told.film?.id];if(!told.film||film||!(params.has('film')||!seen&&!G.quickHero))return;
    hero.story.done[told.film.id]=1;env.save();
    film=createFilm({film:told.film,drive:views.drive,volume:getVolume,hold(on){document.documentElement.classList.toggle('landFilmOn',on);G.paused=on;G.running=!on&&!!G.hero&&!st.dead;},onEnd(){film=null;}});waits=true;
  }

  // ---- SCENES (js/scenes/) ----
  let act=null,asked=params.get('scene');
  function acting(){return act??=createScenePlayer({boss(){const e=enemies.filter(e=>!e.dead&&(e.def?.boss||e.def?.bar||e.story)).sort((a,b)=>a.g.position.distanceTo(player.position)-b.g.position.distanceTo(player.position))[0];return e?{x:e.g.position.x,z:e.g.position.z,eyes:e.def.eyes||4,yaw:e.g.rotation.y}:null;},folk,hero:player,talk:quests.talk,land:land.id,talkLook:told.look,sfx:env.sfx,look:(shot,opt)=>views.look(shot,opt),
    ground:(x,z)=>H.groundAt(x,z),clear:(a,b)=>clear([a[0],a[1]-views.lift.base,a[2]],[b[0],b[1]-views.lift.base,b[2]]),way:(a,b)=>ways.find(a,b,views.lift?.hero.under),
    name:id=>id==='hero'?{name:hero.name,color:'#8fd0ff',voice:hero.voice??'anyone'}:told.people.find(p=>p.id===id)||{name:id},words:t=>words(t,hero),world:what=>env.game.G.vale?.moon?.[what]?.(),
    pick:([id,a])=>{(storyState(hero).picks??={})[id]=a;env.save();},
    hold(on){document.documentElement.classList.toggle('landFilmOn',on);G.moving=G.held=false;steps=null;st.target=null;}});}
  // play(scene, then): from a quest, or from a link
  function playScene(scene,then){return !!quests&&!film&&!quests.talking&&acting().play(scene,then);}
  if(asked)import('../data/scenes/test.js').then(m=>{asked=m.SCENES.find(s=>s.id==='test.'+asked)||null;});

  // ---- keys and the pause menu ----
  addHelp();
  function open(page){if(!quests||quests.talking||film||act?.playing)return;quests.openJournal(page);}
  addEventListener('keydown',e=>{const page=PAGE_KEYS[e.code];if(!page||e.repeat||e.ctrlKey||e.metaKey||e.altKey||!live()||menuOpen()||e.target.closest?.('input,textarea,[contenteditable]')||document.querySelector('dialog[open],#inv.open'))return;e.preventDefault();open(page);});
  {const after=document.getElementById('pSkills');if(after){button=document.createElement('button');button.type='button';button.id='pJournal';button.className='alt';button.textContent='Journal';button.onclick=()=>{document.getElementById('pResume').click();open('stories');};after.after(button);}}

  return {
    knows:w=>!!hero&&know(hero,w,{zone:land.id}),busy:()=>!live()||!!film||!!act?.playing||!!quests?.talking||duels.on||duels.kneeling,
    get quests(){return quests;},set guests(g){const a=guests;guests=!a||!g?g:{greet:(p,x)=>a.greet?.(p,x)||g.greet?.(p,x)||null,away:p=>!!(a.away?.(p)||g.away?.(p)),seat:()=>a.seat?.()||g.seat?.()||0,hear(e){a.hear?.(e);g.hear?.(e);},pose:()=>a.pose?.()||g.pose?.()||null};/* the Tower and the Big Ring, side by side */},set pets(g){pets=g;},folk,ways,duels,get film(){return film;},people:folk.list,walkTo,inRoom,
    playScene,get scene(){return act;},get duels(){return duels;},
    reset(){if(!G.hero)return;act?.stop();duels.stop();steps=null;away=false;line=telling='';if(G.hero!==hero)meet(G.hero);else quests.refresh();arrive();},
    update(dt){due+=dt;hero&&(hero.gold=st.gold,hero.lvl=st.lvl);if(!duels.boss&&hero?.quests?.['redmoon.sayWhen']?.step==='loop'&&!hero.quests['redmoon.sayWhen'].out&&Math.hypot(player.position.x-HITCH_COURT.at[0],player.position.z-HITCH_COURT.at[1])<30)duels.lay();st.pace=act?Math.max(.001,act.fight):1;/* a scene plays: the fight behind it stands still (js/game/enemyUpdate.js too) */duels.update(dt*st.pace);follow(dt);bump();crowd(dt);},
    // the camera while people talk (land.js puts it back after the picture)
    lens(cam){if(film||act?.playing||!quests||G.hero!==hero)return;quests.camera(cam);const f=quests.focus;if(f&&!views.far)seen.value.set(f.x,f.y-1.2,f.z);},
    // after the camera has its place, every drawn frame
    frame(cam,dt){
      if(G.hero&&G.hero!==hero)meet(G.hero);if(!quests)return;
      if(film&&waits&&!document.getElementById('load')){waits=false;film.start();}                  // not under the loading screen
      film?.update(dt);ways.update();
      if(typeof asked==='object'&&asked&&!film&&!document.getElementById('load')&&live()){const s=asked;asked=null;playScene(s);}
      act?.update(Math.min(.1,dt));if(!act?.playing)tell();st.telling=quests.talking||!!act?.playing;if(st.telling){st.invuln=Math.max(st.invuln||0,.3);G.moving=G.held=false;}
      cam.updateMatrixWorld();
      if(act?.playing)quests.talk.update(dt);else quests.update(film?0:due);const step=Math.min(.1,due||(G.paused?0:dt));due=0;
      folk.update(film?dt:step,player.position.x,player.position.z);
      const seat=guests?.seat?.()||0;posed(player,duels.kneeling?'kneel':guests?.pose?.()||(seat?'sit':quests.talking&&/^down\.(count|six|legs|ceiling|nine)$/.test(quests.talk.state?.scene||'')?'floor':null),dt,seat);
      act?.after(Math.min(.1,dt));   // SCENES: heads and hands, after the clips
    },
    clickAt(p,e){return !!quests&&!film&&(!!act?.playing||quests.clickAt({x:p.x,z:p.z,sx:e?.clientX,sy:e?.clientY})||!!e&&goTo(p));},
    fall:()=>duels.fall(),
    asleep
  };
}
