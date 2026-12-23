// node t.mjs out "cmd;cmd..." [w h] : cmds: js:<expr>  s:<steps>  shot:<name>  until:<expr>
import {open} from './harness.mjs'; import {execSync} from 'child_process';
const [,,out,cmds,w=1280,h=720,q='?bossTest=tollkeeper&cls=warrior&lvl=3']=process.argv,g=await open(process.env.TOLL_REPO||process.cwd(),q,{w:+w,h:+h}),D=(process.env.TOLL_OUT||'/tmp')+'/',files=[];
try{console.log('load',await g.load(200));
for(const c of cmds.split(';;')){const i=c.indexOf(':'),k=c.slice(0,i).trim(),v=c.slice(i+1);
 if(k==='js'){const r=await g.p.evaluate(v);if(r!==undefined&&r!==null)console.log(v.slice(0,50),'=>',JSON.stringify(r).slice(0,600));}
 if(k==='s')await g.step(+v,false);
 if(k==='until'){let n=0;while(!await g.p.evaluate(v)&&n++<900)await g.step(1,false);if(n>=900)console.log('never',v);}
 if(k==='shot'){const r=(await g.step(1,true)).at(-1);const f=D+out+'_'+v+'.jpg';await g.p.screenshot({path:f,type:'jpeg',quality:90});files.push(f);console.log('shot',v,r.slice(0,2).join(' '));}
}}catch(e){console.log('FAIL',e.message);}
console.log('errors',g.errs.length,[...new Set(g.errs)].slice(0,8).join('\n'));await g.close();
if(files.length>1){const n=files.length,c=n<=2?n:n<=4?2:3;execSync(`ffmpeg -v error -y ${files.map(f=>'-i '+f).join(' ')} -filter_complex "${files.map((_,i)=>`[${i}]scale=${c===3?860:960}:-1[a${i}]`).join(';')};${files.map((_,i)=>`[a${i}]`).join('')}xstack=inputs=${n}:layout=${files.map((_,i)=>`${i%c?Array(i%c).fill('w0').join('+'):0}_${Math.floor(i/c)?Array(Math.floor(i/c)).fill('h0').join('+'):0}`).join('|')}:fill=black" ${D}${out}.jpg`);}
