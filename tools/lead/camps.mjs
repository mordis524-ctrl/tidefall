import {open} from './harness.mjs';
const [,,dir,out]=process.argv;const g=await open(dir,'?play&zone=bellwake&lvl=6',{w:1280,h:720});const p=g.p;await g.load(240);
await p.evaluate(()=>{const P=tfRares.player.position;window.HERO=P;window.GO=(x,z)=>{C.camera.position.x+=x-P.x;C.camera.position.z+=z-P.z;P.set(x,P.y,z);};});
const st=()=>p.evaluate(async()=>{const {enemies}=await import(location.origin+'/js/game/index.js');return enemies.map(e=>[e.type,e.calm?e.calm.job+(e.calm.back?'-home':''):'FIGHT',+e.g.position.x.toFixed(1),+e.g.position.z.toFixed(1),Math.round(e.hp)+'/'+Math.round(e.max),e.dead?'dead':''].join(' '));});
const cam=[-5,83];
await p.evaluate(()=>GO(-5,83+24));for(let i=0;i<20;i++){await g.step(3,false);await p.waitForTimeout(20);}
console.log('at 24 m',await st());
await p.evaluate(()=>GO(-5,83+12.5));for(let i=0;i<20;i++){await g.step(6,false);await p.waitForTimeout(10);}
await g.step(2,true);await p.screenshot({path:out+'_calm.jpg',type:'jpeg'});console.log('at 12.5 m',await st());
// a camp with a guard
await p.evaluate(()=>GO(-5,83+9.4));await g.step(40,false);await g.step(2,true);await p.screenshot({path:out+'_wake.jpg',type:'jpeg'});console.log('at 9.4 m',await st());
await p.evaluate(()=>{HERO.set(-5,HERO.y,83+27)});await g.step(20,false);console.log('left',await st());
await g.step(260,false);console.log('later',await st());
await p.evaluate(()=>GO(91,27+26));for(let i=0;i<20;i++){await g.step(4,false);await p.waitForTimeout(20);}await p.evaluate(()=>GO(91,27+12.2));for(let i=0;i<20;i++){await g.step(4,false);await p.waitForTimeout(20);}
await g.step(2,true);await p.screenshot({path:out+'_guard.jpg',type:'jpeg'});console.log('mill',await st());
// hit one from outside notice
await p.evaluate(async()=>{const {enemies,damageEnemy}=await import(location.origin+'/js/game/index.js');damageEnemy(enemies.find(e=>e.calm),1);});await g.step(3,false);console.log('hit one',await st());
// beat them, look at rewards & travel gate
await p.evaluate(async()=>{const {enemies,killEnemy}=await import(location.origin+'/js/game/index.js');for(const e of [...enemies])if(!e.dead)killEnemy(e);});await g.step(30,false);console.log('beaten',await st(),await p.evaluate(()=>[tfVale.state.bells,[...tfVale.state.claimed]]));
console.log('errors',g.errs.filter(e=>!e.includes("'color' has")).slice(0,6));await g.close();
