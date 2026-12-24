// DEMO: a fight a quest asks for (js/quests/rules.js A FIGHT with `demo:'id'`). Waves that build up, somebody who shouts, and at the end the one who
// gives up on one knee. start(id) -> Promise: true = won, null = the hero left or fell (he may try again).
import {BOSUN} from '../data/demo/fights.js';
import {less} from './camps.js';
export function createBrawls(env,quests){
  const {player,enemies,st}=env;let now=null;
  const V=()=>env.G.vale,dist=(x,z)=>Math.hypot(player.position.x-x,player.position.z-z);
  // the first fight of the game is a camp that is there anyway: wait until it is beaten
  function chairs(){return new Promise(done=>{const c=V()?.demo?.kit.trip.packs().find(c=>c.id===0);if(!c)return done(true);if(!c.group&&!c.met)c.ready=0;let t=0,seen=false;now={update(dt){t+=dt;if(c.group)seen=true;if(!c.group&&(seen||t>2)&&V().demo.kit.trip.state.claimed.has(0)){now=null;done(true);}else if(st.dead||dist(c.x,c.z)>34){now=null;done(null);}}};});}
  function party(S,who){return new Promise(done=>{
    const K=V().demo.kit,mine=[],[cx,cz]=S.at,P=player.position;let w=-1,since=0,boss=null,away=0,over=0;
    function wave(list){let i=0;const n=Object.values(list).reduce((a,b)=>a+b,0),a0=Math.atan2(cx-P.x,cz-P.z);
      for(const [foe,k] of Object.entries(list))for(let j=0;j<k;j++,i++){const a=a0+(i/n-.5)*4.4,r=S.r*(.78+.2*((i*5)%3)),e=K.spawn(foe,...K.firm(cx+Math.sin(a)*r,cz+Math.cos(a)*r,cx,cz),1,false);less(e,S.xp);e.max=e.hp=Math.max(1,Math.round(e.hp*S.soft.hp));e.def={...e.def,dmg:Math.max(1,Math.round(e.def.dmg*S.soft.dmg))};e.engaged=true;e.hold=.2+(i%6)*.12;mine.push(e);}}
    const say=t=>env.shout(who,t);
    function next(){w++;since=0;if(w<S.waves.length){say(S.waves[w].say);wave(S.waves[w].foes);env.sfx('telegraph');return;}
      const B=S.boss;say(B.say);wave(B.with);
      boss=K.spawn(B.type,...K.firm(cx,cz-3,cx,cz),1,false);const d=boss.def={...boss.def,name:B.name,dmg:Math.round(boss.def.dmg*B.dmg),kbMul:.12,size:1.6,yields:()=>{boss.given=true;boss.hp=1;return true;}};boss.max=boss.hp=Math.round(boss.hp*B.hp);boss.spd*=B.speed;boss.big=B.scale;boss.engaged=true;mine.push(boss);env.sfx('boss');}
    const gone=()=>{for(const e of mine)if(!e.dead)e.dead=.001;K.bar?.(null);now=null;};
    now={mine,get boss(){return boss;},update(dt){since+=dt;if(over){over-=dt;if(over<=0){now=null;done(true);}return;}
      const far=dist(cx,cz);away=far>S.r+14&&!mine.some(e=>!e.dead&&dist(e.g.position.x,e.g.position.z)<18)?away+dt:0;if(st.dead||far>75||away>6){gone();if(!st.dead)env.toast('The Bosun goes back to his party.');done(null);return;}
      const alive=mine.filter(e=>!e.dead).length,W=S.waves[w];
      if(boss){boss.g.scale.setScalar(Math.max(boss.g.scale.x,.01)>.9*1?boss.big:boss.g.scale.x);K.bar?.(boss,S.boss.name);if(boss.given||boss.dead){K.bar?.(null);const at=[boss.g.position.x,boss.g.position.z];for(const e of mine)if(!e.dead){e.dead=.001;env.poof(e.g.position.x,e.g.position.z,1);}env.G.shake=Math.max(env.G.shake,.35);env.sfx('victory');over=.7;}}
      else if(w<0||alive<=W.next||since>W.wait)next();}};
  });}
  return {get on(){return !!now;},get boss(){return now?.boss||null;},start:(spec,who)=>spec.demo==='chairs'?chairs():spec.demo==='bosun'?party(BOSUN,who):Promise.resolve(true),update(dt){now?.update(dt);},get now(){return now;}};
}
