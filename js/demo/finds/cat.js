// DEMO: two old gate posts beside the road. On one sits a stone cat that throws no shadow. On the other sits nobody, and nobody has the shadow
// of a cat. Walk up to the shadow and it comes along at your heels. Bring it home and the cat wakes up.
import * as T from 'three';
import {mold,sheet,shadeUnder,smooth,ease,halo} from './tools.js';

const SUN=[.64,.768],LONG=1.26,TALL=1.25;                      // the way shadows fall in the Vale, meters of shadow per meter of height, the height of a post
const DARK='#17264f';
// a cat drawn from the side, feet at the bottom middle of the sheet, 1 unit = the sheet's width
function sitting(g,w,h,t,look,up){
  const u=w/2.3;g.save();g.translate(w*.5,h*.985);g.scale(u,u);g.fillStyle=g.strokeStyle=DARK;g.lineCap='round';
  // tail
  const s=Math.sin(t*1.7),f=Math.sin(t*3.1)>.86?.12:0;g.lineWidth=.13;g.beginPath();g.moveTo(-.28,-.06);g.bezierCurveTo(-.75,-.02,-.78,-.5+.1*s,-.6-.12*s,-.72-f);g.stroke();
  g.beginPath();g.ellipse(-.02,-.34,.38,.36,0,0,7);g.fill();g.beginPath();g.ellipse(.08,-.66,.25,.42,.12,0,7);g.fill();
  g.beginPath();g.ellipse(.2,-.1,.24,.1,0,0,7);g.fill();
  // head and ears; look: -1..1 which way it looks, up = it has noticed you
  g.translate(.15+look*.05,-1.16-up*.06);g.rotate(look*.1);g.beginPath();g.ellipse(0,0,.29,.25,0,0,7);g.fill();
  for(const k of [-1,1]){g.beginPath();g.moveTo(k*.27,-.05);g.lineTo(k*(.25+.03*up),-.42-.05*up+(Math.sin(t*2.3+k)>.95?.08:0));g.lineTo(k*.04,-.2);g.fill();}
  g.restore();
}
function walking(g,w,h,t,dir,pace){
  const u=w/2.3;g.save();g.translate(w*.5,h*.985);g.scale(u*dir,u);g.fillStyle=g.strokeStyle=DARK;g.lineCap='round';
  g.lineWidth=.13;for(const [x,p] of [[-.42,0],[-.3,3.1],[.32,3.3],[.44,.2]]){const a=Math.sin(t*11+p)*.4*pace;g.beginPath();g.moveTo(x,-.42);g.lineTo(x+Math.sin(a)*.4,-.05-Math.max(0,Math.cos(t*11+p))*.07*pace);g.stroke();}
  g.beginPath();g.ellipse(0,-.56+.02*Math.sin(t*22)*pace,.62,.23,0,0,7);g.fill();
  g.lineWidth=.12;g.beginPath();g.moveTo(-.54,-.6);g.bezierCurveTo(-.9,-.66,-.86,-1.05,-.74+.08*Math.sin(t*3),-1.24);g.stroke();
  g.beginPath();g.ellipse(.62,-.86,.25,.22,0,0,7);g.fill();for(const k of [.44,.68]){g.beginPath();g.moveTo(k-.02,-.98);g.lineTo(k+.09,-1.27);g.lineTo(k+.2,-.98);g.fill();}
  g.restore();
}
function post(){
  return mold(({put,lathe,r})=>{
    lathe(['#4d4a78','#a79dc0'],[[.62,0],[.6,.14],[.46,.2],[.42,.95],[.52,1.02],[.56,1.12],[.5,1.2],[.0,1.25]],0,0,0,1,10);
    for(let i=0;i<9;i++){const a=i*2.4,y=.12+(i%4)*.26;put('ball',i%2?['#2f7a5b','#8fc65a']:['#3a8f62','#c4e070'],Math.sin(a)*(.6-y*.12),y*.8,Math.cos(a)*(.6-y*.12),.16+r()*.1,.08,.14);}
    put('ring',['#d9812f','#ffde77'],0,1.06,0,.53,.53,.5,Math.PI/2);
  },{cast:false,line:.022});
}
// parts of the cat: body, head, tail, so it can move. stone = gray all over
function body(stone){
  const fur=stone?['#6f6b8c','#c2bbd2']:['#8390c0','#f3f6ff'],dark=stone?['#5b5779','#8f89a8']:['#4b5590','#8894c6'],pale=stone?'#cfc8da':'#ffffff',pink=stone?'#8f89a8':'#ff9db4';
  const line=.02,root=new T.Group(),b=mold(({put,limb})=>{
    put('ball',fur,0,.33,-.08,.4,.36,.44);put('ball',fur,0,.62,.08,.27,.42,.27,.16);put('ball',pale,0,.6,.24,.17,.27,.13,.1);
    for(const s of [-1,1]){limb(fur,[s*.13,.5,.22],[s*.12,.08,.32],.09,.075);put('ball',pale,s*.12,.06,.37,.1,.07,.13);put('ball',fur,s*.33,.2,.02,.16,.22,.28);put('ball',pale,s*.33,.06,.26,.1,.06,.14);}
    if(!stone)for(let i=0;i<3;i++)put('ball',dark,0,.55-i*.12,-.32-i*.07,.24+.05*i,.035,.09,-.7);
  },{line}),head=new T.Group(),skull=mold(({put,limb})=>{
    put('ball',fur,0,.16,0,.3,.255,.27);put('ball',pale,0,.07,.2,.14,.1,.1);put('bead',pink,0,.13,.295,.034,.026,.02);
    for(const s of [-1,1]){put('cone',fur,s*.18,.42,-.01,.12,.27,.09,0,0,-s*.2);put('cone',pink,s*.18,.4,.035,.065,.17,.05,0,0,-s*.2);if(!stone)put('ball',dark,s*.1,.375-.02,.05,.03,.02,.1);for(const k of [0,1])limb(pale,[s*.13,.09-k*.03,.26],[s*.42,.12-k*.09,.2],.008,.004);}
    if(!stone)for(const x of [-.08,0,.08])put('ball',dark,x,.395-Math.abs(x)*.3,.06,.022,.03,.1);
  },{line});
  const eye=open=>mold(({put})=>{for(const s of [-1,1])if(open){put('bead',stone?'#5b5779':'#ffd23f',s*.12,.19,.235,.062,.072,.03);put('bead','#1d1533',s*.12,.19,.262,.022,.06,.016);}else put('box','#33284f',s*.12,.175,.262,.1,.016,.02,0,0,-s*.15);},{glow:!stone});
  const open=eye(true),shut=eye(false);head.position.set(0,.98,.12);head.add(skull,open,shut);
  const tail=new T.Group();tail.position.set(.1,.12,-.42);tail.add(mold(({tube,put})=>{tube(fur,[[0,0,0],[.3,-.02,.02],[.56,.02,.26],[.5,.12,.5]],.075,16,8);put('ball',dark,.5,.13,.5,.08,.08,.1);},{line}));
  root.add(b,head,tail);return {root,head,tail,open,shut};
}
export function make(env,site){
  const root=new T.Group();root.position.set(site.at[0],0,site.at[1]);const gx=site.to[0]-site.at[0],gz=site.to[1]-site.at[1];
  const A=post(),B=post();B.position.set(gx,0,gz);B.rotation.y=1;
  const gray=body(true),live=body(false),face=.5;for(const c of [gray,live]){c.root.position.set(gx,TALL-.02,gz);c.root.rotation.y=face;c.root.scale.setScalar(1.12);}
  // the shadow of a post: a soft bar, and the cat's shadow is a sheet of its own that can walk away
  const tilt=Math.atan2(-SUN[0],-SUN[1]);                       // the sheet's "up" points away from the sun
  const bar=(x,z)=>{const s=sheet(1.2,TALL*LONG+.5,96),{g,w,h}=s;g.filter='blur(2px)';g.fillStyle=DARK;g.fillRect(w*.13,h*.2,w*.74,h*.8);g.fillRect(w*.05,h*.13,w*.9,h*.14);s.done();s.mesh.material.opacity=.6;const L=(TALL*LONG+.5)/2-.25;s.mesh.position.set(x+SUN[0]*L,.026,z+SUN[1]*L);s.mesh.rotation.y=tilt;return s.mesh;};
  const cat=sheet(2.3,2.3,176);cat.mesh.material.opacity=.7;cat.mesh.rotation.y=tilt;
  const spark=halo('#cfe0ff',2.6,.8);spark.position.set(gx,TALL+.6,gz);spark.visible=false;
  root.add(shadeUnder(2,2),shadeUnder(2,2,gx,gz),A,B,gray.root,live.root,bar(0,0),bar(gx,gz),cat.mesh,spark);
  const home=[SUN[0]*TALL*LONG,SUN[1]*TALL*LONG],end=[gx+home[0],gz+home[1]];
  let step='sit',px=home[0],pz=home[1],dir=1,pace=0,up=0,look=0,wake=0,at=0,lost=0,frame=0,rub=0;
  const place=()=>cat.mesh.position.set(px+SUN[0]*1.13,.032,pz+SUN[1]*1.13);
  const draw=(t,sit)=>{const {g,w,h}=cat;g.clearRect(0,0,w,h);g.filter='blur(.8px)';sit?sitting(g,w,h,t,look,up):walking(g,w,h,t,dir,pace);g.filter='none';cat.done();};
  function go(tx,tz,speed,dt){const dx=tx-px,dz=tz-pz,q=Math.hypot(dx,dz),s=Math.min(q,speed*dt);if(q>.001){px+=dx/q*s;pz+=dz/q*s;}const side=dx*SUN[1]-dz*SUN[0];if(Math.abs(side)>.05)dir=side>0?1:-1;pace=ease(pace,q>.05?Math.min(1,speed/3):0,10,dt);return q;}
  return {root,solid:[{x:site.at[0],z:site.at[1],r:.62},{x:site.to[0],z:site.to[1],r:.62}],
    settle(){step='home';wake=1;at=9;[px,pz]=end;},
    reset(){if(step!=='home'){step='sit';[px,pz]=home;}},
    update(t,dt,{found,x,z}){
      let won=false;at+=dt;const d=Math.hypot(x-px,z-pz);
      look=ease(look,Math.max(-1,Math.min(1,(x-px)*.5)),5,dt);
      if(step==='sit'){up=ease(up,d<6?1:0,6,dt);if(d<2.7&&up>.8){step='jump';at=0;env.sound('mrr');env.bits.add(site.at[0]+px,.15,site.at[1]+pz,{n:7,colors:['#3a4c8c','#6b7fc0'],up:1.2,out:1.1,g:3,life:.7,size:.07});}}
      else if(step==='jump'){go(home[0]*.35+x*.65,home[1]*.35+z*.65,3.4,dt);if(at>.45)step='follow';}
      else if(step==='follow'){
        const far=Math.hypot(x-gx,z-gz);
        // it keeps close to your heels, and winds around your feet when you stand
        if(env.still()>.5){rub+=dt*1.9;go(x+Math.sin(rub)*.95,z+Math.cos(rub)*.95,3.2,dt);if(Math.random()<dt*.6)env.sound('purr');}
        else if(d>1.15)go(x,z,Math.min(8,2.2+d*2.4),dt);else pace=ease(pace,0,8,dt);
        if(Math.hypot(px-end[0],pz-end[1])<4.2||far<3.4){step='run';env.sound('mrr');}
        if(d>16||Math.hypot(x,z)>26)lost+=dt;else lost=0;
        if(lost>.8){step='back';lost=0;}
      }else if(step==='back'){if(go(...home,5,dt)<.06){step='sit';up=0;}else if(d<3.2)step='follow';}
      else if(step==='run'){if(go(...end,7.5,dt)<.08){step='snap';at=0;env.sound('snap');}}
      else if(step==='snap'){
        up=0;look=0;if(at>.35){step='home';at=0;wake=.001;env.bits.add(site.to[0],TALL+.5,site.to[1],{n:26,colors:['#b9b2cc','#e6ecff','#8f89a8','#ffffff'],up:3.2,out:2.4,g:7,life:.9,size:.1});env.shake(.12);}
      }else if(step==='home'&&!found&&at>1.5){won=true;env.sound('meow');}
      if(step==='home')wake=Math.min(1,wake+dt*2.2);
      place();if(++frame%2===0||step==='follow')draw(t,!['jump','follow','back','run'].includes(step));
      // the cat itself: stone, then a long stretch, then it sits and looks after you
      const on=step==='home';gray.root.visible=!on;live.root.visible=on;gray.open.visible=false;gray.shut.visible=true;
      spark.visible=on&&at<.7;if(spark.visible)spark.scale.setScalar(1+at*5);
      if(on){
        const s=smooth(.2,.7,at)*(1-smooth(1.1,1.7,at)),b=1+.02*Math.sin(t*2.1);live.root.scale.set(1.12*(1+.1*s),1.12*(b-.24*s),1.12*(1+.28*s));
        const a=Math.atan2(x-gx,z-gz)-face,near=Math.hypot(x-gx,z-gz)<9;live.head.rotation.y=ease(live.head.rotation.y,near?Math.max(-1.1,Math.min(1.1,Math.atan2(Math.sin(a),Math.cos(a)))):0,4,dt);
        live.head.rotation.x=.25*Math.sin(Math.max(0,Math.min(1,(at-.3)/1.2))*Math.PI)*-1;live.head.rotation.z=.06*Math.sin(t*.8);live.tail.rotation.y=.2*Math.sin(t*1.7);live.tail.rotation.x=.1*Math.max(0,Math.sin(t*2.9));
        const blink=(t*.31)%1<.035||Math.hypot(x-gx,z-gz)<2;live.shut.visible=blink;live.open.visible=!blink;
        if(found&&Math.hypot(x-gx,z-gz)<2&&Math.random()<dt*.7)env.sound('purr');
      }
      return won;
    }};
}
