// World builder: ground shape, collision, and building the current zone from its zone file using the world kit.
// The actual pieces live in js/kit.js; the layout lives in js/zones/*.js.
import * as THREE from 'three';
import { scene, H } from './core.js';
import { buildZone, boxUV } from './kit.js';
import { DROWNED_KEEP } from './zones/drownedKeep.js';

// ================= ground shape (coast) =================
const shoreZ=x=>23+3.5*Math.sin(x*.07+.5)+1.5*Math.sin(x*.19+2);
function heightAt(x,z){let h=0;const sz=shoreZ(x);
  if(z>sz-4){const t=z-(sz-4);h=-Math.min(t*t*.06+t*.12,5);}
  h+=(Math.max(0,Math.abs(x)-38)*.3+Math.max(0,-z-34)*.3)*(1+.4*Math.sin(x*.13+z*.11));
  if(Math.max(Math.abs(x),Math.abs(z))>H+1)h+=.12*Math.sin(x*.35+z*.21)+.08*Math.sin(x*.9-z*.7);
  return h;}
const WATER_Y=-.35;

// ================= build the zone =================
const ZONE=DROWNED_KEEP;
const built=buildZone(ZONE,{scene,heightAt,shoreZ,waterY:WATER_Y});
const {boxes,circles,rubbleSpots}=built;
const {torches,banners,lanterns}=built.anim;
const hd=built.handles;
// Animated things the game loop moves. Fallbacks keep the game running in zones that don't have them.
const driftPetals=hd.driftPetals||(()=>{});
const rune=hd.rune||new THREE.Group(),runeLight=hd.runeLight||new THREE.PointLight();
const DOCK=hd.dock||{x0:0,x1:0,z0:0,z1:0};
const wreck=hd.wreck||new THREE.Group(),sail=hd.sail;
const water=hd.water,waterGeo=hd.waterGeo,wBase=hd.wBase;
const MOTES=hd.MOTES||0,moteGeo=hd.moteGeo,motePos=hd.motePos,moteSeed=hd.moteSeed,motes=hd.motes;

// ================= collision helpers =================
function onDock(x,z){return x>DOCK.x0&&x<DOCK.x1&&z>DOCK.z0&&z<DOCK.z1;}
function walkable(x,z){if(Math.abs(x)>55||z<-55)return false;return onDock(x,z)||heightAt(x,z)>-.45;}
function collide(p,r){for(const b of boxes){const cx=Math.max(b.x0,Math.min(p.x,b.x1)),cz=Math.max(b.z0,Math.min(p.z,b.z1));const dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz);
    if(d<r){if(d<1e-4){const pen=[p.x-b.x0,b.x1-p.x,p.z-b.z0,b.z1-p.z];const k=pen.indexOf(Math.min(...pen));if(k===0)p.x=b.x0-r;else if(k===1)p.x=b.x1+r;else if(k===2)p.z=b.z0-r;else p.z=b.z1+r;}
      else{p.x=cx+dx/d*r;p.z=cz+dz/d*r;}}}
  for(const c of circles){const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz),m=c.r+r;if(d<m&&d>1e-4){p.x=c.x+dx/d*m;p.z=c.z+dz/d*m;}}}
const groundY=(x,z)=>onDock(x,z)?.4:Math.max(heightAt(x,z),-.4)+.02;

export {ZONE,shoreZ,heightAt,WATER_Y,boxes,circles,boxUV,rubbleSpots,driftPetals,rune,runeLight,lanterns,torches,banners,DOCK,wreck,sail,waterGeo,wBase,water,MOTES,moteGeo,motePos,moteSeed,motes,onDock,walkable,collide,groundY};
