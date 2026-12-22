// Enemy bodies built in code: sailor, crab, and their shared materials.
import { R, glowMat, outline, toonOf } from '../core.js';
import * as THREE from 'three';
import { MODELS, spawnModel } from '../models.js';
import { ENEMIES } from '../data/enemies.js';

// ================= enemies =================
export const enemies=[];
const eMat={body:new THREE.MeshStandardMaterial({color:'#3d6ea8',roughness:.7}),stripe:new THREE.MeshStandardMaterial({color:'#e8e2d0',roughness:.7}),
  skin:new THREE.MeshStandardMaterial({color:'#7fc4a8',roughness:.6}),hat:new THREE.MeshStandardMaterial({color:'#3a2a2a',roughness:.8}),
  eye:glowMat(2.6,2.2,.4),blade:new THREE.MeshStandardMaterial({color:'#c8ccd4',metalness:.8,roughness:.3})};
for(const k in eMat)eMat[k]=toonOf(eMat[k]);
const eGeo={body:new THREE.CapsuleGeometry(.3,.45,4,10),stripe:new THREE.TorusGeometry(.31,.05,5,14),head:new THREE.SphereGeometry(.26,12,10),
  hat:new THREE.CylinderGeometry(.18,.24,.22,8),brim:new THREE.CylinderGeometry(.42,.42,.04,10),eye:new THREE.SphereGeometry(.05,6,6),blade:new THREE.BoxGeometry(.05,.6,.03)};
export const hpBg=new THREE.SpriteMaterial({color:'#1a0f18',depthTest:false}),hpFgM=new THREE.SpriteMaterial({color:'#ff5a6e',depthTest:false});
// ================= enemy definitions (one entry per enemy type, used everywhere) =================

export function buildSailorShape(){
  const g=new THREE.Group();
  const b=new THREE.Mesh(eGeo.body,eMat.body);b.position.y=.75;g.add(b);
  for(const y of [.6,.82]){const s=new THREE.Mesh(eGeo.stripe,eMat.stripe);s.rotation.x=Math.PI/2;s.position.y=y;g.add(s);}
  const h=new THREE.Mesh(eGeo.head,eMat.skin);h.position.y=1.38;g.add(h);
  const hat=new THREE.Mesh(eGeo.hat,eMat.hat);hat.position.y=1.62;g.add(hat);const brim=new THREE.Mesh(eGeo.brim,eMat.hat);brim.position.y=1.53;g.add(brim);
  for(const s of [-1,1]){const e=new THREE.Mesh(eGeo.eye,eMat.eye);e.position.set(.1*s,1.42,.22);g.add(e);}
  const arm=new THREE.Group();arm.position.set(.36,1,.05);const bl=new THREE.Mesh(eGeo.blade,eMat.blade);bl.position.y=.3;bl.rotation.x=.6;arm.add(bl);g.add(arm);
  g.traverse(o=>{if(o.isMesh)o.castShadow=true;});outline(g,.055);
  return {g,arm};}
const crabShell=toonOf(new THREE.MeshStandardMaterial({color:'#d0603e'})),crabBelly=toonOf(new THREE.MeshStandardMaterial({color:'#f2c79a'})),barnM=toonOf(new THREE.MeshStandardMaterial({color:'#e9e1cf'}));
// CRAB: the Crimson Crab model (assets/models/crimson_crab.glb, MODELS.crimsonCrab) when it has loaded; the code-built crab otherwise.
// c is the part that flips over (Jump Attack) and lunges; flipY lifts it so it lies on its back above the ground.
export function buildCrab(m=spawnModel(ENEMIES.crab.model||'crimsonCrab'),flipY=MODELS.crimsonCrab.height*.55){   // SPEED: m = a ready body from js/enemyPool.js
  if(m){const g=new THREE.Group(),c=new THREE.Group();g.add(c);c.add(m.body);c.userData.flipY=flipY;return {g,crab:c,legs:[],claws:[],mdl:m};}
  const g=new THREE.Group(),c=new THREE.Group();g.add(c);
  const shell=new THREE.Mesh(new THREE.DodecahedronGeometry(.85,1),crabShell);shell.scale.set(1.3,.55,1.05);shell.position.y=.78;c.add(shell);
  const belly=new THREE.Mesh(new THREE.CylinderGeometry(.85,.7,.22,12),crabBelly);belly.scale.set(1.25,1,1);belly.position.y=.52;c.add(belly);
  for(let k=0;k<7;k++){const bn=new THREE.Mesh(new THREE.ConeGeometry(R(.08,.16),R(.12,.25),6),barnM);const a=R(0,6.28),r=R(.1,.6);bn.position.set(Math.cos(a)*r,1.12+R(-.05,.05)-r*.25,Math.sin(a)*r*.8);c.add(bn);}
  for(const sx of [-1,1]){const st2=new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,.35,6),crabBelly);st2.position.set(.25*sx,1.15,.72);c.add(st2);
    const ey=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),glowMat(2.6,2.1,.4));ey.position.set(.25*sx,1.34,.74);c.add(ey);}
  const claws=[];for(const sx of [-1,1]){const cg=new THREE.Group();cg.position.set(.95*sx,.7,.75);
    const arm=new THREE.Mesh(new THREE.CylinderGeometry(.1,.12,.6,8),crabShell);arm.rotation.x=Math.PI/2;arm.position.z=.2;cg.add(arm);
    const pin=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),crabShell);pin.scale.set(.8,.6,1.3);pin.position.z=.65;cg.add(pin);
    const top=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),crabShell);top.scale.set(.7,.5,1.4);top.position.set(0,.18,.7);cg.add(top);cg.userData.top=top;c.add(cg);claws.push(cg);}
  const legs=[];for(const sx of [-1,1])for(let k=0;k<3;k++){const lg=new THREE.Mesh(new THREE.CylinderGeometry(.05,.035,.85,6),crabShell);lg.geometry.translate(0,-.42,0);
    lg.position.set(.8*sx,.65,(k-1)*.38);lg.rotation.z=sx*1.05;c.add(lg);legs.push(lg);}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true;});outline(g,.05);return {g,crab:c,legs,claws};}
export const bowM=toonOf(new THREE.MeshStandardMaterial({color:'#6b4528'}));
const anchorM=toonOf(new THREE.MeshStandardMaterial({color:'#4a4f5c',metalness:.6,roughness:.4}));
export function buildAnchor(){const a=new THREE.Group();
  const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1.5,8),anchorM);a.add(shaft);
  const cross=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.7,8),anchorM);cross.rotation.z=Math.PI/2;cross.position.y=.5;a.add(cross);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.13,.04,6,14),anchorM);ring.position.y=.82;a.add(ring);
  const hook=new THREE.Mesh(new THREE.TorusGeometry(.5,.08,8,20,Math.PI),anchorM);hook.rotation.z=Math.PI;hook.position.y=-.55;a.add(hook);
  for(const sx of[-1,1]){const tip=new THREE.Mesh(new THREE.ConeGeometry(.12,.3,6),anchorM);tip.position.set(.5*sx,-.45,0);a.add(tip);}
  outline(a,.03);return a;}
