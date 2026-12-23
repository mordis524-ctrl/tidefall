import {open} from './harness.mjs';
const [,,dir,kind,out]=process.argv;const g=await open(dir,'?play&zone=bellwake&lvl=6&camp='+kind,{w:1280,h:720});const p=g.p;await g.load(240);
await p.evaluate(()=>{const P=tfRares.player.position;window.HERO=P;window.GO=(x,z)=>{C.camera.position.x+=x-P.x;C.camera.position.z+=z-P.z;P.set(x,P.y,z);};});
const st=()=>p.evaluate(async()=>{const {enemies,st}=await import(location.origin+'/js/game/index.js');st.maxHp=st.hp=9999;return st.gold+' '+document.getElementById('toast')?.textContent+' '+enemies.map(e=>[e.type,e.calm?'busy':'FIGHT',Math.round(e.hp)+'/'+Math.round(e.max),e.dead?'dead':''].join(' ')).join('; ');});
const C0=process.argv[6]?process.argv[6].split(',').map(Number):[-5,83];
await p.evaluate(([x,z])=>GO(x,z+24),C0);for(let i=0;i<20;i++){await g.step(3,false);await p.waitForTimeout(25);}
await p.evaluate(([x,z])=>GO(x+3,z+7.6),C0);for(let i=0;i<25;i++){await g.step(4,false);await p.waitForTimeout(25);}
for(let k=0;k<3;k++){await g.step(11,false);await g.step(1,true);await p.screenshot({path:`${out}_${k}.jpg`,type:'jpeg',quality:88});}
console.log('busy:',await st());
await p.evaluate(([x,z])=>GO(x,z+5),C0);await g.step(40,false);console.log('close:',await st());await g.step(1,true);await p.screenshot({path:`${out}_3.jpg`,type:'jpeg',quality:88});
await p.evaluate(async()=>{const {enemies,killEnemy}=await import(location.origin+'/js/game/index.js');for(const e of [...enemies])if(!e.dead)killEnemy(e);});await g.step(14,false);await g.step(1,true);await p.screenshot({path:`${out}_4.jpg`,type:'jpeg',quality:88});await g.step(30,false);await g.step(1,true);await p.screenshot({path:`${out}_5.jpg`,type:"jpeg",quality:88});console.log("after:",await st());
await p.evaluate(([x,z])=>GO(x,z+30),C0);await g.step(500,false);console.log('left:',await p.evaluate(()=>{let n=0;tfWorld.scene.traverse(o=>{if(o.name==='Traveler')n++;});return n;}));
console.log('errors',g.errs.filter(e=>!e.includes("'color' has")).slice(0,6));await g.close();
