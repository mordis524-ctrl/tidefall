// GRAPHICS: compass mosaics scale with the floor, not a list of room positions.
// One instance batch per shape. No colliders, lights or gameplay random draws.
import { part } from './pieces.js';
import { mulberry32 } from '../core.js';

export function shoreDetails(ctx,bank,rooms) {
  const {inlay:p,verge:v}=ctx.look;
  const rand=mulberry32(779);
  if(p) for(const room of rooms) {
    const [x,z]=room.c, radius=Math.min(room.rx,room.rz)*.38;
    const tile=(key,c,x,z,w,d,yaw=0,y=.035)=>part(ctx,'inlay',key,c,x,y,z,w,.012,d,'stone',yaw);
    // Faceted eight-point rose and an interrupted double rim of tesserae.
    for(let j=0;j<48;j++) {
      const a=j*Math.PI/24, u=Math.sin(a), w=Math.cos(a);
      if(j%6) tile('block',j%6===3?p.accent:p.main,x+radius*u,z+radius*w,.106*radius,.055,a);
      else {
        tile('point',p.accent,x+radius*u,z+radius*w,.095,.19,a,.045);
        const r=radius*(j%12?.24:.37);
        tile('point',p.main,x+r*u,z+r*w,.26,r,a);
        tile('point',p.accent,x+r*u,z+r*w,.15,r*.9,a,.049);
      }
      tile('block',p.main,x+radius*.88*u,z+radius*.88*w,.116*radius,.035,a);
    }
    tile('disc',p.main,x,z,.41,.41,0,.05);
    tile('disc',p.accent,x,z,.29,.29,0,.066);
    tile('disc',p.glow,x,z,.19,.19,0,.079);
  }
  for(const b of bank) {
    if(rand()>.44) continue;
    const x=b.mx-b.nx*.33, z=b.mz-b.nz*.33;
    const yaw=Math.atan2(b.nx,b.nz);
    for(let j=0;j<8;j++) {
      const a=rand()*6.28, r=rand()*.52;
      const u=x+r*Math.cos(a), w=z+r*Math.sin(a);
      part(ctx,'leaves','point',j%3?v.main:v.accent,u,.15,w,.09,.11+rand()*.18,.09,'stone',yaw+a,.45+rand());
      if(j%4===0) {
        for(let k=0;k<5;k++) {
          const t=k*1.257;
          part(ctx,'flowers','lump',v.glow,u+.085*Math.sin(t),.29,w+.085*Math.cos(t),.058,.05,.088,'stone',t);
        }
        part(ctx,'flowers','ball',p?.accent||v.accent,u,.32,w,.065,.055,.065,'light');
      }
    }
  }
}
