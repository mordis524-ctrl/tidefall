// UI SAMPLES: 24 pictures of the hero turning, each on black and on white, from the real Bag. Runs on the shared harness (/home/claude/work/harness.mjs).
import { open } from '/home/claude/work/harness.mjs'; import fs from 'fs';
const O='/tmp/uisamples/';
const g=await open(process.env.ROOT,'?bossTest=captain&cls=gladiator&gear=Greatsword&lvl=24',{w:1920,h:1080,seed:3});
try{await g.load(200);
 await g.p.evaluate(async()=>{const m=await import(location.origin+'/js/game/index.js');window.GG=m;const wd=await import(location.origin+'/js/stones/weaponDrops.js');const sr=await import(location.origin+'/js/stones/stoneRules.js');
  const {st,G}=m;G.hero.name='Marrow';let s=7;const rng=()=>{s=(s*16807)%2147483647;return s/2147483647};
  const mk=(name,rar,stones)=>{const it=wd.makeWeapon(rng,{rar,level:22});it.name=it.name.split(' ').slice(0,1).join(' ')+' '+name;it.stones=Array.from({length:it.sockets},(_,i)=>stones[i]||null);return it;};
  window.mk=mk;
  for(const [n,r,q] of [['Warhammer','legendary',['frost:3','bulwark:2']],['Cutlass','epic',['swift:2']],['Sabre','rare',['fury:1']],['Broadsword','magic',[]],['Kris','rare',['venom:2']],['Moon Staff','legendary',['echo:3']],['Dagger','common',[]],['Crystal Staff','magic',['tide:1']]])st.inv.push(mk(n,r,q));
  for(const k of ['ember:2','storm:1','tide:3','gold:1','leech:2','frost:1'])sr.giveStone(G.hero,k,2);
  st.eq.weapon=mk('Greatsword','legendary',['ember:3','storm:2','leech:2']);st.gold=1240;st.pots=3;});
 await g.step(5,false);await g.p.keyboard.press('i');await g.step(60,false);await g.step(1,true);
 const info=await g.p.evaluate(async()=>{const T=await import('three');const S=C.scene,cam=C.camera,{player}=GG;
  const box=new T.Box3();let hip;player.traverse(o=>{if(o.name==='mixamorigHips')hip=o});
  const keep=new Set();player.traverse(o=>keep.add(o));for(let o=player;o;o=o.parent)keep.add(o);
  const hid=[];S.traverse(o=>{if((o.isMesh||o.isPoints||o.isSprite||o.isLine)&&!keep.has(o)&&o.visible){o.visible=false;hid.push(o);}});
  // rings and other flat things at the hero's feet
  const names=[];player.traverse(o=>{if(o.geometry?.type==='RingGeometry')o.visible=false});player.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh)names.push(o.name+'|'+o.geometry.type+'|'+o.material?.type+'|'+o.parent?.name+'|'+o.visible)});
  window.T3=T;S.fog=null;const p=player.getWorldPosition(new T.Vector3());window.HP=p;
  const d=cam.position.clone().sub(p);window.DIR=new T.Vector3(d.x,0,d.z).normalize();
  return JSON.stringify({names,cam:cam.position,fov:cam.fov,p,rot:player.rotation.y,ol:C.OL_WIDTH.value,size:C.renderer.getSize(new T.Vector2()),ratio:C.renderer.getPixelRatio()});});
 console.log(info);
 const N=24;for(let i=0;i<N;i++){for(const bg of ['#000000','#ffffff']){const u=await g.p.evaluate(([i,N,bg])=>{const T=T3,S=C.scene,{player}=GG;if(window.R0===undefined)R0=player.rotation.y;player.rotation.y=R0+i/N*Math.PI*2;player.updateMatrixWorld(true);
   const q=new T.PerspectiveCamera(17,1920/1080,.05,300);q.position.copy(HP).addScaledVector(DIR,7.6).add(new T.Vector3(0,1.25,0));q.lookAt(HP.x,HP.y+.93,HP.z);q.updateMatrixWorld();S.background=new T.Color(bg);S.environment=S.environment;C.renderer.setRenderTarget(null);window.__draw=true;C.renderer.setClearColor(bg,1);C.renderer.render(S,q);return C.renderer.domElement.toDataURL('image/png');},[i,N,bg]);
   fs.writeFileSync(O+'h_'+i+(bg==='#000000'?'b':'w')+'.png',Buffer.from(u.split(',')[1],'base64'));}}
}catch(e){console.log('FAIL',e.message.slice(0,900))}
console.log([...new Set(g.errs)].slice(0,6));await g.close();
