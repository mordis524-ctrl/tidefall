// node shot.mjs <repo> '<query>' <outprefix> [--w 1280 --h 720] [--at 'x,z;x,z'] [--steps 30] [--eval 'js'] [--page look-test.html]
import {open} from '/home/claude/work/harness.mjs';
const a=process.argv,arg=(k,d)=>{const i=a.indexOf('--'+k);return i<0?d:a[i+1];};
const [,,dir,q,out]=a;
const g=await open(dir,arg('page','')+q,{w:+arg('w',1280),h:+arg('h',720)});
const t0=Date.now();
try{
 if(arg('page')){for(let i=0;i<40;i++){await g.p.evaluate(()=>window.__pump(33));await g.p.waitForTimeout(100);}}
 else console.log('load s',await g.load(+arg('max',240)));
 if(arg('eval'))console.log('eval',JSON.stringify(await g.p.evaluate(arg('eval'))));
 const spots=(arg('at','')||'').split(';').filter(Boolean).map(s=>s.split(',').map(Number));
 const steps=+arg('steps',30);
 for(const [i,s] of (spots.length?spots:[null]).entries()){
  if(s)await g.p.evaluate(([x,z])=>{const p=tfRares.player.position;C.camera.position.x+=x-p.x;C.camera.position.z+=z-p.z;p.set(x,p.y,z);},s);
  await g.step(steps,false);const r=(await g.step(2,true)).at(-1);
  await g.p.screenshot({path:`${out}${spots.length?'_'+i:''}.jpg`,type:'jpeg',quality:88});console.log('shot',i,s,'calls/tris/ms/programs',r);
 }
}catch(e){console.log('FAIL',e.message);await g.p.screenshot({path:out+'_fail.jpg',type:'jpeg'}).catch(()=>{});}
console.log('errors',g.errs.length,[...new Set(g.errs)].slice(0,8).join('\n'));console.log('sec',(Date.now()-t0)/1000);await g.close();
