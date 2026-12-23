// node hand.mjs repo out query : close-ups of the Right hand while drawing the bow. env HAND, POS="x,y,z;..." = bow pos trials, ROT
process.env.THREE_DIR??='/home/claude/cdn/node_modules/three';import {open} from '/home/claude/work/harness.mjs';import fs from 'fs';
const [,,dir,out,q]=process.argv,g=await open(dir,q,{w:420,h:420});
try{await g.load(300);await g.p.evaluate(async([H])=>{const gm=await import('/js/game/index.js'),T=await import('three'),{GRIPS}=await import('/js/data/grips.js');Object.assign(window,{gm,T3:T,GR:GRIPS,cells:[]});
 window.snap=()=>{window.__draw=true;const r=C.renderer,b=gm.heroModel.body;b.updateMatrixWorld(true);const s=r.getSize(new T.Vector2()),pr=r.getPixelRatio();r.setPixelRatio(1);r.setSize(320,320,false);const ol=C.OL_WIDTH.value;C.OL_WIDTH.value=.0;const hid=[];b.traverse(o=>{if(o.userData.ol&&o.visible){o.visible=false;hid.push(o);}});
  const h=b.getObjectByName('mixamorig'+H+'Hand').localToWorld(b.getObjectByName('mixamorig'+H+'Hand').userData.fist.center.clone()),row=[];
  for(const a of [0,1.57,3.14,4.71]){const cam=new T.PerspectiveCamera(20,1,.05,50),y=tfRares.player.rotation.y+a;cam.position.set(h.x+Math.sin(y)*1.6,h.y+.35,h.z+Math.cos(y)*1.6);cam.lookAt(h);r.setRenderTarget(null);r.render(C.scene,cam);const c=document.createElement('canvas');c.width=c.height=320;c.getContext('2d').drawImage(r.domElement,0,0,320,320);row.push(c);}
  hid.forEach(o=>o.visible=true);C.OL_WIDTH.value=ol;r.setPixelRatio(pr);r.setSize(s.x,s.y,false);cells.push(row);};
 gm.G.moving=false;},[process.env.HAND||'Right']);
 await g.step(20,false);
 await g.p.evaluate(()=>{const {st}=gm;st.swing=.25;});await g.step(5,false);await g.p.evaluate(()=>snap());
 await g.p.evaluate(()=>{});await g.step(40,false);await g.p.evaluate(()=>snap());
 const u=await g.p.evaluate(()=>{const c=document.createElement('canvas');c.width=1280;c.height=320*cells.length;const x=c.getContext('2d');cells.forEach((r,j)=>r.forEach((k,i)=>x.drawImage(k,i*320,j*320)));return c.toDataURL('image/jpeg',.92);});
 fs.writeFileSync(out,Buffer.from(u.split(',')[1],'base64'));
}catch(e){console.log('FAIL',e.message);}console.log([...new Set(g.errs)].slice(0,4).join('\n'));await g.close();
