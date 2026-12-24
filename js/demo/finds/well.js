// DEMO: a well with stars in it. Lean over and look for a while, and you see a place that is a long way down: a hall under the sea, where a
// steward with eight arms is laying a very long table. (The room stands far below the land, drawn once behind the loading screen.)
import * as T from 'three';
import {mold,crowd,shape,shadeUnder,pool,halo,board,light,smooth,ease} from './tools.js';

const DEEP=-150,LOOK=9.2;                                          // where the hall stands, seconds down there
export function make(env,site){
  const root=new T.Group(),[ax,az]=site.at;root.position.set(ax,0,az);
  const rim=mold(({put,limb,tube,r})=>{
    for(let j=0;j<3;j++)for(let i=0;i<13;i++){const a=(i+j*.5)*.4833,q=1.42-j*.05;put('box',[['#4a4878','#a39ac4'],['#5a5488','#c2b8d8'],['#3f4a80','#93a4d0']][(i+j*2)%3],Math.sin(a)*q,.16+j*.3,Math.cos(a)*q,.66,.28,.42,0,a+(r()-.5)*.08,(r()-.5)*.05);}
    for(let i=0;i<13;i++){const a=i*.4833+.2;put('ball',['#8f86ac','#efe6f2'],Math.sin(a)*1.36,1.0,Math.cos(a)*1.36,.37,.1,.3,0,a);}
    for(let i=0;i<20;i++){const a=i*2.4;put('ball',i%3?['#1f7a78','#7fdcb8']:['#3a5fb0','#a8c8ff'],Math.sin(a)*1.72,.06+(i%3)*.12,Math.cos(a)*1.72,.2+r()*.14,.1,.18);}
    // one post with an arm, a rope, and a bucket that has been hauled up
    limb(['#4a2446','#a8655f'],[-1.65,0,-.75],[-1.5,2.75,-.7],.13,.1);limb(['#7a4250','#c98a5a'],[-1.62,2.6,-.7],[.15,2.72,-.15],.09,.07);limb('#7a4250',[-1.55,1.9,-.7],[-.85,2.62,-.45],.05);put('ring',['#8f86ac','#fff'],.12,2.55,-.15,.14,.14,.8);
    put('disc','#0b1238',0,.42,0,1.16);
  },{line:.018,cast:true});
  const stars=mold(({put,r})=>{for(let i=0;i<46;i++){const a=i*2.4,q=Math.sqrt(i/46)*1.05;put('gem',i%4?'+#9fd8ff':'+#fff0b0',Math.sin(a)*q,.46,Math.cos(a)*q,.018+r()*.028,.01,.018+r()*.028);}},{glow:true});
  const veil=pool('#5f9cff',2.7,2.7,0,0,.8,.5),beam=pool('#5f9cff',6,6,0,0,.35);
  const bucket=mold(({lathe,tube,put})=>{lathe(['#7a4250','#d39a62'],[[.2,0],[.28,.36],[.24,.36],[.2,.1],[0,.1]],0,0,0,1,16);put('ring','#8f86ac',0,.1,0,.225,.225,.6,Math.PI/2);put('ring','#8f86ac',0,.29,0,.268,.268,.6,Math.PI/2);tube('#8f86ac',[[-.26,.35,0],[-.18,.6,0],[0,.68,0],[.18,.6,0],[.26,.35,0]],.015,12,5);},{line:.013});
  const sign=board(['PLEASE DO NOT','STARE'],1.7,.72,{edge:'#3a5fb0',wear:true});sign.position.set(2.6,.82,1.0);sign.rotation.set(-.45,-.15,.05);
  const stick=mold(({limb})=>limb(['#4a2446','#a8655f'],[2.63,0,.87],[2.6,.7,.93],.05),{line:.012});
  root.add(shadeUnder(5.6,5.2),rim,stars,beam,veil,bucket,sign,stick);
  // ---- the hall ----
  const hall=new T.Group();hall.position.set(0,DEEP,0);hall.visible=false;hall.name='far';
  const dome=mold(({geo})=>{const g=new T.SphereGeometry(34,24,16);geo(g,['#0c2f5c','#050a2a'],new T.Matrix4());},{glow:true});dome.material=new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false});
  const room=mold(({put,limb,lathe,tube,r})=>{
    put('box',['#16305e','#1f4a7a'],0,-.25,0,30,.5,34);for(let i=-7;i<=7;i++)for(let j=-8;j<=8;j++)if((i+j)%2)put('box','#24598a',i*2,.005,j*2,1.96,.02,1.96);
    for(const s of [-1,1])for(let i=0;i<5;i++){const x=s*6.6,z=-9+i*4.6;put('box',['#1b3468','#3a6aa0'],x,.4,z,1.6,.8,1.6);lathe(['#24487e','#5f9cc8'],[[.62,0],[.52,.4],[.48,5],[.7,6.4],[.95,7.2]],x,.8,z,1,12);for(let k=0;k<5;k++)put('ball',k%2?['#a8325c','#ff8fa4']:['#2a8f86','#8fe6d0'],x-s*.45,1+k*.9+r()*.4,z+.35*Math.sin(k*3),.2+r()*.14,.16,.2);}
    for(let i=0;i<5;i++){const z=-9+i*4.6;tube(['#24487e','#5f9cc8'],[[-6.6,7.6,z],[-3.5,9.6,z],[0,10.4,z],[3.5,9.6,z],[6.6,7.6,z]],.3,20,8);}
    // the table: very long, a white cloth, and a chair for everybody, no two alike
    put('box',['#5a2c3c','#a8655f'],0,1.02,-1.5,2.7,.16,13.4);for(const s of [-1,1])for(let i=0;i<4;i++)limb(['#5a2c3c','#a8655f'],[s*1.05,0,-7.6+i*4.1],[s*1.05,1,-7.6+i*4.1],.13,.1);
    put('box',['#8f9cd0','#aab6e4'],0,1.12,-1.5,2.2,.03,13.9);for(const z of [-8.42,5.42])put('box',['#5f6cb0','#aab6e4'],0,.82,z,2.2,.6,.05);
    for(const s of [-1,1])for(let i=0;i<5;i++){const x=s*2.05,z=-6.6+i*2.5,c=[['#8a2f4a','#e0607a'],['#2a6f8a','#7fd0e0'],['#a8652a','#ffce7a'],['#5a3a8a','#b98af0'],['#2f7a5b','#a8dc62']][(i+(s>0?2:0))%5],h=1.5+.35*((i*3+(s>0?1:0))%3);put('box',c,x,.62,z,.9,.12,.9);for(const [u,v] of [[-.36,-.36],[.36,-.36],[-.36,.36],[.36,.36]])limb(c,[x+u,0,z+v],[x+u,.6,z+v],.06);put('box',c,x+s*.42,.62+h/2,z,.1,h,.86);put('ball',c,x+s*.42,.7+h,z,.1,.18,.44);}
    // the one at the far end is much too big for anybody
    put('box',['#5a1c34','#c23a62'],0,.8,-9.6,2.1,.3,1.3);put('box',['#5a1c34','#c23a62'],0,2.9,-10.2,2.3,4.2,.3);put('ring',['#d9812f','#ffe39a'],0,4.55,-10,.46,.46,1);limb(['#d9812f','#ffe39a'],[0,4.1,-10],[0,2.1,-10],.1);tube(['#d9812f','#ffe39a'],[[-.8,2.75,-9.98],[-.55,2.2,-9.98],[0,2.0,-9.98],[.55,2.2,-9.98],[.8,2.75,-9.98]],.1,16,8);put('box',['#d9812f','#ffe39a'],0,3.75,-10,1,.12,.12);
    // plates, cups, pies, a jelly; the last place nearest to us has only a card
    for(const s of [-1,1])for(let i=0;i<5;i++){const x=s*.72,z=-6.6+i*2.5;put('rod',['#c8d8f0','#ffffff'],x,1.16,z,.3,.03,.3);put('rod','#8fb8e0',x,1.18,z,.2,.012,.2);limb('#ffe39a',[x+s*.02,1.16,z+.42],[x-s*.26,1.16,z+.42],.018);limb('#ffe39a',[x+s*.02,1.16,z-.42],[x-s*.26,1.16,z-.42],.018);lathe(['#8fd0f0','#f0fbff'],[[.09,0],[.03,.05],[.03,.18],[.12,.32],[.1,.32]],x-s*.38,1.14,z-.2,1,12);put('box',['#ffeccb','#fffdf2'],x-s*.36,1.21,z+.12,.02,.13,.24,0,0,s*.3);}
    for(const [z,c] of [[-5.2,['#a8652a','#ffce7a']],[-2.8,['#a8325c','#ff9ab0']],[-.2,['#a8652a','#ffce7a']],[2.2,['#2a8f86','#a8fff0']]]){lathe(['#c8d8f0','#fff'],[[.2,0],[.06,.05],[.06,.2],[.4,.25],[.42,.28],[0,.28]],0,1.13,z,1,18);lathe(c,[[.34,0],[.38,.14],[.24,.27],[0,.3]],0,1.41,z,1,18);for(let i=0;i<6;i++)put('ball','#fff3dc',Math.sin(i*1.047)*.27,1.56,z+Math.cos(i*1.047)*.27,.06);}
    put('box',['#5a5488','#c2b8d8'],0,.62,6.5,.9,.12,.9);for(const [u,v] of [[-.36,-.36],[.36,-.36],[-.36,.36],[.36,.36]])limb(['#5a5488','#c2b8d8'],[u,0,6.5+v],[u,.6,6.5+v],.06);
  });
  const flame=mold(({put,limb})=>{for(let i=0;i<7;i++)for(const s of [-1,1]){const x=s*.16,z=-7.4+i*2;put('rod','#fff1dc',x,1.34,z,.05,.42-.1*((i+(s>0?1:0))%3),.05);put('ball',['+#ff9a3a','+#fff0b0'],x,1.66,z,.06,.12,.06);}for(const s of [-1,1])for(let i=0;i<5;i++)put('ball',['+#3fb7c8','+#c8fff4'],s*6,3.2,-9+i*4.6,.22,.32,.22);},{glow:true});
  const glows=[];for(let i=0;i<4;i++){const h=halo('#ffb060',2.4,.13);h.position.set(0,1.75,-6.4+i*3.4);glows.push(h);}
  const card=board('',.62,.46,{edge:'#d9812f',bg:'#fffaf0'});card.position.set(0,1.37,5.0);card.rotation.x=-.22;
  // the steward: a very correct octopus. Every arm has a job, and one of them scratches his head about that card
  const he=new T.Group(),bodyO=mold(({put,round})=>{round(['#8a3a9a','#ffa0c8'],[[.0,.0],[.42,.05],[.5,.35],[.46,.6],[.6,1.0],[.56,1.4],[.34,1.72],[0,1.82]],0,.75,0,1,30);for(const s of [-1,1]){put('ball','#fffdf0',s*.25,1.62,.46,.17,.2,.1);put('ball','#1d1533',s*.24,1.6,.55,.08,.1,.04);put('box','#5a2a78',s*.25,1.88,.48,.26,.045,.06,0,0,s*.16);}put('cone','#1d1533',-.12,1.18,.5,.13,.24,.06,0,0,-1.57);put('cone','#1d1533',.12,1.18,.5,.13,.24,.06,0,0,1.57);put('bead','#ff5c86',0,1.18,.54,.05);for(let i=0;i<8;i++)put('ball','#ffc0dc',Math.sin(i*2.4)*.4,2.1+.2*Math.cos(i*3),Math.cos(i*2.4)*.25+.15,.06,.05,.04);},{line:.02});
  const armGeo=(h,hold)=>mold(({tube,put,lathe})=>{tube(['#8a3a9a','#ffa0c8'],[[0,0,0],[.35,-.3,.1],[.7,-.25,.2],[.95,h*.5,.25],[1.0,h,.3]],.1,18,10);put('ball',['#ffa0c8','#ffd0e4'],1.0,h,.3,.105);if(hold==='plates')for(let i=0;i<5;i++)put('rod',['#c8d8f0','#fff'],1.0,h+.12+i*.05,.3,.3,.035,.3);if(hold==='cup')lathe(['#8fd0f0','#f0fbff'],[[.09,0],[.03,.05],[.03,.18],[.12,.32],[.1,.32]],1.0,h+.05,.3,1.3,12);if(hold==='pot'){lathe(['#a8652a','#ffce7a'],[[.26,0],[.3,.2],[.22,.36],[0,.44]],1.0,h+.05,.3,1,16);}if(hold==='spoon'){put('box','#ffe39a',1.0,h+.25,.3,.035,.5,.02);put('ball','#ffe39a',1.0,h+.5,.3,.09,.12,.03);}},{line:.016});
  const arms=[['plates',.75,-.5],['cup',.4,.5],['pot',.6,2.6],['spoon',.5,3.6],[null,-.2,-1.3],[null,-.25,4.4],[null,-.2,1.5]].map(([hold,h,a])=>{const g=new T.Group();g.position.set(0,.95,0);g.rotation.y=a;g.add(armGeo(h,hold));he.add(g);return g;});
  const scratch=new T.Group();scratch.position.set(.42,1.2,.1);scratch.add(mold(({tube,put})=>{tube(['#8a3a9a','#ffa0c8'],[[0,0,0],[.5,.2,.1],[.62,.8,.1],[.35,1.25,.1],[.08,1.32,.12]],.09,18,10);put('ball',['#ffa0c8','#ffd0e4'],.08,1.32,.12,.095);},{line:.016}));he.add(bodyO,scratch);he.position.set(1.75,.12,5.3);he.rotation.y=.2;
  const bubbles=crowd(shape(({put})=>put('ball',['+#3f8fc8','+#c8f4ff'],0,0,0,.06)),26,true);
  hall.add(dome,room,flame,...glows,card,he,bubbles);env.scene.add(hall);
  const iris=document.createElement('div');iris.className='fdIris';iris.hidden=true;document.body.append(iris);
  const o=new T.Object3D(),pos=new T.Vector3(),rot=new T.Quaternion(),eye=new T.Vector3(),q0=new T.Quaternion(),mid=new T.Vector3(),tmp=new T.Object3D();
  let step='idle',at=0,lean=0,saved=false,fog,fov,ready=true,done=false,T0=0,hp=0;
  const dark=v=>{iris.hidden=v<=0;iris.style.opacity=v;};
  function end(){step='back';at=0;}
  return {root,solid:[{x:ax,z:az,r:1.62},{x:ax+2.6,z:az+.95,r:.2}],
    settle(){done=true;},reset(){step='idle';hall.visible=false;dark(0);lean=0;document.body.classList.remove('fdAway');},
    update(t,dt,{found,x,z,d}){
      let won=false;T0=t;at+=dt;
      stars.rotation.y=t*.05;stars.position.y=.02*Math.sin(t);veil.scale.setScalar(2.7+.15*Math.sin(t*1.3));
      bucket.position.set(.12+.05*Math.sin(t*1.1),1.72,-.15+.05*Math.cos(t*.9));bucket.rotation.z=.08*Math.sin(t*1.1);
      if(d<16&&Math.random()<dt*3)env.bits.add(ax+(Math.random()-.5)*1.4,.95,az+(Math.random()-.5)*1.4,{n:1,colors:['#9fd8ff','#fff0b0'],up:.7,out:.15,g:-.25,life:1.8,size:.045,glow:2});
      const calm=!env.danger()&&!env.st.dead&&!env.trip.state.event;
      if(d>4.4)ready=true;
      if(step==='idle'){lean=ready&&d<3&&calm&&env.still()>.35?lean+dt:0;if(lean>.75){step='dive';at=0;hp=env.st.hp;env.stop();env.sound('dive');ready=false;}}
      const left=step!=='idle'&&(env.st.hp<hp||env.st.dead||step==='hall'&&at>1.6&&env.still()<.05);
      if(step==='dive'){dark(smooth(.55,1.05,at));if(at>1.1){step='hall';at=0;hall.visible=true;env.sound('hall');document.body.classList.add('fdAway');}}
      else if(step==='hall'){dark(1-smooth(.05,.8,at)+smooth(LOOK-.6,LOOK,at));if(at>LOOK||left)end();}
      else if(step==='back'){if(at<=dt*1.5){hall.visible=false;document.body.classList.remove('fdAway');}dark(1-smooth(.1,.8,at));if(at>.9){step='idle';dark(0);if(!found&&!done){won=true;done=true;}}}
      if(step==='hall'){
        // he looks at the empty card, at his plates, at the card
        he.position.y=.12+.06*Math.sin(t*1.7);bodyO.rotation.y=-.35+.35*Math.sin(at*1.1);bodyO.rotation.z=.05*Math.sin(t*1.3);arms.forEach((g,i)=>{g.rotation.z=.09*Math.sin(t*1.5+i*1.3);g.rotation.y+=Math.sin(t+i)*.0008;});scratch.rotation.z=.07*Math.sin(t*9)*Math.max(0,Math.sin(t*1.1));flame.scale.y=1;glows.forEach((g,i)=>{g.scale.setScalar(2.4+.3*Math.sin(t*6+i*2));});
        card.rotation.z=.03*Math.sin(t*2);
        for(let i=0;i<26;i++){const k=(t*.09+i*.137)%1,b=i*2.4;o.position.set(Math.sin(b)*(2+i%5)+.2*Math.sin(t*2+i),k*8,-3+Math.cos(b)*(3+i%6));o.scale.setScalar(.5+(i%4)*.35);o.updateMatrix();bubbles.setMatrixAt(i,o.matrix);}bubbles.instanceMatrix.needsUpdate=true;
      }
      return won;
    },
    frame(cam){
      if(step==='idle')return;pos.copy(cam.position);rot.copy(cam.quaternion);fog=env.scene.fog.density;saved=true;
      if(step==='hall'){
        const k=smooth(0,LOOK,at);eye.set(-1.5+1.2*k,DEEP+3.9-1.05*k,11.6-2.2*k);cam.position.copy(eye);cam.lookAt(.3*(1-k),DEEP+1.75-.25*k,1.2+2.2*k);env.scene.fog.density=.012;
      }else{
        // down into the well, and up again
        const k=step==='dive'?smooth(0,1.05,at)**1.6:1-smooth(0,.85,at);mid.set(ax,1.5,az+.35);cam.position.lerp(mid,k*.93);tmp.position.copy(cam.position);tmp.up.set(0,0,-1);tmp.lookAt(ax,.2,az);q0.copy(cam.quaternion);
        const m=new T.Matrix4().lookAt(cam.position,new T.Vector3(ax,.2,az-.02),new T.Vector3(0,1,0));cam.quaternion.setFromRotationMatrix(m).slerp(q0,1-Math.min(1,k*1.6));
      }
      cam.updateMatrixWorld();
    },
    restore(cam){if(!saved)return;saved=false;cam.position.copy(pos);cam.quaternion.copy(rot);cam.updateMatrixWorld();env.scene.fog.density=fog;}
  };
}
