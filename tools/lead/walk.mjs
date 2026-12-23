import {open} from './harness.mjs';
const [,,dir,id,out,shots='3,4,6,9,14,20']=process.argv;const g=await open(dir,`?play&zone=bellwake&lvl=6&strange=${id}`,{w:1280,h:720,seed:+(process.argv[7]||3)});const p=g.p;await g.load(240);
await p.evaluate(()=>{const P=tfRares.player.position;window.HERO=P;window.GO=(x,z)=>{C.camera.position.x+=x-P.x;C.camera.position.z+=z-P.z;P.set(x,P.y,z);};});
if(id==='everyoneStops'){await p.evaluate(()=>GO(-5,83+24));for(let i=0;i<15;i++){await g.step(3,false);await p.waitForTimeout(20);}await p.evaluate(()=>GO(-5,83+7));await g.step(20,false);}
else{await p.evaluate(()=>GO(-24,62));for(let i=0;i<15;i++){await g.step(3,false);await p.waitForTimeout(20);}}
await p.evaluate(async()=>{const {st}=await import(location.origin+'/js/game/index.js');st.gold=300;window.ST=st;st.maxHp=st.hp=99999;});
let t=0,k=0;const want=shots.split(',').map(Number);let base=null;
const log=[];for(let i=0;i<9000&&k<want.length;i++){
  await g.step(3,false);t+=.1;
  if(!base){const on=await p.evaluate(()=>!!document.getElementById('callout'));if(on){base=t;await p.evaluate(()=>{const c=document.getElementById('callout').cloneNode(true);c.id='callout';window.CC=c;document.getElementById('callout').remove();document.body.append(c);for(const a of document.getAnimations())a.pause();});await p.waitForTimeout(200);
    for(const [n,ms] of [['a',380],['b',900],['c',1500]]){await p.evaluate(ms=>{for(const a of document.getAnimations())a.currentTime=ms;},ms);await g.step(1,true);await p.screenshot({path:`${out}_call_${n}.jpg`,type:'jpeg',quality:85});}
    await p.evaluate(()=>{for(const a of document.getAnimations())a.finish();document.getElementById('callout')?.remove();});}
    else if(t>40){console.log('never came',await p.evaluate(()=>JSON.stringify({t:tfVale.state.time,active:tfVale.state.active})));break;}
    continue;}
  await p.evaluate(which=>{let best=null;tfWorld.scene.traverse(o=>{if(o.isGroup&&o.children.length===3&&o.children[2].material?.map&&o.scale.x>.5)(window.LL??=new Set()).add(o);});const L=[...(window.LL||[])].filter(o=>o.parent);if(L.length>=9){L.sort((a,b)=>a.id-b.id);const w=which==="last"?L.at(-1):L[0];GO(w.position.x+1.5,w.position.z+1.2);}},process.env.WHO||"last");if(t-base>=want[k]){const r=(await g.step(2,true)).at(-1);await p.screenshot({path:`${out}_${k}.jpg`,type:'jpeg',quality:85});log.push([want[k],...r.slice(0,2),await p.evaluate(()=>[ST.gold,JSON.stringify(tfVale.state.note),document.getElementById('toast')?.textContent].join('|'))].join(' '));k++;}
}
console.log(log.join('\n'));console.log('errors',g.errs.filter(e=>!e.includes("'color' has")).slice(0,6));await g.close();
