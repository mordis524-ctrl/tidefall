// DEMO: a big red hat that runs around a haystack. It is faster than you and it only ever looks back. Turn round, go the other way, and it
// runs straight into your knees. Then you see who is under it, and what he was running from.
import * as T from 'three';
import {mold,shadeUnder,board,smooth,ease,turn} from './tools.js';

const R=3.75;                                                       // its track around the stack
export function make(env,site){
  const root=new T.Group(),[ax,az]=site.at;root.position.set(ax,0,az);
  // hay: four loose layers, each hanging over the one below, and a great many straws
  const hay=mold(({lathe,limb,r})=>{
    const S=[[2.35,0,1.95,.95],[2.1,.62,1.6,1.5],[1.72,1.15,1.1,2.0],[1.25,1.65,.25,2.5]];
    for(const [q,y,p,h] of S)lathe(['#96541f','#ffd061'],[[q*.86,y-.04],[q,y+.04],[q*.97,y+.2],[(q+p)/2+.12,(y+h)/2+.08],[p,h],[0,h+.02]],0,0,0,1,26);
    S.forEach(([q,y,p,h],j)=>{for(let i=0;i<78;i++){const a=i*2.4+j,k=r(),e=q+(p-q)*k*.8+.05,yy=y+(h-y)*k*.8+.1,c=[['#8a4c1c','#e2a03a'],['#b8762a','#ffe487'],['#d08c34','#fff0a8']][i%3],l=.34+r()*.3,t=(r()-.5)*.35;limb(c,[Math.sin(a+t)*(e+.1),Math.max(.02,yy-l*.8),Math.cos(a+t)*(e+.1)],[Math.sin(a)*e,yy+l*.2,Math.cos(a)*e],.05,.03);}});
  },{cast:true});
  const stack=mold(({lathe,limb,put,r})=>{
    // a fork, a ladder that is too short, a sleeping bird's nest on top
    limb(['#7a4250','#d39a62'],[1.0,1.7,.7],[2.4,2.95,1.6],.05);
    for(const k of [-.2,.2])limb(['#7a4250','#d39a62'],[-1.1+k,0,2.55],[-.95+k,1.6,1.9],.045);for(let i=1;i<5;i++)limb('#d39a62',[-1.3+i*.03,i*.29,2.55-i*.165],[-.9+i*.03,i*.29,2.55-i*.165],.03);
    put('ball',['#7a4250','#c98a5a'],.1,2.52,-.05,.36,.14,.36);for(const [x,z] of [[0,0],[.2,-.1],[.08,-.2]])put('ball',['#5fc9e8','#dff7ff'],x,2.63,z,.085,.11,.085);
    // the post it blew off, long ago
    limb(['#7a4250','#d39a62'],[-3.9,0,-2.7],[-3.85,1.35,-2.65],.07,.06);put('ball','#ffd56e',-3.85,1.4,-2.65,.09);
  },{line:.016});
  const note=board(['LOST: ONE HAT','(FAST)'],2.05,.84,{edge:'#c9304f',wear:true});note.position.set(-3.85,.98,-2.52);note.rotation.set(-.45,.1,-.05);
  // the hat with its feather, the crab under it
  const him=new T.Group(),hat=new T.Group(),brim=mold(({lathe,put,tube,limb})=>{
    lathe(['#8f1f45','#ff5c6e'],[[.86,.06],[.9,.12],[.62,.1],[.43,.12],[.41,.4],[.44,.62],[.36,.74],[.18,.7],[0,.74]],0,0,0,1,28);put('ring',['#ffb347','#ffe9a0'],0,.2,0,.44,.44,.75,Math.PI/2);put('box','#ffe08a',0,.2,.44,.2,.16,.05);put('box','#8f1f45',0,.2,.462,.11,.08,.03);
    tube(['#2a9a94','#c4fff0'],[[.4,.24,-.1],[.62,.7,-.36],[.5,1.12,-.72],[.12,1.25,-.95]],.03,20,6);for(let i=0;i<13;i++){const k=i/12,x=.42+.42*Math.sin(k*2.6)-k*.4,y=.4+k*.86,z=-.16-k*.8;put('ball',i%2?['#2a9a94','#8ff0dc']:['#3fb7c8','#e0fff8'],x,y,z,.05,.17-.05*k,.12,-.7,.2);}
  },{line:.022});hat.add(brim);
  const crab=mold(({put,limb})=>{put('ball',['#d9612f','#ffb36a'],0,.3,0,.4,.23,.3);put('ball',['#ffd9b8','#fff3e0'],0,.22,.1,.3,.14,.24);for(const s of [-1,1]){limb('#d9612f',[s*.3,.32,.2],[s*.5,.42,.34],.05);put('ball',['#d9612f','#ffb36a'],s*.54,.52,.37,.15,.18,.11,0,0,-s*.3);put('box','#5a1c34',s*.565,.64,.39,.026,.15,.06,0,0,-s*.3);limb('#d9612f',[s*.12,.44,.18],[s*.15,.62,.22],.024);put('bead','#fffbe8',s*.15,.66,.23,.085);put('bead','#22143a',s*.155,.665,.3,.046);}put('box','#5a1c34',0,.3,.3,.1,.022,.03);},{line:.016});
  const feet=[0,1].map(k=>mold(({limb})=>{for(let i=0;i<4;i++){const s=(i+k)%2?1:-1,z=-.18+i*.12;limb('#d9612f',[s*.3,.24,z],[s*.52,.26,z*1.3],.035);limb('#d9612f',[s*.52,.26,z*1.3],[s*.62,0,z*1.5],.032,.018);}},{line:.01}));
  // eyes that look out from under the brim, backwards
  const peep=mold(({put})=>{for(const s of [-1,1]){put('bead','#fffbe8',s*.13,.06,-.78,.085);put('bead','#22143a',s*.13,.07,-.855,.042);}},{glow:true});
  him.add(crab,...feet,hat,peep,shadeUnder(1.7,1.6));him.name='him';root.add(shadeUnder(7,6.6),hay,stack,note,him);
  let a=.4,dir=1,run=0,step='rest',at=0,look=1,face=0,puff=0,said=0,ox=0,oz=0,hatUp=0,away=true,sayAt=0,dizzy=0,laps=0;
  const spot=k=>[Math.sin(k)*R,Math.cos(k)*R],wrap=v=>Math.atan2(Math.sin(v),Math.cos(v));
  return {root,solid:[{x:ax,z:az,r:2.25}],
    settle(){step='home';[ox,oz]=site.seat;hatUp=1;at=9;},
    update(t,dt,{found,x,z,d}){
      let won=false;at+=dt;const h=Math.atan2(x,z),gap=wrap(h-a);                       // where you are, seen from it: + = ahead in the direction angles grow
      let speed=0;const [px,pz]=spot(a),near=Math.hypot(x-px,z-pz);
      if(step==='rest'){
        // it looks back the way it came. Only from there does it see you, from the other side you can walk right up to it
        const behind=-gap*dir;                                                            // > 0: you stand behind it
        if(at>.25&&d<9.5&&behind>0&&(near<4.6)){step='run';at=0;puff=0;env.sound('eep');}
        if(at>.25&&d<9.5&&behind>2.5&&near<3){step='run';at=0;}
      }else if(step==='run'){
        run=ease(run,1,7,dt);speed=(7.9/R)*run;a+=dir*speed*dt;if(Math.floor(t*13)!==Math.floor((t-dt)*13))env.sound('tip');
        if(Math.random()<dt*12)env.bits.add(ax+px,.12,az+pz,{n:1,colors:['#e9d6a8','#ffe89a'],up:.9,out:.5,g:3,life:.5,size:.09});
        const behind=((-gap*dir)%6.283+6.283)%6.283;                                      // how far you are behind it, 0 to 2 pi
        if(at>.5&&(behind>2.7&&behind<4.6||d>11)){step='rest';at=0;env.sound('pant');if(++laps%3===0&&d<11)env.say(site.hint,()=>[ax+px,1.5,az+pz],{voice:'nim'});}
      }
      if((step==='rest'||step==='run')&&at>.05&&!found){
        const ahead=((gap*dir)%6.283+6.283)%6.283;                                        // it never looks where it is going
        if(near<1.45&&ahead<1.9){step='bump';at=0;env.sound('bonk');env.shake(.12);[ox,oz]=[px,pz];face=Math.atan2(x-px,z-pz);env.bits.add(ax+px,.8,az+pz,{n:16,colors:['#ffe08a','#ff5c6e','#fff'],up:3,out:1.6,g:6,life:.8,size:.09});dizzy=1;}
      }
      if(step==='bump'){
        const mouth=()=>[ax+ox,1.75,az+oz];
        if(at>.5&&said<1){said=1;env.say('Is it gone? The big red thing?',mouth,{voice:'nim',seconds:2.7});}
        if(at>3.5&&said<2){said=2;env.say('It has been RIGHT on top of me since Tuesday.',mouth,{voice:'nim',seconds:3.6});}
        if(at>5.6&&hatUp<1)hatUp=.01+hatUp;
        if(at>7.4&&said<3){said=3;env.sound('meep');}
        if(at>8.1){step='walk';at=0;won=true;}
      }
      if(step==='walk'&&at>3){const [sx,sz]=site.seat,dx=sx-ox,dz=sz-oz,q=Math.hypot(dx,dz),s=Math.min(q,2.2*dt);if(q>.03){ox+=dx/q*s;oz+=dz/q*s;}else{step='home';at=0;}}
      if(step==='home'){sayAt-=dt;if(d>8)away=true;if(found&&away&&Math.hypot(x-ox,z-oz)<3&&sayAt<0&&!env.talking){away=false;sayAt=10;env.say(site.says[Math.floor(Math.random()*site.says.length)],()=>[ax+ox,1.7,az+oz],{voice:'nim'});}}
      const track=step==='rest'||step==='run';run=track&&step==='run'?run:ease(run,0,9,dt);
      const hx=track?px:ox,hz=track?pz:oz,moving=step==='run'||(step==='walk'&&at>3);
      face=track?a+dir*1.571:turn(face,step==='walk'&&at>3?Math.atan2(site.seat[0]-ox,site.seat[1]-oz):Math.max(-.75,Math.min(.75,Math.atan2(x-ox,z-oz))),5,dt)   /* he turns to you, but never his back to the camera */;
      him.position.set(hx,moving?Math.abs(Math.sin(t*24))*.08:0,hz);him.rotation.set(0,face,track?-dir*0.16*run*0:0);him.rotation.z=moving?.09*Math.sin(t*24):0;
      feet[0].rotation.x=moving?.5*Math.sin(t*24):0;feet[1].rotation.x=moving?-.5*Math.sin(t*24):0;
      // the hat sits so low that only feet and feather show. When you catch him it tips back
      if(step==='bump'&&at>5.6)hatUp=Math.min(1,hatUp+dt*2.5);const tip=step==='bump'?smooth(.2,.55,at):track?0:1,lift=hatUp;
      const pant=step==='rest'?.05*Math.sin(t*9)*Math.exp(-at*.35):0;
      if(step==='walk'||step==='home'||hatUp>0){const k=Math.min(1,hatUp);hat.position.set(0,.2+.42*k+(step==='home'?0:.5*Math.sin(k*3.14)),-.12*k);hat.rotation.set(-.42*k,0,.12*k*Math.sin(t*1.3));hat.scale.setScalar(1-.22*k);}
      else{hat.position.set(0,.16+.32*tip+pant,-.2*tip);hat.rotation.set(-.55*tip+(step==='run'?-.12:0),0,dizzy*.2*Math.sin(at*12)*tip);hat.scale.set(1,1+pant*2,1);}
      dizzy=Math.max(0,dizzy-dt*.5);crab.rotation.y=dizzy*Math.sin(at*13)*.4;crab.position.y=.02*Math.sin(t*3);
      peep.visible=track&&(t*.5)%1>.06;peep.position.set(0,.12+pant,.02);
      return won;
    }};
}
