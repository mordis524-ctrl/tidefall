// THE STORIES OF A LAND, plugged into the game: people (people.js), quests (js/quests/world.js), the way on foot (paths.js), named fights
// (duels.js), the journal keys and the first film. js/land/land.js only calls what this gives back.
import {raise} from './lift.js';
import {boxDist} from './heights.js';
import {seen} from './looks.js';
import {createPaths} from './paths.js';
import {createPeople,posed} from './people.js';
import {createDuels} from './duels.js';
import {coop} from '../coop/state.js';import {createSharedDuels} from './duelsTogether.js';   // CO-OP
import {HITCH,HITCH_COURT} from '../data/land/hitch.js';
import {createFilm} from './film.js';
import {createQuests} from '../quests/world.js';
import {addLeaves} from '../games/chance.js';
import {know,storyState} from '../story/facts.js';
import {fighting} from '../bellwake/calm.js';
import {menuOpen} from '../menus.js';
import {isWasd} from '../controls/scheme.js';
import {getVolume} from '../audio.js';
import {addHelp,PAGE_KEYS} from '../data/controls.js';
import {STALLS} from '../data/stalls.js';
import {newOnStall} from '../smith/stallRules.js';
import {hasNews} from '../smith/smithRules.js';

// What each land has to tell. Loaded only when somebody goes there.
const TOLD={redmoon:()=>Promise.all([import('../data/quests/redmoon/index.js'),import('../data/people/redmoon.js'),import('../data/people/redmoonDress.js'),import('../data/land/redmoonFilm.js'),import('../data/land/redmoonIndoors.js'),import('../data/tower/index.js'),import('../data/petHandlers.js')/* PET BATTLES */])
  .then(([q,p,d,f,n,t,h])=>{const all=n.indoors({quests:q.QUESTS,people:p.PEOPLE});all.people=[...all.people,...t.towerPeople(),...h.PEOPLE];return {crowd:n.CROWD.map(x=>({...x,look:{...x.look,scale:x.look.scale*d.SIZE}})),quests:all.quests,scenes:[...n.placed(q.SCENES),...t.SCENES,...h.SCENES],dress:{...d.DRESS,...t.DRESS,...h.DRESS},people:all.people.map(x=>({...x,look:{...x.look,scale:(x.look?.scale||1)*d.SIZE}})),film:f.ARRIVAL,look:'redmoon'};})};
export const tells=id=>TOLD[id]?.()||null;

