// SCENE VIEWER CHECK: plays a scene through, then jumps to the same moments from behind and from the front, and compares the pictures.
//   node /home/claude/work/viewer.mjs <repo> <boss> [first|later|die] [outfolder]     0.000 = the same picture. Over 1 = something is not put back (js/boss/viewer.js, remember)
import {open} from '/home/claude/work/harness.mjs'; import fs from 'fs';
const [,,repo,b,kind='first',folder='/tmp']=process.argv, out=folder+'/', extra='';
const g=await open(repo,'?viewer&bossTest='+b+(/toll|vesper/.test(b)?'':'&new=bossDoor')+extra,{w:960,h:540});
const P=g.p, pump=(ms=1000/60)=>P.evaluate(ms=>window.__pump(ms),ms);
try{ console.log(b,'load',await g.load(300));
 await P.waitForTimeout(500);
 console.log('auto', await P.evaluate(()=>({film:!!C&&!!document.querySelector('#bossViewer'),hidden:document.querySelector('#bossViewer')?.hidden,kind:tfScene.scenes.kind})));
 await P.evaluate(k=>{ if(k!=='die'||!tfScene.scenes.film)tfScene.show(k); },kind==='die'?'first':kind);
 for(let i=0;i<3;i++)await pump();
 if(kind==='die'){ await P.evaluate(()=>{tfScene.scenes.film.go();}); for(let i=0;i<40;i++)await pump(33); await P.evaluate(()=>tfScene.show('die')); for(let i=0;i<3;i++)await pump(); }
 console.log(await P.evaluate(()=>{const f=tfScene.scenes.film;return{n:f.n,last:f.last,playing:f.playing,kind:tfScene.scenes.kind,t:tfScene.scenes.time}}));
 const last=await P.evaluate(()=>tfScene.scenes.film.last);
 const marks=[.12,.3,.45,.6,.75,.9,1].map(k=>Math.round(last*k/2)*2+1).map(m=>Math.min(m,last));
 // play through: draws are slow here, so the clock is pumped with drawing off except near the marks
 await P.evaluate(()=>{window.__grab=()=>{const c=tfScene.scenes.film.picture(480),q=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return{q,url:c.toDataURL('image/jpeg',.9)};};
  const f=tfScene.scenes.film,d=f.drawn;window.__want=new Set();window.__got={};f.drawn=function(){d.call(f);if(__want.has(f.n))(__got[__tag+f.n]??=__grab());};});
 const near=await P.evaluate(async({marks,last})=>{const f=tfScene.scenes.film;window.__tag='play';marks.forEach(m=>__want.add(m));f.stop();f.play();let c=0,times=[];
   while(f.playing&&c++<5000){const soon=marks.some(m=>m>f.n&&m-f.n<=4);window.__draw=soon;const t=__real();window.__pump(1000/60);times.push(__real()-t);}window.__draw=true;return{n:f.n,frames:c,got:Object.keys(__got),active:tfScene.scenes.kind};},{marks,last});
 console.log('played',JSON.stringify(near));
 const go=async(tag,to)=>P.evaluate(async([tag,to])=>{const f=tfScene.scenes.film;window.__tag=tag;const t=__real();f.seek(to);let c=0;do{window.__pump(1000/60);c++;}while((f.busy||f.n!==to)&&c<2000);return{ms:Math.round(__real()-t),frames:c,n:f.n};},[tag,to]);
 for(const m of [...marks].reverse()) console.log('back to',m,JSON.stringify(await go('back',m)));
 await go('x',1); for(const m of marks) console.log('on to',m,JSON.stringify(await go('on',m)));
 console.log('run cost ms',await P.evaluate(()=>{const f=tfScene.scenes.film;window.__draw=false;const o=[];for(let j=0;j<3;j++){f.seek(1);__pump(1);const t=__real();__pump(1);const a=__real();f.seek(f.last);__pump(1);o.push([Math.round(a-t),Math.round(__real()-a)]);}window.__draw=true;return JSON.stringify(o);}));
 const res=await P.evaluate(marks=>marks.map(m=>{const a=__got['play'+m]?.q;return[m,...['back','on'].map(t=>{const b=__got[t+m]?.q;if(!a||!b)return'none';let s=0,big=0;for(let i=0;i<a.length;i+=4){const d=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);s+=d;if(d>60)big++;}return (s/(a.length*.75)).toFixed(3)+' big '+big;})];}),marks);
 console.log(res.map(r=>r.join('  ')).join('\n'));
 for(const m of marks)for(const t of['play','back']){const u=await P.evaluate(k=>__got[k]?.url,t+m);if(u)fs.writeFileSync(`${out}${b}_${kind}_${m}_${t}.jpg`,Buffer.from(u.split(',')[1],'base64'));}
 await pump(); await P.screenshot({path:`${out}${b}_${kind}_end.jpg`,type:'jpeg',quality:85});
}catch(e){console.log('FAIL',e.stack);await P.screenshot({path:out+b+'_fail.jpg',type:'jpeg'}).catch(()=>{});} console.log('errors',[...new Set(g.errs)].slice(0,6).join('\n')); await g.close();
