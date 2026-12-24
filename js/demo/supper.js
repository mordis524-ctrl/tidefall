// DEMO: supper. After the Captain the long table stands on the green again, with lamps, food, neighbors and wet sailors on the benches.
import * as THREE from 'three';
import {createPeople,settle} from '../land/people.js';
import {MODELS,needModel,spawnModel} from '../models.js';
export const TABLE=[0,3];
const SEAT=.5;
export function createTableParty(env,root,hero,longTable,chair,{at=TABLE,guests:LIST=null,solid=true}={}){
  const {scene,circles,groundY}=env,g=new THREE.Group();g.visible=false;g.position.set(at[0],groundY(...at)||0,at[1]);root.add(g);let built=false,wall=[],on=false,t=0;const guests=[];
  const GUESTS=LIST||[['drownedSailor',-1],['heroF',1],['drownedSailor',1],['heroM',-1],['drownedSailor',-1],['heroM',1],['heroMRobe',-1],['drownedSailor',1],['heroFRobe',-1],['drownedSailor',1],['drownedSailor',-1]];
  function build(){built=true;g.add(longTable({length:12,seats:7}));let i=0;for(const side of [-1,1])for(let k=0;k<7;k++){const x=(k-3)*10.8/6,c=chair(['#e2574c','#2f8f96','#e8b84a'][(k+i)%3]);c.position.set(x,0,side*1.28);c.rotation.y=side>0?Math.PI:0;c.scale.setScalar(1.05);g.add(c);const who=GUESTS[(k*2+(side>0))%GUESTS.length];if(!(side>0&&k===3)&&!(side<0&&k===6))guests.push({key:who[0],x,z:side*1.28,yaw:side>0?Math.PI:0,n:i++,mdl:null});}
    for(const e of guests)needModel(e.key);}
  return {
    get on(){return on;},group:g,
    show(v){if(v===on)return;on=v;if(v&&!built)build();g.visible=v;for(const c of wall){const i=circles.indexOf(c);if(i>=0)circles.splice(i,1);}wall=[];if(v&&solid)for(let x=-6;x<=6;x+=.8)wall.push({x:at[0]+x,z:at[1],r:1.5});circles.push(...wall);},
    get spot(){return [at[0],at[1]+2.6];},
    update(dt){if(!on)return;t+=dt;for(const e of guests){if(!e.mdl){if(!MODELS[e.key]?.ready)continue;const m=spawnModel(e.key);if(!m)continue;e.mdl=m;e.root=new THREE.Group();e.skin=new THREE.Group();e.skin.add(m.body);e.root.add(e.skin);e.root.position.set(e.x,0,e.z);e.root.rotation.y=e.yaw;e.s=/hero/.test(e.key)?1.08:1;e.seat=/hero/.test(e.key)?.8:SEAT;e.skin.scale.setScalar(e.s);g.add(e.root);for(const a of new Set(Object.values(m.acts)))a.stop();const a=m.acts.idle;if(a){a.play();a.time=e.n*.7;}}
      e.mdl.mixer?.update(dt*(.8+.1*(e.n%4)));settle(e.mdl.body,e.root,'sit',1,e.seat,e.s);e.root.rotation.y=e.yaw+.22*Math.sin(t*.5+e.n*2.1);e.root.position.y=Math.max(0,Math.sin(t*3.1+e.n*1.7)-.93)*.7;}},
    dispose(){this.show(false);root.remove(g);}
  };
}
