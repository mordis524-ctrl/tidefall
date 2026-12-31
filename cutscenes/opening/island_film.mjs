// shot 11, filmed in the game:  node island_film.mjs <folder> [t t t ...]   (seconds; without: the whole flight, 24 pictures a second)
//   GAME=<folder of the game, branch main>  THREE_DIR=<node_modules/three>  W=1920   keys of the flight: island_keys.json. Changes nothing in the game: the finer waves and the warm sky are only put on in the page that is being filmed
import fs from 'fs';
const REPO=process.env.GAME||'/home/claude/tidefall'; const { open }=await import(REPO+'/tools/speed/harness.mjs'); const W=+(process.env.W||1280), H=W*9/16, OUT=process.argv[2]; fs.mkdirSync(OUT,{recursive:true});
const FPS=24, LONG=+(process.env.LONG||9.25), looks=process.argv.slice(3).map(Number);
const G=await open(REPO,'?play&zone=homeIsland&lvl=1&new=nearAll,packHits,lowBlade,homeIsland',{w:W,h:H}); const ev=(f,a)=>G.p.evaluate(f,a);
console.log('loaded',await G.load(900));
await G.p.addStyleTag({content:'body *{visibility:hidden!important} canvas.film{visibility:visible!important}'});
await ev(async(KEYS)=>{ C.renderer.domElement.classList.add('film'); const L=tfLand,O=tfOpen,g=O.game.G; g.godMode=true;
  const S=await import('/js/data/land/northland/shape.js'); L.go(...S.out(28,2)); __pump();__pump();
  const V=C.camera.position.constructor, base=()=>L.root.getWorldPosition(new V()).y;
  // a soft line through the keys: Catmull-Rom with uneven times (each key: t, then values)
  const at=(K,t)=>{ t=Math.max(K[0][0],Math.min(K.at(-1)[0],t)); let i=1; while(i<K.length-1&&t>K[i][0])i++; const a=K[i-1],b=K[i],p=K[i-2],n=K[i+1],h=b[0]-a[0],u=(t-a[0])/h;
    return a.slice(1).map((v,k)=>{ k++; const m0=p?((b[k]-a[k])/h*(a[0]-p[0])+(a[k]-p[k])/(a[0]-p[0])*h)/(b[0]-p[0]):0, m1=n?((n[k]-b[k])/(n[0]-b[0])*h+(b[k]-a[k])/h*(n[0]-b[0]))/(n[0]-a[0]):0;
      return (2*u**3-3*u*u+1)*a[k]+(u**3-2*u*u+u)*h*m0+(-2*u**3+3*u*u)*b[k]+(u**3-u*u)*h*m1; }); };
  const sea=L.parts[1].sea, air=L.parts[0].air, col=(a,b,k)=>a.clone().lerp(b,k), Col=C.scene.fog.color.constructor, was={fog:C.scene.fog.color.clone(),top:air.dome.top.value.clone(),mid:air.dome.mid.value.clone(),rose:air.dome.rose.value.clone(),cl:air.clouds.shade.value.clone()};
  L.root.getObjectByName('nv:sea').material.fog=false; sea.fogColor.value.copy(was.fog); sea.fogDensity.value=.0013; let P=null; const SUN=new V(-.951,KEYS.high,-.309).applyAxisAngle(new V(0,1,0),KEYS.sun*Math.PI/180).normalize();
  for(const u of [air.dome,air.clouds,sea]) if(u.sun) u.sun={value:SUN.clone()}.value&&Object.assign(u.sun,{value:SUN.clone()});
  // only for the film: finer waves, small painted strokes of foam, and a sun that warms the sky without turning it gray
  { const m=L.root.getObjectByName('nv:sea').material; let f=m.fragmentShader; const swap=(a,b)=>{ if(!f.includes(a)) throw Error('sea: '+a); f=f.replace(a,b); };
    swap('float fres=',`float fd=length(cameraPosition-w),k1=1.-smoothstep(60.,260.,fd),k2=1.-smoothstep(16.,80.,fd); float w1=n2(p*vec2(.23,.30)+vec2(t*.5,-t*.36)),w2=n2(p*vec2(.9,1.3)+vec2(-t*.7,t*.55)),w3=n2(p*vec2(2.9,3.7)+vec2(t*1.1,t*.9)),w4=n2(p*vec2(7.,8.5)-vec2(t*1.6,t*1.3));
      n=normalize(n+vec3((w1-.5)*.30+(w2-.5)*.26*k1+(w3-.5)*.20*k2+(w4-.5)*.12*k2,0.,(w1-.5)*.22-(w2-.5)*.24*k1+(w3-.5)*.20*k2-(w4-.5)*.12*k2)); c*=1.+.30*(w2-.5)*k1+.26*(w3-.5)*k2;
      float fres=`);
    swap('clamp(fres*.80,0.,.72)','clamp(fres*.62,0.,.50)'); swap('glint*.30','glint*.30*smoothstep(50.,140.,fd)'); swap('float swell=',`vec2 q=vec2(dot(p,vec2(-.309,.951)),dot(p,vec2(.951,.309))); float st=n2(vec2(q.x*.42+t*.2,q.y*2.3-t*.6)+vec2(.9*w1,.5*w2)),st2=n2(vec2(q.x*1.1-t*.3,q.y*5.2-t*.9)); c=mix(c,mix(up,foam,.55),smoothstep(.74,.95,st*.78+st2*.26)*smoothstep(.40,.75,n2(p*.07+t*.04))*.50*(1.-smoothstep(110.,330.,fd))); float swell=`);
    m.fragmentShader=f; m.needsUpdate=true;
    const d=C.scene.getObjectByName('nv:sky').material; if(!d.fragmentShader.includes('.62*pow(s,3.5)')) throw Error('sky'); d.fragmentShader=d.fragmentShader.replace('.62*pow(s,3.5)','(.34*pow(s,5.)+.30*pow(s,22.))'); d.needsUpdate=true; }
  const seaWas={}; for(const k of ['deep','body','near','sky','high']) seaWas[k]=sea[k].value.clone(); const seaEarly={deep:'#41658f',body:'#5b86a6',near:'#7fb4ba',sky:'#dcc6c8',high:'#a4b2d6'};
  window.pose=t=>{ const [s,o,y,yaw,pitch,fov]=at(KEYS.cam,t),[mist,early]=at(KEYS.air,t); P={s,o,y,yaw,pitch,fov,mist,early}; };
  const real=g.open.settle; g.open.settle=cam=>{ real(cam); if(!P) return; const [x,z]=S.out(P.s,P.o),b=base(),D=Math.PI/180; const dir=Math.atan2(S.LIGHT[0]-x,S.LIGHT[1]-z)+P.yaw*D, c=Math.cos(P.pitch*D);
    cam.up.set(0,1,0); cam.position.set(x,P.y+b,z); cam.fov=P.fov; cam.updateProjectionMatrix(); cam.lookAt(x+Math.sin(dir)*c,P.y+b+Math.sin(P.pitch*D),z+Math.cos(dir)*c); cam.updateMatrixWorld();
    C.scene.fog.density=P.mist; C.scene.fog.color.copy(col(was.fog,new Col('#f6dcc0'),P.early)); air.dome.top.value.copy(col(was.top,new Col('#8f97dc'),P.early)); air.dome.mid.value.copy(col(was.mid,new Col('#b9b4e6'),P.early)); for(const k in seaEarly) sea[k].value.copy(col(seaWas[k],new Col(seaEarly[k]),P.early*.85+KEYS.keep)); air.dome.rose.value.copy(col(was.rose,new Col('#f7c9bd'),P.early)); };
  window.clean=()=>{ L.player.visible=false; C.scene.traverse(o=>{ if(/hero|blob|marker|nv:petals/i.test(o.name)&&!/nl:/.test(o.name)) o.visible=false; }); };
}, JSON.parse(fs.readFileSync(process.env.KEYS||new URL('island_keys.json',import.meta.url))));
const shoot=async(name)=>{ await G.p.screenshot({path:`${OUT}/${name}.${looks.length?'jpg':'png'}`,...(looks.length?{type:'jpeg',quality:92}:{type:'png'})}); };
if(looks.length){ for(const t of looks){ await ev(t=>{window.__draw=false;pose(t);for(let i=0;i<20;i++)__pump(41.6667);clean();window.__draw=true;__pump(41.6667);},t); await shoot('t'+t.toFixed(2)); } }
else { const from=+(process.env.FROM||0); await ev(()=>{window.__draw=false;pose(0);for(let i=0;i<48;i++)__pump(41.6667);clean();}); const N=Math.round(LONG*FPS); const T0=Date.now();
  for(let i=0;i<N;i++){ await ev(([t,d])=>{pose(t);window.__draw=d;clean();__pump(41.6667);},[i/FPS,i>=from]); if(i>=from) await shoot(String(i).padStart(4,'0')); if(i%24===0) console.log(i,((Date.now()-T0)/1000).toFixed(0)+'s'); } }
console.log([...new Set(G.errs)].slice(0,6).join('\n')); await G.close(); process.exit(0);
