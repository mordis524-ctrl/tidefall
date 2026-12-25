// DEMO: Lookout Hill. A winding way up, four signs that can't be trusted, bottles that ring when you pass, a line of signal flags with one
// sock, a tree with a swing over the edge, and at the top the whole Vale (js/demo/places/farVale.js). Data: js/data/demo/high.js.
import * as T from 'three';
import {paint as p,regions,stream} from '../../zones/bellwake.js';
import {carve,finish,paintFor,flowers,crag,torch} from '../../bellwake/carve.js';
import {orchard,petals,meadow,cushion} from '../../bellwake/bloom.js';
import {glowTex} from '../../core.js';
import {NEW} from '../../data/newLooks.js';
import {placeSfx} from '../../audio/demoPlaces.js';
import {way,TOP,HALF,EDGE,HIGH_SITE,HIGH_SPOT,HIGH_START,SOLID,highAt,onWay,onHill} from '../../data/demo/high.js';
import {hillBody} from './hillGround.js';
import {createFarVale} from './farVale.js';

// how close to the railing he has to stand, and how near a fighting enemy may be (on the flat map: the ones far below him count too)
const VIEW=NEW.demoFix?{r:3.2,foes:7,wait:.25}:{r:EDGE.r,foes:24,wait:.4};
const WHITE='#fff3d6',BRASS='#e8a13c';
const SIGNS=[[43.8,96.6,.28,'LOOKOUT HILL','worth it'],[60.6,129.2,.1,'NEARLY THERE',''],[88.6,117.6,-.12,'THAT WAS A LIE','sorry'],[69.2,107.6,.12,'NEARLY THERE','honest']];
const BOTTLES=Array.from({length:9},(_,i)=>{const k=way[Math.round(way.length*(.375+i*.0076))];return k;});
const LAMP_AT=[80.6,98.6];
const OLD=[58.9,102.6];
const FLAGS={a:[53.2,118.6],b:[57.6,107.6]};

