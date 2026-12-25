// THE COUNT'S BIG RING, playing side: the room below the Count House, its crowd, One Name (a duel) and Loser's Choice (best of five with rules).
// Data: js/data/ring/ · how they think: brains.js · how they move: bodies.js · the crowd: crowd.js · windows: show.js · things: things.js · check: node tools/ring/check.mjs
//   const ring=createRing({env,rooms,story,look})     update(dt) each game frame · frame(cam,dt) before drawing, also while paused · fall() = he went down in here
//   sway(p,off) his camera · blocks(key) = this key is against the rule · pace() · busy = nobody is asked about doors
// Losing never costs anything: health, potions and cooldowns are what they were before the gong. Saved in hero.ring, see `mine`.
// Room for two against two bosses: opponents live in `foes` (js/tower/foes.js), and everything that hurts goes through `hurt` and `struck`.
import {story,tierOf} from '../scaling.js';   // STORY
import * as THREE from 'three';
import {scene,sun,hemi} from '../core.js';
import {loadPiece,stairLight} from '../kit/stairwater.js';
import {createMarks,createBits,createShocks} from '../fx/giantFx.js';
import {createTowerFoes} from '../tower/foes.js';
import {createWords} from '../tower/words.js';
import {STAGE} from '../tower/stage.js';
import {unlockDye} from '../looks/heroLooks.js';
import {DYES as COLORS} from '../data/dyes.js';
import {know} from '../story/facts.js';
import {inside} from './shapes.js';
import {createCrowd} from './crowd.js';
import {createFloor} from './floor.js';
import {BODIES,readyBodies} from './bodies.js';
import {createBrain} from './brains.js';
import {createShow,chairFor} from './show.js';
import {createThings,hatch,chair,slate,chalk} from './things.js';
import {ringSfx,crowdNoise} from '../audio/ringSounds.js';
import {CAMERA,MARKS,RADIUS} from '../data/ring/play.js';
import {FIGHTERS,FIGHTER} from '../data/ring/fighters.js';
import {RULE,PLAIN,modOf,deal,theirPick,ROUNDS,SHORT,HARDER,LEMON,EDGE} from '../data/ring/rules.js';
import {GUESTS,ANYBODY} from '../data/ring/crowd.js';
import {CHAIR,DYES,GOLD,SONGS,has} from '../data/ring/prizes.js';
import {CALLS,HUB,NOTES,TITLES} from '../data/ring/words.js';

