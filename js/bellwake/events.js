import {posts,dist,camps,den,mouth,fields} from '../zones/bellwake.js';

export const encounters={
  sunskip:{name:'Sunskip',time:24,catches:3,gift:{gold:[45,65],stones:2}},
  squall:{name:'Bell squall',time:46,warning:3.5,radius:13,
    waves:[['sailor','crab'],['skeleton','sailor','archer']],gift:{gold:[70,95],stones:2,potions:2}}
};

// Choose short flights in open country. Never send a level-one player into a camp,
// through the vault door, off the beach or into Orison's arena.
function destination(x,z,angle){
  for(let i=0;i<14;i++){
    const a=angle+i*2.4,u=x+6.2*Math.sin(a),v=z+5.1*Math.cos(a);
    if(Math.hypot(u,v)>123||dist(u,v,den)<42||dist(u,v,mouth)<10)continue;
    if(camps.some(c=>Math.hypot(c.x-u,c.z-v)<fields.campWake+2))continue;
    return [u,v];
  }
}
export function happenings(env,s){
  const {player,enemies,sfx,spawn,banner,toast,reward}=env;
  const calm=()=>!enemies.some(e=>!e.dead);
  let next,kind,rest;
  function reset(){
    next=23;kind='sunskip';rest=0;s.event=null;
  }
  reset();
  function end(won){
    const e=s.event,k=encounters[e.kind];
    if(won){
      reward(k.gift,e.x,e.z);sfx('reveal5');
      banner(e.kind==='sunskip'?'Sunskip shares the sky':'The bell holds');
    }else{
      for(const foe of e.pack||[])if(!foe.dead)foe.dead=.001;
      if(!s.active&&!s.won)toast(e.kind==='sunskip'?'Sunskip slips away':'The squall passes');
    }
    s.event=null;next=s.time+37;rest=s.time+8;
    kind=e.kind==='sunskip'?'squall':'sunskip';
  }
  function fly(e,x,z,angle){
    const dest=destination(x,z,angle);
    if(!dest)return false;
    e.from=[x,z];e.dest=dest;e.takeoff=s.time;return true;
  }
  function chase(e,x,z){
    const u=Math.min(1,(s.time-e.takeoff)/1.85),f=u*u*(3-2*u);
    e.x=e.from[0]+(e.dest[0]-e.from[0])*f;
    e.z=e.from[1]+(e.dest[1]-e.from[1])*f;
    if(u<.68||Math.hypot(x-e.x,z-e.z)>2.05)return;
    e.count++;sfx('coin');
    if(e.count===encounters.sunskip.catches)return end(true);
    if(!fly(e,e.x,e.z,s.time+e.count*2.4))return end(false);
  }
  function defend(e,x,z){
    const spec=encounters.squall;
    if(Math.hypot(x-e.x,z-e.z)>spec.radius)return end(false);
    if(e.pack){
      if(e.pack.some(foe=>!foe.dead))return;
      if(e.wave===spec.waves.length)return end(true);
      e.pack=null;e.arrival=s.time+2.4;sfx('telegraph');
    }
    if(s.time<e.arrival)return;
    e.pack=spec.waves[e.wave].map((id,i)=>{
      const [a,b]=e.gates[e.wave];
      return spawn(id,a+(i-1)*1.65,b+i%2,2,false);
    });
    e.wave++;
  }
  function update(){
    const {x,z}=player.position,e=s.event;
    if(e){
      if(s.won||s.active||s.cave||s.crossing||s.time>=e.end)return end(false);
      if(e.kind==='squall')return defend(e,x,z);
      if(!calm()||Math.hypot(x-e.x,z-e.z)>20)return end(false);
      return chase(e,x,z);
    }
    if(s.time<next||s.shower||s.active||s.won||s.cave||s.crossing||s.busy||
      dist(x,z,den)<42||!calm())return;
    if(kind==='sunskip'){
      if(Math.hypot(x,z)>120||s.near>=0)return;
      const ray={kind,x,z,end:s.time+encounters.sunskip.time,count:0};
      if(!fly(ray,x,z,s.time))return;
      s.event=ray;banner('A golden sky ray!');toast('Run beneath Sunskip three times');sfx('sparkles');
    }else{
      if(s.near<1||s.near===6)return;
      const [a,b]=posts[s.near],spec=encounters.squall;
      s.event={kind,x:a,z:b,end:s.time+spec.time,arrival:s.time+spec.warning,wave:0,
        gates:[[a-6,b+2],[a+6,b+2]]};
      banner('Bell squall');toast('Stay by the bell and repel both waves');sfx('telegraph');
    }
  }
  return {update,reset,rainReady:()=>!s.event&&s.time>=rest};
}
