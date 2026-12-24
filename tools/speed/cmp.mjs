// same spots, old vs new code: pixel difference + draw work
import {open} from './harness.mjs';import {createRequire} from 'module';import fs from 'fs';const require=createRequire('/opt/node22/lib/node_modules/');
const [,,A,B,q,spots]=process.argv;const pts=spots.split(';').map(s=>s.split(',').map(Number));
async function run(dir,q){const g=await open(dir,q);await g.load();const out=[];
 // nobody comes: waves start with other dice in every run
 await g.p.evaluate(async()=>{const I=await import('/js/game/index.js');I.G.godMode=true;for(let i=0;i<3;i++)__pump();const f=window.__pump;window.__pump=()=>{I.G.waveTimer=99;f();};});
 // same clock for both runs, whatever the loading took
 await g.p.evaluate(()=>{let T=50000;performance.now=()=>T;const pp=window.__pump;window.__pump=()=>{T+=33.333;pp();};});
 for(const [x,z] of pts){
  // helpers in other threads (Bellwake's ground) get their time first
  for(let k=0;k<8;k++){await g.p.evaluate(([x,z])=>{const p=tfRares.player.position;C.camera.position.x+=x-p.x;C.camera.position.z+=z-p.z;p.set(x,0,z);__draw=false;for(let i=0;i<12;i++){p.x=x;p.z=z;__pump();}},[x,z]);await g.p.waitForTimeout(/bellwake/.test(q)?500:20);}
  const r=await g.p.evaluate(([x,z])=>{const p=tfRares.player.position;C.camera.position.x+=x-p.x;C.camera.position.z+=z-p.z;p.set(x,0,z);__draw=false;for(let i=0;i<40;i++){p.x=x;p.z=z;__pump();}C.renderer.info.reset();__draw=true;__pump();const cv=C.renderer.domElement;return [cv.toDataURL('image/png'),C.renderer.info.render.calls,C.renderer.info.render.triangles];},[x,z]);out.push(r);}
 if(g.errs.length)console.log(dir,g.errs.slice(0,4));await g.close();return out;}
const a=await run(A,q),b=await run(B,process.argv[6]||q);const {execFileSync}=await import('child_process');
for(let i=0;i<pts.length;i++){fs.writeFileSync('/tmp/a.png',Buffer.from(a[i][0].split(',')[1],'base64'));fs.writeFileSync('/tmp/b.png',Buffer.from(b[i][0].split(',')[1],'base64'));
 const d=execFileSync('python3',['-c',`import cv2,numpy as np
a=cv2.imread('/tmp/a.png').astype(int);b=cv2.imread('/tmp/b.png').astype(int);d=abs(a-b).max(2);print('diff px>8: %.3f%%  max %d  mean %.3f'%((d>8).mean()*100,d.max(),d.mean()));cv2.imwrite('/tmp/d${i}.png',np.hstack([a,b,np.repeat(np.clip(d*4,0,255)[:,:,None],3,2)]).astype('uint8'))`]).toString().trim();
 console.log(q.slice(0,45),pts[i].join(),'calls',a[i][1],'->',b[i][1],'tris',a[i][2],'->',b[i][2],d);}
