// DEMO: a shining trail off the road, with a START banner nobody took down. Follow it around a few bends, past the days, to the finish line:
// one snail, one meter to go, and a crowd that fell asleep a long time ago.
import * as T from 'three';
import {mold,crowd,shape,shadeUnder,board,ribbon,smooth,ease} from './tools.js';

const ROWS=3,EACH=6;
export function make(env,site){
  const root=new T.Group(),[ax,az]=site.at;root.position.set(ax,0,az);
  const way=site.way.map(([x,z])=>[x-ax,z-az]),track=ribbon(way,.34,'#bfe8ff',.85);
  const last=way.at(-1),before=way.at(-2),dir=Math.atan2(last[0]-before[0],last[1]-before[1]),fwd=[Math.sin(dir),Math.cos(dir)],side=[Math.cos(dir),-Math.sin(dir)];
  const spot=(a,b)=>[last[0]+fwd[0]*a+side[0]*b,last[1]+fwd[1]*a+side[1]*b];              // a meters past the end of the trail, b to its side
  const line=spot(1.15,0);                                                               // the finish
  const posts=mold(({limb,put})=>{
    const gate=(x,z,sx,sz,h,c)=>{for(const k of [-1,1]){limb(['#7a4250','#e0a878'],[x+sx*k,0,z+sz*k],[x+sx*k,h,z+sz*k],.06,.045);put('ball',c,x+sx*k,h+.07,z+sz*k,.1);}};
    gate(way[0][0],way[0][1],1.2,0,1.5,'#ffd56e');gate(line[0],line[1],1.35,0,1.75,'#ff7fa6');
    for(const [x,z] of site.days.map(d=>[d[1]-ax,d[2]-az]))limb(['#7a4250','#e0a878'],[x,0,z],[x,.72,z],.05,.04);
    // the winner's steps, much too big for him
    const [px,pz]=spot(3.1,0);for(const [b,h,c] of [[0,.62,['#e39a34','#ffe08a']],[-.92,.4,['#8f86ac','#e2dcef']],[.92,.26,['#a65a34','#e9a171']]]){put('box',c,px+side[0]*b,h/2,pz+side[1]*b,.9,h,.8,0,dir);put('box','#fff8e8',px+side[0]*b,h+.012,pz+side[1]*b,.8,.02,.7,0,dir);}
    // a place to drink on the way, with one very small cup knocked over
    const [wx,wz]=way[4];put('box',['#a65a34','#ffce7a'],wx+1.1,.34,wz-.8,.9,.07,.44);for(const k of [-1,1])put('box','#7a4250',wx+1.1+k*.36,.17,wz-.8,.06,.34,.36);for(let i=0;i<4;i++)put('rod',['#2784a3','#a8fff2'],wx+.8+i*.2,.44,wz-.8+(i%2)*.1,.05,.12,.05);put('rod',['#2784a3','#a8fff2'],wx+.45,.05,wz-.35,.05,.13,.05,0,.7,Math.PI/2);
  },{line:.012});
  root.add(track.mesh,posts);
  const flag=(text,w,h,x,y,z,opts)=>{const m=board(text,w,h,opts);m.position.set(x,y,z);m.rotation.x=-.5;root.add(m);return m;};
  flag('START',2.3,.72,way[0][0],1.28,way[0][1],{check:true});const goal=flag('FINISH',2.6,.76,line[0],1.55,line[1],{check:true});
  for(const [text,x,z] of site.days)flag(text,1.35,.46,x-ax,.86,z-az,{edge:'#2a9a94',wear:true});
  // the runner
  const snail=new T.Group(),neck=new T.Group(),shell=mold(({put,tube})=>{
    put('ball',['#c98a5a','#ffe1b0'],0,.1,0,.17,.11,.5);put('ball',['#c98a5a','#ffe1b0'],0,.07,-.42,.1,.06,.28);
    put('ball',['#8a2f6a','#ff8fb0'],0,.42,-.1,.25,.34,.34);const s=[];for(let i=0;i<34;i++){const a=i*.42,q=.33*(1-i/36);s.push([.22+.05*(i/34),.43+Math.sin(a)*q,-.1+Math.cos(a)*q]);}tube('#ffd9a0',s,.03,70,6);tube('#ffd9a0',s.map(([x,y,z])=>[-x,y,z]),.03,70,6);
    put('disc','#fff8e8',0,.768,-.1,.13);put('box','#4a2446',0,.785,-.1,.035,.014,.15);put('box','#4a2446',0,.785,-.035,.09,.014,.03);
  },{line:.014});neck.position.set(0,.1,.38);neck.add(mold(({put,limb})=>{limb(['#c98a5a','#ffe1b0'],[0,0,0],[0,.3,.13],.11,.09);put('ball',['#d99a68','#ffe6bc'],0,.33,.15,.12,.11,.13);for(const k of [-1,1]){limb('#e8b27e',[k*.05,.4,.17],[k*.12,.62,.24],.022,.018);put('bead','#fffdf0',k*.12,.65,.24,.055);put('bead','#22143a',k*.122,.655,.285,.028);}put('ball','#ff9aa8',.08,.3,.24,.03);put('ball','#ff9aa8',-.08,.3,.24,.03);
    put('box',['#e0506f','#ff9aa8'],0,.45,.13,.2,.045,.2,.1);},{line:.012}));
  const medal=mold(({put,tube})=>{tube('#e0506f',[[-.1,.27,.2],[0,.12,.3],[.1,.27,.2]],.016,10,5);put('rod',['#e39a34','#ffe9a0'],0,.1,.31,.075,.03,.075,Math.PI/2);},{line:.01});neck.add(medal);
  snail.add(shell,neck,shadeUnder(.9,1.5));snail.rotation.y=dir;root.add(snail);
  // the ribbon he has been looking at for months, in two halves
  const halves=[-1,1].map(k=>{const g=new T.Group();g.position.set(line[0]+k*1.35,.42,line[1]);g.add(mold(({put})=>{for(let i=0;i<6;i++)put('box',i%2?'#fff3d6':'#ff5c86',-k*(.112+i*.225),-.05*Math.sin((i+.5)/6*1.57),0,.226,.14,.02);}));root.add(g);return g;});
  // the crowd: round beetles on two logs
  const seats=mold(({put,limb})=>{for(const s of [-1,1])for(let r=0;r<2;r++){const [x,z]=spot(1.2,s*(2.3+r*.75)),[u,v]=[fwd[0]*1.35,fwd[1]*1.35],y=.16+r*.24;limb(['#5d3444','#b98268'],[x-u,y,z-v],[x+u,y,z+v],.17,.16);for(const k of [-1,1]){put('disc','#e9c090',x+u*k,y,z+v*k,.13,1,.13,Math.PI/2*k,dir);}if(r)for(const k of [-.8,.8])put('ball',['#5d3444','#8d5a5a'],x+u*k,.1,z+v*k,.13,.14,.13);}},{line:.012});root.add(seats);
  const bug=crowd(shape(({put,limb})=>{put('half',['#c9304f','#ff7a5c'],0,.02,0,.17,.2,.2);put('box','#2b1738',0,.13,-.03,.018,.19,.3);for(const [x,z] of [[.08,.04],[-.08,.04],[.09,-.09],[-.09,-.09]])put('bead','#2b1738',x,.155,z,.032,.02,.034);put('ball','#2b1738',0,.08,.19,.1,.09,.08);for(const k of [-1,1]){put('bead','#fffbe8',k*.05,.115,.25,.032,.034,.02);limb('#2b1738',[k*.04,.15,.2],[k*.1,.26,.26],.008);put('bead','#2b1738',k*.1,.27,.26,.018);}}),24);root.add(bug);
  const fans=[];for(const s of [-1,1])for(let r=0;r<2;r++)for(let i=0;i<6;i++){const [x,z]=spot(1.2+(i-2.5)*.44,s*(2.3+r*.75));fans.push({x,z,y:.31+r*.24,face:Math.atan2(line[0]-x,line[1]-z),p:i*1.7+r*2+s});}
  // the cup waits on the top step
  const cup=mold(({lathe,tube,put})=>{lathe(['#e39a34','#fff0b0'],[[.16,0],[.15,.05],[.05,.09],[.045,.2],[.15,.28],[.2,.46],[.21,.5],[.17,.5],[.12,.32],[0,.28]],0,0,0,1,20);for(const k of [-1,1])tube('#ffd56e',[[k*.18,.46,0],[k*.33,.43,0],[k*.28,.28,0],[k*.14,.27,0]],.022,12,6);put('gem','+#5fe8dc',0,.5,0,.1,.14,.1);},{line:.014});
  const top=spot(3.1,0);cup.position.set(top[0],.63,top[1]);root.add(cup);
  // glints that run along the trail toward the end, so you see which way it goes
  const glint=crowd(shape(({put})=>put('gem','+#d8f4ff',0,0,0,.05,.05,.11)),14,true);root.add(glint);
  const o=new T.Object3D(),p=new T.Vector3(),q=new T.Vector3(),half=track.length;
  let step='wait',go=0,awake=0,at=0,cut=0,zz=0;
  const START=0,LINE=1.32,TOP=3.1;
  return {root,
    settle(){step='won';go=TOP;at=9;cut=1;awake=.35;},
    update(t,dt,{found,x,z,d}){
      let won=false;const near=Math.hypot(x-line[0],z-line[1]);at+=dt;
      if(step==='wait'){                                             // so slow that you have to look twice
        go=Math.min(.35,go+dt*.012);awake=0;zz-=dt;
        if(near<16&&zz<0){zz=.8;const f=fans[Math.floor(Math.random()*fans.length)];env.bits.add(ax+f.x,f.y+.35,az+f.z,{n:1,colors:['#dff1ff'],up:.5,out:.15,g:-.1,life:1.6,size:.07});}
        if(near<5.2){step='run';at=0;env.sound('gasp');}
      }else if(step==='run'){
        awake=Math.min(1,awake+dt*1.6);go+=dt*(.18+.16*Math.sin(at*7)+.12*awake);if(Math.random()<dt*5*awake)env.sound('tip');
        if(go>LINE){step='through';at=0;cut=.001;env.sound('hurray');for(const k of [-1,1])env.bits.add(ax+line[0]+k*1.2,1.5,az+line[1],{n:26,colors:['#ff5c86','#ffd56e','#5fe8dc','#fff8e8','#a878ff'],up:3.6,out:1.7,g:3,life:2.1,size:.09,flat:true});}
      }else if(step==='through'){cut=Math.min(1,cut+dt*2.4);go=Math.min(TOP-.75,go+dt*.35);if(at>2.2){step='won';at=0;env.sound('hop');if(!found)won=true;}}
      if(step==='won'){go=ease(go,TOP,6,dt);awake=ease(awake,found&&at>9?.35:1,1,dt);}
      const up=step==='won'?smooth(TOP-.75,TOP-.3,go)*.63:0,hop=step==='won'&&at<.5?Math.sin(at/.5*3.14)*.35:0,[sx,sz]=spot(go,0),squish=1+.09*Math.sin(t*(step==='run'?14:3));
      snail.position.set(sx,up+hop,sz);shell.scale.set(1,1/squish,squish);neck.rotation.x=(step==='run'?-.18:.06)+.07*Math.sin(t*2.3);neck.rotation.y=step==='won'?.5*Math.sin(t*.7):0;medal.visible=step==='won';snail.rotation.y=dir+(step==='won'?smooth(.4,1.4,at)*(Math.PI-dir)*-1+0:0);
      if(step==='won')snail.rotation.y=dir+Math.atan2(Math.sin(-dir),Math.cos(-dir))*smooth(.4,1.4,at);
      cup.visible=step!=='won'||at<.05;
      halves.forEach((g,i)=>{const k=i?1:-1;g.rotation.y=k*cut*1.2;g.rotation.z=k*cut*-1.25*(1+.08*Math.sin(t*3));});
      goal.rotation.z=.02*Math.sin(t*1.6)+.05*awake*Math.sin(t*9)*(step==='through'?1:0);
      fans.forEach((f,i)=>{const j=awake>.05?Math.abs(Math.sin(t*(5+i%3)+f.p))*.22*awake:0;o.position.set(f.x,f.y+j,f.z);o.rotation.set(awake<.05?.32:-.1*awake,f.face+(awake<.05?.3*Math.sin(f.p):0),awake<.05?.18*Math.sin(f.p*2)+.03*Math.sin(t*1.4+f.p):0,'YXZ');o.scale.set(1.35,1.35*(1+.05*Math.sin(t*1.8+f.p)),1.35);o.updateMatrix();bug.setMatrixAt(i,o.matrix);});bug.instanceMatrix.needsUpdate=true;
      for(let i=0;i<14;i++){const k=(t*.045+i/14)%1;track.curve.getPointAt(k,p);track.curve.getPointAt(Math.min(1,k+.004),q);o.position.set(p.x,.09+.05*Math.sin(t*4+i),p.z);o.rotation.set(0,Math.atan2(q.x-p.x,q.z-p.z),0);const s=Math.min(1,k*20,(1-k)*20)*(1+.4*Math.sin(t*6+i*2));o.scale.setScalar(Math.max(.01,s));o.updateMatrix();glint.setMatrixAt(i,o.matrix);}glint.instanceMatrix.needsUpdate=true;
      return won;
    }};
}
