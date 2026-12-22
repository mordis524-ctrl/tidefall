// Decorations on existing supports. Both use the normal kit batches and add no footprints.
import * as T from 'three';
import { RELICS as C } from '../data/keepLooks.js';
import { part } from './pieces.js';

// The old ferry helm leans back towards the player camera. Its spokes, handles and
// brass inlay all share the same tilted plane.
export function pierHelm(ctx,x,y,z) {
  const tilt=-.56, c=Math.cos(tilt), s=Math.sin(tilt);
  const place=(key,color,u,v,d,w,h,b,roll=0,finish='stone')=>
    part(ctx,'helm',key,color,x+u,y+v*c-d*s,z+v*s+d*c,w,h,b,finish,0,roll,tilt);
  part(ctx,'helm','pillar',C.rim,x,y-.63,z-.28,.21,1.24,.21,'stone');
  place('ring',C.rim,0,0,0,1,1,1.65);
  place('ring',C.oak,0,0,.07,.94,.94,1.2);
  place('ring',C.brass,0,0,.16,.94,.94,.36);
  for(let i=0;i<8;i++) {
    const a=(i+.5)*Math.PI/4, u=Math.sin(a), v=Math.cos(a);
    place('block',C.spokes,u*.63,v*.63,0,.115,1.18,.14,-a);
    place('lump',C.brass,u*.94,v*.94,.13,.115,.115,.08);
    place('lump',C.oak,u*1.25,v*1.25,0,.108,.22,.105,-a);
    place('lump',C.brassLight,u*1.39,v*1.39,0,.09,.09,.09);
  }
  place('ball',C.rim,0,0,.03,.38,.38,.2);
  place('ring',C.brass,0,0,.2,.29,.29,.65);
  place('point',C.turquoise,0,0,.26,.2,.2,.13,0,'light');
  place('halo',C.aura,0,0,.41,1.8,1.8,1,0,'halo');
}

// A pair of fluted valves, each rib radiating from the hinge at the back.
export function courtPearl(ctx,x,y,z) {
  const draw=(key,color,u,v,d,w,h,b,roll=0,pitch=0,finish='stone')=>
    part(ctx,'shell',key,color,x+u,y+v,z+d,w,h,b,finish,0,roll,pitch);
  for(let i=-5;i<=5;i++) {
    const a=i*.197, u=Math.sin(a), v=Math.cos(a), length=1.98-.042*Math.abs(i);
    const rib=(color,size,depth,offset)=>draw('lump',color,u*length*.5,v*length*.5,-.38+offset,
      size,length*.56,depth,-a,-.17);
    rib(C.shell[0],.33,.24,-.07);
    rib(C.shell[1],.295,.21,.055);
    rib(C.shell[2],.213,.16,.16);
    rib(C.shell[3],.065,.073,.27);
    draw('lump',C.shell[1],u*.88,.05,v*.87-.33,.27,.19,.97,0,-.1,'stone');
  }
  for(let i=-4;i<=4;i++) {
    const a=i*.34;
    draw('lump',C.shell[2],1.27*Math.sin(a),.14,1.12*Math.cos(a)+.06,.31,.21,.3);
    draw('lump',C.shell[3],1.27*Math.sin(a),.27,1.12*Math.cos(a)+.06,.24,.11,.22);
  }
  draw('ball',C.pearlShade,0,.65,.54,.65,.65,.65);
  draw('ball',new T.Color(C.pearl).multiplyScalar(.87),0,.76,.61,.58,.58,.58,0,0,'light');
  draw('ball',new T.Color(C.pearl).multiplyScalar(1.7),-.18,1.23,.9,.115,.105,.11,0,0,'light');
  draw('halo',C.aura,0,.76,1.11,2.8,2.8,1,0,-.76,'halo');
}
