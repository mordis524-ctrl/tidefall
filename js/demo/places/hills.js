// DEMO: real heights in one corner of the Vale, and in the cave that lies south of it. The rules stay flat; js/land/lift.js (made for the Redmoon Coast) raises everybody
// while a frame is drawn. Everywhere but on Lookout Hill the ground is 0, and the lift sleeps while nobody is near it.
import {createLift} from '../../land/lift.js';
import {renderer} from '../../core.js';
import {HIGH_BOX,highAt} from '../../data/demo/high.js';
import {CAVE_BOX,caveFloor} from '../../data/demo/cave.js';

export function createHills({scene,player,st}){
  const [x0,z0,x1]=HIGH_BOX,z1=CAVE_BOX[3],nx=x1-x0+1,nz=z1-z0+1,raw=new Float32Array(nx*nz),ground=new Float32Array(nx*nz);
  for(let j=0,k=0;j<nz;j++)for(let i=0;i<nx;i++,k++){const deep=z0+j>=CAVE_BOX[1];raw[k]=deep?caveFloor(x0+i,z0+j)[1]:highAt(x0+i,z0+j);ground[k]=deep?raw[k]:Math.max(0,raw[k]);}
  // one meter apart, and the same numbers the hill is modeled from: feet never sink in
  function groundAt(x,z){
    const u=x-x0,v=z-z0;if(!(u>0&&v>0&&u<nx-1&&v<nz-1))return 0;
    const i=u|0,j=v|0,f=u-i,g=v-j,k=j*nx+i;
    return (ground[k]*(1-f)+ground[k+1]*f)*(1-g)+(ground[k+nx]*(1-f)+ground[k+nx+1]*f)*g;
  }
  const follow=()=>{const me={x:0,z:0,h:null,under:false,bridge:null};me.to=(x,z)=>{me.x=x;me.z=z;me.h=groundAt(x,z);return me;};return me;};
  const H={x0,z0,nx,nz,step:1,ground,raw,bridges:[],groundAt,heightAt:groundAt,deckAt:()=>null,bridgeAt:()=>null,follow};
  const plain=[scene.onBeforeRender,scene.onAfterRender],lift=createLift({renderer,scene,heights:H,player,st}),lifted=[scene.onBeforeRender,scene.onAfterRender];
  let awake=false;
  // The Vale's painted squares are flat, also the ones under the hill: they go down as a whole.
  const moved=[];
  scene.onBeforeRender=function(...a){
    if(!awake)return plain[0].apply(this,a);
    while(moved.length)moved.pop()[13]+=lowered;
    lifted[0].apply(this,a);lowered=lift.base;
    for(const g of scene.children)if(g.userData.flat)for(const m of g.children){m.matrixWorld.elements[13]-=lowered;moved.push(m.matrixWorld.elements);}
  };
  scene.onAfterRender=function(...a){
    if(!awake)return plain[1].apply(this,a);
    while(moved.length)moved.pop()[13]+=lowered;lifted[1].apply(this,a);
  };
  let lowered=0;
  return {H,lift,
    update(dt){
      const {x,z}=player.position;
      awake=x>x0-34&&x<x1+34&&z>z0-34&&z<z1+34;lift.update(dt);return awake;
    },
    get awake(){return awake;},
    // the Vale decides by itself which trees are in the picture, and it thinks the ground is at 0
    cull(camera,on){if(awake)camera.position.y+=on?lift.base:-lift.base;}
  };
}
