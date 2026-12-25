import {DOORS,lit} from '../data/bellwakeDoors.js';
import {NEW} from '../data/newLooks.js';
import {doorLook} from './doorLooks.js';

// Discover at the foot of the lighthouse. Only the opening itself starts a run.
// Latch a failed save until the player steps back out, so we never spam storage.
export function doorways({hero,player,st,enter,save,toast,sfx,scene,circles}){
  const gates=DOORS.map(d=>{
    const [x,z]=d.at,look=doorLook(d);
    scene.add(look.root);
    for(const side of [-1,1])circles.push({x:x+side*3.15,z,r:1.08});
    circles.push({x:x-5,z:z+1.65,r:.83});
    return {d,look,blocked:false,held:false,wall:null};
  });
  // SMALL FIXES: the Keep's door in the demo is really shut until the story opens it (js/demo/index.js, allows)
  const shutNow=d=>{if(!NEW.smallFixes||!NEW.demo||d.id!=='drownedKeep')return false;const s=globalThis.tfDemo?.();return !!s?.allows&&!s.allows(d.id);};
  function hold(gate){
    const no=shutNow(gate.d);if(no===gate.held)return no;gate.held=no;gate.blocked=false;gate.look.shut(no);
    if(no){gate.wall??=[-1.3,0,1.3].map(a=>({x:gate.d.at[0]+a,z:gate.d.at[1]+.35,r:.72}));circles.push(...gate.wall);}else for(const c of gate.wall||[]){const i=circles.indexOf(c);if(i>=0)circles.splice(i,1);}
    return no;
  }
  function poll(){
    const h=hero();
    if(!h||st.dead||st.jump)return;
    for(const gate of gates){
      const {d,look}=gate,dx=player.position.x-d.at[0],dz=player.position.z-d.at[1];
      if(hold(gate)){if(dx*dx+dz*dz>30)gate.blocked=false;else if(Math.abs(dx)<2.6&&dz>-1&&dz<2.4&&!gate.blocked){gate.blocked=true;toast(globalThis.tfDemo?.().why(d.id)||'');}continue;}
      if(dx*dx+dz*dz>49){gate.blocked=false;continue;}
      const inside=Math.abs(dx)<1.82&&Math.abs(dz)<1.24;
      if(NEW.demo&&d.id!=='drownedKeep'){if(dx*dx+dz*dz<16&&!gate.blocked){gate.blocked=true;toast(globalThis.tfDemo?.().why(d.id)||'');}continue;}   // DEMO: these doors lead out of it, and say so
      if(gate.blocked){
        if(!inside&&lit(h,d.id))gate.blocked=false;
        continue;
      }
      if(!lit(h,d.id)){
        h.doorLights??={};
        h.doorLights[d.id]=true;
        if(!save()){
          delete h.doorLights[d.id];gate.blocked=true;
          toast('Could not save the waypoint. Step away and try again.');continue;
        }
        look.ignite();sfx('reveal3');toast(d.name+(d.open?' lit':' lit · Now reachable from town'));
      }
      if(inside)gate.blocked=!enter(d.id);
    }
  }
  function update(t,all=false){   // DEMO: all = seen from the high place
    const {x,z}=player.position;
    for(const {d,look} of gates){
      const dx=x-d.at[0],dz=z-d.at[1];
      look.root.visible=all||dx*dx+dz*dz<45*45;
      if(look.root.visible)look.update(t,lit(hero(),d.id)&&!gates.find(g=>g.look===look).held,dx,dz);
    }
  }
  return {poll,update};
}
