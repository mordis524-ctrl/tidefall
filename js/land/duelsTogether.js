// STORY FIGHTS FOR TWO: what js/land/duels.js does, when a friend is in the game (same calls, so js/land/story.js doesn't notice).
// The host's browser runs the fight, whoever asked for it. Whoever stands near fights along:
//   both hit him, he goes for the nearer one who is up, and every blow has the same warning on both screens (each browser asks only its own hero).
//   Down: you drop to one knee and wait. If your friend wins, you win. If they fall too, the fight is lost. Nobody dies.
// Words between the two (js/coop):  duel ask spec · on spec · blow {...} · down · end won wait pose · busy
// Not for two yet: the Hitch (js/boss/hitch.js), he says so.
import * as THREE from 'three';
import {ENEMIES} from '../data/enemies.js';
import {COOP} from '../data/coop.js';
import {enemyStats} from '../scaling.js';
import {coop} from '../coop/state.js';
import {STYLES} from './duels.js';

const NEAR=COOP.lands.redmoon.duel;
export function createSharedDuels(env,{folk,quests}){
  const {scene,player,st,enemies}=env,P=player.position;let now=null,asked=null,quietT=0,rest=0;const down={me:false,friend:false,t:0};
  const ring=new THREE.Mesh(new THREE.RingGeometry(.93,1,64).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#ff5a3c',transparent:true,opacity:0,depthWrite:false,toneMapped:false}));
  const fill=new THREE.Mesh(new THREE.CircleGeometry(1,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#ff5a3c',transparent:true,opacity:0,depthWrite:false}));
  ring.position.y=fill.position.y=.07;ring.visible=fill.visible=false;scene.add(ring,fill);
  const warn=(x,z,r,k)=>{const on=k>0;ring.visible=fill.visible=on;if(!on)return;ring.position.set(x,.07,z);fill.position.set(x,.065,z);ring.scale.setScalar(r);fill.scale.setScalar(r*Math.min(1,k));ring.material.opacity=.9;fill.material.opacity=.32;};
  const spotOf=()=>{const f=now?.foes.find(e=>!e.dead)?.g.position;return f?[f.x,f.z]:now.spec.at||now.spec.from;},off=(x,z)=>{const s=spotOf();return Math.hypot(x-s[0],z-s[1]);};
  const mine=()=>!!now&&!now.over&&(now.near=now.waits.length>0||off(P.x,P.z)<NEAR);
  const later=(done,text)=>{if(quietT<=0){env.toast(text);quietT=25;}setTimeout(()=>done(null),5000);};        // null = nothing happened, he can ask again

  function fight(spec){
    if(spec.body==='hitch')return new Promise(done=>later(done,'The Hitch only ties one at a time for now. Come back on your own.'));
    return new Promise(done=>{
      const m=spec.who&&folk.fighter(spec.who),s={...spec,level:st.lvl,from:m?[m.root.position.x,m.root.position.z]:[P.x,P.z]};
      if(now&&!now.over){if(now.spec.name===s.name&&now.spec.foe===s.foe){now.waits.push(done);return;}later(done,(coop.friend?.name||'Your friend')+' is in the middle of another fight. One at a time.');return;}
      if(coop.host)begin(s,[done]);else{asked={done,s,t:0};coop.tell('duel','ask',s);}
    });
  }
  // both browsers: who fights, and where he stands
  function open(s,waits=[]){
    close();const man=s.who?folk.fighter(s.who):null;down.me=down.friend=coop.knee=false;if(coop.friend)coop.friend.knee=false;down.t=0;
    now={spec:s,time:0,foes:[],man,over:false,waits,blow:null,lent:false,barred:false,away:0};
    if(man&&!waits.length){now.lent=true;quests()?.lend(s.who);}if(man)man.root.position.set(s.from[0],man.root.position.y,s.from[1]);
    return now;
  }
  function dress(e){                                                     // the person's own body does the fighting, the enemy under it is never seen
    e.story=true;if(!e.duel.who)return;e.g.scale.setScalar(1);e.spawn=1;if(e.mdl)e.mdl.body.visible=false;e.g.traverse(o=>{if(o.isMesh&&!o.isSprite)o.visible=false;});
  }
  // ---- the host ----
  function begin(s,waits){
    const duel=open(s,waits);coop.tell('duel','on',s);
    const base=ENEMIES[s.foe]||ENEMIES.sailor,levels=coop.levels(),level=Math.max(base.level||1,Math.round(levels.reduce((a,b)=>a+b,0)/levels.length)),stats=enemyStats(base,level),man=duel.man,style=STYLES[s.who]||STYLES.any,n=man?1:s.n||1;
    const f=coop.friend,both=!!f&&Math.hypot(f.at.x-P.x,f.at.z-P.z)<NEAR;
    for(let i=0;i<n;i++){
      const at=man?s.from:[(s.at||s.from)[0]+Math.sin(i*2.4)*1.8*(i?1:0),(s.at||s.from)[1]-1+Math.cos(i*2.4)*1.8*(i?1:0)];
      const def={...base,...stats,name:s.name||base.name,hp:Math.round(stats.hp*(s.hp||1)),boss:false,ranged:man?false:base.ranged,yields:e=>gives(e)};if(man)def.steady=true;
      const e=env.local(s.foe,...at,def);e.duel={who:man?s.who:'',name:def.name,boss:s.boss?1:0};if(!both)e.hp=e.max=def.hp;e.spawn=man?1:0;if(man){dress(e);e.valeThink=(p,dt)=>think(e,p,dt);}
      duel.foes.push(e);
    }
    function gives(e){
      if(duel.over)return true;
      if(!man){duel.foes=duel.foes.filter(x=>x!==e);if(!duel.foes.length)end(true,600);return false;}
      e.hp=1;end(true,1500,s.until==='knee'?'kneel':'floor');return true;
    }
    let pause=.9,count=0,last=false,to=null;
    function think(e,p,dt){
      duel.time+=dt;e.up=9;const all=up(p);if(!all.length)return false;
      const near=all.reduce((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)<Math.hypot(b.x-p.x,b.z-p.z)?a:b);if(!duel.blow)to=near;to=all.find(h=>h.friend===to?.friend)||near;
      const dx=to.x-p.x,dz=to.z-p.z,d=Math.hypot(dx,dz)||1;let moves=false;const blow=(big,wind,r)=>{const b={x:p.x,z:p.z,r,hit:big&&!last?style.reach*1.9:style.reach,wind,big,last,dmg:stats.dmg*style.hurt*(big?2:1)};coop.tell('duel','blow',b);strike(b);pause=wind+style.rest*(big?1.5:1);};
      if(style.ends&&duel.time>style.ends&&!last&&!duel.blow){last=true;blow(true,1.5,26);coop.tell('say','She stops playing');env.toast('She stops playing');}
      else if(!duel.blow&&e.stun<=0&&!last){
        pause-=dt;if(d>style.reach*.82){const v=style.speed*(pause>0&&d<4?.45:1);p.x+=dx/d*v*dt;p.z+=dz/d*v*dt;moves=true;}else if(pause<=0){count++;const big=!!style.heavy&&count%style.heavy===0;blow(big,big?1.15:style.wind,big?style.reach*1.9:style.reach);}
      }
      const turn=Math.atan2(dx,dz)-(e.face??=e.g.rotation.y);if(!duel.blow||duel.blow.t>.3)e.face+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*9);
      return moves;
    }
  }
  // who is still up and near him
  function up(p){const a=[],f=coop.friend,far=h=>Math.hypot(h.x-p.x,h.z-p.z)>NEAR;if(!st.dead&&!down.me&&!far(P))a.push({x:P.x,z:P.z,friend:false});if(f&&!f.dead&&!down.friend&&!far(f.at))a.push({x:f.at.x,z:f.at.z,friend:true});return a;}
  function end(won,wait=0,pose=null){if(!now||now.over)return;coop.tell('duel','end',won,wait,pose);finish(won,wait,pose);}
  // ---- both ----
  function strike(b){if(now&&!now.over)now.blow={...b,t:b.wind,struck:false};}
  function finish(won,wait,pose){
    const duel=now;if(!duel||duel.over)return;duel.over=true;duel.won=won;duel.blow=null;warn(0,0,1,0);env.bar(null);if(st.target&&duel.foes.includes(st.target))st.target=null;
    if(pose){duel.man?.run(false);duel.man?.as(pose);env.sfx(pose==='kneel'?'soulChime':'slam');}
    for(const e of duel.foes){e.valeThink=()=>false;if(e.duel?.who||won!==true)e.dead=.001;}
    if(down.me){down.me=coop.knee=false;down.t=won?1:2.6;}down.friend=false;if(coop.friend)coop.friend.knee=false;
    duel.man?.run(false);setTimeout(()=>{if(duel.shut)return;duel.shut=true;duel.man?.as(null);if(now===duel)now=null;if(won!==null&&duel.near)rest=1.5;if(duel.lent)quests()?.lend(null);for(const d of duel.waits)d(won);},wait);
  }
  function close(){if(!now)return;const d=now;finish(null,0,null);if(!d.shut){d.shut=true;d.man?.as(null);if(d.lent)quests()?.lend(null);for(const f of d.waits)f(d.won);}now=null;}
  function fall(){
    if(!mine()||off(P.x,P.z)>NEAR+4)return false;st.hp=1;st.target=null;env.game.G.moving=env.game.G.held=false;st.jump=st.dodge=null;env.sfx('land');env.shake(.5);if(down.me)return true;
    down.me=coop.knee=true;coop.tell('duel','down');const f=coop.friend;if(f&&!f.knee&&off(f.at.x,f.at.z)<NEAR)env.toast('On one knee. '+f.name+' can still win this');return true;
  }
  coop.hears.duel=(what,...a)=>{
    if(what==='ask'){if(now&&!now.over)coop.tell('duel',now.spec.name===a[0].name?'on':'busy',now.spec);else begin(a[0],[]);}
    else if(what==='on'){const own=asked&&asked.s.name===a[0].name?[asked.done]:[];if(own.length)asked=null;if(now&&!now.over&&now.spec.name===a[0].name)now.waits.push(...own);else open(a[0],own);}
    else if(what==='busy'&&asked){const d=asked.done;asked=null;later(d,(coop.friend?.name||'Your friend')+' is in the middle of another fight. One at a time.');}
    else if(what==='blow')strike(a[0]);
    else if(what==='down'){down.friend=true;if(coop.friend)coop.friend.knee=true;}
    else if(what==='end')finish(...a);
  };
  return {fight,fall,lay(){},get boss(){return null;},get on(){return mine()||rest>0||!!now?.near&&now.over;}/* until the friend's story has heard how it ended */,get kneeling(){return down.me||down.t>0;},get man(){return now?.man?.me.id||null;},get now(){return now;},
    again(){if(coop.host&&now&&!now.over)coop.tell('duel','on',now.spec);},                            // the friend came back in the middle
    update(dt){
      quietT-=dt;rest-=dt;if(asked&&(asked.t+=dt)>6){const d=asked.done;asked=null;d(null);}
      if(down.me||down.t>0){if(!down.me)down.t-=dt;st.frozen=Math.max(st.frozen,.1);st.invuln=Math.max(st.invuln||0,.4);if(!down.me&&down.t<=0&&st.hp<st.maxHp*.6)st.hp=st.maxHp*.6;}
      if(!now||now.over)return;const duel=now;
      if(coop.guest)for(const e of enemies)if(e.duel&&!e.dead&&!duel.foes.includes(e)){dress(e);e.def={...e.def,name:e.duel.name};duel.foes.push(e);}
      if(coop.guest)duel.foes=duel.foes.filter(e=>!e.dead);
      const e=duel.foes[0];if(e&&duel.spec.boss&&!duel.barred&&mine()){duel.barred=true;env.bar(e,e.def.name);}
      if(e&&duel.man){duel.man.root.position.x=e.g.position.x;duel.man.root.position.z=e.g.position.z;duel.man.root.rotation.y=e.g.rotation.y;duel.man.run(!!e.mv&&!duel.blow,3.2);}
      const b=duel.blow;if(b){
        b.t-=dt;warn(b.x,b.z,b.r,1-b.t/b.wind);if(b.t<=.22&&!b.struck){b.struck=true;duel.man?.swing(.62);env.sfx('swing');}
        if(b.t<=0){duel.blow=null;warn(0,0,1,0);if(b.big){env.sfx('slam');env.shake(.45);env.puff(b.x,b.z);}
          if(b.last)fall();else if(!down.me&&Math.hypot(P.x-b.x,P.z-b.z)<b.hit+.35&&!st.jump&&!st.dodge)env.hurt(b.dmg);}
      }
      if(coop.host&&!duel.over){const s=spotOf(),any=up({x:s[0],z:s[1]}).length;if(any)duel.away=0;else if(down.me||down.friend)end(false,1700);else if((duel.away+=dt)>1.5)end(null);}
    },
    stop(){if(coop.host&&now&&!now.over)coop.tell('duel','end',null,0,null);close();if(asked){asked.done(null);asked=null;}down.me=down.friend=coop.knee=false;down.t=rest=0;}};
}
