// saved heroes: a new one enters the town from the title screen, travels, comes back; an old save without the field; skip; page errors
import {open} from './h2.mjs';
const W='/home/claude/tf-job7-zonetitles',out='/home/claude/work/job7-zonetitles/';
async function run(name,q,save,{shots=[],w=1280,h=720,act}={}){
  const g=await open(W,'js/data/coop.js',{w,h});
  await g.p.evaluate(s=>{localStorage.clear();if(s)localStorage.setItem('tf_save_v1',JSON.stringify(s));},save); g.errs.length=0;
  await g.p.goto(`http://localhost:${g.port}/`+q); await g.p.evaluate(async()=>{const c=await import(location.origin+'/js/core.js');window.C=c;const r=c.renderer,rr=r.render;window.__draw=false;r.render=function(...a){if(window.__draw)return rr.apply(r,a);};});
  const log=[]; let prev='',left=0;
  for(let i=0;i<1500;i++){if(i%10===0)await g.p.evaluate(()=>window.__draw=true);else if(i%10===1)await g.p.evaluate(()=>window.__draw=false);const s=await g.p.evaluate(()=>{window.__pump(33);const z=globalThis.tfZoneTitle?.state();return {z:z&&z.kind+' '+z.state+(z.shown?' shown':''),load:!!document.getElementById('load'),b:document.getElementById('banner')?.style.opacity==='1'?document.getElementById('banner').textContent:''};}).catch(e=>({z:'nav '+e.message.slice(0,40)}));
    const k=(s.z||'none')+(s.b?' | '+s.b:''); if(k!==prev){log.push(i+': '+k);prev=k;if(shots.includes(s.z)){if(s.z.includes('linger'))await g.p.evaluate(()=>{window.__draw=true;window.__pump(1);window.__draw=false;});await g.p.waitForTimeout(s.z.includes('linger')?300:1500);await g.p.screenshot({path:out+name+'_'+s.z.replace(/ /g,'')+'.jpg',type:'jpeg',quality:90});}}
    if(act)await act(g,i,s);
    if(!s.z&&!s.load&&log.length>1&&++left>90)break; await g.p.waitForTimeout(25);}
  const seen=await g.p.evaluate(()=>{const d=JSON.parse(localStorage.getItem('tf_save_v1')||'{"heroes":{}}');return Object.values(d.heroes).map(h=>h.titles);});
  console.log('##',name,'\n ',log.join('\n  '),'\n  saved',JSON.stringify(seen),'\n  errors',[...new Set(g.errs)].filter(e=>!/color' has value|404/.test(e)).join('|')); await g.close();
}
const hero=(o={})=>({version:1,last:'h1',heroes:{h1:{id:'h1',name:'Ann',cls:'warrior',zone:'applebellGreen',lvl:5,created:1,played:2,playTime:900,...o}}});
const which=process.argv[2];
if(which==='old')await run('old','?zone=applebellGreen&travel=h1',hero(),{shots:['small linger shown']});
if(which==='first')await run('first','?zone=bellwake&travel=h1',hero({zone:'bellwake',titles:{v:1,seen:{applebellGreen:true}}}),{shots:['big in shown'],act:async(g,i,s)=>{if(i===60)await g.p.keyboard.press('e');}});
if(which==='again')await run('again','?zone=bellwake&travel=h1',hero({zone:'bellwake',titles:{v:1,seen:{bellwake:true}}}),{shots:['small linger shown']});
if(which==='keep')await run('keepAgain','?zone=drownedKeep&travel=h1',hero({zone:'drownedKeep',doorLights:{drownedKeep:true},titles:{v:1,seen:{drownedKeep:true}}}),{shots:['small linger shown']});
if(which==='none')await run('none','?play&zone=drownedKeep',null);
if(which==='menu')await run('menu','?zone=applebellGreen',null,{act:async(g,i)=>{if(i===150){console.log(await g.p.evaluate(()=>[...document.querySelectorAll('.screen.on button')].map(b=>b.id+':'+b.textContent.trim().slice(0,20)).join(', ')));}}});
