import {open} from './harness.mjs';import fs from 'fs';
const [,,dir,out,ids,cls='warrior',power='']=process.argv;fs.mkdirSync(out,{recursive:true});
const g=await open(dir,`?play&zone=drownedKeep&lvl=20&cls=${cls}&nowarm`,{w:900,h:620});const p=g.p;await g.load(240);
await p.evaluate(async()=>{window.GI=await import(location.origin+'/js/game/index.js');const {G,st,enemies,labDummies,makeEnemy,minions}=GI;G.toSpawn=0;for(const e of enemies)e.dead=.001;st.maxHp=st.hp=9999;});
await g.step(20,false);
const log=[];
for(const id of ids.split(',')){
  const r=await p.evaluate(async([id,power])=>{const {G,st,enemies,player,marks,labDummies,makeEnemy}=GI;marks.clear();for(const e of enemies)e.dead=e.dead||.001;
    st.maxHp=1000;st.hp=1000;st.cd.Q=st.cd.W=st.cd.E=st.cd.R=st.cd.S=0;st.stun=0;
    const items=await import(location.origin+'/js/stones/weaponDrops.js');const w=power?items.namedWeapon(id,20):items.makeWeapon(Math.random,{rar:'rare',kinds:['sword'],level:20});w.marks=power?[]:[{id,deep:false}];st.eq.weapon=w;GI.recalcStats();st.maxHp=1000;st.hp=1000;
    player.position.x=GI.P0?.x??player.position.x;player.position.z=GI.P0?.z??player.position.z;const x=player.position.x,z=player.position.z;for(const [a,b] of [[1.5,.9],[-1.4,1.2],[2.6,-1.2],[-3,-.6]])makeEnemy('sailor',x+a,z+b);for(const e of enemies)if(!e.dead){e.spawn=1;e.g.scale.setScalar(1);e.hp=e.max=e.max*30;e.stun=99;}
    window.FOE=enemies.filter(e=>!e.dead);return FOE.length;},[id,power]);
  await g.step(3,false);
  const act=f=>p.evaluate(f);
  if(/thirdWave|longReach|knock|splinters|stubborn|opening|next|grudge|marked|afterglow|decoy|wink/.test(id)){
    if(/grudge/.test(id))await act(()=>{GI.st.invuln=0;GI.hurtPlayer(5);});
    if(/marked/.test(id))await act(()=>GI.cast('Q',FOE[0].g.position));
    if(/afterglow/.test(id))await act(()=>GI.cast('R',FOE[0].g.position));
    if(/wink/.test(id))await act(()=>{GI.cast('S');});
    if(/next/.test(id))await act(()=>{const e=FOE.pop();GI.killEnemy(e);});
    await g.step(/afterglow/.test(id)?40:/wink/.test(id)?14:10,false);if(/marked/.test(id)){await g.step(1,true);await p.screenshot({path:`${out}/${id}_a.jpg`,type:'jpeg'});}
    for(let i=0;i<(/knock/.test(id)?14:/thirdWave|longReach|stubborn/.test(id)?6:1);i++)await act(()=>{GI.st.crit=.6;for(const e of FOE)e.stun=99;GI.basicHit(FOE[0]);});
  }
  else if(id==='notYet')await act(()=>{GI.st.invuln=0;GI.st.hp=20;GI.hurtPlayer(500);});
  else if(id==='secondWind')await act(()=>{GI.st.invuln=0;GI.st.hp=300;GI.hurtPlayer(50);});
  else if(id==='closeCall')await act(()=>{GI.cast('S');GI.hurtPlayer(50);});
  else if(id==='rippleStep')await act(()=>GI.cast('S'));
  else if(id==='sharedCup')await act(()=>{GI.st.pots=2;GI.st.potCd=0;GI.st.hp=300;GI.drink();});
  else if(id==='badIdea'){await g.step(5,false);await act(()=>{GI.st.invuln=0;GI.hurtPlayer(300);});}
  else if(id==='stillWater')await g.step(33,false);
  else if(id==='brightSpoils')await act(()=>{GI.st.hp=100;tfRares.make();const e=GI.enemies.find(e=>e.rare&&!e.dead)||FOE[0];GI.killEnemy(e);});
  else if(id==='patience'){await g.step(100,false);await act(()=>GI.cast('Q',FOE[0].g.position));}
  else if(id==='echoingQ'){await act(()=>GI.cast('Q',FOE[0].g.position));await g.step(20,false);await act(()=>{GI.st.cd.Q=0;GI.cast('Q',FOE[0].g.position);});await g.step(15,false);}
  else if(id==='lingeringW')await act(()=>GI.cast('W',FOE[0].g.position));
  else if(id==='leftBehind')await act(()=>GI.cast('E',{x:FOE[0].g.position.x+3,z:FOE[0].g.position.z+3,clone(){return FOE[0].g.position.clone();}}));
  else if(id==='again'){for(let i=0;i<30;i++)await act(()=>{GI.st.cd.Q=0;GI.marks.onCast('Q',GI.G.kit.Q,FOE[0].g.position);});}
  else if(id==='hungryCrown')await act(()=>{GI.st.cd.R=20;GI.killEnemy(FOE[0]);});
  else if(id==='bellringer'){await act(()=>GI.cast('R',FOE[0].g.position));await g.step(38,false);}
  else if(id==='cometwick'){for(let i=0;i<4;i++)await act(()=>{GI.st.cd.Q=0;GI.marks.onCast('Q',GI.G.kit.Q,FOE[0].g.position);});await g.step(18,false);}
  else if(id==='pocketParade')await act(()=>GI.damageEnemy(FOE[0],5,null,0,0,true));
  for(const [n,s] of [['0',5],['1',9],['2',14]]){await g.step(s-1,false);await g.step(1,true);await p.screenshot({path:`${out}/${id}_${n}.jpg`,type:'jpeg',quality:86});}
  await g.step(30,false);log.push(id+' '+await p.evaluate(()=>JSON.stringify(GI.marks.procs)+' hp '+Math.round(GI.st.hp)+' cd '+JSON.stringify(Object.fromEntries(Object.entries(GI.st.cd).map(([k,v])=>[k,+(+v).toFixed(1)])))));await p.evaluate(()=>{for(const k in GI.marks.procs)delete GI.marks.procs[k];});
  await g.step(80,false);
}
console.log(log.join('\n'));console.log('errors',g.errs.filter(e=>!e.includes("'color' has")).slice(0,6));await g.close();
