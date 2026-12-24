// DEMO: what the golden thread puts into the world: the puddles to the gate, the chairs at the first camp, the marks in the grass, and in the end the long
// table in the middle of Applebell Green with everybody on it.
import * as THREE from 'three';
import {chair,dragMarks,longTable,party as bosunParty,stewPot} from './props.js';
import {createTableParty} from './supper.js';
import {bed,flora,ringOf} from './finds/beds.js';
import {MEADOWS} from '../data/valeGround.js';
import {onTable,spoilsOf} from './spoils.js';
export function createScenery(env,zone){
  const {scene,groundY,circles,G}=env,all=new THREE.Group();all.name='demo thread';scene.add(all);
  let quests=null,hero=null,party=null,puddles=null;
  const put=(m,x,z,yaw=0,s=1)=>{m.position.set(x,groundY(x,z)||0,z);m.rotation.y=yaw;m.scale.setScalar(s);all.add(m);return m;};
  const step=()=>{const q=hero?.quests['demo.table'];return q?(q.out||q.step):'none';};
  if(zone==='applebellGreen'){
    // wet footprints and puddles from the middle of the green to the gate. A real trail, before anybody says a word
    const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');let s=9;const r=()=>(s=s*16807%2147483647)/2147483647;
    g.fillStyle='#2f86a8';g.beginPath();for(let i=0;i<=18;i++){const a=i/18*6.283,q=44+Math.sin(a*3)*7+Math.sin(a*5+1)*5;g[i?'lineTo':'moveTo'](64+Math.cos(a)*q,64+Math.sin(a)*q*.86);}g.fill();
    g.globalCompositeOperation='source-atop';let f=g.createLinearGradient(0,10,0,120);f.addColorStop(0,'#bfeef4');f.addColorStop(.45,'#58b4cb');f.addColorStop(1,'#245f8e');g.fillStyle=f;g.fillRect(0,0,128,128);g.fillStyle='#ffffffcc';for(const [x,y,w,h] of [[46,42,20,5],[80,54,9,3],[58,84,24,3]]){g.beginPath();g.ellipse(x,y,w,h,-.2,0,7);g.fill();}
    const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;const geo=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),mat=new THREE.MeshBasicMaterial({map,transparent:true,opacity:.86,depthWrite:false}),n=38;puddles=new THREE.InstancedMesh(geo,mat,n);
    const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();let k=0;for(let i=0;i<n;i++){const t=i/(n-1),big=i%6===0,z=6.6-t*21.6,x=(i%2?.34:-.34)+Math.sin(t*9)*.9+(big?(r()-.5)*2:0),w=big?.75+r()*.6:.24;e.set(0,big?r()*6:0,0);m.compose(new THREE.Vector3(x,(groundY(x,z)||0)+.055,z),q.setFromEuler(e),new THREE.Vector3(w,1,big?w*.8:.42));puddles.setMatrixAt(k++,m);}
    puddles.renderOrder=1;puddles.userData.painted=true;all.add(puddles);
  }
  if(zone==='bellwake'){
    const colors=['#e2574c','#2f8f96','#e8b84a'];[[-7.4,81.2,1],[-3,81,-1],[-5.4,86.2,3],[-8.2,84.6,2],[-1.9,84.4,-2.2]].forEach(([x,z,a],i)=>{const m=put(chair(colors[i%3]),x,z,a,1.12);if(i===3){m.rotation.z=1.45;m.position.y=.3;}});put(stewPot(),-4.2,82.6,.4,1.15);
    const marks=dragMarks([[-3.4,83.8],[1.5,86.2],[7,86],[11.5,82],[14.4,79.4],[17.6,76.6]]);all.add(marks);put(chair('#e8b84a'),7.9,87.6,1.9,1.1).rotation.x=-1.35;
    // Saffron Mill: the Bosun's party
    // LOOKS: the ground they have danced on since spring, the light of the fire on it, confetti, and flowers around the edge. Painted flat: it hides no warning
    {const H={...MEADOWS.honey},floor=bed([0,5.4],[12.2,8.4],H,({sand,light,petals})=>{sand(0,5.2,9,5.6);light(3.6,3,4.6,'#ffb45a');light(-4.5,7,4,'#ffd98a');light(0,-1,5,'#ffcf7a');
        petals(0,5.2,9.2,5.8,230,['#ff6f5a','#fff1d6','#4fc0b8','#ffd05a','#ff9ac0']);},null);floor.position.y=.026;
      const edge=flora([...ringOf(0,5.6,13.4,8.9,.5,1.35,9,['honey','sun'],.3),...ringOf(0,5.6,13.4,8.9,-1.35,-.5,9,['honey','sun'],.3),...ringOf(0,5.6,13.6,8.6,1.45,2.3,7,['honey','sun','rose'],.6),...ringOf(0,5.6,13.6,8.6,-2.3,-1.45,7,['honey','sun','rose'],.6)]);
      const g=new THREE.Group();g.add(floor,edge);put(g,86,48.6);}
    put(bosunParty(),86,48.6);for(const [x,z,r] of [[-8,0,.5],[-1.9,-4.2,.6],[1.9,-4.2,.6],[0,-4.2,.7],[-5.8,-2.2,.8],[6.3,-2,.8],[3.6,2.6,1],[-9.6,-2.9,.35],[-7.4,-3.4,.25],[7.4,-3.4,.25]])circles.push({x:86+x,z:48.6+z,r});
  }
  // THE KEEP: when the Captain has fallen, the table he sent for stands in his yard, and his crew sits down. One chair is empty
  let shown=0;const CREW=[['drownedSailor',1],['drownedSailor',1],['rattlingSkeleton',1],['drownedSailor',1],['drownedGunner',1],['drownedSailor',1]];
  return {
    meet(h,q){hero=h;quests=q;party?.dispose();party=zone==='applebellGreen'?createTableParty(env,all,h,longTable,chair):zone==='drownedKeep'?createTableParty(env,all,h,longTable,chair,{at:[-1,-12.6],guests:CREW}):null;shown=0;this.look();},
    look(){if(puddles)puddles.visible=!['done','home'].includes(step());if(zone!=='drownedKeep'){const on=['home','done'].includes(step());party?.show(on);if(on&&party&&!party.laid){party.laid=true;onTable(party.group,hero);}}},
    spoils:()=>spoilsOf(hero),
    hear(e){if(e.type==='step'||e.type==='end')this.look();},
    update(dt){
      if(zone==='drownedKeep'&&party){const won=G.bossBeaten&&!G.boss;if(!won){shown=0;party.show(false);}else if((shown+=dt)>2.4&&!party.on){party.show(true);env.sfx('reveal5');for(const x of [-4.5,-1.5,1.5,4.5])env.poof(x,-12.6,1.6);const p=env.player.position;if(Math.abs(p.x)<7&&Math.abs(p.z+12.6)<2.4)p.z=-9.2;}}
      party?.update(dt);}
  };
}
