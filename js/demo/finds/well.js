// DEMO: a well with stars in it. Lean over and look for a while, and you see a place that is a long way down: a hall under the sea, where a
// steward with eight arms is laying a very long table. (The room stands far below the land, drawn once behind the loading screen.)
import * as T from 'three';
import {mold,shadeUnder,pool,board,smooth} from './tools.js';
import {makeHall} from './hall.js';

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
  const far=makeHall(),hall=far.root;hall.position.set(0,DEEP,0);hall.visible=false;env.scene.add(hall);
  const iris=document.createElement('div');iris.className='fdIris';iris.hidden=true;document.body.append(iris);
  const pos=new T.Vector3(),rot=new T.Quaternion(),eye=new T.Vector3(),q0=new T.Quaternion(),mid=new T.Vector3(),tmp=new T.Object3D(),tint=new T.Color();
  let step='idle',at=0,lean=0,saved=false,fog,ready=true,done=false,hp=0;
  const dark=v=>{iris.hidden=v<=0;iris.style.opacity=v;};
  function end(){step='back';at=0;}
  return {root,solid:[{x:ax,z:az,r:1.62},{x:ax+2.6,z:az+.95,r:.2}],
    settle(){done=true;},reset(){step='idle';hall.visible=false;dark(0);lean=0;document.body.classList.remove('fdAway');},
    update(t,dt,{found,x,z,d}){
      let won=false;at+=dt;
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
      if(step==='hall')far.update(t,at);
      return won;
    },
    frame(cam){
      if(step==='idle')return;pos.copy(cam.position);rot.copy(cam.quaternion);fog=env.scene.fog.density;tint.copy(env.scene.fog.color);saved=true;
      if(step==='hall'){
        const k=smooth(0,LOOK,at);eye.set(-1.5+1.2*k,DEEP+3.9-1.05*k,11.6-2.2*k);cam.position.copy(eye);cam.lookAt(.3*(1-k),DEEP+1.75-.25*k,1.2+2.2*k);env.scene.fog.density=.026;env.scene.fog.color.set('#2f7d98');
      }else{
        // down into the well, and up again
        const k=step==='dive'?smooth(0,1.05,at)**1.6:1-smooth(0,.85,at);mid.set(ax,1.5,az+.35);cam.position.lerp(mid,k*.93);tmp.position.copy(cam.position);tmp.up.set(0,0,-1);tmp.lookAt(ax,.2,az);q0.copy(cam.quaternion);
        const m=new T.Matrix4().lookAt(cam.position,new T.Vector3(ax,.2,az-.02),new T.Vector3(0,1,0));cam.quaternion.setFromRotationMatrix(m).slerp(q0,1-Math.min(1,k*1.6));
      }
      cam.updateMatrixWorld();
    },
    restore(cam){if(!saved)return;saved=false;cam.position.copy(pos);cam.quaternion.copy(rot);cam.updateMatrixWorld();env.scene.fog.density=fog;env.scene.fog.color.copy(tint);}
  };
}
