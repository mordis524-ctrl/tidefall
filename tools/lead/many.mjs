// many.mjs <repo> <outdir> name=query ... : one picture each, errors and draw calls
import {open} from '/home/claude/work/harness.mjs';
const [,,dir,out,...qs]=process.argv;
for(const s of qs){const i=s.indexOf('='),n=s.slice(0,i),q=s.slice(i+1);let g;try{g=await open(dir,q,{w:1280,h:720});const t=await g.load(200);await g.step(120,false);const r=(await g.step(2,true)).at(-1);await g.p.screenshot({path:`${out}/${n}.jpg`,type:'jpeg',quality:86,timeout:90000});console.log(n,'load',t,r);}catch(e){console.log(n,'FAIL',e.message.slice(0,200));}
 if(g){console.log('  errors',[...new Set(g.errs)].filter(e=>!/color' has value/.test(e)).slice(0,5).join('\n')||'none');await g.close();}}
