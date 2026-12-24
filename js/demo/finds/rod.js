// DEMO: a fishing rod somebody left on the bank, bent nearly double. Take it and walk away from the water: something heavy comes along.
// It turns out to be somebody with a rod of his own, and a question about who caught whom.
import * as T from 'three';
import {mold,shadeUnder,board,string,sheet,smooth,ease,turn} from './tools.js';
import {bed,flora,MOSS} from './beds.js';

const DEEP=4.6;                                                    // how far out he sits
export function make(env,site){
  const root=new T.Group(),[ax,az]=site.at,OUT=site.out;root.position.set(ax,0,az);       // out = toward the middle of the brook
  const K=1.45,stool=[3.05,.5];
  const camp=mold(({put,limb,lathe,tube,r})=>{
    // two stools, a bucket with somebody in it, a lunch box, the fork the rod leans on, the posts of the two signs
    for(const [x,z,c] of [[.98,.62,['#c23a62','#ff8fa4']],[stool[0]/K,stool[1]/K,['#2784a3','#8fe6e0']]]){for(let i=0;i<4;i++){const a=i*1.57+.78;limb(['#7a4250','#d39a62'],[x+Math.sin(a)*.34,0,z+Math.cos(a)*.34],[x+Math.sin(a)*.2,.46,z+Math.cos(a)*.2],.045);}put('rod',c,x,.5,z,.36,.1,.36);put('ball',[c[1],'#fff3dc'],x,.55,z,.3,.05,.3);}
    lathe(['#5a568a','#c2bbd2'],[[.24,0],[.27,.04],[.34,.44],[.36,.46],[.33,.46],[.3,.36]],-1.05,0,.6,1,20);put('disc',['#26a5b8','#26a5b8'],-1.05,.37,.6,.31);tube('#8f86ac',[[-1.4,.46,.6],[-1.3,.72,.67],[-.8,.72,.67],[-.7,.46,.6]],.02,14,6);
    limb(['#5d3444','#b98268'],[0,0,-.25],[0,.62,-.25],.055);limb(['#5d3444','#b98268'],[0,.6,-.25],[-.15,.86,-.25],.04);limb(['#5d3444','#b98268'],[0,.6,-.25],[.15,.86,-.25],.04);
    put('box',['#a65a34','#ffce7a'],1.55,.12,1.35,.6,.24,.4,0,.3);put('box','#7a4250',1.55,.25,1.35,.62,.03,.42,0,.3);put('ball',['#c9304f','#ff7a5c'],2.0,.1,1.5,.12);tube('#2f8a5b',[[2.0,.2,1.5],[2.03,.28,1.52]],.012,3,4);
    limb(['#7a4250','#d39a62'],[-2.35,0,.72],[-2.3,1.15,.62],.075);limb(['#7a4250','#d39a62'],[2.95,0,2.1],[2.95,.95,2.05],.075);
    for(const [x,z,s] of [[-1.75,1.05,.2],[-1.5,1.2,.13],[2.6,1.0,.17]])put('rock',['#6f6b8c','#c9c0da'],x,.06,z,s*1.2,s*.7,s);
  },{line:.013});camp.scale.setScalar(K);
  // reeds: broad green leaves in clumps, with velvety heads. No ink around them, or they turn black
  const reeds=mold(({limb,put,r})=>{for(const [x,z,n] of [[-4.6,-.35,7],[-3.4,-.75,6],[-1.9,-1.05,5],[1.5,-1.75,5],[2.8,-2.25,7],[4.3,-2.75,7]])for(let i=0;i<n;i++){const a=r()*6.28,q=r()*.42,u=x+Math.sin(a)*q,v=z+Math.cos(a)*q*.5,h=1.0+r()*.75,l=(r()-.5)*.7,c=[['#2f8a5b','#c8ee7a'],['#3a9a5e','#e4f79c'],['#2a7f72','#8fe0a4']][i%3];limb(c,[u,-.05,v],[u+l*.35,h*.62,v],.075,.055);limb(c[1],[u+l*.35,h*.6,v],[u+l,h,v+.05],.055,.012);if(i%3===0){limb('#7fbf62',[u,0,v],[u+.05,h+.12,v],.022,.018);put('ball',['#a8482f','#f0a060'],u+.05,h+.2,v,.075,.2,.075);}}});
  const sign=board(['BACK IN','5 MINUTES'],2.0,1.08,{edge:'#a65a34',wear:true});sign.position.set(-3.35,1.78,.92);sign.rotation.set(-.45,.12,.07);
  // and one for everybody who comes along
  const no=board(['NO FISHING','(signed, the fish)'],2.9,1.2,{edge:'#2784a3'});no.position.set(4.28,1.42,3.05);no.rotation.set(-.45,-.1,-.04);
  const ground=bed([.6,2.2],[6.4,4.2],MOSS,({g,brush,petals})=>{                      // a small beach where people sit, moss behind it
      g.save();g.globalAlpha=.95;for(const [x,z,a,b] of [[0,.5,3.8,1.9],[2.2,.7,2.6,1.7],[-2.2,1.0,2.1,1.4],[.4,2.6,1.3,2.2]])brush.oval(x,z,a,b,'#d9b487',-.2);g.globalAlpha=.6;for(const [x,z,a,b] of [[.4,.8,2.9,1.1],[2.2,.6,1.7,1],[.5,2.4,.8,1.7]])brush.oval(x,z,a,b,'#f4d9a8',-.2);g.restore();
      for(let i=0;i<34;i++){const x=-3.4+i*37%70/10,z=-.6+i*53%36/10,q=.06+.02*(i%5);brush.oval(x+.03,z+.05,q*1.2,q*.8,'#8a6a78');brush.oval(x,z,q,q*.7,['#c9b6b0','#e8d6c4','#a99ab0'][i%3]);}
      petals(.6,3.4,5,2.2,46,['#fff3dc','#ffb3d0']);},site),
    flowers=flora([['sky','bush',-5.4,2.1,.8],['rose','tuft',-4.6,3.4,1.2],['sun','tuft',-3.2,4.5,1.1],['sky','tuft',-5.6,3.2,1.1],['sun','bush',5.9,1.5,.8],['rose','tuft',5.7,3.0,1.2],['sky','tuft',5.2,4.4,1.2],['sun','tuft',3.0,5.0,1.1],['rose','bush',-2.0,5.4,.6],['sky','tuft',-1.2,5.6,1]]);
  const guppy=mold(({put})=>{put('ball',['#ff8a3a','#ffd870'],0,.05,0,.13,.11,.16);for(const k of [-1,1]){put('bead','#fffbe8',k*.07,.1,.1,.05);put('bead','#22143a',k*.075,.11,.135,.026);}put('ball','#e0642a',0,.02,.16,.05,.02,.03);},{line:.01});guppy.position.set(-1.05*K,.4*K,.6*K);guppy.scale.setScalar(K);
  // the rod: three pieces, so it can bend
  const rod=new T.Group(),bend=[];let parent=rod;for(let i=0;i<4;i++){const g=new T.Group();if(i)g.position.y=.62;g.add(mold(({limb,put})=>{limb(i?['#c9733a','#ffc070']:['#4a2446','#a8655f'],[0,0,0],[0,.64,0],.045-.009*i,.037-.009*i);if(i)put('ring','#ffd56e',0,.02,0,.055,.055,.5,Math.PI/2);if(!i){put('rod',['#8f86ac','#fff'],.1,.36,0,.12,.09,.12,0,0,Math.PI/2);put('ball','#ffd56e',.19,.44,0,.035);}},{line:.01}));parent.add(g);bend.push(g);parent=g;}
  const tip=new T.Object3D();tip.position.y=.64;parent.add(tip);const bell=mold(({lathe,put})=>{lathe(['#e39a34','#fff0b0'],[[.07,0],[.06,.05],[.03,.1],[0,.11]],0,-.1,0,1,12);put('bead','#7a4250',0,-.11,0,.022);},{line:.007});bell.position.y=.6;parent.add(bell);
  const line=string(18,.016),second=string(18,.016,'#d8fff6'),bob=mold(({put})=>{put('ball',['#ffffff','#ff4a5c'],0,.02,0,.12);put('rod','#4a2446',0,.16,0,.015,.14,.015);},{line:.012});
  // him: a fat old carp in a straw hat, standing on his tail
  const him=new T.Group(),body=mold(({put,limb,tube,lathe,round})=>{
    round(['#c23a3a','#ffb060'],[[0,.05],[.2,.1],[.42,.4],[.52,.8],[.47,1.2],[.32,1.5],[.12,1.64],[0,1.66]],0,0,0,1,24);put('ball',['#ffd9a8','#fff8ea'],0,.72,.17,.4,.6,.4);
    for(let j=0;j<5;j++)for(let i=0;i<7;i++){const a=2+(i+j%2*.5)*.4,y=.45+j*.21,q=.5-Math.abs(j-1.8)*.035;put('ball',(i+j)%3?['#e0603a','#ffc880']:['#ffe0c0','#ffffff'],Math.sin(a)*q,y,Math.cos(a)*q,.1,.09,.05,0,a);}
    for(const k of [-1,1]){put('ball',['#ff9a7a','#fff0d8'],k*.3,.05,.12,.3,.05,.2,0,k*.5);put('ball','#fffdf0',k*.19,1.32,.3,.125,.14,.09);put('ball','#22143a',k*.18,1.31,.375,.055,.07,.035);put('box','#8a2438',k*.19,1.46,.33,.2,.035,.06,.2,0,k*-.22);tube('#ffd870',[[k*.1,1.02,.44],[k*.32,.98,.5],[k*.46,.8,.46],[k*.52,.86,.42]],.022,12,6);}
    put('ball',['#e07a8a','#ffb4a8'],0,1.06,.42,.2,.1,.1);put('ball','#7a2a48',0,1.05,.49,.12,.035,.04);
    // the straw hat, a fly stuck in the band
    put('rod',['#c98a3a','#ffe39a'],0,1.6,-.02,.56,.04,.56,-.12);lathe(['#d99a4a','#ffeab0'],[[.33,0],[.32,.16],[.2,.24],[0,.26]],0,1.6,-.04,1,20,-.12);put('ring','#2a8f94',0,1.66,-.05,.33,.33,.5,Math.PI/2-.12);put('gem','+#5fe8dc',.3,1.7,.1,.04,.08,.04,0,0,.6);
  },{line:.02}),armL=new T.Group(),armR=new T.Group(),fin=k=>mold(({put})=>put('ball',['#ff9a7a','#fff0d8'],k*.24,-.05,.05,.28,.06,.15,0,0,k*-.25),{line:.012});
  armL.position.set(-.44,.92,.12);armR.position.set(.44,.92,.12);armL.add(fin(-1));armR.add(fin(1));
  const own=new T.Group();own.add(mold(({limb,put})=>{limb(['#2784a3','#a8fff2'],[0,-.3,0],[0,1.25,0],.03,.014);put('rod',['#e39a34','#ffe08a'],.06,.0,0,.07,.05,.07,0,0,Math.PI/2);},{line:.009}));own.position.set(.42,-.02,.18);own.rotation.set(.75,0,0);const ownTip=new T.Object3D();ownTip.position.y=1.25;own.add(ownTip);armR.add(own);
  const tail=new T.Group();tail.position.set(0,.18,-.3);tail.add(mold(({put})=>{for(const k of [-1,1])put('ball',['#ff9a7a','#fff0d8'],k*.18,.02,-.26,.18,.05,.32,.15,k*-.45);},{line:.012}));
  const under=shadeUnder(1.7,1.4);him.scale.setScalar(1.6);rod.scale.setScalar(1.35);bob.scale.setScalar(1.35);him.add(body,armL,armR,tail,under);
  // the big shape under the water before he comes out
  const dim=sheet(2,2.6,96);{const {g,w,h}=dim;g.filter='blur(3px)';g.fillStyle='#0d3a66';g.beginPath();g.ellipse(w/2,h*.45,w*.27,h*.3,0,0,7);g.fill();g.beginPath();g.moveTo(w/2,h*.66);g.lineTo(w*.24,h*.95);g.lineTo(w*.76,h*.95);g.fill();dim.done();}dim.mesh.material.opacity=.5;
  const rings=[0,1,2].map(()=>{const m=new T.Mesh(new T.RingGeometry(.86,1,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#d8fff6',transparent:true,depthWrite:false}));m.position.y=.04;return m;});
  root.add(ground,flowers,shadeUnder(6.4,2.6,.9,.8),camp,reeds,sign,no,guppy,rod,line.mesh,second.mesh,bob,him,dim.mesh,...rings);
  const bank=[OUT[0]*.9,OUT[1]*.9],v=new T.Vector3(),w=new T.Vector3(),wp=p=>{p.getWorldPosition(v);return [v.x-ax,v.y,v.z-az];};
  let step='wait',held=0,pull=0,out=DEEP,at=0,tight=0,jerk=0,said=false,fx=0,fz=0,face=0,hushed=0,click=0,away=true;
  return {root,solid:[{x:ax-1.05*K,z:az+.6*K,r:.5},{x:ax+stool[0],z:az+stool[1],r:.6}],
    settle(){step='sit';at=9;},
    reset(){if(step!=='sit'){step='wait';held=pull=0;out=DEEP;}},
    update(t,dt,{found,x,z,d}){
      let won=false;at+=dt;const far=Math.hypot(x-bank[0],z-bank[1]);
      const pulse=Math.max(0,Math.sin(t*2.1))*Math.max(0,Math.sin(t*.9+1));jerk=ease(jerk,pulse,9,dt);
      if(step==='wait'){
        tight=.45+.55*jerk;if(jerk>.55&&click<t&&d<15){click=t+1.5;env.sound('rodBell');}
        if(Math.hypot(x,z)<1.25&&!env.st.dead){step='hold';at=0;held=0;env.sound('reel');}
      }else if(step==='hold'){
        held=Math.min(1,held+dt*4);const want=Math.max(0,far-2.1)/4.4;
        // he gives way a little at a time, and only while you go on
        if(want>pull){pull=Math.min(want,pull+dt*(.34+.3*(1-jerk)));tight=1;if(click<t){click=t+.13;env.sound('reel');}}else tight=ease(tight,.6,3,dt);
        out=DEEP*(1-smooth(0,1,pull)*.72);
        if(Math.random()<dt*4)env.bits.add(ax+OUT[0]*out,.1,az+OUT[1]*out,{n:4,colors:['#d8fff6','#8fe6e0'],up:1.8,out:.8,g:6,life:.6,size:.06});
        if(pull>=1){step='leap';at=0;env.sound('bigSplash');env.shake(.25);env.bits.add(ax+OUT[0]*out,.2,az+OUT[1]*out,{n:46,colors:['#d8fff6','#8fe6e0','#ffffff'],up:6,out:2.4,g:9,life:1.1,size:.12});fx=OUT[0]*out;fz=OUT[1]*out;}
        if(far>15)step='wait',pull=0,out=DEEP;
      }else if(step==='leap'){
        const k=Math.min(1,at/.85),tx=x*.6+.2,tz=Math.max(1.1,z*.62-.2);fx=OUT[0]*1.4*(1-k)+tx*k;fz=OUT[1]*1.4*(1-k)+tz*k;him.position.y=Math.sin(k*3.14)*2.3;
        if(k>=1){step='talk';at=0;said=false;env.sound('flop');env.shake(.15);env.bits.add(ax+fx,.1,az+fz,{n:14,colors:['#d8fff6','#bfe6a0'],up:2,out:1.8,g:7,life:.6,size:.07});}
      }else if(step==='talk'){
        const mouth=()=>[ax+fx,3.15,az+fz];
        if(at>.35&&!said){said=1;env.say('Got one! Got a BIG one!',mouth,{voice:'wick',seconds:2.3});}
        if(at>3.1&&said===1){said=2;env.say('Oh. It has legs.',mouth,{voice:'wick',seconds:2.4});}
        if(at>5.4&&!found){won=true;step='walk';at=0;}
      }else if(step==='walk'){const dx=stool[0]-fx,dz=stool[1]-fz,q=Math.hypot(dx,dz);if(at>2){const s=Math.min(q,1.6*dt);if(q>.02){fx+=dx/q*s;fz+=dz/q*s;}else{step='sit';at=0;}}}
      if(step==='sit'){
        fx=stool[0];fz=stool[1];hushed-=dt;if(d>7)away=true;
        if(found&&at>3&&d<3.6&&away&&hushed<0&&!env.talking){away=false;hushed=12;env.say(site.says[Math.floor(Math.random()*site.says.length)],()=>[ax+fx,3.75,az+fz],{voice:'wick'});}
      }
      // the rod: on its fork, or in his hands
      const hy=env.player.rotation.y,hold=step==='hold'?held:0,hx=x+Math.sin(hy)*.3,hz=z+Math.cos(hy)*.3;rod.visible=step!=='leap'&&step!=='talk'||true;
      const inHand=step==='hold'||step==='leap'||step==='talk'&&at<1;rod.position.set(inHand?hx*hold:0,inHand?.85*Math.max(hold,step==='hold'?0:1)+.12:.12,inHand?hz*(step==='hold'?hold:1)+(step==='hold'?(1-hold)*.5:0):.5);if(inHand&&step!=='hold')rod.position.x=hx;
      const aimAt=inHand?Math.atan2(OUT[0]*out-rod.position.x,OUT[1]*out-rod.position.z):Math.atan2(OUT[0],OUT[1]);
      rod.rotation.set(0,aimAt,0,'YXZ');const curve=step==='sit'||step==='walk'?.06+.03*Math.sin(t*2):step==='wait'||step==='hold'?.16+.24*tight:.1;bend.forEach((g,i)=>g.rotation.x=i?curve*(.6+.25*i):.75-(step==='hold'?.35:0));
      rod.updateMatrixWorld(true);const T0=wp(tip);
      const under_=step==='wait'||step==='hold';bob.visible=step==='wait'||step==='sit'||step==='walk'||step==='hold';const bo=step==='sit'||step==='walk'?3.4:out,bx=OUT[0]*bo,bz=OUT[1]*bo,by=under_?-.02-.12*jerk:.03*Math.sin(t*2.4);
      bob.position.set(bx,by+.05,bz);bob.rotation.z=.2*Math.sin(t*2);line.set(T0,step==='leap'||step==='talk'?[fx,him.position.y+1.65,fz+.45]:[bx,by+.2,bz],under_?.5*(1-tight):.25,under_&&tight>.9?.02:0);line.mesh.visible=true;
      dim.mesh.visible=under_;dim.mesh.position.set(OUT[0]*(out+.5)+.18*Math.sin(t*.8),.045,OUT[1]*(out+.5));dim.mesh.rotation.y=Math.atan2(OUT[0],OUT[1])+Math.PI+.25*Math.sin(t*1.3)*(1+jerk);dim.mesh.material.opacity=.34+.2*pull+.1*jerk;
      rings.forEach((m,i)=>{const k=(t*.55+i/3)%1;m.visible=under_||step==='sit';m.position.set(bx,.04,bz);m.scale.setScalar((.25+k*1.2)*(under_?1.3:.8));m.material.opacity=.5*(1-k);});
      // him
      him.visible=!under_;const sitting=step==='sit';if(step!=='leap')him.position.y=sitting?.72:step==='walk'&&at>2?Math.abs(Math.sin(t*9))*.16:0;him.position.x=fx;him.position.z=fz;
      face=turn(face,sitting?Math.atan2(OUT[0],OUT[1])+(d<4.5?.9:0)*Math.sign(Math.sin(Math.atan2(x-fx,z-fz)-Math.atan2(OUT[0],OUT[1]))||1):Math.atan2(x-fx,z-fz),step==='leap'?20:4,dt);him.rotation.set(step==='leap'?-Math.min(1,at/.85)*6.283:0,face,step==='talk'?.06*Math.sin(t*(at<3?13:2)):.03*Math.sin(t*1.7));
      under.visible=step!=='leap'&&!sitting;const glad=step==='talk'&&at<3;armL.rotation.z=glad?-.7-.4*Math.sin(t*15):.25+.08*Math.sin(t*1.9);armR.rotation.z=step==='talk'&&at>3?.15:0;tail.rotation.y=.35*Math.sin(t*(sitting?1.6:6));
      body.scale.set(1+.015*Math.sin(t*2.2),1-.02*Math.sin(t*2.2),1);
      // his line goes to your belt until he notices, later to the water like everybody else's
      second.mesh.visible=!under_;own.updateWorldMatrix(true,true);const O=wp(ownTip);if(sitting||step==='walk')second.set(O,[fx+OUT[0]*3.7+.4,.05,fz+OUT[1]*3.7],.2);else second.set(O,[x,1.0,z],glad?.12:.4);
      guppy.rotation.y=turn(guppy.rotation.y,Math.atan2(x+1.05*K,z-.6*K),4,dt);guppy.position.y=.4*K+.035*Math.sin(t*3)+(step==='leap'||glad?.12*Math.abs(Math.sin(t*10)):0);
      return won;
    }};
}
