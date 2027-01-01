// DEMO (?demo): the first hour. One golden thread through Applebell Green, Bellwake Vale and the Drowned Keep, told with the quest engine
// (js/quests/world.js) and the one talk window. js/game/start.js makes it once per page as G.demo (null without the switch) and calls:
//   update(dt)       every frame after the game has moved      frame(cam,dt)/restore(cam)   around the drawing (the talk moves the camera)
//   clickAt(p,e)     a click on the world, true = it was for somebody          fall()   the hero is about to die, true = he gets up again
//   damage(d)        a hit of the hero's (for the closing page)
// Data: js/data/demo/ (people, thread, fights, places, finds, stories). What the Vale gets on top: js/demo/vale.js. Saved: hero.demo (book.js).
import * as THREE from 'three';
import {createQuests} from '../quests/world.js';
import {createPeople} from '../land/people.js';
import {keyLabel} from '../controls/scheme.js';
import {isWasd} from '../controls/scheme.js';
import {menuOpen} from '../menus.js';
import {SCHEMES,PAGE_KEYS} from '../data/controls.js';
import {know} from '../story/facts.js';
import {fighting} from '../bellwake/calm.js';
import {STALLS} from '../data/stalls.js';
import {BOOK,bookOf} from '../data/demo/index.js';
import {createWays} from './ways.js';
import {guardShare,hitShare} from '../data/demo/fights.js';
import {createBrawls} from './brawl.js';
import {book} from './book.js';
import {CAVE_BACK,CAVE_OUT,FALL,SLIDE,inCave} from '../data/demo/cave.js';
import {knocker} from './props.js';
import {createValeTalk} from '../bellwake/dialogue.js';
import {createScenery} from './scenery.js';
import {createStoryProps,STORY_BODIES} from './storyProps.js';
import {createKeep} from './keep.js';
import {createClosing} from './closing.js';
import {createSpoils} from './spoils.js';
import {createSky} from './sky.js';
import {createTalkView,VIEW} from './talkView.js';
import {NEW} from '../data/newLooks.js';
import {highAt} from '../data/demo/high.js';
import {composer} from '../game/index.js';

import {ELITE_TITLES} from '../data/elites.js';
ELITE_TITLES.sailor='Quartermaster';   // there is only one Bosun in the demo

