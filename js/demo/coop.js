// DEMO WITH A FRIEND (?demo&coop): the Drowned Keep for two. js/game/start.js makes this as G.demo instead of js/demo/index.js; no quest people
// here, only what follows a hero into the Keep: his place cards (js/demo/keep.js), the numbers for the closing page (hero.demo), and that page.
//   won, theirs   the Captain is down / the friend has seen his cards      after   the closing page has been and gone
//   hear(what)    a word from the friend's browser (coop.tell('demo', ...))   fresh()   the run starts over
// Nobody loses his place in his own story: the Keep counts for a hero whose story has reached it, for anybody else it is simply a run.
import {coop} from '../coop/state.js';
import {COOP} from '../data/coop.js';
import {guardShare,hitShare} from '../data/demo/fights.js';
import {book} from './book.js';
import {createKeep} from './keep.js';
import {createClosing} from './closing.js';
import {menuOpen} from '../menus.js';
import {createCoopTown} from './coopTown.js';

export function createDemo(g){
  if(g.ZONE.kind==='town')return createCoopTown(g);   // TOGETHER IN TOWN
  const {G,st,enemies,saveNow,bossChest,ZONE}=g,el=id=>document.getElementById(id);
  const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('../../css/demo.css',import.meta.url).href;document.head.append(css);
  const shout=createShout(),env={...g,shout,menuOpen},keep=createKeep(env),closing=createClosing(env);
  const S={won:false,mine:false,theirs:false,after:false,quiet:0,wait:0,told:false,said:''};
  let hero=null,dead=false,before=false,friendCards='',mineCards='';
  const story=()=>hero?.quests?.['demo.table'],here=q=>!!q&&(q.step==='keep'||q.step==='home'||!!q.out);
  const cards=()=>['bosun','cook','lookout'].filter(k=>hero?.quests?.['demo.'+k]?.out==='done').join();
  const beaten=()=>hero.scaling?.beaten?.[ZONE.id];
  function meet(h){hero=h;book(h);before=(beaten()?.length||0)>0;pass();}
  // one Bosun's card is enough for the two of them; the cup and the Lookout's call are each hero's own
  function pass(){const q={...hero.quests};if(friendCards.includes('bosun'))q['demo.bosun']={out:'done'};keep.meet({...hero,quests:q});}
  function win(){
    S.won=true;S.mine=S.theirs=S.after=S.told=false;S.quiet=S.wait=0;const d=book(hero);
    if(here(story())){d.t||=Math.round(hero.playTime||0);S.said='This counts for your story too. Somebody in Applebell is waiting to hear it.';}
    else{if(!before&&beaten())delete hero.scaling.beaten[ZONE.id];S.said=story()?'Your own story waits right where you left it.':'Everything you earned is saved. Your own story starts in Applebell Green.';}
    saveNow();
    // back in after a reload: the chest is still his
    if(hero.treasure&&!hero.treasure.seen)setTimeout(()=>{if(G.bossBeaten&&!bossChest.waiting&&!hero.treasure.seen)bossChest.spawn(...ZONE.bossSpawn);},2600);
  }
  const busy=()=>!!document.querySelector('dialog[open],#inv.open')||el('hatch')?.classList.contains('on')||menuOpen()||!G.running;
  function page(){
    const d=book(hero),was=d.closed,count=here(story());d.with=coop.friend?.name||coop.friendName;d.page=hero.treasure?.id;
    closing.open(hero,{guest:coop.host?28:29,home:()=>coop.leave()});
    if(!count){if(was)d.closed=was;else delete d.closed;saveNow();}   // his own closing page still comes, at the end of his own story
  }
  function ending(dt){
    if(S.after||closing.on)return;
    if(S.mine&&book(hero).page===hero.treasure?.id){S.after=true;return;}          // seen and closed
    const done=!hero.treasure||hero.treasure.seen;S.quiet=done&&!busy()?S.quiet+dt:0;
    if(!S.mine){if(S.quiet<1.2)return;S.mine=true;coop.tell('demo','done');}
    S.wait+=dt;const f=coop.friend;
    if(f&&!S.theirs&&!S.told&&S.wait>1){S.told=true;g.toast(f.name+' is still looking at the cards.');}
    if(S.quiet>.4&&(!f||S.theirs||S.wait>COOP.demo.page))page();
  }
  return {
    closing,keep,shout,quests:null,talking:false,
    get hero(){return hero;},get theirs(){return S.theirs;},get after(){return S.after;},get said(){return S.said;},state:S,
    hear(what,v){if(what==='done')S.theirs=true;else if(what==='cards'){if(v!==friendCards){friendCards=v;if(hero)pass();}}else if(what==='gone')for(const n of v){const e=g.foeOf(n);if(e&&!e.dead){e.dead=.001;g.poof(e.g.position.x,e.g.position.z,.6);}}},
    fresh(){if(closing.on)closing.close();Object.assign(S,{won:false,mine:false,theirs:false,after:false,quiet:0,wait:0});if(hero)before=before||(beaten()?.length||0)>0;},
    update(dt){
      if(!G.hero)return;if(G.hero!==hero)meet(G.hero);shout.update(dt);if(closing.on)return;
      if(!coop.live)return;const d=book(hero);if(st.dead&&!dead)d.falls=(d.falls||0)+1;dead=st.dead;
      if(coop.friend){const c=cards();if(c!==mineCards||S.sent!==coop.friend){mineCards=c;S.sent=coop.friend;coop.tell('demo','cards',c);}}
      keep.update(dt);
      // the Bosun's men walk off without a fight: the friend's browser has to hear it
      if(coop.host){const off=enemies.filter(e=>e.calm?.nod&&e.dead&&!e.toldGone&&e.nid);if(off.length){for(const e of off)e.toldGone=true;coop.tell('demo','gone',off.map(e=>e.nid));}}
      if(G.bossBeaten&&!S.won)win();if(S.won)ending(dt);
    },
    frame(){},restore(){},clickAt:()=>false,room:()=>undefined,
    help:e=>hitShare(hero?.cls,e),
    guard(d){const k=guardShare(hero?.cls,!!G.boss);return k!==1?Math.max(1,Math.round(d*k)):d;},   // as in js/demo/index.js
    fall(){return keep.fall();},
    damage(d){if(hero&&d>book(hero).hit)hero.demo.hit=d;}
  };
}
// Words somebody calls in the middle of a fight (the look is #demoShout in css/demo.css, as in js/demo/index.js)
function createShout(){
  const box=document.createElement('div');box.id='demoShout';box.setAttribute('role','status');document.body.append(box);let left=0;
  const f=(who,text)=>{box.replaceChildren(Object.assign(document.createElement('b'),{textContent:who}),Object.assign(document.createElement('span'),{textContent:text}));box.classList.remove('on');void box.offsetWidth;box.classList.add('on');left=2.6+text.length*.055;};
  f.update=dt=>{if(left>0&&(left-=dt)<=0)box.classList.remove('on');};return f;
}
