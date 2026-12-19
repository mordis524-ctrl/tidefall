import { put } from './pieces.js';

export const TIDE_KIT={
  reefGarden(ctx,{x,z}){
    const y=ctx.heightAt(x,z);
    for(let i=0;i<13;i++){
      const a=i*2.4,r=.28+i*.06,u=x+r*Math.cos(a),v=z+.46*r*Math.sin(a);
      const h=.23+i%4*.11;
      put(ctx,'lump',i%2?'#465477':'#387982',u,y+.03,v,.31,.14,.25);
      put(ctx,'shard',i%2?'#35c9bb':'#ed6c81',u,y+.04,v,.12,h,.11,'stone',a,.34);
      put(ctx,'ball',i%2?'#83ffff':'#ffc884',u,y+h,v,.073,.09,.073,'light');
    }
    put(ctx,'halo','#178886',x,y+.16,z,4,2,1,'halo',0,0,-Math.PI/2);
  },
  watchSpire(ctx,{x,z,height=8}){
    const base=ctx.heightAt(x,z),top=base+height;
    for(let i=0;i<9;i++){
      const a=i*2.4,h=height*(.28+i%3*.09);
      put(ctx,'pillar',i%2?'#34416b':'#535980',x+Math.sin(a)*2,base+h/2-.4,z+Math.cos(a)*2,1.24,h+1,1.24);
    }
    put(ctx,'pillar','#82768b',x,base+height/2,z,1.74,height,1.74,'edged');
    for(const h of [-2.1,0,1.52])put(ctx,'pillar','#42365b',x,top+h,z,1.93,.38,1.93);
    put(ctx,'pillar','#ffba55',x,top+.75,z,1.24,1.35,1.24,'light');
    for(let i=0;i<8;i++)put(ctx,'block','#403453',x+1.3*Math.cos(i*.785),top+.75,z+1.3*Math.sin(i*.785),.17,1.5,.17);
    put(ctx,'cone','#238996',x,top+3,z,2.19,3,2.19,'edged');
    put(ctx,'halo','#ff9034',x,top+.8,z+1.4,6,5,1,'halo');
    ctx.circles.push({x,z,r:3});
  }
};
