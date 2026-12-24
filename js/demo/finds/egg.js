// DEMO: an egg that already has legs. When somebody comes it slips under a mushroom cap and is a mushroom. Stand still beside it for a while:
// the cap lifts, two eyes look out, and it tiptoes to you, hat and all. Move, and it is a mushroom again.
import * as T from 'three';
import {mold,shadeUnder,halo,smooth,ease,turn} from './tools.js';
import {bed,flora,ringOf,MOSS} from './beds.js';
const S=1.5;                                                       // everything in here is built and moved in units of 1.5 m

const HIDE=[2.35,.75],NEED=8,E=1.12;                                      // between two real mushrooms; seconds of patience it takes
export function make(env,site){
  const all=new T.Group(),root=new T.Group();all.position.set(site.at[0],0,site.at[1]);root.scale.setScalar(S);
  all.add(root,bed([1.7,.9],[7,5],MOSS,({light,petals})=>{light(1.7,1.3,5.2);petals(1.7,1.2,5.5,3.6,70,['#ffd0e0','#fff3dc','#ffe9a0']);},site),flora(ringOf(1.7,.7,6.3,4.4,.75,5.6,26,['rose','rose','sun'],.42)));
  const set=mold(({put,limb,lathe,tube,r})=>{
    // the nest: twigs in a ring, a pillow of moss, somebody's knitted blanket
    for(let i=0;i<46;i++){const a=i*2.4,q=.88+r()*.22,b=a+1.35+r()*.5,y=.1+(i%5)*.07;limb(i%3?['#7a4a3a','#d39a62']:['#5d3444','#a8705c'],[Math.sin(a)*q,y,Math.cos(a)*q],[Math.sin(b)*q,y+.03+r()*.09,Math.cos(b)*q],.035,.022);}
    put('ball',['#2f7a5b','#a8dc62'],0,.1,0,.84,.17,.84);
    put('ball',['#c23a62','#ff8fa4'],-.26,.2,.24,.46,.12,.38,0,.5);for(let i=0;i<5;i++)put('box','#ffe9c4',-.26+(i-2)*.14,.305-Math.abs(i-2)*.018,.24+(i-2)*.06,.045,.02,.5,0,.5);
    // the mushroom it hides behind
    lathe(['#cdb9b0','#fff3dc'],[[.34,0],[.26,.25],[.22,.7],[.3,1.0]],1.2,0,-.72,1,14);lathe(['#7a3fb0','#c98af0'],[[1.0,0],[1.04,.08],[.86,.34],[.5,.56],[0,.66]],1.2,.86,-.72,1,24);put('disc','#f4dcc8',1.2,.87,-.72,.98,1,.98,Math.PI);
    for(let i=0;i<9;i++){const a=i*2.4,q=.25+.08*i;put('ball','#fff1d8',1.2+Math.sin(a)*q,1.52-q*q*.55,-.72+Math.cos(a)*q,.12,.05,.12);}
    for(const [x,z,s] of [[2.95,.3,.75],[1.75,1.5,.55],[2.9,1.35,.42]]){lathe(['#cdb9b0','#fff3dc'],[[.16,0],[.12,.4],[.14,.6]],x,0,z,s,10);lathe(['#7a3fb0','#c98af0'],[[.55,0],[.5,.14],[.28,.32],[0,.4]],x,.55*s,z,s,16);}
    // three small signs of a home: a laundry line with one very small sock, a bowl, a stool
    limb('#8d5a48',[-1.5,0,-.75],[-1.5,1.05,-.75],.045,.035);limb('#8d5a48',[-.35,0,-1.35],[-.35,1.05,-1.35],.045,.035);tube('#fff1d8',[[-1.5,1.0,-.75],[-.92,.86,-1.05],[-.35,1.0,-1.35]],.014,12,4);
    put('box',['#e0506f','#ff9aa8'],-1.12,.76,-.95,.12,.24,.05,0,-.48);put('box',['#e0506f','#ff9aa8'],-1.06,.66,-.92,.2,.1,.05,0,-.48);put('box',['#2aa39a','#8ff0dc'],-.72,.74,-1.15,.26,.24,.03,0,-.48);
    put('half',['#2784a3','#8fe6e0'],-1.25,.16,.55,.24,-.16,.24);put('disc','#ffe08a',-1.25,.13,.55,.2);
  },{line:.014});
  // the egg: the Bonfire Fox's, warm cream with ember spots, two legs, and a crack to look through
  const egg=new T.Group(),shell=mold(({lathe,put})=>{
    lathe(['#e8894a','#fff0d2'],[[0,0],[.2,.03],[.33,.16],[.37,.34],[.33,.56],[.22,.76],[.1,.86],[0,.885]],0,0,0,1,26);
    for(let i=0;i<11;i++){const a=i*2.4,y=.12+(i*5%11)/11*.62,q=.36*Math.sin(Math.min(1,.45+y)*2.2);if(Math.cos(a)>.55&&y>.35)continue;put('ball',['#d64a2a','#ff9a4a'],Math.sin(a)*q,y,Math.cos(a)*q,.07,.09,.07);}
    for(const s of [-1,1]){put('ball',['#ff7f8f','#ffb0a8'],s*.215,.40,.275,.07,.045,.03,0,s*.6);put('box','#7a3a34',s*.13,.735,.24,.1,.02,.03,-.5,0,s*-.42);}put('ball','#7a3a34',0,.41,.345,.035,.022,.02);
  },{line:.016}),eyes=mold(({put})=>{for(const s of [-1,1]){put('ball','#fffdf4',s*.115,.56,.29,.1,.125,.05,-.15,s*.3);put('ball','#2a1838',s*.105,.565,.335,.066,.088,.025,-.15,s*.3);put('bead','#ffffff',s*.105-.025,.61,.36,.028);put('bead','#ffffff',s*.105+.03,.53,.36,.014);}},{glow:true});
  const leg=()=>{const g=new T.Group();g.add(mold(({limb,put})=>{limb('#b5502c',[0,0,0],[0,-.17,0],.045,.04);put('ball',['#3b1d2e','#6b3340'],0,-.19,.05,.075,.05,.11);},{line:.01}));return g;},L=leg(),R=leg(),top=new T.Group(),cap=mold(({lathe,put})=>{lathe(['#7a3fb0','#c98af0'],[[.58,-.02],[.6,.05],[.5,.24],[.3,.38],[0,.44]],0,0,0,1,24);put('disc','#f4dcc8',0,.01,0,.56,1,.56,Math.PI);for(let i=0;i<7;i++){const a=i*2.4+.4,q=.14+.055*i;put('ball','#fff1d8',Math.sin(a)*q,.42-q*q*.95,Math.cos(a)*q,.075,.035,.075);}},{line:.016});
  L.position.set(-.13,.21,0);R.position.set(.13,.21,0);top.add(shell,eyes);egg.add(L,R,top);
  const under=shadeUnder(1,1);egg.add(under);const heart=halo('#ffd08a',1.8,.7);heart.visible=false;
  const mitt=()=>mold(({put})=>{put('ball',['#c23a62','#ff8fa4'],0,0,0,.085,.075,.075);put('ball','#fff1dc',0,-.065,-.02,.07,.03,.065);},{line:.01}),HL=mitt(),HR=mitt(),daisy=mold(({put,limb})=>{limb('#3f8a4a',[0,-.12,0],[.02,.2,.02],.016);for(let i=0;i<8;i++)put('ball',['#ffe4ec','#ffffff'],.02+Math.sin(i*.785)*.1,.24+Math.cos(i*.785)*.1,.04,.055,.055,.02);put('ball','#ffc83a',.02,.24,.06,.05,.05,.03);},{line:.008});HR.add(daisy);top.add(HL,HR);
  egg.scale.setScalar(E);cap.scale.setScalar(E*.86);root.add(shadeUnder(4.2,4,.2,-.2),shadeUnder(2.6,2.2,2.5,.9),set,egg,cap,heart);
  let trust=0,step='nest',px=0,pz=0,face=0,walk=0,dash=0,duck=0,at=0,gone=false,jump=0,nodded=0,hat=0,lift=0,fly=0,cx=HIDE[0],cz=HIDE[1],cy=.4;
  const inNest=()=>Math.hypot(px,pz)<.75;
  const run=(tx,tz,speed,dt)=>{const dx=tx-px,dz=tz-pz,q=Math.hypot(dx,dz),s=Math.min(q,speed*dt);if(q>.01){px+=dx/q*s;pz+=dz/q*s;face=turn(face,Math.atan2(dx,dz),14,dt);walk+=s*9;if(Math.floor(walk/3.14)!==Math.floor((walk-s*9)/3.14))env.sound('tip');}return q-s;};
  return {root:all,solid:[{x:site.at[0]+1.2*S,z:site.at[1]-.72*S,r:.5}],
    settle(){gone=true;hat=0;cx=.95;cz=.95;cy=.02;},
    reset(){if(!gone){step='nest';px=pz=trust=hat=0;[cx,cz]=HIDE;}},
    update(t,dt,{found,x,z}){x/=S;z/=S;
      heart.visible=false;egg.visible=!gone;if(gone){cap.position.set(cx,cy,cz);cap.rotation.set(.25,0,.2);return false;}
      const d=Math.hypot(x-px,z-pz),home=Math.hypot(x,z),quiet=env.still(),fight=env.danger(9);let won=false,sit=0,peek=0;
      at+=dt;let up=0;
      const flee=()=>{if(step!=='flee'&&step!=='hide'){step='flee';env.sound('eep');jump=.3;}};
      if(step==='nest'){                                             // it sits there like any other egg, until you are close enough to notice the legs
        sit=1;if(home<10)face=turn(face,Math.atan2(x-px,z-pz),3,dt);
        if(home<5)flee();
      }else if(step==='flee'){const far=Math.hypot(HIDE[0]-px,HIDE[1]-pz);if(hat){step='hide';at=0;trust=0;nodded=0;}else if(far<.7)jump=Math.max(jump,.12);if(!hat&&run(...HIDE,4.8,dt)<.05){step='hide';hat=1;at=0;env.sound('bonk');}}
      else if(step==='hide'){
        // only its eyes at first. The longer you are still, the further it leans out
        face=turn(face,Math.atan2(x-px,z-pz),8,dt);
        if(home<6.4&&quiet>.4&&!fight)trust+=dt;else trust=Math.max(0,trust-dt*1.6);
        sit=1;up=peek=smooth(.9,2.2,trust)*(1-.55*smooth(.86,.94,(trust*.55)%1));
        if(trust>1.4&&nodded<1){nodded=1;env.sound('peep');}
        if(trust>3.2){step='creep';dash=0;}
        if(home>13&&at>2){step='nest';nodded=hat=0;px=pz=0;[cx,cz]=HIDE;}
      }else if(step==='creep'){
        // three small runs with a pause to think in between
        if(quiet<.05||fight){duck=1;trust=Math.min(trust,1.2);step='hide';env.sound('eep');at=0;}
        else{
          up=1;trust+=dt;dash+=dt;const beat=dash%1.35,e=Math.hypot(x+1.5-px,z+.42-pz),go=beat>.62&&beat<1.15;
          if(go)run(x+1.5,z+.42,Math.max(1.1,e/Math.max(.6,(NEED-trust)*.42)),dt);else{face=turn(face,Math.atan2(x-px,z-pz),9,dt);sit=.35*smooth(0,.3,beat)*(1-smooth(.4,.62,beat));}
          if(e<.12){step='here';at=0;env.sound('bonk');jump=.28;fly=.001;env.bits.add(site.at[0]+px*S,.7,site.at[1]+pz*S,{n:8,colors:['#ffd08a','#ff8fa4','#fff3dc'],up:2,out:1,g:3,life:.9,size:.07,glow:1.4});}
        }
      }else if(step==='here'){
        sit=smooth(.5,.9,at);face=turn(face,Math.atan2(x-px,z-pz),10,dt);heart.visible=at>.4;heart.position.set(px,.7,pz);heart.scale.setScalar(1.6+.25*Math.sin(t*5));
        up=1;
        if(at>2.1&&!found){won=true;gone=true;hat=0;cx=.95;cz=.95;cy=.02;egg.visible=false;env.sound('peep');env.bits.add(site.at[0]+px*S,.5,site.at[1]+pz*S,{n:22,colors:['#ffd08a','#ff8a4a','#fff3dc','#ff8fa4'],up:3.4,out:1.8,g:5,life:1.1,size:.09,glow:1.5});}
      }
      duck=ease(duck,0,2.5,dt);jump=Math.max(0,jump-dt);
      const s=Math.max(sit,Math.min(1,duck)),hop=jump>0?Math.sin(jump/.3*Math.PI)*.3:0,going=step==='flee'||step==='creep'&&(dash%1.35)>.62&&(dash%1.35)<1.15;
      if(step==='hide'||step==='creep'&&!going||step==='here')face=turn(face,Math.max(-.65,Math.min(.65,Math.atan2(x-px,z-pz))),12,dt);   // it looks at you, but never hides its face from the camera
      const wob=step==='hide'?up:0;
      egg.position.set(px,hop+(inNest()&&!hat?.16:0),pz);egg.rotation.set(0,face,0);
      top.position.y=.17*(1-s)+(going?Math.abs(Math.sin(walk))*.07:.012*Math.sin(t*3));top.rotation.z=(going?Math.sin(walk)*.16:0)+wob*.07*Math.sin(t*1.7);top.rotation.x=going?.14:-.05*(1-s);
      // the hat: pulled down it is a mushroom, lifted it shows two eyes, and at the end it flies off
      lift=ease(lift,up,up>lift?7:22,dt);
      if(hat&&!fly){const back=lift*.34;cx=px-Math.sin(face)*back;cz=pz-Math.cos(face)*back;cy=(.44+.34*lift+top.position.y)*E+hop;cap.rotation.set(-.85*lift,face,top.rotation.z*.7,'YXZ');/* pushed back off its face */}
      else if(fly){fly+=dt;const k=Math.min(1,fly/.8);cx=px+k*.9;cz=pz+k*.3;cy=1.2+Math.sin(k*3.14)*1.2-k*1.15;cap.rotation.set(k*6.5,0,.2*k);}
      else cy=.4;
      cap.position.set(cx,cy,cz);
      // two mitts: they hold the brim down, and later hold out a flower
      {const give=step==='here'?1:step==='creep'?.75:0;HL.position.set(-.3,.5+.2*lift*(1-give*.6),.24);HR.position.set(.32+.13*give,.5+.2*lift*(1-give)-.2*give,.24+.16*give);daisy.visible=give>0;daisy.rotation.x=.25;HL.visible=HR.visible=lift>.12||!hat;}
      if(step==='creep'&&s>.2&&Math.random()<dt*2.2)env.bits.add(site.at[0]+px*S,1.35,site.at[1]+pz*S,{n:1,colors:['#ff8fa4'],up:.6,out:.15,g:-.2,life:1.2,size:.07,glow:1.4});
      L.visible=R.visible=s<.85;L.rotation.x=going?Math.sin(walk)*.9:0;R.rotation.x=going?-Math.sin(walk)*.9:0;
      const blink=(t*.42+.3)%1<.04;eyes.visible=!blink;
      return won;
    }};
}
