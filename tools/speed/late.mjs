import {open} from './harness.mjs';const [,,dir,q,F='420']=process.argv;const g=await open(dir,q,{w:320,h:180});await g.load(300);
const r=await g.p.evaluate(async F=>{const I=await import('/js/game/index.js');const R=C.renderer;__draw=true;__pump();__pump();I.G.godMode=true;let f=-1;const out={};
 const o=R.renderBufferDirect;R.renderBufferDirect=function(cam,sc,geo,mat,obj,grp){const a=new Set(R.info.programs.map(p=>p.id));o.call(R,cam,sc,geo,mat,obj,grp);const n=R.info.programs.filter(p=>!a.has(p.id));if(n.length){let nm='';for(let p=obj;p&&p!==C.scene;p=p.parent)nm=(p.name||p.userData.part||p.type)+'/'+nm;
  const k=mat.type+(mat.transparent?' tr':'')+' blend'+mat.blending+' side'+mat.side+(mat.map?' map':'')+(mat.toneMapped?'':' noTM')+' '+nm.slice(-60)+' '+geo.type;(out[k]??=[]).push(f);}};
 for(f=0;f<F;f++){if(f%25===12){const e=I.enemies.find(e=>!e.dead);const k='QWER'[(f/25|0)%4];I.st.cd[k]=0;try{I.cast(k,e?e.g.position:null);}catch(x){out.err=x.message;}}
  if(f%20===10){const e=I.enemies.find(e=>!e.dead&&!e.def.boss&&e.spawn>=1);if(e){e.elite&&(e.elite.shield=0);I.damageEnemy(e,e.hp+99);}}
  __pump();}return out;},+F);
let n=0;for(const [k,v] of Object.entries(r)){n+=v.length;console.log(v.length,k,'frames',v.slice(0,6).join());}console.log(q,'late',n);await g.close();