const TOWN='applebellGreen',VALE='bellwake',KEEP='drownedKeep';
// the way out of this land to that one
const EXITS={[TOWN]:{[VALE]:[0,-15.6],[KEEP]:[0,-15.6]},[VALE]:{[TOWN]:[-9.5,95.6],[KEEP]:[19,75]},[KEEP]:{}};
export function createDemo(g){
  const {scene,camera,player,G,st,enemies,circles,walkable,groundY,sfx,toast,banner,saveNow,moveTo,gainXp,ZONE}=g,zone=ZONE.id;
  if(![TOWN,VALE,KEEP].includes(zone))return null;
  const shout=createShout(),env={...g,shout,menuOpen},data=bookOf(zone,EXITS[zone],k=>k==='P'?'2':keyLabel(k)),ways=createWays({walkable,circles});
  const dress=Object.fromEntries(data.people.map(p=>[p.id,{wear:p.wear||[],build:p.build,idle:p.idle,poses:p.poses,seat:p.seat}]));
  let hero=null,quests=null,brawls=null,steps=null,tap=0;
  const folk=createPeople({scene,people:data.people.filter(p=>!p.body),dress,know:w=>!!hero&&know(hero,w,{zone})});
  const made=new Map(data.people.filter(p=>p.body).map(p=>{const m={knocker,...STORY_BODIES}[p.body]();m.root.name='person:'+p.id;scene.add(m.root);return [p.id,m];}));
  const extra=createScenery(env,zone),tales=createStoryProps(env,zone),keep=zone===KEEP?createKeep(env):null,closing=createClosing(env),spoils=zone===VALE?createSpoils(env):null,vale=zone===VALE?createValeTalk(env,()=>G.vale?.demo&&{told:G.vale.demo.told,state:G.vale.demo.kit.trip.state}):null;
  const live=()=>G.running&&!!G.hero&&!st.dead&&G.warm,near=(e,r)=>Math.hypot(e.g.position.x-player.position.x,e.g.position.z-player.position.z)<r;

  // ---- on foot: around corners, up to somebody ----
  let whither=null,again=0;   // caught on an edge on the way: look for the way again from here, three times at most
  function walkTo(x,z,retry){if(!retry)again=0;whither=[x,z];const p=player.position,w=ways.find([p.x,p.z],[x,z]);steps=w.slice(1);st.target=null;tap=.35;next();}
  function next(){if(!steps?.length){steps=null;return;}moveTo.set(steps[0][0],0,steps[0][1]);G.moving=true;}
  function follow(dt){if(!steps)return;if((tap-=dt)>0&&G.held){moveTo.set(steps[0][0],0,steps[0][1]);G.moving=true;}const p=player.position,[x,z]=steps[0];
    if(Math.hypot(moveTo.x-x,moveTo.z-z)>.05||st.target){steps=null;return;}
    if(Math.hypot(p.x-x,p.z-z)<(steps.length>1?.7:.2)||!G.moving){if(!G.moving&&Math.hypot(p.x-x,p.z-z)>1.4){steps=null;if(whither&&again++<3)walkTo(...whither,true);return;}steps.shift();next();}}

  // the cave behind the waterfall is a pocket of its own: its door on this side
  // (inside, the slide goes down only: above it the way out is back up, on the shore it is the quick one)
  const upper=a=>a[1]>=215;
  function through(a,b){if(zone!==VALE)return null;const i=inCave(...a),o=inCave(...b);
    if(i&&o)return upper(a)&&!upper(b)?SLIDE[0]:null;
    if(i)return upper(a)?CAVE_BACK:CAVE_OUT;
    return o?Math.hypot(a[0]-FALL.ledge[1][0],a[1]-FALL.ledge[1][1])<3?FALL.mouth:FALL.ledge[1]:null;}
  // the paper lanterns of the town hang as high as a head. Counted once at the start: later only those in the picture are in the list
  let hung=null;function lamps(){if(!hung){hung=[];const m=new THREE.Matrix4(),v=new THREE.Vector3();if(zone===TOWN)scene.traverse(o=>{if(o.isMesh&&o.userData.part==='lantern'&&(o.updateWorldMatrix(true,false),true))for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){m.copy(o.matrixWorld);if(o.isInstancedMesh){const q=new THREE.Matrix4();o.getMatrixAt(i,q);m.multiply(q);}(o.geometry.boundingBox||(o.geometry.computeBoundingBox(),o.geometry.boundingBox)).getCenter(v).applyMatrix4(m);if(v.y<2.6)hung.push([v.x,v.z]);}});}return hung;}
  // ---- the hero of this visit ----
  function meet(h){
    quests?.dispose();hero=h;book(h);h.gold=st.gold;h.lvl=st.lvl;
    quests=createQuests({...data,...(NEW.closeTalks?{view:VIEW,sight:createTalkView(scene)}:{}),scene,player,hero,camera,zone,sfx,toast,banner,walkTo,
      save(){hero.gold=st.gold;hero.lvl=st.lvl;saveNow();},place:(x,z)=>[x,groundY(x,z)||0,z],through:zone===VALE?through:undefined,path:(a,b,who)=>ways.ask(who||'guide',a,through(a,b)||b),
      free:(x,z)=>ways.free(x,z,.3),low:(x,z)=>lamps().some(([a,b])=>Math.hypot(a-x,b-z)<.95),fight:(spec)=>{G.moving=false;return brawls.start(spec,'demo.bosun');},
      give(r){if(r.gold){st.gold=Math.max(0,st.gold+r.gold);document.getElementById('gold').textContent=st.gold+' gold';}if(r.xp)gainXp(r.xp);if(r.pots){st.pots+=r.pots;g.updPots();sfx('potion');}if(r.stone)g.runTreasure?.({gold:[0,0],coins:0,stones:r.stone},player.position.x,player.position.z);hero.gold=st.gold;hero.lvl=st.lvl;},
      busy:()=>!live()||!!brawls?.on||closing.on||enemies.some(e=>fighting(e)&&near(e,15)),
      turn(a,dt){const d=a-player.rotation.y;player.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-dt*7));},
      pause(on){G.paused=on;G.running=!on&&!!G.hero&&!st.dead;if(on){G.moving=G.held=false;saveNow();}},
      shop,greet:()=>null,away:p=>p.id==='demo.bosun'&&!!brawls?.boss||!!p.guest&&(!!brawls?.on||hero.quests['demo.bosun']?.step==='card'),   // he watches his party, until he steps in himself
      onEvent});
    brawls=createBrawls(env,quests);
    // where a shouting person's head is: his body on the street, or the enemy he has become
    shout.find=who=>{const p=data.people.find(x=>x.id===who);if(!p)return null;return ()=>{const b=brawls.boss,at=b?[b.g.position.x,b.g.position.z]:quests.where(who),v=new THREE.Vector3(at[0],1.95*(p.look?.scale||1)+(groundY(...at)||0),at[1]).project(camera);return v.z<1?[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]:null;};};
    for(const p of folk.list)quests.body(p.id,p.root,{walk:p.walk});for(const [id,m] of made)quests.body(id,m.root);
    extra.meet?.(hero,quests);tales.meet(hero,quests,folk);keep?.meet?.(hero,quests);vale?.meet?.(hero,quests);
    invite();
  }
  // Somebody who keeps a shop: `opens` on the person (js/data/demo/stories/), the one shop window of the game
  function shop(p){if(!p.opens||!know(hero,p.opensWhen,{zone}))return null;const s=STALLS[p.id]||{ask:p.ask||'Show me what you do.',opens:p.opens,hello:p.shopHello||['Take your time.','Look, touch, think about it.'],back:p.back||'Back to '+p.name};
    return {ask:s.ask,sign:hero.shopSeen?.['demo.'+p.id]?null:p.opens==='stones'?'stones':p.opens,open:line=>{(hero.shopSeen??={})['demo.'+p.id]=1;import('../game/shops.js').then(m=>m.openStall(p,s,line));}};}
  // The three cards become three stories the moment the Knocker has told him about them.
  function invite(){const m=hero.quests['demo.table'];if(!m||m.out||m.step!=='cards')return;let k=3;for(const id of ['demo.bosun','demo.cook','demo.lookout'])if(!hero.quests[id]){quests.act({type:'start',quest:id});const r=hero.quests[id];if(r)r.t+=k--;}
    hero.questsTracked=['demo.bosun','demo.cook','demo.lookout'].find(id=>!hero.quests[id]?.out)||null;quests.refresh(true);}
  function onEvent(e){
    if(e.type==='scene'){G.moving=G.held=false;steps=null;}
    if(e.type==='step'&&e.step==='cards'||e.type==='end'&&/^demo\.(bosun|cook|lookout)$/.test(e.quest))setTimeout(invite,0);
    if(e.type==='end'&&e.quest==='demo.table')hero.demo.home=1;
    extra.hear?.(e);keep?.hear?.(e);
  }

  // ---- nobody walks through people ----
  const bumps=new Map();
  function bump(){for(const [id,root,on] of [...folk.list.map(m=>[m.id,m.root,m.root.visible&&!!(m.mdl||m.made)&&!m.on]),...[...made].map(([id,m])=>[id,m.root,true])]){let c=bumps.get(id);if(!c){bumps.set(id,c={x:0,z:9999,r:.42});circles.push(c);}c.x=on?root.position.x:0;c.z=on?root.position.z:9999;}}

  globalThis.tfDemo=()=>api;
  for(const s of Object.values(SCHEMES))if(!s.help.some(h=>h[0]==='Journal'))s.help.push(['Journal','J']);
  addEventListener('keydown',e=>{const page=PAGE_KEYS[e.code];if(!page||page==='guilds'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||!quests||quests.talking||!live()||menuOpen()||e.target.closest?.('input,textarea')||document.querySelector('dialog[open],#inv.open'))return;e.preventDefault();quests.openJournal(page);});

  lamps();
  const sky=zone===KEEP?null:createSky(scene);let skyWarm=30;sky?.show(camera);   // drawn behind the loading screen once, so that the first talk doesn't have to build it
  
  // Applebell: everything is drawn once behind the loading screen, also what stands out of the picture (8 programs less on the first walk to the gate)
  let whole=[];if(zone===TOWN)scene.traverse(o=>{if(o.isMesh&&o.frustumCulled){o.frustumCulled=false;whole.push(o);}});
  let calm=1;const keepCam={p:new THREE.Vector3(),q:new THREE.Quaternion(),on:false,fog:0};let due=0,dead=false;
  const api={
    zone,env,ways,lamps,get quests(){return quests;},get hero(){return hero;},get brawls(){return brawls;},closing,keep,shout,
    get talking(){return !!quests?.talking||!!vale?.talking;},
    update(dt){
      if(skyWarm&&G.warm&&!--skyWarm){sky?.hide();for(const o of whole)o.frustumCulled=true;whole=[];}if(!G.hero)return;if(G.hero!==hero)meet(G.hero);if(st.dead&&!dead)book(hero).falls=(hero.demo.falls||0)+1;dead=st.dead;hero.gold=st.gold;hero.lvl=st.lvl;
      if(zone===VALE&&!g.travel.arenaSpot())g.travel.addArena(-9.5,94,true);   // the way back to Applebell stands at the landing
      const on=G.running&&!G.paused;due=on?dt:0;
      if(api.talking){if(enemies.some(e=>fighting(e)&&near(e,24)))st.invuln=Math.max(st.invuln||0,.3);G.moving=G.held=false;steps=null;}
      if(on){follow(dt);brawls.update(dt);keep?.update(dt);bump();}
      if(closing.on||g.stage?.on){closing.update(dt);for(const m of folk.list)m.root.visible=false;return;}   // the hero alone on his stage (the Bag, the closing page)
      extra.update?.(dt);spoils?.update(on?dt:0);tales.update(dt);vale?.update(on?dt:0);closing.update(dt);shout.update(dt);
      quests.update(on?dt:0);
      folk.update(on?dt:0,player.position.x,player.position.z);
      for(const [id,m] of made){const s=quests.talk.state;m.speak?.(!!s?.speaking&&quests.talking&&quests.book.scenes.get(s.scene)?.lines.find((l,i)=>i===s.n)?.who===id);m.update(dt);}
    },
    frame(cam){keepCam.on=false;if(!quests||G.hero!==hero)return;if(!quests.focus&&!vale?.focus)return;keepCam.p.copy(cam.position);keepCam.q.copy(cam.quaternion);keepCam.on=true;if(NEW.closeTalks)composer.closeUp=true;/* no ghost edges up close */quests.camera(cam);vale?.camera(cam);if(sky&&!(zone===VALE&&inCave(player.position.x,player.position.z))){const high=zone===VALE?highAt(player.position.x,player.position.z):0;sky.show(cam,high);
      if(NEW.closeTalks&&high>6&&scene.fog){keepCam.fog=scene.fog.density;scene.fog.density=.0042;}}},   // up here the mist lies far below: the Vale keeps its colors behind the two who talk
    restore(cam){if(!keepCam.on)return;if(NEW.closeTalks)composer.closeUp=false;if(keepCam.fog){scene.fog.density=keepCam.fog;keepCam.fog=0;}sky?.hide();keepCam.on=false;cam.position.copy(keepCam.p);cam.quaternion.copy(keepCam.q);cam.updateMatrixWorld();},
    clickAt(p,e){if(!quests||closing.on)return closing.on;return quests.clickAt({x:p.x,z:p.z,sx:e?.clientX,sy:e?.clientY})||!!vale?.clickAt(p,e,walkTo);},
    beaten(c){spoils?.drop(c);},   // js/bellwake/journey.js: a camp has fallen
    walk(x,z){const p=player.position,at=through([p.x,p.z],[x,z])||[x,z];walkTo(...at);},   // tools/demo/clock.mjs
    fall:()=>!!keep?.fall(),room:()=>keep?.room(),
    damage(d){if(hero&&d>book(hero).hit)hero.demo.hit=d;},
    found:s=>import('./finds/index.js').then(m=>m.showFound?m.showFound(s):banner(s.name)),
    // the star on the map: where the next step is (the door of the cave while he is outside of it)
    pin(){const g=quests&&!quests.talking&&quests.goal();if(!g)return null;const P=player.position,at=through([P.x,P.z],g.at)||g.at;if(zone===VALE&&inCave(...at))return null;return {at:[...at],name:'Your next step',icon:'star',color:'#ffd25e',detail:document.querySelector('#qTrack b')?.textContent||''};},
    // the camera comes closer while there is nobody to fight (not in the Keep), and steps back before a camp is in reach
    closer(dt,wide){const want=zone===KEEP||wide>1.04||brawls?.on||enemies.some(e=>!e.dead&&near(e,24))?1:.84;calm+=(want-calm)*(1-Math.exp(-dt*(want>calm?2.6:.9)));return calm;},
    help:e=>hitShare(hero?.cls,e),
    guard(d){const k=guardShare(hero?.cls,!!G.boss)*(keep?.ease()||1);return k!==1?Math.max(1,Math.round(d*k)):d;},
    cards(){return ['bosun','cook','lookout'].filter(id=>hero?.quests['demo.'+id]?.out==='done');},
    // the Keep opens for guests with a place card (js/travel.js asks; the door in the Vale too)
    allows(id){const m=hero?.quests['demo.table'];if(id===KEEP)return !!m&&(['keep','home'].includes(m.step)||!!m.out);return id===TOWN||id===VALE;},
    why(id){return id===KEEP?'The door won’t budge. The brass fish next to it clears its throat.':'This door isn’t part of the demo. It will still be here when the rest of the world is.';}
  };
  return api;
}
// Words somebody shouts in the middle of a fight: a bubble over the head of the one who shouts, as long as he can be seen, else high on the screen.
// Long enough to read, never over the hero or the one who speaks. at() = where his head is on the window, or null.
function createShout(){
  const box=document.createElement('div');box.id='demoShout';box.setAttribute('role','status');document.body.append(box);const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('../../css/demo.css',import.meta.url).href;document.head.append(css);let left=0,at=null;
  const f=(who,text,where)=>{const n=BOOK.people.find(p=>p.id===who||p.name===who)?.name||who;at=where||f.find?.(who)||null;box.replaceChildren(Object.assign(document.createElement('b'),{textContent:n}),Object.assign(document.createElement('span'),{textContent:text}));box.classList.remove('on');place();void box.offsetWidth;box.classList.add('on');left=2.6+text.length*.055;};
  function place(){
    const p=at?.(),w=box.offsetWidth,h=box.offsetHeight,W=innerWidth,H=innerHeight;let x=W/2-w/2,y=H*.14,side='';
    if(p&&p[0]>-w*.4&&p[0]<W+w*.4&&p[1]>-H*.25&&p[1]<H*.8){
      const top=p[1]-h-H*.035;if(top>H*.145){x=p[0]-w/2;y=top;side='down';}else{const right=p[0]+H*.09,fits=right+w<W*.985;x=fits?right:p[0]-H*.09-w;y=Math.max(H*.145,Math.min(p[1]-h*.3,H*.6));side=fits?'left':'right';}
      x=Math.max(W*.015,Math.min(W*.985-w,x));}
    box.dataset.tail=side;box.style.translate=`${x.toFixed(0)}px ${y.toFixed(0)}px`;box.style.setProperty('--tail',p?Math.max(12,Math.min(88,(p[0]-x)/w*100)).toFixed(0)+'%':'50%');
  }
  f.update=dt=>{if(left>0){place();if((left-=dt)<=0)box.classList.remove('on');}};return f;
}
