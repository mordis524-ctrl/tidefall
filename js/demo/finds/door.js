// DEMO: a door in a tree. Somebody lives there and would rather not. Walk up = knock. The third knock gets an answer, in writing.
import * as T from 'three';
import {mold,shadeUnder,pool,smooth,ease} from './tools.js';
import {orchard,petals} from '../../bellwake/bloom.js';

const CROWN=['','','','#8a3c78','#ea7fa6','#ffbccb','#fff1dc','#ffe9a8'];
const LATER=['We gave you the paper.','Still nobody.','The shelf is fine. Thank you for asking.','This is a tree. Trees do not answer.','Come back in winter. We won’t be in then either.'];
export function make(env,site){
  const root=new T.Group();root.position.set(site.at[0],0,site.at[1]);
  // the trunk: fat, leaning back, with roots like toes and a small round house front in its belly
  const trunk=mold(({put,limb,lathe,tube,r})=>{
    lathe(['#432347','#9a6468'],[[2.5,0],[2.2,.25],[1.95,.8],[1.82,1.6],[1.7,2.4],[1.45,3.2],[1.15,4]],0,0,-1.5,1,22,-.2);
    for(let i=0;i<9;i++){const a=-1.95+i*.42+(i>4?.52:0),l=3+r()*.8,g=(q,y)=>[Math.sin(a)*q,y,-1.4+Math.cos(a)*q];tube(['#3f2143','#8d5c62'],[g(1.7,1.3),g(2.25,.42),g(l,-.2)],.3,10,8);}
    // bark: long crooked seams and a few knots
    for(let i=0;i<17;i++){const a=-1.5+i*.19,g=(k,y)=>[Math.sin(a+k)*(1.98-y*.2),y,-1.5-y*.2+Math.cos(a+k)*(1.98-y*.2)];tube(i%2?'#4a2644':'#c08a78',[g(0,1.5+r()*.9),g(.05-r()*.1,2.6),g(0,3.3+r()*.6)],.045,8,5);}
    for(const [x,z,h,k] of [[-2,-3.3,5.2,.45],[2,-3.4,5.6,.45],[.1,-4.6,6,.45]])tube(['#7a4250','#a8655f'],[[x*.3,3.4,-2.1],[x*.62,4.3,-2.1+(z+2.1)*.5],[x,h,z]],k,12,8);
    for(let i=0;i<24;i++){const a=-2.1+r()*4.2,q=2.2+r()*1.1;if(Math.abs(a)<.55)continue;put('ball',i%3?['#2f7a5b','#8fc65a']:['#3a8f62','#c4e070'],Math.sin(a)*q,.05+r()*.1,-1.5+Math.cos(a)*q,.22+r()*.22,.07+r()*.07,.2+r()*.16);}
    limb(['#3e3a63','#7e7aa8'],[-1.35,2.6,-.9],[-1.85,3.4,-.55],.15);limb(['#3e3a63','#8e8ab8'],[-1.85,3.35,-.55],[-1.8,4,-.5],.14);put('cone','#5a568a',-1.8,4.14,-.5,.28,.24,.28);
    for(const [x,z,s,c] of [[-1.42,1.12,.2,'#7b3f37'],[-1.78,1.0,.2,'#7b3f37'],[-1.2,1.5,.1,'#e0506f'],[-1.0,1.53,.1,'#e0506f']]){put('ball',['#3b1d2e',c],x,s*.75,z+s*.5,s*.8,s*.75,s*1.25);put('rod',[c,'#e9a171'],x,s*1.7,z,s*.72,s*2,s*.72);put('disc','#2b1533',x,s*2.72,z,s*.55);}
    limb(['#5a2c3c','#a8655f'],[1.95,0,1.7],[1.9,1.0,1.66],.07);put('box',['#1f7480','#4cc5c0'],1.9,1.18,1.66,.56,.34,.42,0,-.3);put('box',['#ffd56e','#fff0b0'],1.9,1.38,1.66,.62,.07,.5,0,-.3);put('box','#1a2850',1.84,1.2,1.88,.3,.04,.04,0,-.3);
    put('ball',['#a59bb8','#f2e6d8'],0,.06,1.75,.85,.12,.4);put('ball',['#8d83a4','#e2d3d6'],.35,.04,2.5,.4,.08,.26);put('ball',['#8d83a4','#d9ccd2'],-.35,.04,3.1,.33,.07,.24);
  },{cast:true});
  // the front leans back like a cellar door, so it can be seen from above: a ring of warm wood, a window on each side of the chimney
  const front=new T.Group();front.position.set(0,0,1.3);front.rotation.x=-.5;
  front.add(mold(({put,tube})=>{
    put('ball',['#522c4c','#9a6468'],0,1.15,-.62,1.75,1.7,.72);
    put('ring',['#a65a34','#ffce7a'],0,1.12,.02,1.02,1.02,1.5);put('disc','#2b1533',0,1.12,-.02,1,1,1,Math.PI/2);
    for(let i=0;i<12;i++){const a=i*.5236;put('bead','#fff0b0',Math.sin(a)*1.02,1.12+Math.cos(a)*1.02,.19,.05);}
    put('ring',['#a65a34','#ffce7a'],1.12,2.42,-.12,.44,.44,.9,0,.3);put('box','#a65a34',1.12,2.42,-.08,.06,.84,.06,0,.3);put('box','#a65a34',1.12,2.42,-.08,.84,.06,.06,0,.3);
    // an ivy with small flowers climbs over the frame
    tube('#2f7a5b',[[-1.3,.1,.1],[-1.36,1.1,.08],[-1.0,2.0,.06],[-.2,2.5,.0],[.5,2.42,.0]],.05,24,6);
    for(let i=0;i<20;i++){const k=i/19,a=-2.0+k*2.4,q=1.36;put('ball',i%4?['#2f8a5b','#a8dc62']:['#ff7fa6','#ffe3ea'],Math.sin(a)*q-.0,1.12+Math.cos(a)*q,.12+.05*(i%2),i%4?.13:.1,i%4?.1:.09,.07,0,0,i);}
  }));
  const leaf=mold(({put})=>{ // the round door itself, its hinge at x = -.93
    put('rod',['#1c6a77','#58d0c4'],.93,0,0,.93,.12,.93,Math.PI/2);for(let i=-2;i<=2;i++)put('box','#17505f',.93+i*.33,0,.07,.03,1.72-Math.abs(i)*.28,.02);
    put('box',['#e39a34','#ffd56e'],.42,.42,.08,.7,.09,.03);put('box',['#e39a34','#ffd56e'],.42,-.42,.08,.7,.09,.03);
    put('ball','#ffe9a0',1.6,-.02,.14,.1);put('ball','#ffd56e',.93,.18,.1,.17,.17,.06);put('ring','#e39a34',.93,.05,.16,.15,.15,.5);
  });
  const hinge=new T.Group();hinge.position.set(-.93,1.12,.09);hinge.add(leaf);
  const pane=c=>mold(({put})=>put('disc',c,1.12,2.42,-.1,.42,1,.42,Math.PI/2,.3),{glow:true}),lit=pane(['+#ff8a2a','+#ffd97a']),dark=pane('#1d1638');
  const eyes=mold(({put})=>{for(const s of [-1,1]){put('bead','#fffbe8',s*.12,0,0,.09,.125,.04);put('bead','#22143a',s*.12,0,.035,.045,.065,.02);}},{glow:true});eyes.position.set(1.12,2.34,-.05);eyes.rotation.y=.3;
  front.add(hinge,lit,dark,eyes);
  const lantern=mold(({put,limb})=>{limb('#4a2446',[0,0,0],[0,-.3,0],.02);put('cone','#1f7480',0,-.36,0,.17,.14,.17);put('ball',['+#e8641c','+#ffb14a'],0,-.52,0,.16,.18,.16);put('cone','#1f7480',0,-.72,0,.09,.08,.09,Math.PI);put('bead','#ffd56e',0,-.71,0,.05);});
  lantern.position.set(-1.62,2.3,1.0);lantern.scale.setScalar(1.7);
  const glow=pool('#ffae4a',5,3.6,.6,2.2,.5),paper=mold(({put})=>{put('box',['#ffe7be','#fffdf2'],0,0,0,.5,.015,.36);for(let i=0;i<3;i++)put('box','#9a7a9a',0,.01,-.07+i*.07,.28-i*.05,.006,.018);put('ball','#d64f6d',.13,.015,.1,.03,.01,.03);},{line:.01});
  const [,bloom]=orchard(CROWN,125,150),crown=new T.Mesh(bloom,petals);crown.scale.set(1.75,1.3,1.5);crown.position.set(0,0,-4.6);
  root.add(shadeUnder(9,7,.6,-.9),trunk,front,lantern,glow,paper,crown);
  const spot={x:0,z:2.6},over=()=>[site.at[0],2.6,site.at[1]+.5],window_=()=>[site.at[0]+1.12,3,site.at[1]];
  let count=0,step='idle',at=0,away=true,shake=0,light=1,bright=1,push=0,later=0,wait=0,sayAt=0;
  const lines=[];                                                                    // [seconds from the knock, what happens]
  const plan=(...l)=>{lines.length=0;lines.push(...l);at=0;step='busy';};
  function knock(){
    count++;shake=1;env.sound('knock');
    if(count===1)plan([.9,()=>env.say('One moment!',over,{voice:'nim'})],[2.7,()=>{env.sound('tumble');shake=2.4;}],[4.3,()=>env.say('That was the shelf. Not me. The shelf.',over,{voice:'nim'})],[7.4,()=>{step='idle';wait=.4;}]);
    else if(count===2)plan([.8,()=>env.say('Shh. Shh! The lamp!',window_,{voice:'wick'})],[2.6,()=>{light=0;env.sound('lampOff');}],[3.7,()=>env.say('There is nobody home.',over,{voice:'nim'})],[6.6,()=>{step='idle';wait=.4;}]);
    else plan([1.5,()=>{push=.01;env.sound('paper');}],[2.8,()=>{step='out';}]);
  }
  return {root,solid:[{x:site.at[0],z:site.at[1]-1,r:2.45},{x:site.at[0]+1.9,z:site.at[1]+1.66,r:.35}],
    settle(){step='done';push=0;light=1;paper.visible=false;},
    reset(){if(step!=='done'){step='idle';lines.length=0;count=0;light=1;push=0;}},
    update(t,dt,{found,x,z,d}){
      const close=Math.hypot(x-spot.x,z-spot.z)<1.15,far=Math.hypot(x,z-1)>4.6;let won=false;
      wait-=dt;
      if(step==='busy'){at+=dt;while(lines.length&&at>=lines[0][0])lines.shift()[1]();}
      if(step==='idle'&&close&&wait<=0&&!env.st.dead&&!env.danger(9))knock();
      if(step==='idle'&&far){wait=0;}
      if(push>0&&push<1)push=Math.min(1,push+dt*.85);
      if(step==='out'&&!found){won=true;step='done';later=9;}
      if(step==='done'){
        if(push>0){later-=dt;if(later<4&&light<1){light=1;env.sound('lampOn');}if(later<0){push=0;paper.visible=false;}}
        sayAt-=dt;if(!close)away=true;
        if(found&&close&&away&&sayAt<0&&!env.talking&&later<=0){away=false;sayAt=6;shake=1;env.sound('knock');const l=LATER[Math.floor(Math.random()*LATER.length)];setTimeout(()=>env.say(l,over,{voice:'nim'}),700);}
      }
      shake=Math.max(0,shake-dt*1.6);
      hinge.rotation.y=-.03+Math.sin(t*46)*.022*Math.min(1,shake);
      crown.rotation.y=.02*Math.sin(t*.7)+.02*Math.min(1,shake)*Math.sin(t*30);
      bright=ease(bright,light,14,dt);lit.visible=bright>.4;dark.visible=!lit.visible;glow.visible=lit.visible;
      // two eyes at the window: they watch you come, and duck when you are near
      const peek=(step==='done'||step==='idle'||bright<.4)&&d>3&&d<13?1:step==='busy'&&bright<.4?1:0;
      eyes.visible=peek>0&&(t*.37)%1>.05;eyes.position.x=1.12+.08*Math.sin(Math.atan2(x-1.1,z));
      lantern.rotation.z=.12*Math.sin(t*1.4);lantern.rotation.x=.06*Math.sin(t*1.1);
      paper.visible=push>0&&push<=1&&step!=='gone';const k=smooth(0,1,push);paper.position.set(.05,.2-.06*k,1.35+k*.65);paper.rotation.set(.04,.3*k,0);
      if(d<30&&Math.random()<dt*(bright>.4?1.6:.2))env.bits.add(site.at[0]-1.8,4.3,site.at[1]-.5,{n:1,colors:['#e9dcef'],up:.7,out:.2,g:-.25,life:2.2,size:.13});
      return won;
    }};
}