const any=a=>a[Math.floor(Math.random()*a.length)],HUBID='~ring',cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),START=[-3.4,.3],OTHER=[3.4,.3],HALLSPOT=[-8.75,2.9],GATE=[-9.2,0,.7,2.8];
export function createRing({env,rooms,story}){
  const {player,st}=env,G=env.game.G,P=player.position,room=rooms.room('ring'),hall=rooms.room('countHouse'),root=new THREE.Group(),talking=()=>!!story.quests?.talking;root.name='bigRing';
  const hero=()=>env.hero(),mine=()=>(hero().ring??={v:1,beat:{},fair:{},losers:0,best:null,song:'nineAndUp',title:null,got:[]}),keep=()=>env.save(),local=()=>[P.x-room.x,P.z-room.z],W=(x,z)=>[room.x+x,room.z+z];
  const pause=on=>{G.paused=on;G.running=!on&&!!G.hero&&!st.dead;if(on)G.moving=G.held=false;},sfx=ringSfx,show=createShow({pause,sfx:n=>n==='turn'?env.sfx('turn'):sfx(n)}),words=createWords({top:()=>Math.max(78,innerHeight*(F?.kind==='loser'?.165:.1))}),marks=createMarks(scene,MARKS),bits=createBits(scene),shocks=createShocks(scene),foes=createTowerFoes({env,talking});
  let floor,crowd,things,gate,lits=[],spots=[],board=null,seat=null,seatWas='',ready=false,F=null,clock=0,noise=.1,burst=0,shout=2,crowdSat='',dim=0,night=null,down=null,after=[],wasTalking=false,evening=null,beat=0,step=0,lastPlace=null,hatchAt=null,looking=null,calmFor=0;
  const jobs=[];const later=(s,fn)=>{const q={t:s,fn};jobs.push(q);return q;};

  // ---------- the room ----------
  room.build=async()=>{
    const piece=await loadPiece('big_ring'),base=piece.make();base.traverse(o=>{o.matrixAutoUpdate=true;});root.add(base);floor=createFloor();root.add(floor.root);
    const seats=await(await fetch('assets/models/blender/redmoon/big_ring_seats.json')).json();crowd=createCrowd({seats,heroAt:local});root.add(crowd.mesh);await crowd.ready;
    const world=(x,z)=>W(x,z);Object.assign(world,{x:room.x,z:room.z});things=createThings(root,{bits,shocks,world,sfx});gate=base.getObjectByName('gate');lits=Array.from({length:9},(_,i)=>base.getObjectByName('lit_'+(i+1)));
    spots=['#ffdf9e','#bfe8ff'].map((c,i)=>{const s=STAGE.spot({color:c,from:[i?8:-8,11,-9]});root.add(s);return s;});
    board=slate(2.7,1.75);board.position.set(-15.6,5.15,-1.28);root.add(board);
    ready=true;writeBoard();readyBodies();return {root,info:{...piece.info,lights:piece.info.lights},clips:piece.clips};
  };
  room.exit={name:NOTES.up,run:()=>rooms.go('countHouse',{at:[hall.x+HALLSPOT[0]+1.7,hall.z+HALLSPOT[1]+.2]})};
  room.start=()=>{const h=hero(),q=h.quests??={};q['redmoon.stayDown']??={step:'nail',out:'joined',t:0,was:['start']};const n=new URLSearchParams(location.search);if(n.has('all'))for(const f of FIGHTERS)mine().beat[f.id]??={n:1,best:99};if(n.has('friends'))for(const g of GUESTS)q['redmoon.'+g[1]]??={step:'start',out:'done',t:0,was:['start']};rooms.go('ring');};   // test link: &room=ring (&all = everybody can be picked, &friends = everybody has been helped)
  const open=()=>know(hero(),{quest:['redmoon.stayDown','done']});
  rooms.offer('countHouse',{find(x,z){const a=[hall.x+HALLSPOT[0]+1.2,hall.z+HALLSPOT[1]+.4],d=Math.hypot(x-a[0],z-a[1]);return d<1.7&&open()?{d,offer:{name:NOTES.down,run:()=>rooms.go('ring')}}:null;}});
  const desk=room.shape.spots.maude,deskAt=(()=>{const a=Math.atan2(desk[0],desk[1]);return [Math.sin(a)*8.2,Math.cos(a)*8.2];})(),chairSpot=room.shape.spots.chair;
  rooms.offer('ring',{find(x,z){if(F||!ready)return null;const d=Math.hypot(x-room.x-deskAt[0],z-room.z-deskAt[1]);if(d<2)return {d,offer:{name:NOTES.board,run:()=>openBoard()}};return null;}});

  // ---------- who is here ----------
  function sit(){
    const h=hero(),ids=GUESTS.filter(([,q])=>know(h,{quest:['redmoon.'+q,'done']})).map(g=>g[0]),level=chairFor(mine()),sig=ids.join()+level;if(sig===crowdSat)return;crowdSat=sig;const D=[room.shape.spots.maude[0],room.shape.spots.maude[1],1.15];
    crowd.fill(ids,[D,...(level?[[chairSpot[0],chairSpot[1],.95]]:[]),...room.shape.spots.band.map(b=>[b[0],b[1],.5])]);
  }
  function placeChair(){const r=mine(),level=chairFor(r),sig=level+'|'+(r.title||'')+'|'+hero().name;if(sig===seatWas||!ready)return;seatWas=sig;seat?.removeFromParent();seat=null;if(!level)return;seat=chair(level,hero().name,level>1?r.title||titles()[0]:null);seat.position.set(chairSpot[0],chairSpot[3],chairSpot[1]);seat.scale.setScalar(1.12);root.add(seat);}
  const titles=()=>FIGHTERS.filter(f=>mine().beat[f.id]).map(f=>f.title);
  const bestText=()=>{const b=mine().best;const l=b?.fair?`Loser’s Choice won ${b.fair===1?'once':b.fair+' times'}.`:'';return !b?NOTES.none:b.wins.length?`Beat ${b.wins.length===1?'one':b.wins.length} in one visit: ${b.wins.map(i=>FIGHTER[i].short).join(', ')}. ${Math.round(b.time)} seconds in the ring. ${l}`:l;};
  function writeBoard(){if(!board||!hero())return;const r=mine(),b=r.best;board.userData.draw((c,w,h)=>{
    chalk(c,'MY BEST EVENING',w/2,20,w*.8,19,'#ffe08a',900);c.strokeStyle='#f6f1e488';c.lineWidth=2;c.beginPath();c.moveTo(30,33);c.quadraticCurveTo(w/2,37,w-30,32);c.stroke();
    if(!b){chalk(c,'Nothing yet.',w/2,h*.5,w*.8,20);chalk(c,'The chalk is ready.',w/2,h*.66,w*.8,14,'#f6f1e4bb');return;}
    b.wins.slice(0,7).forEach((id,i)=>{const col=i%2,y=50+(i>>1)*20;chalk(c,FIGHTER[id].short,26+col*w*.46,y,w*.36,15,'#f6f1e4',800,'left');c.strokeStyle='#ff8a7a';c.lineWidth=2.4;c.beginPath();c.moveTo(22+col*w*.46,y+1);c.lineTo(26+col*w*.46+c.measureText(FIGHTER[id].short).width+4,y-2);c.stroke();});
    if(b.time)chalk(c,`${Math.round(b.time)} seconds in the ring`,w/2,h-38,w*.86,14);chalk(c,b.fair?`Loser’s Choice: ${b.fair} won`:'and home in time for soup',w/2,h-18,w*.86,13,'#9fe8dc');});}
  function openBoard(kind){looking=kind||looking||'name';show.board(mine(),{kind:looking,pick:(k,id)=>{looking=k;begin(k,id);},song(id){mine().song=id;step=0;keep();},title(t){mine().title=t;keep();},titles,songOn:()=>mine().song,titleOn:()=>chairFor(mine())?mine().title||titles()[0]:null,best:bestText});}

  // ---------- Adelaide ----------
  const ada=()=>{const s=room.shape.spots.maude;return [room.x+s[0],s[3]+2.05,room.z+s[1]];},fill=t=>t.replaceAll('{name}',hero().name).replaceAll('{NAME}',hero().name.toUpperCase()).replaceAll('{foe}',F?.D.short||'').replaceAll('{FOE}',(F?.D.name||'').toUpperCase()).replaceAll('{rule}',(RULE[F?.rule]?.name||'').toUpperCase()).replaceAll('{n}',F?.round||'');
  const call=(list,o={})=>words.say(fill(any([].concat(list))),ada,{key:'ada',big:false,life:2.2,back:'#fff1d2',ink:'#6a1526',...o});
  const guests={
    greet(p,asking){if(p.id!=='adelaide')return null;if(!hero().story?.said?.['ring.first']){if(asking)return 'ring.first';(hero().story.said??={})['ring.first']=1;keep();return 'ring.first';}if(asking)return null;
      story.quests.book.scenes.set(HUBID,{id:HUBID,lines:[{who:'adelaide',text:any(HUB.hello)}],choices:[{text:HUB.board,do:{signal:'ringBoard'}},{text:HUB.how,to:'ring.fair'},{text:HUB.library,to:'ring.library'},{text:HUB.bye}]});return HUBID;},
    away:p=>p.id==='adelaide'&&rooms.here!==room,hear(e){if(e.type==='signal'&&e.name==='ringBoard')after.push(()=>openBoard());},
    pose:()=>down==='hero'?'floor':null};
  story.guests=guests;

  // ---------- a fight ----------
  const mod=()=>F?.mod||PLAIN,free=(x,z,pad=.4)=>Math.hypot(x-room.x,z-room.z)<RADIUS-pad,share=()=>cl(st.hp/st.maxHp),theirs=()=>F?.f?(mod().backward?F.fill[1]:cl(F.f.e.hp/F.f.e.max)):1;
  function begin(kind,id,o={}){          // o.rule: a test starts right away under a rule
    if(F)return;const D=FIGHTER[id];show.close();show.clear();sit();
    F={kind,id,D,mod:PLAIN,rule:null,state:'intro',t:0,time:0,round:1,score:[0,0],played:[],fill:[0,0],...(o.rule&&{rule:o.rule,mod:modOf(o.rule)}),keep:{hp:st.hp,pots:st.pots,potCd:st.potCd,cd:{...st.cd}},gate:room.shape.blocks.push([...GATE])&&room.shape.blocks.at(-1),lost:0};
    sfx('gate');st.hp=st.maxHp;for(const k in st.cd)st.cd[k]=0;readyBodies([id]);st.target=null;G.moving=G.held=false;makeFoe();place();
    if(kind==='name'){later(.7,()=>{if(!F)return;show.hero(hero().name,heroTitle());call(CALLS.name,{big:true});for(let i=0;i<Math.min(10,hero().name.length);i++)later(i*.08,()=>sfx('letter',i));later(.9,()=>{crowd.jump(1.6);sfx('cheer');});});later(3.5,()=>{if(!F)return;show.foe(D);call(CALLS.foe,{big:true});[...D.name].slice(0,12).forEach((_,i)=>later(i*.06,()=>sfx('letter',i)));later(.9,()=>{crowd.jump(1.2);sfx(D.bells>2?'ohh':'cheer');});});later(8.6,go);F.skip=true;}
    else{show.rule(null,F.score);call(CALLS.round,{life:1.6});later(1.7,go);}
  }
  function heroTitle(){const r=mine();if(chairFor(r)&&(r.title||titles()[0]))return r.title||titles()[0];const l=TITLES.filter(t=>!t.when||know(hero(),t.when)).slice(1);return (l.length?Math.random()<.5?l.at(-1):any(l):TITLES[0]).text;}
  function place(){env.travelTo(...W(...START));player.rotation.y=Math.PI/2;if(F?.f){const g=F.f.e.g;g.position.x=room.x+OTHER[0];g.position.z=room.z+OTHER[1];F.f.face=-Math.PI/2;}}
  function makeFoe(){
    const D=F.D,hits=D.hits*(F.kind==='loser'?SHORT:1),[x,z]=W(...OTHER),B=F.body??=BODIES[F.id]();if(F.f)foes.drop(F.f);
    F.f=foes.make({name:D.name,hits,body:B,x,z,face:-Math.PI/2,size:D.size,firm:.12,height:D.height,bar:false,think,gone:()=>won(true)});F.max=F.f.e.max;const D_=F.f.e.def,gives=D_.yields;D_.yields=e=>mod().backward&&F?.state==='fight'?true:gives(e);   // backward: a blow fills the hero up, nobody runs out of health
    F.last=F.f.e.hp;env.bar(null);
    F.brain=createBrain(F.id,ctx);F.open=0;F.front=false;F.away=false;F.waves=[];F.used=null;F.stand=0;
  }
  // what a brain may ask of the ring (js/ring/brains.js)
  const ctx={get P(){return P;},get mod(){return mod();},free,get middle(){return [room.x,room.z];},roll:Math.random,low:()=>mod().backward?1-F.fill[0]:theirs(),mark:m=>marks.add(m),hits:(m,pad)=>inside(m,P.x,P.z,pad),hurt,sfx:n=>sfx(n),shake:n=>env.shake(n),shock:(x,z,a,b,c)=>shocks.add(x,z,a,b,.45,c),spray:(k,x,z,n,c)=>bits.spray(k,x,k==='drop'?.6:.15,z,n,c,k==='drop'?{speed:3.4,up:4.2,size:.24,life:.7}:{speed:3.2,up:4,size:.26,life:.8}),
    say(k){const s=typeof k==='string'?any([].concat(F.D.says[k]||'')):k.text;if(!s)return;if(k==='hit')burst=Math.max(burst,.35);if(F.id==='goat')sfx('meh');words.say(s,()=>[F.f.x,Math.min(3.2,F.D.height+.15),F.f.z],{key:'foe',life:typeof k==='string'?1.5:.75,big:!!k.big,small:!k.big&&typeof k!=='string',back:F.D.colors[0],ink:F.D.colors[1]});},
    front(on){F.front=on;},open(s){F.open=s;},away(on){F.away=on;},back:()=>player.rotation.y,needle:q=>things.needle(q),thread:l=>things.thread(l),snag(){F.snag=.3;},arrive(x,z){bits.spray('wisp',x,1.4,z,10,['#6ff0c0','#c8ffe8'],{speed:1.6,up:2,size:.12,life:.8,pull:-1});},hush(){},
    wave(x,z){let hit=false;things.wave(x-room.x,z-room.z,6.2,13,r=>{if(hit||!F||F.state!=='fight')return;const d=Math.hypot(P.x-x,P.z-z);if(Math.abs(d-r-.2)<.5){if(st.dodge||st.jump){hit=true;return;}hit=true;hurt(F.D.blow.tide||.1,{from:[x,z],push:1.2});}});}};
  // a blow for the hero. share = part of his health, for a whole duel
  function hurt(n,{from=null,push=0,pull=0,dodge=true,jump=false}={}){
    if(!F||F.state!=='fight'||st.dead||(dodge&&st.dodge)||(jump&&st.jump)||st.invuln>0)return false;const M=mod(),d=n*M.hurt*(F.kind==='loser'?HARDER:1);burst=Math.max(burst,cl(d*3,.2,.9));
    if(M.backward){F.fill[1]=Math.min(1,F.fill[1]+d*.95);env.sfx('hurt');env.shake(.2);if(F.fill[1]>=1)later(.01,()=>won(false));}else env.hurt(Math.max(1,Math.round(st.maxHp*d*(story.on()?tierOf('story').dmg:1)/(1-(st.dr||0)))));   // STORY: softer there too
    if(from&&(push||pull)){const a=Math.atan2(P.x-from[0],P.z-from[1]),m=pull?-pull:push;for(let i=0;i<8;i++){const x=P.x+Math.sin(a)*m/8,z=P.z+Math.cos(a)*m/8;if(!free(x,z))break;P.x=x;P.z=z;}G.moving=false;}
    if(d>.1&&Math.random()<.5)react();return true;
  }
  function think(f,p,dt){
    const e=f.e,M=mod();if(F?.f!==f)return false;if(F.state!=='fight'){return false;}
    // what the hero has done since the last frame
    if(e.hp<F.last){let lost=F.last-e.hp;if(F.away)lost=0;lost*=M.hurt;if(M.backward){F.fill[0]=Math.min(1,F.fill[0]+lost/e.max);if(F.fill[0]>=1){F.last=e.hp;won(true);return false;}}else{e.hp=F.last-lost;if(e.hp<=0){e.hp=0;e.def.yields();return false;}}burst=Math.max(burst,cl(lost/e.max*5,0,.8));if(lost/e.max>.05){react();if(Math.random()<.35)ctx.say('hurt');}}
    if(M.backward)e.hp=Math.max(1,e.max*(.001+.998*F.fill[1]));F.last=e.hp;e.stun=0;e.def.frontArmor=F.front?.25:undefined;e.exposed=F.open;e.away=e.entering=F.away?1:0;e.kb.multiplyScalar(.5);
    const m=F.brain.think(f,p,dt),r=Math.hypot(p.x-room.x,p.z-room.z),most=RADIUS-.55;if(r>most){p.x=room.x+(p.x-room.x)/r*most;p.z=room.z+(p.z-room.z)/r*most;}
    if(F.front!==(f.state==='idle'||f.state==='wind'))if(F.id==='peg')F.front=f.state==='idle'||f.state==='wind';return m;
  }
  function go(){if(!F||F.state==='fight')return;if(!F.body.parts&&(F.late=(F.late||0)+1)<40){later(.25,go);return;}           // his body is still on the stairs
    F.skip=false;jobs.length=0;show.noNames();F.state='fight';F.t=0;F.last=F.f.e.hp;lay();sfx('gong');rooms.play('ring','gong');env.bar(F.f.e,F.D.name,[.5]);if(F.kind==='name')call(CALLS.go,{life:1.6});else if(!F.rule)call(CALLS.round,{life:1.4});later(.5,()=>F&&ctx.say('start'));crowd.jump(1);sfx('cheer');}
  // ---- the rule of this round is laid down, or taken up again ----
  function lay(){const M=mod();floor.wet(M.wet?1:0);floor.small(M.ring<RADIUS?M.ring:0);F.swap=M.swap;F.lemon=1.4;F.slide={x:0,z:0};F.fill=[0,0];F.half=F.low=false;if(M.backward)st.hp=1;show.rule(F.rule,F.kind==='loser'?F.score:null);}
  function rules(dt){
    const M=mod(),f=F.f,p=f.e.g.position,[x,z]=local(),fx=p.x-room.x,fz=p.z-room.z;
    if(!M.potions)st.potCd=Math.max(st.potCd||0,.5);
    if(M.one)for(const k of ['Q','W','E','R']){const c=st.cd[k]||0;if(!F.used&&c>(F.cds?.[k]||0)+.05)F.used=k;(F.cds??={})[k]=c;}
    if(M.wet&&F.was&&!st.jump){const v=[(P.x-F.was[0])/dt,(P.z-F.was[1])/dt],k=1-Math.exp(-dt*2.6),S=F.slide;if(Math.hypot(...v)<30){S.x+=(v[0]-S.x)*k;S.z+=(v[1]-S.z)*k;const ox=(S.x-v[0])*dt*.85,oz=(S.z-v[1])*dt*.85;if(free(P.x+ox,P.z+oz)){P.x+=ox;P.z+=oz;}}if(Math.hypot(S.x,S.z)>4&&Math.random()<dt*9)bits.spray('drop',P.x,.1,P.z,2,['#bfeeff','#eafcff'],{speed:1.6,up:1.8,size:.13,life:.35});
      const V=F.fv??={x:0,z:0},w=[(p.x-F.fwas[0])/dt,(p.z-F.fwas[1])/dt];if(Math.hypot(...w)<9&&f.state==='idle'){V.x+=(w[0]-V.x)*k;V.z+=(w[1]-V.z)*k;const ax=(V.x-w[0])*dt*.7,az=(V.z-w[1])*dt*.7;if(free(p.x+ax,p.z+az,.6)){p.x+=ax;p.z+=az;}}}
    F.was=[P.x,P.z];F.fwas=[p.x,p.z];
    if(M.rope){const d=Math.hypot(P.x-p.x,P.z-p.z),over=d-M.rope;if(over>0&&!F.away){const ux=(p.x-P.x)/d,uz=(p.z-P.z)/d,heavy=.32+.12*F.D.size,a=over*heavy*2,b=over-a;if(free(P.x+ux*a,P.z+uz*a)){P.x+=ux*a;P.z+=uz*a;}if(!F.brain.S.act){p.x-=ux*b;p.z-=uz*b;}}things.rope(F.away?null:[x,z],[fx,fz],M.rope);}else things.rope(null);
    if(M.ring<RADIUS&&floor.rim<M.ring+.6){const out=Math.hypot(x,z)>M.ring+.15,fo=Math.hypot(fx,fz)>M.ring+.25;if(out&&!st.jump){F.bite=(F.bite||0)+dt;if(F.bite>.5){F.bite=0;env.hurt(Math.max(1,Math.round(st.maxHp*EDGE.hero*.5/(1-(st.dr||0)))));bits.spray('chip',P.x,.1,P.z,5,['#ff8a3a','#ffd070'],{speed:1.4,up:2.4,size:.12,life:.5});}}if(fo&&!F.away)bite(EDGE.foe*dt);}
    if(M.lemons&&(F.lemon-=dt)<=0){F.lemon=M.lemons;const me=Math.random()<.55,o=me?P:p,lx=o.x+(Math.random()-.5)*1.3,lz=o.z+(Math.random()-.5)*1.3;if(free(lx,lz,.2)){const m=marks.add({shape:'circle',x:lx,z:lz,r:LEMON.r,wind:LEMON.warn,color:'#e8c020',edge:'#fff6a0'});things.lemon(lx-room.x,lz-room.z,LEMON.warn,()=>{if(!F||F.state!=='fight')return;if(inside(m,P.x,P.z,.2)&&!st.dodge&&!st.jump&&!(st.invuln>0))env.hurt(Math.max(1,Math.round(st.maxHp*LEMON.hero/(1-(st.dr||0)))));if(inside(m,p.x,p.z,.3)&&!F.away)bite(LEMON.foe);});}}
    if(M.swap){F.swap-=dt;if(F.swap<=0){F.swap=M.swap;const a=share(),b=theirs();st.hp=Math.max(1,Math.round(b*st.maxHp));f.e.hp=F.last=Math.max(1,a*f.e.max);sfx('gong');sfx('trade');rooms.play('ring','gong');call(['TRADE!'],{life:1.1});for(const q of [P,p])shocks.add(q.x,q.z,.3,2.4,.6,'#ffe08a');}else if(F.swap<3&&Math.ceil(F.swap)!==F.tick){F.tick=Math.ceil(F.swap);sfx('step');}}
    if(M.backward)st.hp=Math.max(1,Math.min(st.maxHp,Math.round(st.maxHp*(.001+.999*F.fill[0]))));
  }
  const bite=n=>{const e=F.f.e;if(mod().backward)return;e.hp=Math.max(0,e.hp-n*e.max*(F.kind==='loser'?1.6:1));F.last=e.hp;if(e.hp<=0){F.last=1;e.def.yields();}};

  // ---------- somebody is down ----------
  function won(heroWon){
    if(!F||F.state!=='fight')return;const f=F.f;F.state='count';F.brain.stop();marks.clear();things.clear();F.waves=[];F.away=false;f.e.away=f.e.entering=0;f.e.exposed=0;st.target=null;G.moving=G.held=false;env.bar(null);env.sfx('slam');env.shake(.45);st.invuln=Math.max(st.invuln||0,2);
    if(heroWon){f.over=true;f.e.hp=1;f.set('down');if(F.id==='goat')sfx('meh');}else{down='hero';f.set('idle');st.hp=Math.max(1,st.hp);later(.8,()=>F&&ctx.say('won'));}
    bits.spray('dust',heroWon?f.x:P.x,.3,heroWon?f.z:P.z,8,['#e8c090','#c99a6a'],{speed:1.6,up:.8,size:.9,life:.9,pull:0,drag:2,grow:1});sfx('ohh');burst=1;
    if(F.kind==='loser')F.score[heroWon?0:1]++;show.rule(F.rule,F.kind==='loser'?F.score:null);
    const quick=F.kind==='loser'?.2:.34;for(let i=1;i<=9;i++)later(.9+i*quick,()=>{if(!F)return;show.count(i);if(lits[i-1])lits[i-1].visible=true;sfx(i===9?'nine':'count',i);if(i===9){crowd.jump(2.2,.2);crowd.wave();}});
    later(1.2+9*quick,()=>{if(!F)return;down=null;f.set(heroWon?'bow':'idle');F.bow=0;if(heroWon)words.say(F.D.says.lost,()=>[f.x,F.D.height+.15,f.z],{key:'foe',life:2.4,back:F.D.colors[0],ink:F.D.colors[1]});sfx('cheer');});
    if(F.kind==='name'){later(1.6+9*quick,()=>F&&call(heroWon?CALLS.won:CALLS.lost,{life:2.6}));later(4+9*quick,()=>F&&finish(heroWon));}
    else later(2.7+9*quick,()=>F&&nextRound(heroWon));
  }
  function nextRound(heroWon){
    dark();if(Math.max(...F.score)>=ROUNDS)return finish(F.score[0]>=ROUNDS);const cards=deal(F.played),choice=heroWon?theirPick(cards,F.id):null;F.played.push(...(F.rule?[F.rule]:[]));F.state='cards';call(CALLS.pick.map(t=>t.replaceAll('{who}',heroWon?F.D.short:hero().name)),{life:1.8});
    show.cards(cards,{mine:!heroWon,name:F.D.short,choice,done(id){if(!F)return;F.rule=id;F.played.push(id);F.mod=modOf(id);F.round++;st.hp=st.maxHp;st.pots=F.keep.pots;for(const k in st.cd)st.cd[k]=0;makeFoe();place();F.state='intro';lay();call(CALLS.rule,{life:2,big:true});later(1.9,go);}});
  }
  const dark=()=>{for(const l of lits)if(l)l.visible=false;};
  function finish(heroWon){
    const r=mine(),D=F.D,id=F.id,kind=F.kind,got=[],T=F.time,score=[...F.score];evening??={wins:[],time:0,fair:0};
    if(kind==='name'&&heroWon){const b=r.beat[id];if(!b){got.push([D.title,'A new title for your chair.']);env.gold(GOLD);got.push([`${GOLD} gold`,'Somebody passed a hat around. Once per opponent: they’re not made of hats.']);}r.beat[id]={n:(b?.n||0)+1,best:Math.min(b?.best??1e9,T)};if(!evening.wins.includes(id))evening.wins.push(id);evening.time+=T;}
    if(kind==='loser'){const q=r.fair[id]??={won:0,lost:0};q[heroWon?'won':'lost']++;if(heroWon){r.losers=(r.losers||0)+1;evening.fair++;}}
    r.got??=[];const news=(key,a,b)=>{if(r.got.includes(key))return;r.got.push(key);got.push([a,b]);sfx('prize');};
    CHAIR.forEach((c,i)=>{if(has(r,c.needs))news('chair'+i,c.name,c.line);});for(const s of SONGS)if(s.id!=='nineAndUp'&&has(r,s.needs))news('song.'+s.id,`The band learned “${s.name}”`,s.line);for(const d of DYES)if(has(r,d.needs)&&!r.got.includes('dye.'+d.id)){unlockDye(hero(),d.id);news('dye.'+d.id,COLORS[d.id].name,d.line);}
    const old=r.best,score_=e=>e?e.wins.length*100+e.fair*60-Math.min(59,e.time/20):-1;if((evening.wins.length||evening.fair)&&score_(evening)>score_(old))r.best={wins:[...evening.wins],time:evening.time,fair:evening.fair};
    keep();writeBoard();end();
    show.after({title:heroWon?`${D.short} is down`:kind==='loser'?`${D.short}, ${score[1]} to ${score[0]}`:'Down, and up again',text:heroWon?(kind==='loser'?`${score[0]} rounds to ${score[1]}.`:`${Math.round(T)} seconds. They counted to nine, and then everybody helped.`):`${D.says.won} It didn’t cost you a thing.`,got,again:()=>begin(kind,id),other:()=>openBoard(kind),enough(){}});
  }
  // everything as it was before the gong
  function end(){
    if(!F)return;const k=F.keep;foes.clear();marks.clear();things.clear();words.clear();show.noNames();show.rule(null);dark();floor.wet(0);floor.small(0);down=null;jobs.length=0;env.bar(null);const i=room.shape.blocks.indexOf(F.gate);if(i>=0)room.shape.blocks.splice(i,1);
    st.hp=Math.max(st.maxHp*.6,Math.min(st.maxHp,k.hp));st.pots=k.pots;st.potCd=0;st.frozen=0;st.dodge=st.jump=null;for(const c in st.cd)st.cd[c]=k.cd[c]||0;const n=document.getElementById('potN');if(n)n.textContent=st.pots;F=null;sfx('gate');calmFor=0;
  }

  // ---------- the benches ----------
  function react(){const g=crowd.guests;if(shout>.8&&shout<2.6)return;const id=g.length&&Math.random()<.7?any(g):null,q=id&&GUESTS.find(x=>x[0]===id);voice(id,q?q[3]:any(ANYBODY.ohh));shout=2.4+Math.random()*1.6;}
  function voice(id,text,o={}){const s=id?crowd.seatOf(id):crowd.some();if(!s)return;words.say(text,()=>[room.x+s[0],s[1],room.z+s[2]],{key:'crowd'+(voice.n=(voice.n||0)+1)%2,small:true,life:2.1,back:'#fff4dcee',...o});}
  function benches(dt){
    burst=Math.max(0,burst-dt*.7);shout-=dt;let want=.07,lean=.1;
    if(F?.state==='fight'){const a=mod().backward?F.fill[0]:share(),b=theirs(),gap=a-b,close=Math.min(a,b);want=.2+Math.min(.45,Math.abs(gap)*.75)+(close<.25&&!mod().backward?.18:0);lean=close<.3?.5:.22;
      if(!F.half&&F.kind==='name'&&b<.5){F.half=true;call(CALLS.half,{life:1.7});}if(!F.low&&b<.18&&!mod().backward){F.low=true;call(CALLS.low,{life:1.6});}
      if(shout<0){shout=2.6+Math.random()*2.6;const name=gap<0?hero().name:F.D.short,g=crowd.guests;if(Math.abs(gap)<.07)voice(null,any(ANYBODY.even));else{const id=g.length&&Math.random()<.75?any(g):null,q=id&&GUESTS.find(x=>x[0]===id);voice(id,(q?q[2]:any(ANYBODY.you)).replaceAll('{name}',name));burst=Math.max(burst,.2);if(Math.random()<.5)sfx('hey');}}
    }else if(F?.state==='count'){want=.55;lean=.2;}else if(F){want=.3;lean=.3;}else if(shout<0){shout=7+Math.random()*8;Math.random()<.35?words.say(any(CALLS.quiet),ada,{key:'ada',small:true,life:2.6,back:'#fff1d2',ink:'#6a1526'}):voice(null,any(ANYBODY.quiet));}
    want=cl(want+burst*.5);noise+=(want-noise)*(1-Math.exp(-dt*(want>noise?6:1.6)));crowd.mood({noise,lean});crowdNoise.set(noise);
  }
  function band(dt){const s=SONGS.find(q=>q.id===mine().song)||SONGS[0],e=60/s.bpm*(F?.state==='fight'?.88:1.08);if(F&&F.state!=='fight'){beat=0;return;}beat+=dt;if(beat<e)return;beat=Math.min(beat-e,e);const i=step++%s.m.length,k=i%s.bar,b=s.b[i];if(!F&&Math.floor((step-1)/s.m.length)%3===2)return;sfx('band',[s.m[i],b,b===null&&k%2===0||s.bar===3&&k>0?[s.b[i-k]+15,s.b[i-k]+19]:null,k===0,F?1:.55]);}
  // the lamps go down for the rule "Lights Out", and a little for the names
  function lamps(dt){const want=F?.state==='fight'&&mod().dark?1:F?.state==='intro'&&F.kind==='name'?.45:0;dim+=Math.max(-dt*1.6,Math.min(dt*1.2,want-dim));if(dim>.001){night??={sun:sun.intensity,hemi:hemi.intensity,lamp:stairLight.lamp.value};const k=1-dim;sun.intensity=night.sun*(.03+.97*k);hemi.intensity=night.hemi*(.1+.9*k);stairLight.lamp.value=night.lamp*(.06+.94*k);stairLight.glow.setScalar(1.3*(.1+.9*k));crowd.u.light.value.setRGB(1.02*(.09+.91*k),.92*(.08+.92*k),.92*(.14+.86*k));}else if(night){sun.intensity=night.sun;hemi.intensity=night.hemi;stairLight.lamp.value=night.lamp;stairLight.glow.setScalar(1.3);crowd.u.light.value.setRGB(1.02,.92,.92);night=null;}
    const [x,z]=local(),on=!!F;spots[0].visible=on;spots[1].visible=on&&!F?.away;if(on){spots[0].userData.at(x,z);spots[1].userData.at(F.f.x-room.x,F.f.z-room.z);const g=mod().dark&&F.state==='fight';for(const s of spots)s.userData.mats?.forEach((m,i)=>{m.opacity=g?[.03,.3,.6][i]:F.state==='intro'?[.05,.12,.3][i]:[0,mod().hurt>1?.09:.025,mod().hurt>1?.4:.13][i];});spots.forEach((s,i)=>s.userData.mats?.forEach(m=>m.color.set(mod().hurt>1&&F.state==='fight'?'#ff7a5a':i?'#bfe8ff':'#ffdf9e')));}}
  // the trapdoor in the hall above
  function trap(){if(rooms.here!==hall||!hall.root)return;if(!hatchAt){hatchAt=hatch();hatchAt.position.set(HALLSPOT[0],.42,HALLSPOT[1]);hall.root.add(hatchAt);hall.shape.blocks.push([HALLSPOT[0],HALLSPOT[1],1.9,1.9]);}const on=open();hatchAt.userData.shut.visible=!on;hatchAt.userData.light.visible=on;hatchAt.userData.light.material.opacity=.3+.09*Math.sin(clock*2.3);}

  addEventListener('pointerdown',()=>{if(F?.skip&&F.t>.9)hurry();},true);addEventListener('keydown',e=>{if(F?.skip&&F.t>.9&&(e.key==='Enter'||e.key===' ')&&!e.repeat){hurry();}},true);
  // a click while the names are up: on to the next one, then to the gong
  function hurry(){if(F.t<3.4){for(const q of jobs)q.t-=3.5-F.t;F.t=3.5;}else{jobs.length=0;go();}}
  const api={
    get on(){return rooms.here===room&&ready;},get fight(){return F;},get busy(){return !!F;},get marks(){return marks.live;},begin,openBoard,go,end,won:w=>won(w),show,words,crowd:()=>crowd,floor:()=>floor,noise:()=>noise,mine,brain:()=>F?.brain,
    update(dt){
      if(!hero())return;clock+=dt;const t=talking();if(wasTalking&&!t){const l=after;after=[];for(const f of l)f();}wasTalking=t;trap();
      if(rooms.here!==room||!ready){if(lastPlace===room){lastPlace=null;if(F)end();evening=null;show.clear();words.clear();crowdNoise.stop();stairLight.glow.setScalar(1.3);night=null;dim=0;}return;}
      if(lastPlace!==room){lastPlace=room;evening={wins:[],time:0,fair:0};crowdSat='';writeBoard();shout=3;}
      if(!F||F.state!=='count')sit();placeChair();for(const q of [...jobs])if((q.t-=dt)<=0){const i=jobs.indexOf(q);if(i<0)continue;jobs.splice(i,1);q.fn();}
      if(F){F.t+=dt;if(F.state==='fight'){F.time+=dt;F.open=Math.max(0,F.open-dt);F.snag=Math.max(0,(F.snag||0)-dt);rules(dt);}else{st.frozen=Math.max(st.frozen||0,.12);st.invuln=Math.max(st.invuln||0,.3);if(F.f.state==='bow'){F.bow=Math.min(1,(F.bow||0)+dt*2);F.f.k=F.bow;}if(F.state==='intro'&&F.f.state!=='idle')F.f.set('idle');if(F.state==='intro'){const d=Math.PI/2-player.rotation.y;player.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*8);}}}
      if(F){foes.update(dt);marks.update(dt);things.update(dt);}bits.update(dt);shocks.update(dt);floor.update(dt);benches(dt);band(dt);lamps(dt);if(gate)gate.rotation.y+=((F?0:-1.5)-gate.rotation.y)*Math.min(1,dt*7);
    },
    frame(cam,dt){show.update(dt);if(rooms.here!==room||!ready)return;crowd.update(dt);cam.updateMatrixWorld();words.frame(cam,dt);},
    // lower and farther back than anywhere else: the benches belong in the picture
    sway(p,off){if(rooms.here!==room||!off)return false;calmFor=F?0:Math.min(1,calmFor+.02);const s=off.y/12.5,k=F?0:1,mix=i=>CAMERA.fight[i]+(CAMERA.calm[i]-CAMERA.fight[i])*k,[x,z]=local(),dx=F?.f&&F.state==='fight'?((F.f.x-room.x)-x)*.18:0;off.set(0,mix(0)*s,mix(1)*s);p.set(P.x-x*CAMERA.lean+dx,off.y,P.z+cl(-z*CAMERA.lean,CAMERA.north,CAMERA.south)+off.z);return true;},
    blocks(k){if(!F)return false;if(F.state!=='fight')return true;const M=mod();if(k==='S')return !M.roll&&(env.toast('Feet on the floor'),true);if(M.one&&F.used&&k!==F.used&&['Q','W','E','R'].includes(k)){env.toast('One trick each');return true;}return false;},
    pace:()=>!F||F.state!=='fight'?1:mod().pace*(F.snag>0?.5:1),
    fall(){if(rooms.here!==room)return false;st.hp=1;if(!F||F.state!=='fight')return true;won(false);return true;},
    reset(){if(F)end();show.clear();words.clear();lastPlace=null;crowdNoise.stop();},
  };
  return api;
}
