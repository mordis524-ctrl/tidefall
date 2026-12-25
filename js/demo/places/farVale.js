// DEMO: the whole of Bellwake Vale as you see it from Lookout Hill, cheap enough to look at for as long as you like.
// The ground is one picture of the real painted ground (tools/demo/bake-vale.mjs), the trees stand where the real ones stand, the bells,
// the castle and the two world bosses are where they are. Near the hill the Vale's own ground and trees are used as they are.
import * as T from 'three';
import {paint as p,regions,region,posts,brook,along,stream,roads,stand,dist,den} from '../../zones/bellwake.js';
import {lamps,span} from '../../bellwake/brush.js';
import {belfry,carve,finish} from '../../bellwake/carve.js';
import {petals} from '../../bellwake/bloom.js';
import {DOORS} from '../../data/bellwakeDoors.js';
import {orchardLights,lacquer,avenue,court} from '../../data/larkglass.js';
import {giants,patrol} from '../../data/valeGiants.js';
import {NEW,NEW_BOSS} from '../../data/newLooks.js';
import {spawnModel} from '../../models.js';
import {glowTex,scene} from '../../core.js';
import {VALE_TREES} from '../../data/demo/valeTrees.js';
import {EDGE,TOP} from '../../data/demo/high.js';
import {SKY,HAZE,paintSky,paintPuff} from './skyPicture.js';

// A crown for far away: the shape and the colors of the real one (js/bellwake/bloom.js), a tenth of the cards, each bigger.
function crown(pal,seed){
  const r=stream(seed),xyz=[],uv=[],rgb=[],idx=[],mid=[],v=new T.Vector3(),c=new T.Color(),q=new T.Euler();
  for(let i=0;i<9;i++){
    const a=i*2.4+r()*.42,d=i===8?.31:1.39+r()*.65,x=Math.cos(a)*d,z=Math.sin(a)*d,y=3.1+i*.195+r()*.38,s=1.03+r()*.32;
    for(let j=0;j<15;j++){
      const h=r()*1.7-.7,b=j*2.4,u=Math.sqrt(Math.max(0,1-h*h)),nx=u*Math.cos(b),nz=u*Math.sin(b),k=(.6+.3*r())*s,value=.26*(y-3)+.65*h+.16*(nz-nx)+r()*.23,w=(1.25+r()*.5)*s,o=xyz.length/3;
      c.set(pal[value<-.06?3:value<.37?4:value<.84?5:6]);q.set((r()-.35)*1.5,r()*6.28,(r()-.5)*1.36,'YXZ');
      const X=x+nx*k*1.12,Y=y+h*k*.76,Z=z+nz*k;
      for(let n=0;n<4;n++){v.set((n%2-.5)*w,0,((n>>1)-.5)*w).applyEuler(q);xyz.push(X+v.x,Y+v.y,Z+v.z);uv.push(n%2,n>>1);rgb.push(c.r,c.g,c.b);mid.push(X,Y,Z);}
      idx.push(o,o+2,o+1,o+2,o+3,o+1);
    }
  }
  const g=new T.BufferGeometry();g.setIndex(idx);for(const [n,a,k] of [['position',xyz,3],['uv',uv,2],['color',rgb,3],['mid',mid,3]])g.setAttribute(n,new T.Float32BufferAttribute(a,k));
  g.computeBoundingSphere();return g;
}
const basic=o=>new T.MeshBasicMaterial({toneMapped:false,...o});

