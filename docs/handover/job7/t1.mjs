import {open} from './harness.mjs';
const [,,q,out,w='1280',h='720',extra='']=process.argv; const g=await open(new URL('../../../',import.meta.url).pathname,q,{w:+w,h:+h});
const st=()=>g.p.evaluate(()=>({t:tfZoneTitle?.state(),load:!!document.getElementById('load')&&document.getElementById('load').style.opacity}));
try{ let shot=false,t0=Date.now();
 for(let i=0;i<900;i++){ const s=await g.p.evaluate(()=>{window.__draw=true;window.__pump(1);return globalThis.tfZoneTitle?.state();}); 
  if(s?.shown&&!shot){shot=true;console.log('up after',Date.now()-t0,JSON.stringify(s)); await g.p.waitForTimeout(1900); await g.p.screenshot({path:out+'_a.jpg',type:'jpeg',quality:93});await g.p.waitForTimeout(700);await g.p.screenshot({path:out+'_b.jpg',type:'jpeg',quality:93});}
  if(s?.frames>8)break; await g.p.waitForTimeout(60);}
 console.log('ready',Date.now()-t0,JSON.stringify(await st()));
 if(extra==='skip'){await g.p.keyboard.press('q');}
 let n=0; for(;n<260;n++){await g.step(1,true);const s=await g.p.evaluate(()=>tfZoneTitle.state()); if(!s||s.state!=='in')break;} console.log('frames until it leaves',n,JSON.stringify(await st()));
 await g.step(12,true); await g.p.waitForTimeout(700); await g.p.screenshot({path:out+'_c.jpg',type:'jpeg',quality:93});
 const r=await g.step(150,true); console.log('slowest ms',Math.max(...r.map(x=>x[2])),'programs',r[0][3],r.at(-1)[3],JSON.stringify(await st())); await g.p.screenshot({path:out+'_d.jpg',type:'jpeg',quality:93});
}catch(e){console.log('FAIL',e.message);} console.log('errors',g.errs.length,[...new Set(g.errs)].slice(0,6).join('\n')); await g.close();
