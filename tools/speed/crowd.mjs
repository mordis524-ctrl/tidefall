// CROWD CHECK: what one frame of a big fight costs. Waits until enough enemies stand, keeps the hero alive, then counts and times.
//   node tools/speed/crowd.mjs <repo> '?play&zone=drownedKeep&wave=12&lvl=40' [enemies 30] [picture.jpg] [frames 9]
// tris: B bodies, O ink outlines, S shadows, W the world. draw = median time of a really painted frame (no graphics card here: only good
// for comparing two copies on the same machine), code = the game's own work without painting.
import {open} from './harness.mjs';
const [,,dir,q,want='30',pic='',frames='9']=process.argv,g=await open(dir,q,{w:1280,h:720});
try{await g.load(240);
 const r=await g.p.evaluate(async([want,frames])=>{const I=await import('/js/game/index.js'),E=I.enemies;__draw=false;
  const up=()=>E.filter(e=>!e.dead).length;let t=0;
  while(up()<want&&t++<4000){I.st.hp=I.st.maxHp;I.G.godMode=true;I.st.dead=false;__pump();if(t%300===0)await new Promise(r=>setTimeout(r,30));}
  for(let i=0;i<45;i++){I.st.hp=I.st.maxHp;__pump();}
  const R=C.renderer,m={},n={},o=R.renderBufferDirect,mine=new Set();for(const e of E)e.g.traverse(x=>mine.add(x));
  R.renderBufferDirect=function(cam,sc,geo,mat,obj,grp){const a=R.info.render.triangles;o.call(R,cam,sc,geo,mat,obj,grp);const k=mine.has(obj)?(mat.isMeshDepthMaterial?'S':obj.userData.ol?'O':'B'):'W';m[k]=(m[k]||0)+R.info.render.triangles-a;n[k]=(n[k]||0)+1;};
  R.info.reset();__draw=true;__pump();R.renderBufferDirect=o;const calls=R.info.render.calls,tris=R.info.render.triangles;
  const gl=R.getContext(),px=new Uint8Array(4),time=[],code=[];
  for(let i=0;i<+frames;i++){I.st.hp=I.st.maxHp;__draw=false;const a=__real();__pump();const b=__real();__draw=true;__pump();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);time.push(__real()-b);code.push(b-a);}
  const mid=a=>+a.sort((x,y)=>x-y)[a.length>>1].toFixed(1);let lamps=0;C.scene.traverseVisible(l=>{if(l.isPointLight&&l.layers.test(C.camera.layers))lamps++;});
  const kinds={};for(const e of E)if(!e.dead)kinds[e.type]=(kinds[e.type]||0)+1;
  return{enemies:up(),kinds,calls,tris,B:m.B,O:m.O,S:m.S,W:m.W,callsBy:n,lamps,draw:mid(time),code:mid(code),programs:R.info.programs.length};},[+want,frames]);
 console.log(JSON.stringify(r));if(pic)await g.p.screenshot({path:pic,type:'jpeg',quality:90});
}catch(e){console.log('FAIL',e.message);}
const bad=[...new Set(g.errs)].filter(x=>/PAGE|error/.test(x)&&!/404/.test(x));if(bad.length)console.log(bad.slice(0,5).join('\n'));await g.close();
