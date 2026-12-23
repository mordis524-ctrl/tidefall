// node close.mjs out cls [query] : one contact sheet of the hero with the game's own light, from 3 sides. env ACTS, CAM=close|game
const NEARV=+(process.env.NEAR||3.6);process.env.THREE_DIR??='/home/claude/cdn/node_modules/three';
import {open} from '/home/claude/work/harness.mjs';import fs from 'fs';
const [,,out,cls,q='']=process.argv;const g=await open(process.env.DIR||'/home/claude/tf-job4-heroes',`?play&zone=applebellGreen&cls=${cls}${q}`,{w:420,h:480});
const CW=+(process.env.CW||260),CH=+(process.env.CH||300),game=process.env.CAM==='game';
const yaws=(process.env.YAW||'20,-50,180').split(',').map(Number);
try{console.log('load',await g.load(300));
 console.log(await g.p.evaluate(async([CW,CH,OPT])=>{const gm=await import('/js/game/index.js');window.gm=gm;const T=await import('three');window.T3=T;const cv=document.createElement('canvas');window.__cells=[];
  window.snap=(yaws,game)=>{window.__draw=true;const p=tfRares.player,r=C.renderer,s=r.getSize(new T.Vector2()),pr=r.getPixelRatio();const cam=new T.PerspectiveCamera(game?C.camera.fov:24,CW/CH,game?.1:OPT.near,200);r.setPixelRatio(1);r.setSize(CW,CH,false);const cols=[];const ol=C.OL_WIDTH.value;
   for(const y of yaws){const a=p.rotation.y+y*Math.PI/180;const P=p.position;if(game){cam.position.copy(C.camera.position);cam.quaternion.copy(C.camera.quaternion);cam.fov=OPT.fov;cam.lookAt(P.x,P.y+.9,P.z);}else{const c=OPT.head;cam.fov=c?9:24;cam.position.set(P.x+Math.sin(a)*5,P.y+(c?1.75:1.5),P.z+Math.cos(a)*5);cam.lookAt(P.x,P.y+(c?1.6:.98),P.z);C.OL_WIDTH.value=ol*.6;}
    cam.updateProjectionMatrix();r.setRenderTarget(null);r.render(C.scene,cam);const c2=document.createElement('canvas');c2.width=CW;c2.height=CH;c2.getContext('2d').drawImage(r.domElement,0,0);cols.push(c2);if(game)break;}
   C.OL_WIDTH.value=ol;r.setPixelRatio(pr);r.setSize(s.x,s.y,false);__cells.push(cols);};
  return [gm.heroModel.modelKey,gm.heroModel.weaponId];},[CW,CH,{near:NEARV,fov:+(process.env.FOV||12),head:!!process.env.HEAD}]));
 await g.p.evaluate(()=>{tfRares.player.rotation.y=.0;});
 const acts=JSON.parse(process.env.ACTS||'["idle","run","slash","Q","W","E","R"]'),snap=()=>g.p.evaluate(([y,k])=>snap(y,k),[yaws,game]);
 await g.step(25,false);
 for(const a of acts){
  await g.p.evaluate(a=>{const {G,st,cast,moveTo}=gm;const p=tfRares.player.position;
   if(a.startsWith('run')){moveTo.set(p.x,0,p.z-60);G.moving=true;}else if(a==='slash'){G.moving=false;st.swing=.25;}else if(a.startsWith('move')){G.moving=false;const k=G.kit[a[4]];gm.heroModel.ability(k.id,k.durationSeconds);}else if(a!=='idle'){G.moving=false;st.cd[a]=0;cast(a,new T3.Vector3(p.x+Math.sin(tfRares.player.rotation.y)*4,0,p.z+Math.cos(tfRares.player.rotation.y)*4));}},a);
  const n=a==='run8'?[12,2,2,3,2,2,3,2]:a==='run'?[14,4]:a==='idle'?[1,20,20,20]:a==='moveR'?[2,4,4,5,5,5,4,3]:[1,2,2,3,3,3,3,3];for(const k of n){await g.step(k,false);await snap();}
  await g.p.evaluate(()=>{gm.G.moving=false;});if(a!=='idle')await g.step(26,false);
 }
 const u=await g.p.evaluate(([CW,CH])=>{const N=8,cells=__cells,rh=cells[0].length*CH,c=document.createElement('canvas');c.width=CW*Math.min(N,cells.length);c.height=rh*Math.ceil(cells.length/N);const x=c.getContext('2d');cells.forEach((col,i)=>col.forEach((k,j)=>x.drawImage(k,i%N*CW,Math.floor(i/N)*rh+j*CH)));return c.toDataURL('image/jpeg',.9);},[CW,CH]);
 fs.writeFileSync(out+'.jpg',Buffer.from(u.split(',')[1],'base64'));
}catch(e){console.log('FAIL',e.message);}
console.log([...new Set(g.errs)].slice(0,6).join('\n'));await g.close();