export function createHigh(kit,hills){
  const {scene,player,st,enemies,toast}=kit,root=new T.Group(),far=createFarVale(root,hills);
  hills.lift.addLand(root);
  const y=(x,z)=>hills.H.groundAt(x,z),lights=[[...HIGH_START,2.6],[LAMP_AT[0],LAMP_AT[1],5.5],[103.6,129.5,4],[53.2,117.4,4],[97.6,104.4,4],[60,128,4],[86,119,4],[62,107,4]];
  const body=hillBody(hills.H,lights);root.add(body);
  if(kit.land.turf)kit.land.turf.hill={near:(x,z)=>x>30&&x<122&&z>82&&z<150,on:(x,z)=>onHill(x,z)||onWay(x,z).d<HALF+1.4,y,way:(x,z)=>Math.min(onWay(x,z).d-.05,...way.slice(0,28).map(p=>Math.hypot(p[0]-x,p[1]-z)-1.5)),top:(x,z)=>((x-TOP.x)/(TOP.rx+.2))**2+((z-TOP.z)/(TOP.rz+.2))**2<1};   // CLOSE GROUND
  for(const [x,z,r] of SOLID)kit.circles.push({x,z,r});
  // thin things never open up for the hero (js/bellwake/carve.js): half a post is worse than a post in the way
  const thin=paintFor(flowers(regions.honey));
  function solid(draw,seed){const m=new T.Mesh(carve(draw,seed),thin);m.castShadow=m.receiveShadow=true;root.add(m);return m;}

  // ---- the way: steps of old wood, and a rope on the side where it goes down ----
  solid((o,line)=>{
    let run=0,last=null;
    way.forEach(([x,z,h],i)=>{
      const [a,b]=way[Math.min(i+1,way.length-1)],[c,d]=way[Math.max(i-1,0)],l=Math.hypot(a-c,b-d)||1,ux=(a-c)/l,uz=(b-d)/l;
      if(i)run+=Math.hypot(x-way[i-1][0],z-way[i-1][1]);
      if(run<1.95||i<8||Math.abs(x-TOP.x)<TOP.rx&&i>way.length-9)return;run=0;
      const wide=HALF*.86,yaw=Math.atan2(ux,uz);
      // a round log holds each step, two pegs hold the log, its cut ends are pale
      const E=s=>[x+uz*s*(wide+.1),h+.07,z-ux*s*(wide+.1)];line(['#a5694c','#97604a','#b37a55'][i%3],E(-1),E(1),.19);for(const s of [-1,1]){const e=E(s);line('#eec08a',e,[e[0]+uz*s*.03,e[1],e[2]-ux*s*.03],.15);o('rod',p.bark,x-ux*.2+uz*s*wide*.72,h+.06,z-uz*.2-ux*s*wide*.72,.075,.5,.075);}void yaw;
      // the rope
      const L=[x+uz*(HALF+.5),z-ux*(HALF+.5)],R=[x-uz*(HALF+.5),z+ux*(HALF+.5)],low=highAt(x+uz*4.4,z-ux*4.4)<highAt(x-uz*4.4,z+ux*4.4)?L:R,g=highAt(...low);
      if(h<1.2||h-highAt(x+(low[0]-x)*1.7,z+(low[1]-z)*1.7)<.5){last=null;return;}
      if((Math.round(i/2))%2===0&&last)return;
      const top=[low[0],Math.max(g,h-.5)+1.02,low[1]];
      o('rod',p.bark,low[0],top[1]-.72,low[1],.1,1.5,.1);o('cap',p.roof,low[0],top[1]+.12,low[1],.19,.2,.19);
      if(i%4===0)o('bud','+'+p.glow,low[0],top[1]+.3,low[1],.1);
      if(last&&Math.hypot(last[0]-top[0],last[2]-top[2])<6.5){const m=[(last[0]+top[0])/2,(last[1]+top[1])/2-.24,(last[2]+top[2])/2];line(p.cut,last,m,.045);line(p.cut,m,top,.045);}
      last=top;
    });
  });

  // ---- the top: railing, bench, telescope, the lantern that burns by day ----
  solid((o,line,lamp)=>{
    const h=TOP.h;let last=null;
    for(let i=0;i<=14;i++){
      const a=Math.PI*(1.06+i/14*.88),x=TOP.x+Math.cos(a)*(TOP.rx-.25),z=TOP.z+Math.sin(a)*(TOP.rz-.15);
      if(z>TOP.z-.6)continue;
      o('rod',WHITE,x,h+.42,z,.09,.9,.09);o('bud',BRASS,x,h+.95,z,.13);o('rod',p.wood,x,h+.06,z,.16,.14,.16);
      if(last)for(const [v,r,c] of [[.84,.055,BRASS],[.46,.035,WHITE]])line(c,[last[0],h+v,last[1]],[x,h+v,z],r);
      last=[x,z];
    }
    const [bx,bz]=HIGH_SPOT.at,bench=(c,x,u,z,w,t,d,rx=0)=>{const s=Math.sin(.35),k=Math.cos(.35);o('box',c,bx+x*k+z*s,h+u,bz-.55-x*s+z*k,w,t,d,rx,.35);};
    bench(p.wood,0,.48,0,2.3,.1,.36);bench(p.cut,0,.48,.32,2.3,.1,.2);for(const s of [-1,1]){bench(p.bark,s*.9,.24,.1,.14,.48,.5);}bench(p.wood,0,.92,.5,2.3,.24,.08,.16);for(const s of [-1,1])bench(p.bark,s*.9,.66,.46,.1,.6,.1,.16);
    // a cup, a folded blanket, crumbs: somebody spends whole days here
    bench('#e4553f',.86,.6,.08,.44,.14,.4);bench('#fff0c2',.86,.68,.08,.44,.05,.4);bench('#7fd8d2',-.86,.59,.1,.15,.16,.15);
    // telescope on three legs
    const [tx,tz]=[HIGH_SITE.at[0],HIGH_SITE.at[1]-1];
    for(let i=0;i<3;i++){const a=i*2.094+.5;line(p.wood,[tx,h+1.28,tz],[tx+Math.sin(a)*.6,h,tz+Math.cos(a)*.6],.055);}
    o('bud',BRASS,tx,h+1.34,tz,.17);
    const dir=new T.Vector3(-.34,-.12,-.93).normalize(),tube=(c,a,b,r)=>line(c,[tx+dir.x*a,h+1.5+dir.y*a,tz+dir.z*a],[tx+dir.x*b,h+1.5+dir.y*b,tz+dir.z*b],r);
    tube(BRASS,-.75,.35,.13);tube('#9a5a2c',-.35,.2,.145);tube(p.sun,.3,.95,.18);tube(p.sun,.9,1.02,.22);tube('+#9ff2ff',1.0,1.04,.17);tube(p.ink,-.86,-.74,.1);
    // the lantern, on a mast you can see from the road below
    const [lx,lz]=[LAMP_AT[0],LAMP_AT[1]];
    o('rod',p.stone,lx,h+.2,lz,.5,.4,.5);o('rod',p.gold,lx,h+.43,lz,.42,.08,.42);o('rod',WHITE,lx,h+1.6,lz,.13,2.4,.13);
    for(const v of [.9,1.5,2.1])o('rod','#e4553f',lx,h+v,lz,.142,.26,.142);
    o('rod',p.gold,lx,h+2.82,lz,.42,.1,.42);o('puff','+'+p.glow,lx,h+3.22,lz,.32,.42,.32);for(let i=0;i<4;i++){const a=i*1.571+.78;line(BRASS,[lx+Math.sin(a)*.38,h+2.85,lz+Math.cos(a)*.38],[lx+Math.sin(a)*.38,h+3.62,lz+Math.cos(a)*.38],.035);}
    o('cap',p.roof,lx,h+3.86,lz,.6,.5,.6);o('bud',p.gold,lx,h+4.18,lz,.12);
  });
  // two lamps where the way leaves the road
  const gate=[[41.2,99.2],[45.6,97.8]];
  solid((o,line,lamp)=>{for(const [x,z] of gate){o('rod',p.stone,x,.25,z,.36,.5,.36);line(p.bark,[x,0,z],[x,3.1,z],.11);for(const v of [.55,2.3])o('rod',p.gold,x,v,z,.15,.1,.15);lamp(x,3.5,z,1.25);}
    const [a,b]=gate;for(let i=0;i<8;i++){const u=i/8,v=(i+1)/8,q=t=>[a[0]+(b[0]-a[0])*t,2.75-Math.sin(t*Math.PI)*.5,a[1]+(b[1]-a[1])*t];line(p.gold,q(u),q(v),.03);if(i)o('gem','+'+[p.rose,p.aqua,p.sun][i%3],q(u)[0],q(u)[1]-.2,q(u)[2],.13,.24,.05);}});

  // ---- the signs ----
  {
    const cv=document.createElement('canvas');cv.width=512;cv.height=512;const g=cv.getContext('2d');g.textAlign='center';g.textBaseline='middle';
    SIGNS.forEach(([,,,big,small],i)=>{const t=i*128,f=g.createLinearGradient(0,t,0,t+128);f.addColorStop(0,'#ffe9bd');f.addColorStop(1,'#eec184');g.fillStyle=f;g.fillRect(0,t,512,128);
      g.strokeStyle='#c98a50';g.lineWidth=2;for(let k=1;k<4;k++){g.globalAlpha=.4;g.beginPath();g.moveTo(0,t+k*32);g.bezierCurveTo(170,t+k*32+7,340,t+k*32-7,512,t+k*32);g.stroke();}g.globalAlpha=1;
      g.fillStyle='#54264a';g.font=`800 ${big.length>13?58:62}px "Baloo 2",Fredoka,"Trebuchet MS",sans-serif`;g.fillText(big,256,t+(small?46:66),484);if(small){g.font='italic 700 38px Georgia';g.fillStyle='#a3445c';g.fillText(small,256,t+100);}});
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const geo=new T.BufferGeometry(),xyz=[],uv=[],idx=[],m=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ');
    const boards=[];
    SIGNS.forEach(([x,z,yaw],i)=>{e.set(-.62,yaw,(i%2?.05:-.04));q.setFromEuler(e);m.compose(new T.Vector3(x,y(x,z)+1.62,z),q,new T.Vector3(1,1,1));boards.push([m.clone(),x,z]);
      const b=xyz.length/3;for(const [u,w] of [[0,0],[1,0],[0,1],[1,1]]){v.set((u-.5)*3,(w-.5)*.75,.075).applyMatrix4(m);xyz.push(v.x,v.y,v.z);uv.push(u,1-(i+1-w)/4);}idx.push(b,b+1,b+3,b,b+3,b+2);});
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);
    root.add(new T.Mesh(geo,new T.MeshBasicMaterial({map,color:'#f2e6e2'})));
    solid((o,line)=>{for(const [m,x,z] of boards){const at=(a,b,c)=>v.set(a,b,c).applyMatrix4(m).toArray(),g=y(x,z);
      for(const s of [-1,1]){line(p.bark,[x+s*1.1,g-.3,z-.25],at(s*1.1,.5,-.06),.1);}
      const qq=new T.Quaternion().setFromRotationMatrix(m);o('box',p.wood,...at(0,0,0),3.14,.88,.12,qq);o('box',p.gold,...at(0,.46,.02),3.24,.09,.18,qq);o('box',p.gold,...at(0,-.46,.02),3.24,.09,.18,qq);}});
  }

  // ---- 1: bottles that ring as you go by ----
  const rack=BOTTLES.map(([x,z],i)=>{const [a,b]=way[way.findIndex(q=>q[0]===x&&q[1]===z)+1],l=Math.hypot(a-x,b-z),sx=(b-z)/l,sz=-(a-x)/l,k=highAt(x+sx*5,z+sz*5)>highAt(x-sx*5,z-sz*5)?1:-1;return [x+sx*k*2.5,z+sz*k*2.5];});
  solid((o,line)=>{
    rack.forEach(([x,z],i)=>{const g=y(x,z);if(i%2===0){line(p.bark,[x,g-.3,z],[x,g+2.7,z],.085);o('cap',p.roof,x,g+2.82,z,.2,.24,.2);}
      if(i)line(p.wood,[rack[i-1][0],y(...rack[i-1])+2.55,rack[i-1][1]],[x,g+2.55,z],.06);});});
  const glass=['#ff7f9e','#ffb04a','#ffe07a','#9be27a','#5fe3d0','#6cc4ff','#a48bff','#e88bff','#ffd0ea'];
  const bottles=rack.map(([x,z],i)=>{const m=new T.Mesh(carve((o,line)=>{line(p.cut,[0,0,0],[0,-.42,0],.02);o('rod',glass[i],0,-.52,0,.075,.2,.075);o('puff','+'+glass[i],0,-.86,0,.2,.27+.012*i,.2);o('rod',p.gold,0,-.41,0,.09,.05,.09);}),thin);m.position.set(x,y(x,z)+2.5,z);m.userData={t:9,near:false};root.add(m);return m;});

  // ---- 2: signal flags, and one sock ----
  const sail=n=>carve(o=>{const c=[['#ff5d6c','#fff0c2'],['#3fb9c9','#ffde77'],['#ffde77','#a02468'],['#fff0c2','#32629e']][n];
    if(n===3){o('box','#ff8fb0',0,-.34,0,.26,.62,.05);o('box','#ff8fb0',.14,-.62,0,.5,.24,.05);o('box','#fff0c2',0,-.06,0,.28,.14,.06);o('box','#fff0c2',.36,-.62,0,.1,.26,.06);return;}
    for(let i=0;i<6;i++){const h=.86-i*.12;o('box',i%2?c[1]:c[0],0,-.07-i*.145,.0,h,.15,.035);}});
  const line2={n:11,a:[FLAGS.a[0],23.3,FLAGS.a[1]],b:[FLAGS.b[0],25.2,FLAGS.b[1]]},rope=t=>line2.a.map((v,i)=>v+(line2.b[i]-v)*t-(i===1?Math.sin(t*Math.PI)*.7:0));
  solid((o,line)=>{for(const q of [line2.a,line2.b]){line(p.bark,[q[0],q[1]-3.5,q[2]],[q[0],q[1]+.3,q[2]],.1);o('bud',BRASS,q[0],q[1]+.42,q[2],.17);}for(let i=0;i<14;i++)line(p.cut,rope(i/14),rope((i+1)/14),.03);});
  const cloths=[0,1,2,3].map(n=>{const m=new T.InstancedMesh(sail(n),thin,n===3?1:4);m.frustumCulled=false;m.count=0;root.add(m);return m;}),pose=new T.Matrix4(),turn=new T.Quaternion(),bend=new T.Euler(0,0,0,'YXZ'),one=new T.Vector3(1,1,1),spot=new T.Vector3();
  const lineYaw=Math.atan2(line2.b[0]-line2.a[0],line2.b[2]-line2.a[2])+Math.PI/2;
  function wave(t){for(const m of cloths)m.count=0;for(let i=0;i<line2.n;i++){const m=cloths[i===7?3:i%3],[a,b,c]=rope((i+.7)/(line2.n+.4));bend.set(.55+.3*Math.sin(t*2.6+i*.9)+.12*Math.sin(t*5.3+i),lineYaw+.12*Math.sin(t*1.7+i),.08*Math.sin(t*3+i*1.7));pose.compose(spot.set(a,b,c),turn.setFromEuler(bend),one);m.setMatrixAt(m.count++,pose);}for(const m of cloths)m.instanceMatrix.needsUpdate=true;}

  // ---- 3: a swing over the edge ----
  const LIMB=[100.6,y(97.5,105)+3.7,107.4];
  const swing=new T.Mesh(carve((o,line)=>{for(const s of [-1,1])line(p.cut,[0,0,s*.55],[0,-3.1,s*.55],.04);o('box',p.wood,0,-3.12,0,.5,.12,1.5);o('bud',p.rose,0,-2.9,.55,.1);o('bud',p.sun,0,-2.7,.55,.08);}),finish);
  swing.position.set(...LIMB);swing.castShadow=true;root.add(swing);
  solid((o,line)=>{const g=y(97.5,105);line(p.bark,[99,g-.8,102.4],[100.3,g+1.4,103],.36);line(p.bark,[100.3,g+1.4,103],[101.4,g+3.6,103.4],.28);line(p.bark,[100.9,g+2.7,103.2],[100.7,g+3.9,105.2],.17);line(p.bark,[100.7,g+3.9,105.2],[100.6,LIMB[1]+.05,108.3],.13);
    for(let i=0;i<5;i++){const a=i*1.3+2;line(p.bark,[99.2,g-.3,102.4],[99.2+Math.sin(a)*1.2,g-.55,102.4+Math.cos(a)*1.1],.14);}});

  // ---- what grows here ----
  const honey=regions.honey,pink=regions.orchard,R=stream(4711),kinds=[[cushion(honey),petals],[cushion(pink),petals],[flowers(honey),null],[flowers(pink),null],[meadow(honey),petals],[crag,finish]].map(([geo,mat])=>({geo,mat:mat||paintFor(geo),list:[]}));
  const put=(k,x,z,s,lean=0)=>{bend.set(lean,R()*6.28,0);kinds[k].list.push(new T.Matrix4().compose(new T.Vector3(x,y(x,z)-.06,z),new T.Quaternion().setFromEuler(bend),new T.Vector3(s,s,s)));};
  const grows=(x,z)=>onHill(x,z)&&onWay(x,z).d>HALF+.75&&((x-TOP.x)/(TOP.rx+.6))**2+((z-TOP.z)/(TOP.rz+.8))**2>1&&y(x,z)>.6&&!SIGNS.some(([a,b])=>Math.abs(a-x)<2.6&&z>b-1.2&&z<b+3.4);
  for(let i=0;i<900;i++){
    const x=42+R()*70,z=95+R()*45,g=R();if(!grows(x,z))continue;
    const h=y(x,z),n=Math.abs(y(x+1,z)-y(x-1,z))+Math.abs(y(x,z+1)-y(x,z-1));
    if(z<100.5&&x>52&&x<97)continue;                      // the north face looks down on the Vale: bare rock
    if(n>4.6)continue;
    if(g<.2)put(h>12?0:1,x,z,.6+R()*.5);else if(g<.62){put(R()<h/26?2:3,x,z,.8+R()*.6);put(4,x,z,.8+R()*.6);}else if(g<.68)put(5,x,z,.5+R()*.4);
  }
  // tufts and small gardens hang over the brow of every wall, and stand at its foot
  for(const q of body.userData.brow){if(q.z<100.5&&q.x>52&&q.x<97||onWay(q.x,q.z).d<HALF+.35&&R()<.75)continue;const g=R(),x=q.x+(R()-.5)*.5,z=q.z+(R()-.5)*.5;if(g<.3)put(q.y>12?0:1,x,z,.3+R()*.28);else if(g<.8){put(g<.55?2:3,x,z,.6+R()*.4);put(4,x,z,.7+R()*.5);}}
  for(const k of kinds){const m=new T.InstancedMesh(k.geo,k.mat,k.list.length);k.list.forEach((x,i)=>m.setMatrixAt(i,x));m.computeBoundingSphere();m.receiveShadow=k.mat===finish;root.add(m);}
  // trees stand where they never hide the way or the view: north of a turn, or out on a shoulder
  const TREES=[[49.6,107.8,.8,1],[64.6,127.4,.85,1],[78.5,128.4,1,0],[93.5,127.2,.95,0],[66,116.4,.72,1],[80.5,116.6,.8,0],[91.6,113.6,.7,1],[101.2,113.8,.9,0],[104.6,106,.8,0],[58.4,97.8,.78,1],[88.6,97.6,.6,0]];
  for(const [n,pal] of [[0,honey],[1,pink]]){
    const list=TREES.filter(q=>q[3]===n);
    for(const geo of orchard(pal,n?125:7)){const m=new T.InstancedMesh(geo,geo.userData.petals?petals:finish,list.length);list.forEach(([x,z,s],i)=>m.setMatrixAt(i,pose.makeRotationY(i*2.1).scale(spot.set(s,s,s)).setPosition(x,y(x,z)-.12,z)));m.computeBoundingSphere();m.castShadow=!geo.userData.petals;root.add(m);}
  }
  // the old tree beside the bench: its branches hang into the picture when you look out
  {const geo=orchard(pink,31,300)[1];{const a=geo.attributes.position,b=geo.attributes.mid;for(let i=0;i<a.array.length;i++)a.array[i]=b.array[i]+(a.array[i]-b.array[i])*.6;}   // a giant tree, but flowers of the usual size
    const m=new T.Mesh(geo,petals);m.position.set(OLD[0],TOP.h+.5,OLD[1]);m.scale.setScalar(2.55);m.rotation.y=.6;root.add(m);}
  solid((o,line,lamp,r)=>{
    const at=(x,h,z)=>[OLD[0]+x,TOP.h+h,OLD[1]+z],limb=(pts,r0,r1,c=p.bark)=>pts.slice(1).forEach((q,i)=>{const n=pts.length-1,w=r0+(r1-r0)*(i+.5)/n;line(i%2?p.grain:c,at(...pts[i]),at(...q),w);o('puff',c,...at(...q),(r0+(r1-r0)*(i+1)/n)*1.04);});
    limb([[0,-.6,0],[.15,.8,.05],[.3,2.2,0],[.15,3.7,-.1],[.45,5.4,0],[.3,7.2,.1]],1.32,.62);
    for(let i=0;i<10;i++){const a=i*.628+.2,k=.85+r()*.4,c=Math.cos(a),s=Math.sin(a);line(i%2?p.grain:p.bark,at(c*.95,.1,s*.95),at(.2+c*.7,3+r(),s*.7),.24);limb([[c*.7,1.35,s*.7],[c*1.5*k,.55,s*1.5*k],[c*2.4*k,.1,s*2.4*k],[c*3.1*k,-.35,s*3.1*k]],.42,.14);}
    for(const [a,l,u] of [[.2,3.4,2.6],[1.4,3,3],[2.5,3.6,2.4],[3.8,3.2,3],[5,3,2.6]]){const c=Math.cos(a),s=Math.sin(a);limb([[.35,5.2,0],[c*l*.45,6.6,s*l*.45],[c*l,6.4+u*.6,s*l],[c*l*1.5,6.8+u,s*l*1.5]],.5,.2);}
    const L=at(3.3,5.4,1.2);line(p.bark,L,[L[0],TOP.h+8,L[2]],.03);lamp(L[0],L[1]-.4,L[2],1.5);
  },77);
  // moss, bushes and flowers between its roots, instead of bare rock
  for(const [geo,mat,dx,dz,k,w] of [[cushion(pink),petals,-1.5,1.9,.62,0],[cushion(honey),petals,1.2,2.5,.5,2],[cushion(pink),petals,-2.6,.2,.55,4],[meadow(honey),petals,2.4,1.5,1.1,1],[meadow(pink),petals,.1,2.9,1.15,3],[meadow(pink),petals,2.2,-1.3,1,5]]){const m=new T.Mesh(geo,mat);m.position.set(OLD[0]+dx,TOP.h-.12,OLD[1]+dz);m.scale.setScalar(k);m.rotation.y=w;root.add(m);}
  {const [wood,bloom]=orchard(pink,125);void wood;const m=new T.Mesh(bloom,petals);m.position.set(101.8,y(97.5,105)+.3,102.8);m.scale.setScalar(.86);m.rotation.z=-.16;root.add(m);}
  // glow
  const halo=(x,h,z,s,c=p.glow,a=.75)=>{const m=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c,transparent:true,opacity:a,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));m.position.set(x,h,z);m.scale.setScalar(s);root.add(m);return m;};
  const beacon=halo(LAMP_AT[0],TOP.h+3.25,LAMP_AT[1],4.6);for(const [x,z] of gate)halo(x,3.5,z,2.6);
  // DEMO FIXES: a soft pool of light at the railing says "stand here". It fades while he looks, and comes back
  const pool=NEW.demoFix?new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:glowTex,color:'#ffd98a',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,fog:false})):null;
  if(pool){pool.position.set(EDGE.at[0],TOP.h+.05,EDGE.at[1]+.35);pool.scale.set(VIEW.r*2.5,1,VIEW.r*2);pool.renderOrder=2;root.add(pool);}
  root.traverse(o=>{o.userData.painted=true;});

  // ---- playing ----
  // while you look, the numbers step aside. Any step brings them back
  const quiet=document.createElement('style');quiet.textContent='#top,#bottom,#tfMini,#learn{transition:opacity .5s}body.lookingOut :is(#top,#bottom,#tfMini,#learn,#edgeMarks){opacity:0!important}';document.head.append(quiet);
  let blend=0,still=0,seen=false,told=false,air=0,px=0,pz=0,moving=false;const said=new Set();
  function update(t,dt){
    const {x,z}=player.position,near=hills.awake&&z<158,h=hills.lift.heroY;
    root.visible=near;if(!near){if(blend)document.body.classList.remove('lookingOut');blend=still=0;far.show(0);return;}
    body.userData.north.visible=h>2||NEW.smallFixes/* the camera stays outside now */;   // from the meadow in front of it the camera stands inside the hill: that side is not drawn then
    wave(t);beacon.scale.setScalar(4.5+.3*Math.sin(t*5.1)+.2*Math.sin(t*8.3));
    swing.rotation.z=.36*Math.sin(t*1.15);if(Math.hypot(x-97,z-106)<6&&Math.sin(t*1.15)>.985)placeSfx('creak');
    bottles.forEach((m,i)=>{const u=m.userData,d=Math.hypot(x-m.position.x,z-m.position.z);u.t+=dt;if(d<3&&!u.near){u.near=true;u.t=0;placeSfx('bottle',i);}else if(d>3.6)u.near=false;const k=Math.exp(-u.t*1.1);m.rotation.z=.6*k*Math.sin(u.t*7)+.04*Math.sin(t*1.3+i);m.rotation.x=.3*k*Math.cos(u.t*6)+.04*Math.cos(t*1.1+i*2);});
    SIGNS.forEach(([a,b,,big,small],i)=>{if(!said.has(i)&&Math.hypot(x-a,z-b)<4.2){said.add(i);toast('The sign says: '+big[0]+big.slice(1).toLowerCase()+(small?', '+small:'')+'.');}});
    air-=dt;if(h>9&&air<0){air=4.5+Math.random()*4;placeSfx('gust');}
    if(!kit.has('high')&&h>27&&Math.hypot(x-HIGH_SITE.at[0],z-HIGH_SITE.at[1])<1.9){placeSfx('telescope');kit.found(HIGH_SITE);}
    // the view
    moving=Math.hypot(x-px,z-pz)>.012;px=x;pz=z;
    const at=Math.hypot(x-EDGE.at[0],z-EDGE.at[1])<VIEW.r&&h>27,busy=moving||!at||st.jump||st.dodge||st.dead||enemies.some(e=>!e.dead&&!e.calm&&Math.hypot(e.g.position.x-x,e.g.position.z-z)<VIEW.foes);
    if(still>VIEW.wait){let d=(Math.PI-player.rotation.y)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;player.rotation.y+=d*Math.min(1,dt*3);}   // he looks where you look
    if(at&&!told){told=true;toast('Stand still at the railing');}
    still=busy?0:still+dt;
    if(still>VIEW.wait&&!seen){seen=true;placeSfx('vista');}if(!at)seen=false;
    blend=T.MathUtils.clamp(blend+(still>VIEW.wait?dt/2.6:-dt/.8),0,1);
    document.body.classList.toggle('lookingOut',still>VIEW.wait&&blend>.12);
    if(pool)pool.material.opacity=(.5+.14*Math.sin(t*2.1))*(1-blend);
    far.show(h>17?1:0,blend);far.update(t,dt);
  }
  // SMALL FIXES: at the foot of the hill the camera would stand inside the rock. It comes forward and looks more from above instead
  let lean=0,then=0;
  function sway(at,off){
    if(!NEW.smallFixes||!off)return;const now=performance.now(),dt=Math.min(.1,(now-then)/1000);then=now;let want=0;
    if(hills.awake){const y=at.y+hills.lift.base,inside=z=>[-.4,.5,1.4].some(d=>[-1,0,1].some(e=>hills.H.groundAt(at.x+e,z+d)+.9>y));while(want<off.z-1.4&&inside(at.z-want))want+=.25;}
    lean+=(want-lean)*(1-Math.exp(-dt*7));if(lean<.01&&!want)lean=0;at.z-=lean;at.y+=lean*.3;off.z-=lean;off.y+=lean*.3;
  }
  return {
    update,sway,watching:()=>blend>0,
    frame:cam=>far.frame(cam,blend,player.position),restore:cam=>far.restore(cam),
    reset(){blend=still=0;document.body.classList.remove('lookingOut');},
    name:()=>hills.lift.heroY>.8?'Lookout Hill':'',
    pins:()=>kit.has('high')?[{at:[TOP.x,TOP.z],name:'Lookout Hill',icon:'gem'}]:[]
  };
}
