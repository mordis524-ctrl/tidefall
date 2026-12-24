import * as T from 'three';
import {toonOf,outline} from '../core.js';
import {createPuppet} from '../looks/puppet.js';
import {RESIDENTS} from '../data/twicewelcome.js';
import {paint as p} from '../zones/bellwake.js';
import {carve} from './carve.js';

const silk=toonOf(new T.MeshStandardMaterial({vertexColors:true}));
const shade=new T.MeshBasicMaterial({color:p.shadow,transparent:true,opacity:.38,depthWrite:false});
const foot=new T.CircleGeometry(.63,32).rotateX(-Math.PI/2);

// Attach the silhouettes in upright character space, then let the idle clip carry them.
function hat(job,color){
  return new T.Mesh(carve((o,line)=>{
    if(job==='baker'){
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        o('puff',i<4?p.paper:p.light,.166*Math.sin(a),.21,.166*Math.cos(a),.196,.188,.196);
      }
      o('puff',p.light,0,.27,0,.234,.172,.234);
      for(let i=-1;i<=1;i++){
        const a=i*.85;
        o('gem',p.gold,.077*Math.sin(a),.438,.066*Math.cos(a),.025,.017,.061,0,a);
      }
      o('rod',p.chalk,0,.052,0,.262,.19,.262);
      o('rod',color,0,.02,0,.274,.068,.274);
      o('bud','+'+p.sun,.16,.025,.22,.052);
    }else if(job==='cobbler'){
      o('puff',p.roof,.03,.07,-.045,.35,.19,.34);
      o('puff',color,.045,.11,-.04,.32,.153,.311);
      o('rod',p.bark,0,0,0,.284,.084,.284);
      o('puff',p.grain,0,-.018,.22,.276,.038,.204);
      for(let i=-3;i<=3;i++)o('box',p.dust,.059*i,.008,.285-.007*i*i,.032,.018,.019);
      line(p.gold,[-.24,.01,0],[-.44,.42,-.12],.018);
      o('gem',p.rose,-.36,.28,-.07,.09,.239,.042,-.18,0,.46);
    }else{
      // A crescent with two tiny bells, repeated on the keeper's circlet.
      o('rod',p.gold,0,.02,0,.295,.061,.295);
      for(const side of [-1,1]){
        o('gem',color,side*.216,.148,0,.114,.286,.1,0,0,-side*.52);
        o('cap',p.sun,side*.34,.01,.035,.103,.173,.103);
        o('bud','+'+p.glow,side*.34,-.084,.035,.056);
      }
      o('gem','+'+p.aqua,0,.107,.255,.088,.161,.072);
    }
  }),silk);
}

// SPEED: everybody's body and paint once, for the loading screen (js/game/warmFight.js). They used to be built when you first walked up to them
let sample=null;
const samples=()=>sample??=Object.values(RESIDENTS).map(look=>createPuppet({...look,weapon:null}));
export const residentsWaiting=()=>{for(const a of samples())if(!a.ready)a.update(0);return samples().some(a=>!a.ready);};
export const warmResidents=()=>samples().map(a=>a.root);

export function resident({job,name,color}){
  const look=RESIDENTS[job],actor=createPuppet({...look,weapon:null}),root=actor.root;
  root.name=name;root.scale.setScalar(look.scale);
  const shadow=new T.Mesh(foot,shade);shadow.position.y=.082;root.add(shadow);
  let dressed=false;
  return {root,update(dt){
    actor.update(dt);
    if(!actor.ready||dressed)return;
    dressed=true;
    const head=root.getObjectByName('mixamorigHead');
    if(!head)return;
    const piece=hat(job,color);
    outline(piece,.014);root.add(piece);
    piece.position.copy(root.worldToLocal(head.getWorldPosition(new T.Vector3())));
    piece.position.y+=job==='keeper'?.232:.245;
    head.attach(piece);
  }};
}
