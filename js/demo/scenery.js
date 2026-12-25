// DEMO: what the golden thread puts into the world: the puddles to the gate, the chairs at the first camp, the marks in the grass, and in the end the long
// table in the middle of Applebell Green with everybody on it.
import * as THREE from 'three';
import {chair,dragMarks,longTable,party as bosunParty} from './props.js';
import {campfire,clothTent} from './campfire.js';
import {mold} from './finds/tools.js';
import {createTableParty} from './supper.js';
import {bed,flora,ringOf} from './finds/beds.js';
import {MEADOWS} from '../data/valeGround.js';
import {onTable,spoilsOf} from './spoils.js';
export function createScenery(env,zone){
  const {scene,groundY,circles,G}=env,all=new THREE.Group();all.name='demo thread';scene.add(all);
  const fires=[];let quests=null,hero=null,party=null,puddles=null;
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
    const colors=['#e2574c','#2f8f96','#e8b84a'];
    // THE FIRST CAMP: Hattie's chairs around a fire with her stew over it, her tablecloth for a tent, and the good candlesticks on a crate
    {const F=[-5.9,85.4],H={...MEADOWS.orchard},floor=bed([0,0],[5.2,4],H,({sand,light,petals})=>{sand(.1,.2,3.7,2.8);light(0,0,3.6,'#ffb45a');petals(0,.2,4.4,3.3,70,['#ff9ac0','#fff1d6','#ffd05a']);},null),
      edge=flora([...ringOf(0,.1,5.1,3.9,2.2,4.4,8,['rose','sun'],.35),...ringOf(0,.1,5.2,4,-1.3,-.5,4,['rose','sun'],.3)]),g=new THREE.Group();g.add(floor,edge);put(g,...F);
      const fire=campfire({size:.92,pot:true});put(fire.root,...F,0,.92);fires.push(fire);circles.push({x:F[0],z:F[1],r:.85});
      put(clothTent(),-10.3,82.6,.5,1.12);for(const [x,z] of [[-11.6,83.2],[-10.3,82.6],[-9,81.9]])circles.push({x,z,r:.8});
      // chairs in a loose half circle, all of them turned to the fire; one has had enough
      [[-8.3,86.0],[-7.9,83.9],[-7.3,87.7],[-3.5,86.6],[-3.9,84.0]].forEach(([x,z],i)=>put(chair(colors[i%3]),x,z,Math.atan2(F[0]-x,F[1]-z)+(i%2?.15:-.2),1.12));
      {const m=put(chair(colors[2]),-5.0,88.3,2.6,1.1);m.rotation.z=1.45;m.position.y=.3;}
      put(mold(({put:p,limb,lathe})=>{p('box',['#7a4a30','#c98f5c'],0,.32,0,.86,.6,.66);for(const x of [-.36,.36])p('box','#8f5b38',x,.32,.335,.1,.62,.03);p('box','#e0a870',0,.635,0,.94,.05,.74);
        for(const [x,z,h] of [[-.24,-.05,.42],[.08,.1,.32],[.3,-.12,.5]]){lathe(['#a8691f','#ffdc82'],[[.12,0],[.12,.03],[.035,.06],[.03,h*.5],[.07,h*.56],[.07,h*.62],[0,h*.62]],x,.66,z,1,12);lathe(['#e8c6a0','#fff6e4'],[[.035,0],[.035,.2],[0,.21]],x,.66+h*.6,z,1,10);p('ball','#ffc24a',x,.66+h*.6+.27,z,.03,.06,.03);}
        limb('#c9d6e2',[-.1,.67,.26],[.16,.67,.3],.018);},{line:.016,cast:true}),-3.0,82.2,-.35,1.1);circles.push({x:-3,z:82.2,r:.5});}
    const marks=dragMarks([[-3.4,83.8],[1.5,86.2],[7,86],[11.5,82],[14.4,79.4],[17.6,76.6]]);all.add(marks);put(chair('#e8b84a'),7.9,87.6,1.9,1.1).rotation.x=-1.35;
    // Saffron Mill: the Bosun's party
    // LOOKS: the ground they have danced on since spring, the light of the fire on it, confetti, and flowers around the edge. Painted flat: it hides no warning
    {const H={...MEADOWS.honey},floor=bed([0,5.4],[12.2,8.4],H,({sand,light,petals})=>{sand(0,5.2,9,5.6);light(3.6,3,4.6,'#ffb45a');light(-4.5,7,4,'#ffd98a');light(0,-1,5,'#ffcf7a');
        petals(0,5.2,9.2,5.8,230,['#ff6f5a','#fff1d6','#4fc0b8','#ffd05a','#ff9ac0']);},null);
      const edge=flora([...ringOf(0,5.6,13.4,8.9,.5,1.35,9,['honey','sun'],.3),...ringOf(0,5.6,13.4,8.9,-1.35,-.5,9,['honey','sun'],.3),...ringOf(0,5.6,13.6,8.6,1.45,2.3,7,['honey','sun','rose'],.6),...ringOf(0,5.6,13.6,8.6,-2.3,-1.45,7,['honey','sun','rose'],.6)]);
      const g=new THREE.Group();g.add(floor,edge);put(g,86,48.6);}
    put(bosunParty(),86,48.6);{const fire=campfire({size:1.28,seed:5});put(fire.root,89.6,51.2,0,1.28);fires.push(fire);}for(const [x,z,r] of [[-8,0,.5],[-1.9,-4.2,.6],[1.9,-4.2,.6],[0,-4.2,.7],[-5.8,-2.2,.8],[6.3,-2,.8],[3.6,2.6,1],[-9.6,-2.9,.35],[-7.4,-3.4,.25],[7.4,-3.4,.25]])circles.push({x:86+x,z:48.6+z,r});
  }
  // THE KEEP: when the Captain has fallen, the table he sent for stands in his yard, and his crew sits down. One chair is empty
  const MAP=env.ZONE.map,SUPPER=MAP?[-9.4,9.2]:[-1,-12.6];   // the new Keep: his yard has a way out where the table used to stand
  let shown=0;const CREW=[['drownedSailor',1],['drownedSailor',1],['rattlingSkeleton',1],['drownedSailor',1],['drownedGunner',1],['drownedSailor',1]];
  return {
    meet(h,q){hero=h;quests=q;party?.dispose();party=zone==='applebellGreen'?createTableParty(env,all,h,longTable,chair):zone==='drownedKeep'?createTableParty(env,all,h,longTable,chair,{at:SUPPER,guests:CREW}):null;shown=0;this.look();},
    look(){if(puddles)puddles.visible=!['done','home'].includes(step());if(zone!=='drownedKeep'){const on=['home','done'].includes(step());party?.show(on);if(on&&party&&!party.laid){party.laid=true;onTable(party.group,hero);}}},
    spoils:()=>spoilsOf(hero),
    hear(e){if(e.type==='step'||e.type==='end')this.look();},
    update(dt){
      for(const f of fires){const p=f.root.position;if(Math.abs(p.x-env.player.position.x)<34&&Math.abs(p.z-env.player.position.z)<30)f.update(dt);}
      if(zone==='drownedKeep'&&party){const won=MAP?!!env.dungeon?.info?.()?.S?.flags.mini:G.bossBeaten&&!G.boss;if(!won){shown=0;party.show(false);}else if((shown+=dt)>2.4&&!party.on){party.show(true);env.sfx('reveal5');for(const x of [-4.5,-1.5,1.5,4.5])env.poof(SUPPER[0]+1+x,SUPPER[1],1.6);const p=env.player.position;if(Math.abs(p.x-SUPPER[0]-1)<7&&Math.abs(p.z-SUPPER[1])<2.4)p.z=SUPPER[1]+(MAP?-3.4:3.4);}}
      party?.update(dt);}
  };
}
