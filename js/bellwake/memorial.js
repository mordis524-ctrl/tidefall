import {paint as p} from '../zones/bellwake.js';
import {sculpture} from './carve.js';

// The standing stone of a beaten world boss: a carved slab on a round step, wreathed in flowers, with a gem in the
// boss's own color that turns above it. Stand by it to call the boss back (js/boss/valeGiants.js).
export function memorial({color}){
  const root=sculpture((o,line,lamp,r)=>{
    for(const [y,w,h,c] of [[.1,1.75,.2,p.stone],[.25,1.5,.14,p.gold],[.38,1.32,.18,p.slate]])o('rod',c,0,y,0,w,h,w);
    o('box',p.stone,0,1.38,0,1.5,1.9,.46);o('box',p.slate,0,1.4,.05,1.28,1.72,.42);
    o('cap',p.stone,0,2.55,0,.98,.5,.4);o('cap',p.gold,0,2.68,0,.72,.42,.34);
    for(const u of [-1,1]){o('box',p.gold,u*.7,1.4,.1,.1,1.86,.4);lamp(u*1.28,.98,.42,.8);}
    // carved sign: a circle, a crossed line and three claw marks
    o('hoop',p.sun,0,1.72,.29,.36,.36,.3);
    for(let i=-1;i<=1;i++)o('box','+'+color,i*.17,1.05,.29,.07,.5-.1*Math.abs(i),.05,0,0,-.22);
    for(let i=0;i<26;i++){
      const a=i*2.4,d=1.25+r()*.5;
      o('puff',i%3?p.moss:p.reed,Math.sin(a)*d,.32,Math.cos(a)*d,.24,.17,.24);
      if(i%2)o('bud',[p.rose,p.light,p.violet][i%3],Math.sin(a)*d,.5,Math.cos(a)*d,.13);
    }
  });
  const gem=sculpture(o=>{
    o('gem','+'+color,0,0,0,.24,.5,.24);
    for(let i=0;i<5;i++)o('gem','+'+p.sun,.52*Math.sin(i*1.257),0,.52*Math.cos(i*1.257),.06,.13,.06);
  });
  gem.position.y=3.35;root.add(gem);
  return {root,update(t){gem.rotation.y=t*.9;gem.position.y=3.35+.12*Math.sin(t*1.7);}};
}
