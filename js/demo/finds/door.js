// DEMO: a door in a tree. Somebody lives there and would rather not. Walk up = knock. The third knock gets an answer, in writing.
import * as T from 'three';
import {mold,shadeUnder,pool,smooth,ease} from './tools.js';
import {bed,flora,ringOf,MOSS} from './beds.js';
import {orchard,petals} from '../../bellwake/bloom.js';

const CROWN=['','','','#8a3c78','#ea7fa6','#ffbccb','#fff1dc','#ffe9a8'];
const LATER=['We gave you the paper.','Still nobody.','The shelf is fine. Thank you for asking.','This is a tree. Trees do not answer.','Come back in winter. We won’t be in then either.'];
export function make(env,site){
  const root=new T.Group();root.position.set(site.at[0],0,site.at[1]);
  // the trunk: fat, leaning back, with roots like toes
  const trunk=mold(({put,limb,lathe,tube,r})=>{
    lathe(['#432347','#9a6468'],[[2.5,0],[2.2,.25],[1.95,.8],[1.82,1.6],[1.7,2.4],[1.45,3.2],[1.15,4]],0,0,-1.5,1,22,-.2);
    for(let i=0;i<9;i++){const a=-1.95+i*.42+(i>4?.52:0),l=3+r()*.8,g=(q,y)=>[Math.sin(a)*q,y,-1.4+Math.cos(a)*q];tube(['#3f2143','#8d5c62'],[g(1.7,1.3),g(2.25,.42),g(l,-.2)],.3,10,8);}
    // bark: long crooked seams and a few knots
    for(let i=0;i<17;i++){const a=-1.5+i*.19,g=(k,y)=>[Math.sin(a+k)*(1.98-y*.2),y,-1.5-y*.2+Math.cos(a+k)*(1.98-y*.2)];tube(i%2?'#4a2644':'#c08a78',[g(0,1.5+r()*.9),g(.05-r()*.1,2.6),g(0,3.3+r()*.6)],.045,8,5);}
    for(const [x,z,h,k] of [[-2,-3.3,5.2,.45],[2,-3.4,5.6,.45],[.1,-4.6,6,.45]])tube(['#7a4250','#a8655f'],[[x*.3,3.4,-2.1],[x*.62,4.3,-2.1+(z+2.1)*.5],[x,h,z]],k,12,8);
    for(let i=0;i<24;i++){const a=-2.1+r()*4.2,q=2.2+r()*1.1;if(Math.abs(a)<.55)continue;put('ball',i%3?['#2f7a5b','#8fc65a']:['#3a8f62','#c4e070'],Math.sin(a)*q,.05+r()*.1,-1.5+Math.cos(a)*q,.22+r()*.22,.07+r()*.07,.2+r()*.16);}
    limb(['#3e3a63','#7e7aa8'],[-1.35,2.6,-.9],[-1.85,3.4,-.55],.15);limb(['#3e3a63','#8e8ab8'],[-1.85,3.35,-.55],[-1.8,4,-.5],.14);put('cone','#5a568a',-1.8,4.14,-.5,.28,.24,.28);
    for(const [x,z,s,c] of [[-1.62,1.12,.2,'#7b3f37'],[-1.98,1.0,.2,'#7b3f37'],[-1.4,1.5,.1,'#ffb347'],[-1.2,1.53,.1,'#ffb347']]){put('ball',['#3b1d2e',c],x,s*.75,z+s*.5,s*.8,s*.75,s*1.25);put('rod',[c,'#e9a171'],x,s*1.7,z,s*.72,s*2,s*.72);put('disc','#2b1533',x,s*2.72,z,s*.55);}
    limb(['#5a2c3c','#a8655f'],[1.95,0,1.7],[1.9,1.0,1.66],.07);put('box',['#1f7480','#4cc5c0'],1.9,1.18,1.66,.56,.34,.42,0,-.3);put('box',['#ffd56e','#fff0b0'],1.9,1.38,1.66,.62,.07,.5,0,-.3);put('box','#1a2850',1.84,1.2,1.88,.3,.04,.04,0,-.3);
    // a crooked little fence on both sides of the way in
    for(const [a,b,n] of [[[1.55,4.55],[4.6,3.1],6],[[-4.9,2.6],[-2.5,3.35],5]]){for(let i=0;i<n;i++){const k=i/(n-1),x=a[0]+(b[0]-a[0])*k,z=a[1]+(b[1]-a[1])*k+.12*Math.sin(i*2),h=.72+.14*Math.sin(i*2.3),l=.06*Math.sin(i*3.1);limb(['#8a4a50','#f0b48a'],[x,0,z],[x+l,h,z],.075,.065);put('cone',['#c23a4c','#ff8a6a'],x+l,h+.07,z,.1,.16,.1);}for(const y of [.28,.52])limb(['#7a4250','#d99a7a'],[a[0],y,a[1]],[b[0],y+.04,b[1]],.035);}
    put('ball',['#a59bb8','#f2e6d8'],0,.06,1.75,.85,.12,.4);put('ball',['#8d83a4','#e2d3d6'],.35,.04,2.5,.4,.08,.26);put('ball',['#8d83a4','#d9ccd2'],-.35,.04,3.1,.33,.07,.24);
  },{cast:true});
  // the door grew by itself: tall, crooked, much too narrow, and split at the top like two leaves. It leans back, so it can be seen from above.
  // Everybody in there is a different size: three handles
  const front=new T.Group();front.position.set(0,0,1.3);front.rotation.x=-.5;
  const outline=g=>{const p=new T.Shape(),q=g/2;p.moveTo(-g,-.02);p.lineTo(.98+g,-.02);p.bezierCurveTo(1.12+g,.7,.94+g,1.35,1.2+g,1.95);p.bezierCurveTo(1.34+g,2.3,1.6+g,2.5,1.72+g,2.95+g);p.bezierCurveTo(1.36,2.92+g,1.02,2.7+q,.86,2.12+q);p.bezierCurveTo(.88,2.62+q,.64,3.1+g,.2-g,3.3+g);p.bezierCurveTo(.26-g,2.8,.06-g,2.4,-.06-g,1.9);p.bezierCurveTo(-.2-g,1.3,.08-g,.7,-g,-.02);return p;};
  const slab=(g,deep)=>new T.ExtrudeGeometry(outline(g),{depth:deep,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:1,curveSegments:10}),move=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z),DX=-.72;
  front.add(mold(({put,tube,geo})=>{
    put('ball',['#522c4c','#9a6468'],.15,1.3,-.66,1.7,2.1,.74);
    geo(slab(.13,.04),['#6d3a34','#d99a62'],move(DX,.04,.0));geo(slab(.03,.02),'#2b1533',move(DX,.04,.05));
    // roots that hold it: one on each side, twisting up to the tips
    tube(['#5d3444','#c98a72'],[[-1.0,-.1,.12],[-.86,.7,.16],[-1.02,1.5,.12],[-.8,2.3,.1],[-.72,3.05,.04],[-.98,3.5,-.1]],.095,26,8);tube(['#5d3444','#c98a72'],[[.44,-.1,.12],[.62,.6,.16],[.44,1.35,.14],[.74,2.0,.1],[1.12,2.6,.05],[1.5,2.95,-.1]],.095,26,8);
    for(let i=0;i<15;i++){const k=i/14,x=-1.05+.1*Math.sin(k*9),y=.2+k*3.1;put('ball',i%4?['#2f8a5b','#a8dc62']:['#fff1dc','#ffffff'],x+(i%2?.09:-.08),y,.16,i%4?.12:.09,i%4?.09:.08,.06,0,0,i);}
    // the window: a small slanting oval with a thick rim and two curtains
    put('ring',['#5d3444','#e0a878'],1.36,1.42,-.06,.33,.46,.9,0,.25,-.28);
  }));
  const curtains=mold(({put})=>{for(const k of [-1,1])put('ball',['#a83a78','#ffb0d0'],1.36+k*.2+.03,1.5,-.0,.1,.33,.03,0,.25,-.28+k*.16);});
  const leaf=mold(({put,tube,geo})=>{                                                 // its hinge is its left side
    geo(slab(-.05,.1),['#8f1a30','#ff6f56'],move(0,0,0));
    tube('#6d1228',[[.86,2.02,.13],[.62,1.5,.145],[.52,.8,.145],[.5,.06,.145]],.018,14,5);                            // where the two leaves meet
    for(const [a,b,c] of [[[.8,2.0],[.56,2.45],[.3,3.0]],[[.9,2.0],[1.22,2.4],[1.56,2.8]],[[.6,1.45],[.3,1.75],[.12,2.1]],[[.68,1.65],[.92,1.75],[1.12,2.05]],[[.53,.85],[.28,1.05],[.06,1.35]],[[.54,.9],[.8,1.0],[.96,1.25]],[[.5,.3],[.3,.45],[.1,.7]],[[.5,.32],[.75,.45],[.95,.7]]])tube('#ffb08a',[[...a,.14],[...b,.147],[...c,.14]],.014,8,5);
    // three handles: a ring high up, a bent one where yours would be, and a bead for somebody very small
    put('ball','#ffd56e',1.08,2.12,.16,.07,.07,.04);put('ring',['#e39a34','#ffe9a0'],1.08,1.98,.19,.12,.14,.5);
    tube(['#2784a3','#a8fff2'],[[.82,1.2,.14],[.84,1.22,.27],[.74,1.26,.29],[.58,1.2,.26]],.042,12,8);put('ball',['#2784a3','#a8fff2'],.82,1.2,.14,.08,.08,.04);
    put('ball',['#fff1dc','#ffffff'],.86,.3,.19,.065);
  });
  const hinge=new T.Group();hinge.position.set(DX,.04,.09);hinge.add(leaf);
  const pane=c=>mold(({put})=>put('ball',c,1.36,1.42,-.07,.32,.45,.03,0,.25,-.28),{glow:true}),lit=pane(['+#ff8a2e','+#ffe2a0']),dark=pane('#1d1638');
  const eyes=mold(({put})=>{for(const s of [-1,1]){put('bead','#fffbe8',s*.1,0,0,.08,.11,.04);put('bead','#22143a',s*.1,0,.035,.04,.06,.02);}},{glow:true});eyes.position.set(1.36,1.36,.0);eyes.rotation.y=.25;
  front.add(hinge,lit,dark,curtains,eyes);
  const lantern=mold(({put,limb})=>{limb('#4a2446',[0,0,0],[0,-.3,0],.02);put('cone','#1f7480',0,-.36,0,.17,.14,.17);put('ball',['+#e8641c','+#ffb14a'],0,-.52,0,.16,.18,.16);put('cone','#1f7480',0,-.72,0,.09,.08,.09,Math.PI);put('bead','#ffd56e',0,-.71,0,.05);});
  lantern.position.set(-1.62,2.3,1.0);lantern.scale.setScalar(1.7);
  const glow=pool('#ff7434',5.6,4.4,1.7,2.4,.15),paper=mold(({put})=>{put('box',['#ffe7be','#fffdf2'],0,0,0,.5,.015,.36);for(let i=0;i<3;i++)put('box','#9a7a9a',0,.01,-.07+i*.07,.28-i*.05,.006,.018);put('ball','#d64f6d',.13,.015,.1,.03,.01,.03);},{line:.01});
  const [,bloom]=orchard(CROWN,125,150),crown=new T.Mesh(bloom,petals);crown.scale.set(1.75,1.3,1.5);crown.position.set(0,0,-4.6);
  root.add(bed([-3.7,4.6],[9.8,4.9],MOSS,({path,light,petals})=>{path([[0,1.2],[-.1,3],[-1.2,4.9],[-3.6,6.1],[-6.4,6.6],[-10,7.2],[-13.6,7.4]],1.5);light(1.5,3,3.8,'#ffc090');light(-1.2,4.6,4.2);petals(-2,5.4,6,3,80,['#ff9ab8','#fff3dc','#ffc3d3']);},site),
    flora([['rose','bush',3.4,4.5,.75],['sun','tuft',2.3,5.3,1.2],['rose','tuft',1.1,5.7,1.1],['sky','tuft',.6,6.8,1.1],['sun','bush',-3.7,4.0,.6],['rose','tuft',-5.2,4.6,1.2],['sky','tuft',-6.3,5.0,1.1],['rose','bush',-2.4,8.1,.65],['sun','tuft',-4.6,8.2,1.1],['sky','tuft',-1.0,7.6,1.1],['rose','tuft',-7.4,8.2,1.1],['rose','tuft',4.6,4.9,1.1],['sky','tuft',3.9,6.2,1]]),shadeUnder(9,7,.6,-.9),trunk,front,lantern,glow,paper,crown);
  const spot={x:0,z:2.6},over=()=>[site.at[0],3.2,site.at[1]-.1],window_=()=>[site.at[0]+1.36,2.3,site.at[1]+.6];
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
      eyes.visible=peek>0&&(t*.37)%1>.05;eyes.position.x=1.36+.06*Math.sin(Math.atan2(x-1.3,z));
      lantern.rotation.z=.12*Math.sin(t*1.4);lantern.rotation.x=.06*Math.sin(t*1.1);
      paper.visible=push>0&&push<=1&&step!=='gone';const k=smooth(0,1,push);paper.position.set(.05,.2-.06*k,1.35+k*.65);paper.rotation.set(.04,.3*k,0);
      if(d<30&&Math.random()<dt*(bright>.4?1.6:.2))env.bits.add(site.at[0]-1.8,4.3,site.at[1]-.5,{n:1,colors:['#e9dcef'],up:.7,out:.2,g:-.25,life:2.8,size:.3});
      return won;
    }};
}