export function createStory(env,land,H,views,told,rooms=null){
  const {scene,player,camera,st,enemies}=env,{G,moveTo}=env.game,params=new URLSearchParams(location.search);
  const ways=createPaths(H),folk=createPeople({scene,people:[...told.people,...(told.crowd||[])],dress:{...told.dress,...Object.fromEntries((told.crowd||[]).map(c=>[c.id,{wear:c.wear,build:c.build,poses:c.pose?[{pose:c.pose,y:c.y||0}]:[]}]))},know:w=>!!hero&&know(hero,w,{zone:land.id})}),duels=coop.on?createSharedDuels(env,{folk,quests:()=>quests}):createDuels(env,{folk});
  let together=null,guests=null/* the Tower: js/tower/tower.js */,pets=null/* js/battles/corner.js */,hero=null,quests=null,due=0,film=null,waits=false,button=null;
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
  const live=()=>G.running&&!!G.hero&&!st.dead;

  // ---- walking to somebody: corner by corner ----
  let steps=null,tap=0;
  // A click on the ground behind a corner, a lamp or a wall: he walks around it. Straight ways and long detours stay as they always were.
  function goTo(p){
    if(rooms?.here||isWasd()||!live()||enemies.some(e=>!e.dead&&Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z)<4))return false;
    const a=[player.position.x,player.position.z],b=[p.x,p.z],l=Math.hypot(a[0]-b[0],a[1]-b[1]),under=views.lift?.hero.under;if(l>45||ways.straight(a,b,under))return false;
    const w=ways.find(a,b,under);if(!w)return false;let long=0;for(let i=1;i<w.length;i++)long+=Math.hypot(w[i][0]-w[i-1][0],w[i][1]-w[i-1][1]);if(long>(l<5?l*2+6:l*4+18))return false;   // a near click never sends him far away, a far one finds the stairs
   
    steps=w.slice(1);st.target=null;tap=.35;next();return true;
  }
  function walkTo(x,z){const p=player.position;[x,z]=rooms?.toward([x,z])||[x,z];const w=rooms?.here?[[p.x,p.z],[x,z]]:ways.find([p.x,p.z],[x,z],H===views.H&&views.lift?.hero.under)||[[p.x,p.z],[x,z]];steps=w.slice(1);st.target=null;next();}
  function next(){if(!steps?.length){steps=null;return;}moveTo.set(steps[0][0],0,steps[0][1]);G.moving=true;}
  function follow(dt){
    if(!steps)return;if((tap-=dt)>0&&env.game.G.held){moveTo.set(steps[0][0],0,steps[0][1]);G.moving=true;}      // a hand that shakes a little while it clicks
    const p=player.position,[x,z]=steps[0];
    if(Math.hypot(moveTo.x-x,moveTo.z-z)>.05||st.target){steps=null;return;}                       // he clicked somewhere else
    if(Math.hypot(p.x-x,p.z-z)<(steps.length>1?.7:.2)||!G.moving){if(!G.moving&&Math.hypot(p.x-x,p.z-z)>1.2){steps=null;return;}steps.shift();next();}
  }

  // ---- nobody walks through people ----
  const bumps=new Map();
  function bump(){for(const m of folk.list){let c=bumps.get(m);if(!c){bumps.set(m,c={x:0,z:9999,r:.34});env.circles.push(c);}const on=m.root.visible&&m.mdl&&!m.on&&m.id!==duels.man&&!m.root.userData.along;/* who walks along never pins him against a wall */c.x=on?m.root.position.x:0;c.z=on?m.root.position.z:9999;}}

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
  let telling='';
  function tell(){const s=quests.talk.state?.scene||'';if(s===telling)return;telling=s;if(s==='when.loop.open')duels.boss?.undo?.();if(s==='when.boats.dawn')env.game.G.vale.moon?.sunrise?.();}

  // ---- who keeps a shop here: the one shop window of the game (js/data/stalls.js) ----
  function shop(p){
    const s=STALLS[p.id];if(!s||!know(hero,s.when,{zone:land.id}))return null;
    return {ask:s.ask,sign:(s.opens==='wares'?newOnStall(hero,p.id,{zone:land.id}):hasNews({...hero,inv:st.inv,eq:st.eq},s.opens))?s.opens:null,open:line=>import('../game/shops.js').then(m=>m.openStall(p,s,line))};
  }

  // ---- the hero of this visit ----
  function meet(h){
    quests?.dispose();hero=h;storyState(h).met.gambler??=h.shopSeen?.gambler===undefined?0:1;/* somebody who was at Merry's table before the game wrote that down */hero.gold=st.gold;hero.lvl=st.lvl;
    quests=createQuests({...told,scene,player,hero,camera,zone:land.id,sfx:env.sfx,toast:env.toast,banner:env.banner,raise,
      save(){hero.gold=st.gold;env.save();},walkTo,place:(x,z)=>[x,0,z],path:(a,b,who)=>who==='guide'&&between(a,b)===false?null:who==='guide'&&(b=rooms?.toward(b)||b,rooms?.here)?[a,b]:ways.ask(who||'guide',a,b,who==='guide'&&views.lift?.hero.under),
      clear,within,apart,through:between,coop:coop.on,did:(...a)=>together?.did(...a),/* CO-OP */fight:spec=>{G.moving=false;return duels.fight(spec);},ownBody:true,
      give(r){if(r.gold)env.gold(r.gold);if(r.xp)env.game.xp(r.xp);if(r.xp&&hero.fairChance?.met)addLeaves(hero,60);hero.gold=st.gold;hero.lvl=st.lvl;},
      busy:()=>!live()||duels.on||duels.kneeling||enemies.some(e=>fighting(e)&&Math.hypot(e.g.position.x-player.position.x,e.g.position.z-player.position.z)<15),
      turn(a,dt){const d=a-player.rotation.y;player.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-dt*7));},
      pause(on){G.paused=on;G.running=!on&&!!G.hero&&!st.dead;if(on){G.moving=G.held=false;env.save();}},
      greet:(p,asking)=>guests?.greet(p,asking)||pets?.greet(p,asking)||null,away:p=>!!guests?.away(p),shop,pages:()=>G.favors?.unlocked().length?[{name:'People who owe you one',open:()=>G.favors.openPage()}]:[],onEvent(e){if(e.type==='scene')G.moving=G.held=false;guests?.hear(e);pets?.hear(e);}});
    const named=new Set(told.people.map(p=>p.id));for(const p of folk.list)if(named.has(p.id))quests.body(p.id,p.root,{walk:p.walk});
  }
  // ---- the first time he sees it ----
  function arrive(){
    if(coop.on)return;   // CO-OP: nobody stands and watches while the other one fights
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
    get quests(){return quests;},set together(t){together=t;},set guests(g){guests=g;},set pets(g){pets=g;},folk,ways,duels,get film(){return film;},people:folk.list,walkTo,
    reset(){if(!G.hero)return;duels.stop();steps=null;if(G.hero!==hero)meet(G.hero);else quests.refresh();arrive();},
    update(dt){due+=dt;hero&&(hero.gold=st.gold,hero.lvl=st.lvl);duels.update(dt);follow(dt);bump();crowd(dt);},
    // after the camera has its place, every drawn frame
    frame(cam,dt){
      if(G.hero&&G.hero!==hero)meet(G.hero);if(!quests)return;
      if(film&&waits&&!document.getElementById('load')){waits=false;film.start();}                  // not under the loading screen
      film?.update(dt);ways.update();
      tell();if(quests.talking){st.invuln=Math.max(st.invuln||0,.3);G.moving=G.held=false;}
      if(!film&&!views.far){quests.camera(cam);const f=quests.focus;if(f)seen.value.set(f.x,f.y-1.2,f.z);}cam.updateMatrixWorld();
      quests.update(film?0:due);const step=Math.min(.1,due||(G.paused?0:dt));due=0;
      folk.update(film?dt:step,player.position.x,player.position.z);
      const seat=guests?.seat?.()||0;posed(player,duels.kneeling?'kneel':seat?'sit':quests.talking&&/^down\.count/.test(quests.talk.state?.scene||'')?'floor':null,dt,seat);
    },
    clickAt(p,e){return !!quests&&!film&&(quests.clickAt({x:p.x,z:p.z,sx:e?.clientX,sy:e?.clientY})||!!e&&goTo(p));},
    fall:()=>duels.fall(),
    // Who must stay asleep because a story needs them quiet (js/land/... the giants ask this)
    asleep:id=>{const on=(q,...steps)=>{const r=hero?.quests?.['redmoon.'+q];return !!r&&!r.out&&(!steps.length||steps.includes(r.step));};
      return id==='shepherd'?on('moor','pasture')||on('coveredNail','count'):id==='longlegs'?on('dues'):false;}
  };
}
