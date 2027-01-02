// DEMO: what the three place cards do in the Drowned Keep, and the way into the closing page.
//   the Bosun's card    the men in the first room look the other way
//   the Cook's card     a hot cup in the treasure room: healed, and a warm shield for the Captain's fight
//   the Lookout's card  she sees you fall and calls you back up, once per run
import * as THREE from 'three';
import {sculpt} from '../land/wear.js';
import {book} from './book.js';
// In the new Keep (switch `demoKeep`, js/data/dungeons/drownedKeep.js): the Bosun's men stand at the Toll Gate, the cup waits on the quay before the
// Captain's Table, and when the Captain is down the story remembers it (`done: 'demo.captain'`): the last one still waits behind the great door.
export const CARDS={shield:.45,wakeAt:.6,safe:2.6};
export function createKeep(env){
  const {scene,player,st,G,enemies,sfx,banner,toast,dungeon,groundY,ringFx,num}=env,map=env.ZONE?.map||null,first=map?Math.max(0,map.places.findIndex(p=>p.id==='toll')):0;let nodWave=-1,hero=null,run=null,called=false,cup=null,drunk=false,nod=0,said=false,time=0,fellIn=null,used=null,hard={room:-1,n:0};
  const card=id=>hero?.quests['demo.'+id]?.out==='done';
  function mug(){const m=new THREE.Group();m.add(sculpt((put,line)=>{put('rod','#6b3b26',[0,.32,0],[.42,.64,.42]);put('box','#fff1d8',[0,.66,0],[.8,.05,.8]);put('box','#e2574c',[0,.6,.4],[.78,.16,.03]);put('rod','#2f8f96',[0,.84,0],[.17,.3,.17]);put('thin','#2f8f96',[.21,.84,0],[.1,.11,.4]);put('rod','#c98a3a',[0,.985,0],[.14,.02,.14]);put('ball','#7fbf5a',[.03,1.0,.02],[.07,.02,.03]);put('box','#fff8e8',[-.2,.78,.24],[.22,.17,.02],[-.3,.2,0]);line('#17233f',[[-.27,.8,.262],[-.13,.8,.245]],.008,false);},{ink:.014}));return m;}
  function place(){if(map){const p=env.ZONE.layout.paths.find(q=>q.id==='quay'),s=p.length*.42,q=p.at(s),x=q.x-q.uz*(p.w/2-.75),z=q.z+q.ux*(p.w/2-.75);cup=mug();cup.position.set(x,groundY(x,z),z);cup.scale.setScalar(1.25);scene.add(cup);return;}
    const r=dungeon?.rooms,i=r?.findIndex(x=>x.type==='treasure');if(!r||i<0)return;const R=r[i],x=R.c[0]-R.toNext[1]*2.4+R.toNext[0]*1.1,z=R.c[1]+R.toNext[0]*2.4+R.toNext[1]*1.1;cup=mug();cup.position.set(x,groundY(x,z),z);cup.scale.setScalar(1.25);scene.add(cup);}
  function fresh(){run=G.run;called=used?.called||false;drunk=used?.drunk||false;used=null;nod=0;said=false;if(cup){scene.remove(cup);cup=null;}if(card('cook')&&!drunk)place();}
  return {
    // every fall in the same room makes that room hit 10% softer, three times at most; nobody says so
    ease(){return hard.n&&dungeon?.info?.()?.cur===hard.room?1-.1*Math.min(3,hard.n):1;},
    meet(h){hero=h;run=null;hard={room:-1,n:0};},
    room(){const r=fellIn;fellIn=null;if(r!=null)st.pots=Math.max(st.pots,3);return r;},
    update(dt){
      if(map&&!st.dead)fellIn=null;   // a map stands him up at the door by itself (js/runs/mapGame.js), nobody asks room()
      if(st.dead&&fellIn==null){const i=dungeon?.info?.();if(i){fellIn=i.cur;used={called,drunk};hard=hard.room===i.cur?{room:i.cur,n:hard.n+1}:{room:i.cur,n:1};}}
      if(!hero||!G.run)return;if(run!==G.run)fresh();time+=dt;const info=dungeon?.info?.();
      if(map&&hero.quests&&info?.S?.flags.mini&&!hero.story?.done?.['demo.captain']){((hero.story??={}).done??={})['demo.captain']=1;env.saveNow?.();G.demo?.quests?.refresh?.(true);}
      // the Bosun's men: they come out, see who it is, and lower their arms. Nobody has to fight; the gate opens
      if(card('bosun')&&info&&info.cur===first&&info.state[first]==='active'&&info.wave>=0){
        const live=enemies.filter(e=>!e.dead&&(!map||e.place===first));if(map&&nodWave!==info.wave){nodWave=info.wave;nod=nodWave?2.6:0;}nod+=dt;if(!said&&live.length>1){said=true;env.shout('One of the Bosun’s men','That’s the one from the party! Let ’em by. Hats off, boys.');}
        for(const e of live)if(!e.calm)e.calm={job:'guard',nod:true,seenHp:e.hp,step(e2,p,d){const P=player.position,a=Math.atan2(P.x-e2.g.position.x,P.z-e2.g.position.z);e2.face=a;if(e2.hp<e2.calm.seenHp){for(const x of enemies)if(x.calm?.nod){x.calm=null;x.engaged=true;}said=true;}return false;}};
        if(nod>5&&live.length&&live.every(e=>e.calm)){for(const e of live){e.dead=.001;env.poof(e.g.position.x,e.g.position.z,.6);}}
      }
      if(cup&&!drunk){cup.rotation.y=Math.sin(time*.6)*.08;const d=Math.hypot(player.position.x-cup.position.x,player.position.z-cup.position.z);if(d<1.7){drunk=true;scene.remove(cup);sfx('potion');st.hp=st.maxHp;G.wards.cup={shield:Math.round(st.maxHp*CARDS.shield),time:900};banner('Hot water with a leaf in it');toast('Dabney’s cup: healed, and warm all the way down');ringFx(player.position.x,player.position.z,.4,2.6,new THREE.Color(2.2,1.3,.5),.8);}}
    },
    fall(){if(called||!card('lookout')||st.dead)return false;called=true;st.hp=Math.round(st.maxHp*CARDS.wakeAt);st.invuln=Math.max(st.invuln,CARDS.safe);st.safeShown=performance.now()+CARDS.safe*1000;G.wards.wake=null;delete G.wards.wake;env.shout('Nettie, from very far away',['HEY! GET UP!','I SAW THAT! UP!'][Math.random()<.5?0:1]);sfx('reveal5');ringFx(player.position.x,player.position.z,.4,7,new THREE.Color(1.2,1.5,3),.9);
      for(const e of enemies)if(!e.dead&&!e.def?.boss){const dx=e.g.position.x-player.position.x,dz=e.g.position.z-player.position.z,l=Math.hypot(dx,dz)||1;if(l<7){e.kb.set(dx/l*14,0,dz/l*14);e.stun=Math.max(e.stun,1.2);}}return true;}
  };
}
