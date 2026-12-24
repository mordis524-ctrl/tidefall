// DEMO: a bell that sank in the brook long ago. Only its crown looks out, and it sways. Hit it (from the bank is close enough) and it swings.
// Hit it again when it comes back, like a child on a swing, and it goes higher each time, until it comes up with the whole brook pouring off it.
import * as T from 'three';
import {wet} from '../../zones/bellwake.js';
import {mold,crowd,shape,halo,smooth,ease} from './tools.js';
import {bed,flora,BLUE_MOSS} from './beds.js';

const REACH=8.2,TIMES=3;
export function make(env,site){
  const root=new T.Group(),[ax,az]=site.at;root.position.set(ax,0,az);
  const bell=new T.Group(),metal=mold(({lathe,put,tube,r})=>{
    lathe(['#8f3f2c','#ffcf62'],[[1.32,0],[1.36,.1],[1.24,.24],[1.02,.62],[.86,1.15],[.78,1.6],[.62,1.86],[.34,1.98],[0,2.0]],0,0,0,1,32);
    lathe('#4a2a38',[[0,.3],[.8,.28],[1.2,.02]],0,0,0,1,24);
    for(const [y,q] of [[.26,1.24],[.72,.99],[1.55,.8]])put('ring',['#d9812f','#ffe39a'],0,y,0,q,q,.55,Math.PI/2);
    tube(['#d9812f','#ffe39a'],[[-.24,1.92,0],[-.27,2.24,0],[0,2.42,0],[.27,2.24,0],[.24,1.92,0]],.085,16,8);
    // waves and stars cast into its side, shells and weed that moved in, green where the water had it longest
    for(let i=0;i<16;i++){const a=i*2.4+1,y=.3+(i*5%16)/16*1.5,q=1.17-y*.24;put('ball',['#2a8f86','#7fe0c4'],Math.sin(a)*q,y,Math.cos(a)*q,.16+r()*.14,.08+r()*.2,.05,0,a);}
    for(let i=0;i<12;i++){const a=i*.5236;put('gem',i%2?'#ffe39a':'#ffb347',Math.sin(a)*.93,1.14,Math.cos(a)*.93,.08,.15,.05,0,a);}
    for(let i=0;i<15;i++){const a=i*2.4,y=.12+(i*7%15)/15*.9,q=1.3-y*.42;if(i%3)put('ball',['#2f8a6b','#8fdc72'],Math.sin(a)*q,y,Math.cos(a)*q,.17+r()*.1,.13,.1,0,a);else put('cone',['#ff8fa4','#fff0e0'],Math.sin(a)*q,y,Math.cos(a)*q,.1,.12,.1,Math.PI/2,a);}
  },{line:.024,cast:true}),clap=mold(({limb,put})=>{limb('#8d5a48',[0,0,0],[0,-1.05,0],.05,.05);put('ball',['#d9812f','#ffe39a'],0,-1.12,0,.17);},{line:.014});
  const hang=new T.Group();metal.position.y=-2.4;clap.position.y=-1.1;hang.add(metal,clap);bell.add(hang);
  // the frame it hung in once: one post still stands, the beam lies across it, a rope goes down into the water
  const frame=mold(({limb,put,tube})=>{
    limb(['#3b2350','#a8655f'],[-2.05,-.2,-.35],[-1.85,3.35,-.2],.2,.16);limb(['#3b2350','#a8655f'],[2.1,-.2,-.35],[1.9,3.35,-.2],.2,.16);
    limb(['#7a4250','#d39a62'],[-2.35,3.4,-.2],[2.35,3.4,-.2],.17,.17);for(const k of [-1,1]){limb(['#7a4250','#c98a5a'],[k*1.9,2.5,-.2],[k*1.15,3.32,-.2],.09);put('ball',['#d9812f','#ffe39a'],k*2.38,3.4,-.2,.2);}
    for(let i=0;i<7;i++)put('ball',i%2?['#2f8a6b','#8fdc72']:['#ff8fa4','#ffe0e6'],-1.7+i*.56,3.55,-.2+.05*Math.sin(i*3),.2,.1,.18);
  },{line:.02});
  // stones by the bank to stand on, and a mallet somebody lost
  const shore=mold(({put,limb})=>{const [u,v]=site.bank;for(const [x,z,s] of [[0,-.1,.8],[-1.5,.2,.55],[1.55,.25,.5],[-2.6,.5,.34],[2.7,.7,.3]]){put('ball',['#4f4c78','#a79dc0'],u+x,.05,v+z,s,.24,s*.7);put('ball',['#a79dc0','#e6deec'],u+x-.03,.2,v+z-.03,s*.78,.1,s*.52);}
    // stone feet for the frame: a carved block on a heap of boulders, with moss and shells
    for(const k of [-1,1]){const x=k*2.05,z=-.35;for(let i=0;i<9;i++){const a=i*2.4,q=.5+.42*(i%3)/2,s=.46-.05*(i%4);put('rock',i%3?['#4a4776','#a79dc4']:['#5a5488','#c9c0da'],x+Math.sin(a)*q,.08+.12*(i%2),z+Math.cos(a)*q*.8,s,s*.72,s*.9,i,i*1.7);}
      put('rod',['#5a5488','#b9afd0'],x,.55,z,.56,.5,.56);put('rod',['#8f86ac','#e6deec'],x,.84,z,.64,.14,.64);put('ring',['#d9812f','#ffe39a'],x,.7,z,.55,.55,.6,Math.PI/2);for(let i=0;i<5;i++){const a=i*1.3+.4;put('ball',['#2f8a6b','#a8e47a'],x+Math.sin(a)*.72,.34,z+Math.cos(a)*.62,.24,.12,.2);}put('ball',['#ff8fa4','#fff0e0'],x-k*.62,.42,z+.5,.13,.1,.11);}
    limb(['#7a4250','#e0a878'],[u+.85,.1,v+1.0],[u+1.75,.14,v+1.35],.05);put('rod',['#c23a62','#ff8fa4'],u+.8,.15,v+.98,.15,.42,.15,Math.PI/2,-.35);},{line:.013});
  const ringGeo=new T.RingGeometry(.9,1,44).rotateX(-Math.PI/2),rings=[0,1,2,3].map(()=>{const m=new T.Mesh(ringGeo,new T.MeshBasicMaterial({color:'#d8fff6',transparent:true,depthWrite:false}));m.position.y=.045;return m;});
  const water=new T.Mesh(new T.CircleGeometry(1.75,36).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#8ff0e4',transparent:true,opacity:.34,depthWrite:false}));water.position.y=.05;
  const fish=crowd(shape(({put})=>{put('ball',['#ff7a4a','#ffe08a'],0,0,0,.12,.17,.34);put('cone',['#ff9a5a','#ffd0a0'],0,0,-.42,.2,.26,.05,-Math.PI/2);put('gem','#ffd0a0',0,.18,-.02,.03,.1,.16);for(const k of [-1,1]){put('bead','#fffbe8',k*.1,.04,.19,.045);put('bead','#22143a',k*.125,.045,.205,.025);}}),14);
  const glow=halo('#ffe0a0',7,.55);glow.position.y=1.6;
  const glint=mold(({put})=>{put('gem','+#ffe9a8',0,0,0,.04,.5,.04);put('gem','+#ffe9a8',0,0,0,.36,.04,.04);put('gem','+#ffffff',0,0,0,.09,.09,.09);},{glow:true}),spark=halo('#ffe0a0',1.5,.8);{const [u,v]=site.bank;glint.position.set(u+.72,.5,v+1.05);spark.position.copy(glint.position);}
  root.add(bed([-.2,6.9],[6.6,2.9],BLUE_MOSS,({g,brush,light,petals})=>{g.globalAlpha=.95;brush.oval(-.3,5.2,3.6,1.0,'#cda884');g.globalAlpha=.6;brush.oval(-.3,5.1,2.8,.6,'#ecd2a4');g.globalAlpha=1;light(-.3,5.6,3.4);petals(0,7,5.4,2,50,['#ffc4e8','#fff3dc','#d2b8ff']);},site),flora([['sky','bush',-5.0,5.9,.75],['rose','tuft',-4.2,7.2,1.2],['sky','tuft',-3.1,8.4,1.1],['rose','bush',3.9,6.4,.7],['sky','tuft',3.2,7.9,1.2],['rose','tuft',5.2,7.6,1.1],['sun','tuft',-5.8,7.0,1.1],['sky','tuft',1.4,9.0,1]]),glint,spark,frame,shore,water,bell,...rings,fish,glow);
  const o=new T.Object3D(),leaps=[];
  let hits=0,ang=0,vel=.25,rise=0,goal=0,at=0,step='sunk',chime=0,last=-9,now=0,ripple=[],nap=0,far=99,bounce=0;
  const ringOut=(s=1)=>{ripple.push({t:0,s});if(ripple.length>4)ripple.shift();};
  function jumpFish(n,near=1){for(let i=0;i<n;i++){const a=Math.random()*6.283,q=(2.3+Math.random()*1.5),x=Math.cos(a)*q*1.7,z=Math.sin(a)*q*.62;leaps.push({x,z,dx:(Math.random()-.5)*2.6*near,t:-Math.random()*.9,h:1.5+Math.random()*1.4,fell:false});}while(leaps.length>14)leaps.shift();}
  function strike(shot){
    const p=env.player.position;if(!root.visible||!shot&&Math.hypot(p.x-ax,p.z-az)>REACH||now-last<.45)return;last=now;
    env.shake(.08);ringOut(1+.3*hits);env.bits.add(ax,.9+rise,az+.6,{n:9,colors:['#d8fff6','#ffe9a8'],up:2.4,out:1.7,g:7,life:.6,size:.07});
    if(step==='up'){vel+=1.6*(ang>0?-1:1);env.sound('bellBig');jumpFish(4);bounce=1;return;}
    if(step!=='sunk')return;
    hits=Math.min(TIMES,hits+1);nap=0;vel=(vel>=0?1:-1)*(1+hits*.75);goal=[0,.34,.8,1][hits];env.sound('bellWet',hits);if(hits>1)jumpFish(hits*2);
    if(hits===TIMES){step='rising';at=0;env.sound('bigSplash');env.shake(.35);}
  }
  env.hit(flies=>{if(!flies)strike();});
  return {root,solid:[],prop:{prop:true,x:ax,z:az-.1,r:1.35,hit:()=>strike(true)},over:(x,z)=>Math.hypot(x-ax,z-az)<9&&wet(x,z),
    settle(){step='up';rise=goal=1;at=20;hits=TIMES;},
    reset(){if(step!=='up'){step='sunk';hits=0;goal=rise=0;}},
    click(p){const q=env.player.position,dx=p.x-ax,dz=p.z-(az-.6);if(Math.abs(dx)>1.9||Math.abs(dz)>2.4)return false;if(Math.hypot(q.x-ax,q.z-az)>REACH-.6){const [u,v]=site.bank;env.game.moveTo.set(ax+u,0,az+v+.2);env.game.G.moving=true;st_(env);return true;}env.stop();env.swing(ax,az);return true;},
    update(t,dt,{found,x,z,d}){
      let won=false;now=t;at+=dt;far=d;
      // it swings like a bell: heavy, and slower every time
      vel+=-ang*7.5*dt;vel*=1-dt*(step==='sunk'?.42:.3);ang+=vel*dt;ang=Math.max(-.75,Math.min(.75,ang));if(step!=='up'&&Math.abs(vel)<.1&&Math.abs(ang)<.02)vel=.22;
      if(step==='up'&&at>12&&Math.abs(vel)<.12&&Math.abs(ang)<.02)vel=.16;
      if(step==='sunk'){nap+=dt;if(nap>5.5&&hits){hits--;nap=2;goal=[0,.34,.8,1][hits];}if(Math.random()<dt*2.2)env.bits.add(ax+(Math.random()-.5)*1.3,.08,az+.5+(Math.random()-.5)*.6,{n:1,colors:['#e9fff9'],up:.5,out:.1,g:-.3,life:.7,size:.09});}
      rise=ease(rise,goal,step==='rising'?2.1:2.6,dt);
      if(step==='rising'){
        if(at<2.6&&Math.random()<dt*34)for(let i=0;i<3;i++){const a=Math.random()*6.283;env.bits.add(ax+Math.sin(a)*1.25,.35+rise*1.1,az+Math.cos(a)*1.1,{n:1,colors:['#d8fff6','#8fe6e0','#ffffff'],up:.4,out:.5,g:8,life:.7,size:.13});}
        if(at>.9&&chime<1){chime=1;env.sound('bellBig');env.shake(.3);ringOut(2.2);jumpFish(14,1.2);}
        if(at>1.9&&chime<2){chime=2;env.sound('bellBig');ringOut(2.6);jumpFish(8,1.2);}
        if(at>2.9){step='up';at=0;if(!found)won=true;}
      }
      {const k=(t*.55)%1,s=k<.35?Math.sin(k/.35*3.14):0;glint.visible=spark.visible=step==='sunk'&&s>.02;glint.scale.setScalar(.35+1.1*s);glint.rotation.set(-.6,0,k*2);spark.scale.setScalar(1.5*s);}   // take the hint: a mallet, a bell
      bounce=Math.max(0,bounce-dt*2);
      bell.position.set(0,2.4-1.62+rise*2.18,-.2+.2*(1-rise));hang.rotation.z=ang*(.55+.45*rise);hang.rotation.x=(1-rise)*.32;clap.rotation.z=-ang*1.4;
      frame.rotation.z=.01*Math.sin(t*20)*Math.min(1,Math.abs(vel));
      ripple=ripple.filter(r=>(r.t+=dt)<1.7);rings.forEach((m,i)=>{const r=ripple[i],k=r?r.t/1.7:(t*.32+i/4)%1,s=r?1.4+k*3.2*r.s:1.25+k*1.1;m.visible=true;m.scale.set(s*1.25,1,s*.8);m.material.opacity=(r?.75:.28)*(1-k);});
      water.scale.setScalar(.72+.05*Math.sin(t*1.7));water.material.opacity=.36*(1-rise*.6);
      glow.visible=step!=='sunk';glow.material.opacity=step==='rising'?smooth(0,1,at)*.8:.25+.6*bounce;
      let n=0;for(const f of leaps){f.t+=dt;const k=f.t/.95;if(k<0||k>1)continue;o.position.set(f.x+f.dx*(k-.5),Math.sin(k*3.14)*f.h-.12,f.z);o.rotation.set(-Math.cos(k*3.14)*1.2,f.dx>0?1.57:-1.57,0,'YXZ');o.scale.setScalar(1.25);o.updateMatrix();fish.setMatrixAt(n++,o.matrix);if(k>.93&&!f.fell){f.fell=true;env.bits.add(ax+f.x+f.dx*.5,.08,az+f.z,{n:4,colors:['#d8fff6','#8fe6e0'],up:1.7,out:.8,g:7,life:.5,size:.06});}}
      fish.count=n;fish.visible=n>0;if(n)fish.instanceMatrix.needsUpdate=true;
      if(step==='up'&&d<11&&Math.random()<dt*.16)jumpFish(1);
      return won;
    }};
}
const st_=env=>{env.st.target=null;};
