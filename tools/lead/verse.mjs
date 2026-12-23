import {open} from './harness.mjs';
const [,,dir,out]=process.argv;const V=[['thunderspin','captain'],['wildfire','emberTyrant'],['frostbiteEdge','iceTroll'],['undertow','heartOfTide'],['stormcallersCrown','captain']];
const g=await open(dir,`?play&zone=drownedKeep&lvl=20&cls=warrior&nowarm&souls=all&stones`,{w:900,h:620});const p=g.p;await g.load(240);
for(const [w,soul] of V){await p.evaluate(async([w,soul])=>{window.GI=await import(location.origin+'/js/game/index.js');const {STONEWORDS}=await import(location.origin+'/js/data/stonewords.js');const {G,st,enemies,player,makeEnemy}=GI;G.toSpawn=0;for(const e of enemies)e.dead=e.dead||.001;G.hero.souls.altar.boss=soul;st.stun=0;st.maxHp=st.hp=1000;st.cd.R=st.cd.W=0;
  st.eq.weapon={name:'Runeblade',rar:'legendary',slot:'weapon',icon:'sword',sockets:4,stones:STONEWORDS[w].stones.map(s=>s+':3'),stats:{dmg:30,as:0},marks:[]};while(st.eq.weapon.stones.length<4)st.eq.weapon.stones.push(null);GI.recalcStats();st.maxHp=st.hp=1000;
  for(let i=0;i<6;i++){makeEnemy('sailor',player.position.x+Math.sin(i)*2.2,player.position.z+Math.cos(i)*2.2);const e=enemies.at(-1);e.spawn=1;e.g.scale.setScalar(1);e.hp=e.max=e.max*20;e.stun=99;}window.FOE=enemies.filter(e=>!e.dead);},[w,soul]);
  await g.step(3,false);await p.evaluate(w=>{const {st,cast,basicHit,killEnemy,hurtPlayer}=GI;st.crit=1;if(w==='thunderspin')cast('W',FOE[0].g.position);if(w==='wildfire')for(const e of FOE)basicHit(e);if(w==='frostbiteEdge'){basicHit(FOE[0]);basicHit(FOE[0]);killEnemy(FOE[0]);}if(w==='undertow'){st.hp=200;}if(w==='stormcallersCrown')cast('R',FOE[0].g.position);},w);
  if(w==='undertow'){await g.step(6,false);await p.evaluate(()=>{GI.st.invuln=0;GI.hurtPlayer(150);});}
  await g.step(w==='thunderspin'?12:w==='stormcallersCrown'?26:5,false);await g.step(1,true);await p.screenshot({path:`${out}_${w}.jpg`,type:'jpeg'});await g.step(60,false);
  console.log(w,await p.evaluate(()=>JSON.stringify([GI.G.hero.stones.verses,GI.stones.procs,Math.round(GI.st.hp)])));}
console.log(g.errs.filter(e=>!e.includes("'color' has")).slice(0,5));await g.close();