export function createFarVale(root,hills){
  const all=new T.Group(),view=new T.Group();all.visible=view.visible=false;root.add(all,view);
  // ---- the ground, and sea to the end of the world. Its outer ring wears one dot of the picture's own sea ----
  const map=new T.TextureLoader().load('assets/demo/vale-far.webp');map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  {
    const S=160,B=1500,xyz=[],uv=[],idx=[],quad=(a,b,c,d,flat)=>{const o=xyz.length/3;for(const [x,z] of [[a,b],[c,b],[a,d],[c,d]]){xyz.push(x,0,z);uv.push(flat?.004:(x+S)/(S*2),flat?.004:1-(z+S)/(S*2));}idx.push(o,o+2,o+1,o+1,o+2,o+3);};
    quad(-S,-S,S,S);quad(-B,-B,B,-S,1);quad(-B,S,B,B,1);quad(-B,-S,-S,S,1);quad(S,-S,B,S,1);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    const m=new T.Mesh(g,new T.MeshLambertMaterial({map,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2}));m.position.y=-.06;   // a step any deeper shows as a thin dark line where the real ground ends
    all.add(m);
  }
  // ---- trees and bells, wherever the Vale's own are not standing right now ----
  const groups=new Map(),kind=(key,geo,mat,max)=>{const m=new T.InstancedMesh(geo,mat,max);m.count=0;m.frustumCulled=false;all.add(m);const e={m,list:[]};groups.set(key,e);return e;};
  const M=new T.Matrix4(),S=new T.Vector3(),plant=(e,x,z,s,turn=0)=>e.list.push({x,z,tile:Math.floor(x/span)+','+Math.floor(z/span),mat:M.clone().makeRotationY(turn).scale(S.setScalar(s)).setPosition(x,0,z)});
  for(const key in regions)kind(key,crown(regions[key],7),petals,230);kind('castle',crown(lacquer.blossoms,832),petals,12);kind('bell',belfry,finish,posts.length);
  for(let i=0;i<VALE_TREES.length;i+=3){const x=VALE_TREES[i],z=VALE_TREES[i+1],own=orchardLights.some(([a,b])=>Math.hypot(a-x,b-z)<1.5);plant(groups.get(own?'castle':region(x,z)),x,z,VALE_TREES[i+2]*1.06,i);}
  for(const [x,z] of posts)plant(groups.get('bell'),x,z-2,1.25);
  // bushes, as in the real fields: they keep the big meadows from looking bare
  const B=stream(4242),ways=[...roads,...avenue].flatMap(r=>Array.from({length:41},(_,i)=>along(r,i/40)));
  for(let i=0,n=0;i<900&&n<330;i++){const a=B()*6.283,r=Math.sqrt(B())*126,x=Math.cos(a)*r,z=Math.sin(a)*r;if(!stand(x,z)||ways.some(([u,v])=>(u-x)**2+(v-z)**2<13)||DOORS.some(d=>dist(x,z,d.at)<8)||dist(x,z,den)<16||dist(x,z,court)<19)continue;n++;plant(groups.get(region(x,z)),x,z,.2+B()*.22,i);}
  let shown='?';
  function sort(){
    let key='';const live=new Set();for(const g of scene.children)if(g.userData.flat&&g.visible){live.add(g.userData.flat);key+=g.userData.flat+';';}
    if(key===shown)return;shown=key;
    for(const {m,list} of groups.values()){m.count=0;for(const e of list)if(!live.has(e.tile))m.setMatrixAt(m.count++,e.mat);m.instanceMatrix.needsUpdate=true;}
  }
  // ---- the hamlet: three round roofs and a lantern line ----
  all.add(new T.Mesh(carve((o,line,lamp)=>{for(const [x,z,c] of [[-47,39,p.tile],[-33,35,p.rose],[-41,35,p.violet]]){o('puff','+'+p.paper,x,1.44,z,2.38,1.96,2.31);for(let j=0;j<3;j++)o('cap','+'+c,x,2.9+j*.57,z,2.77-j*.66,1.25,2.77-j*.66);o('puff','+'+p.glow,x,4.72,z,.4);}for(const s of [-1,1])lamp(-40+s*5.2,4.1,40,1.6);}),finish));
  // ---- lights: lamps along the roads, sun on the water ----
  const R=stream(97),dots=(n,size,make)=>{const xyz=new Float32Array(n*3),rgb=new Float32Array(n*3);for(let i=0;i<n;i++){const [x,y,z]=make(i);xyz.set([x,y,z],i*3);}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setAttribute('color',new T.BufferAttribute(rgb,3));
    const m=new T.Points(g,new T.PointsMaterial({map:glowTex,size,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,fog:false}));m.frustumCulled=false;all.add(m);return {rgb,n,g,m};};
  const lampDots=dots(lamps.length,3.4,i=>[lamps[i][0],2.4,lamps[i][1]]),wet=brook.flatMap(b=>Array.from({length:70},()=>{const [x,z]=along(b,R());return [x+(R()-.5)*5,.35,z+(R()-.5)*5];}));
  const sea=Array.from({length:260},()=>{const a=-(8+R()*78)*Math.PI/180,r=146+R()*R()*170;return [Math.sin(a)*r,.35,-Math.cos(a)*r];});
  const glints=dots(wet.length+sea.length,2.6,i=>i<wet.length?wet[i]:sea[i-wet.length]);
  // ---- the two you should think twice about, walking their rounds. A little bigger than life, so you can tell what they are ----
  const bodies=giants.map(spec=>({spec,key:NEW_BOSS[spec.look]?.model,mdl:null,scale:spec.id==='brasscap'?2:1.35}));
  function wake(){for(const b of bodies)if(!b.mdl&&b.key){const mdl=spawnModel(b.key);if(!mdl)continue;b.mdl=mdl;mdl.body.scale.setScalar(b.scale);if(NEW.demoFix&&b.spec.id==='mistralune'&&mdl.acts.walk){mdl.run?.stop();b.walk=mdl.acts.walk.play();b.stride=NEW_BOSS.mistralune.sculpt.stride*b.scale;}/* she really walks. Brasscap may slide: he is far away (the owner) */mdl.body.traverse(o=>{o.userData.painted=true;o.castShadow=false;});all.add(mdl.body);}}
  // ---- clouds below you ----
  const puff=new T.CanvasTexture(paintPuff());puff.colorSpace=T.SRGBColorSpace;
  const CLOUDS=[[8,17,66,30,.8],[96,15,56,30,.9],[-30,14,70,40,.9],[126,10,-6,60,1],[-60,9,72,50,.9],[-120,9,10,74,1],[-128,12,-60,80,1],[118,9,-70,70,1],[14,10,-128,90,1],[-60,8,-132,80,1],[78,11,-134,70,1],[30,19,14,26,.55],[-34,16,-40,34,.55],[-150,14,-120,110,1],[-90,12,-170,120,1],[0,13,-180,120,1],[80,14,-180,110,1],[150,12,-130,110,1]],wisps=new T.InstancedMesh(new T.PlaneGeometry(1,.5),basic({map:puff,transparent:true,depthWrite:false,opacity:.74,color:'#fff2ee'}),CLOUDS.length);
  wisps.frustumCulled=false;wisps.renderOrder=3;view.add(wisps);
  // ---- birds ----
  const wing=new T.BufferGeometry();wing.setAttribute('position',new T.Float32BufferAttribute([0,0,-.3,0,0,.35,1.5,.5,.1,0,0,-.3,-1.5,.5,.1,0,0,.35],3));
  const birds=new T.InstancedMesh(wing,basic({color:'#fff8ee',side:T.DoubleSide,fog:true}),22);birds.frustumCulled=false;view.add(birds);
  // ---- the sky ----
  {
    const {from,to,low,high}=SKY,n=40,k=14,xyz=[],uv=[],idx=[],rad=Math.PI/180;
    for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){const a=(from+(to-from)*i/n)*rad,e=(low+(high-low)*j/k)*rad;xyz.push(700*Math.sin(a)*Math.cos(e),700*Math.sin(e),-700*Math.cos(a)*Math.cos(e));uv.push(i/n,j/k);if(i<n&&j<k){const o=j*(n+1)+i;idx.push(o,o+1,o+n+1,o+1,o+n+2,o+n+1);}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
    const t=new T.CanvasTexture(paintSky());t.colorSpace=T.SRGBColorSpace;
    const m=new T.Mesh(g,basic({map:t,transparent:true,depthWrite:false,fog:false,side:T.DoubleSide}));m.frustumCulled=false;m.renderOrder=-5;m.name='sky';view.add(m);view.userData.sky=m;
  }
  const haze=new T.Color(HAZE),was=new T.Color(),pos=new T.Vector3(),rot=new T.Quaternion(),goal=new T.Quaternion(),mat=new T.Matrix4(),eye=new T.Vector3(),to=new T.Vector3(),up=new T.Vector3(0,1,0),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ');
  let fog,far0,clock=0,open=0;
  return {
    show(on,k=0){all.visible=!!on;view.visible=k>0;open=k;},
    update(t,dt){
      clock=t;if(!all.visible)return;
      for(const b of bodies)if(b.mdl){const [x,z]=patrol(b.spec,t),[u,v]=patrol(b.spec,t+.3);b.mdl.body.position.set(x,0,z);b.mdl.body.rotation.y=Math.atan2(u-x,v-z);if(b.walk)b.walk.timeScale=Math.max(.75,Math.hypot(u-x,v-z)/.3/b.stride);b.mdl.mixer.update(dt);}
      const warm=.55+.12*Math.sin(t*2);for(let i=0;i<lampDots.n;i++){const k=warm*(.8+.2*Math.sin(t*3+i*2.1));lampDots.rgb.set([k,k*.62,k*.24],i*3);}lampDots.g.attributes.color.needsUpdate=true;
      for(let i=0;i<glints.n;i++){const k=Math.pow(Math.max(0,Math.sin(t*(1.1+i%7*.17)+i*1.7)),7)*(i<wet.length?.85:.6);glints.rgb.set([k,k*.93,k*.74],i*3);}glints.g.attributes.color.needsUpdate=true;
      if(!view.visible)return;
      CLOUDS.forEach(([x,y,z,s,o],i)=>{const d=((t*.55+i*37)%60-30)*.5;mat.compose(to.set(x+d,y+.6*Math.sin(t*.2+i),z),q.setFromEuler(e.set(0,.32,0)),S.set(s,s*(.62+.1*(i%3)),1));wisps.setMatrixAt(i,mat);void o;});wisps.instanceMatrix.needsUpdate=true;
      for(let i=0;i<22;i++){const f=i<13?0:1,a=t*(f?.11:.085)+f*2.6-(i%13)*.045,r=f?34:52,row=(i%2?1:-1)*(i>>1)*1.1;to.set((f?66:26)+Math.sin(a)*(r+row),(f?25:20)+Math.sin(t*.7+i)*.5+(i%13)*.12,(f?38:12)+Math.cos(a)*(r+row)*.6);mat.compose(to,q.setFromEuler(e.set(0,a+Math.PI/2,0)),S.set(1.3,.3+1.4*Math.sin(t*7+i*1.3),1.3));birds.setMatrixAt(i,mat);}birds.instanceMatrix.needsUpdate=true;
    },
    frame(camera,blend,hero){
      wake();if(all.visible)sort();
      if(!blend)return;
      const k=T.MathUtils.smootherstep(blend,0,1);pos.copy(camera.position);rot.copy(camera.quaternion);fog=scene.fog.density;was.copy(scene.fog.color);
      const s=Math.sin(clock*.17),base=hills.lift.base,top=TOP.h-base;
      eye.set(EDGE.at[0]+4.6+s*.5,top+8.2+.12*Math.sin(clock*.4),EDGE.at[1]+12.4);to.set(26+s*3,-.5-base,-34);
      goal.setFromRotationMatrix(mat.lookAt(eye,to,up));void hero;
      camera.position.lerp(eye,k);camera.quaternion.slerp(goal,k);camera.near=.1+.9*k;far0??=camera.far;camera.far=Math.max(far0,1900);camera.updateProjectionMatrix();   // the sea runs on until the mist has taken it: no hard line under the sky. Finer depth far away: no specks on the horizon
      scene.fog.density=T.MathUtils.lerp(fog,.0027,k);scene.fog.color.lerp(haze,k);
      const sky=view.userData.sky;sky.position.set(camera.position.x,camera.position.y+base,camera.position.z);sky.material.opacity=Math.min(1,k*1.6);
    },
    restore(camera){
      if(fog===undefined)return;
      camera.position.copy(pos);camera.quaternion.copy(rot);camera.updateMatrixWorld();camera.near=.1;camera.far=far0;camera.updateProjectionMatrix();scene.fog.density=fog;scene.fog.color.copy(was);fog=undefined;
    }
  };
}
