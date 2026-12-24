// Moving scenery: sea, petals, torches, banners, motes.
import { lookFor } from '../data/zoneLooks.js';
import { R } from '../core.js';
import { MOTES, WATER_Y, ZONE, banners, driftPetals, lanterns, moteGeo, motePos, moteSeed, rune, runeLight, sail, torches, 
  wBase, waterGeo, wreck, zoneTick } from '../world.js';
import { G, player } from './index.js';

// Rolling sea and the wreck.
export function updateWater(){
  if(waterGeo){const wp=waterGeo.attributes.position;for(let i=0;i<wp.count;i++){const x=wBase[i*3],z=wBase[i*3+2];wp.array[i*3+1]=.12*Math.sin(x*.16+G.t*1.1)+.09*Math.sin(z*.22+G.t*1.4+x*.05);}
  wp.needsUpdate=true;waterGeo.computeVertexNormals();}wreck.position.y=WATER_Y+Math.sin(G.t*.7)*.08;zoneTick(G.t);
}
// Petals, rune, torches, lanterns, banners, sail and motes.
export function updateScenery(){
  driftPetals(G.t);
  rune.rotation.y=G.t*.15;runeLight.intensity=12+Math.sin(G.t*2.2)*4;
  for(const tc of torches){const f=.75+.25*Math.sin(G.t*13+tc.ph)*Math.sin(G.t*7.3+tc.ph*2);tc.l.intensity=20+f*12;tc.fl.scale.set(1,.8+f*.4,1);tc.sp.material.opacity=.55+f*.35;}
  for(const l of lanterns)l.m.position.y+=Math.sin(G.t*1.5+l.ph)*.0015;
  for(const b of banners){const p=b.m.geometry.attributes.position;for(let i=0;i<p.count;i++){const y=b.base[i*3+1],x=b.base[i*3];p.array[i*3+2]=b.base[i*3+2]+Math.sin(G.t*2.4+y*1.6+x)*.14*(lookFor(ZONE)?.wind??1)*(-y/2.8);}p.needsUpdate=true;}
  if(sail){const p=sail.geometry.attributes.position,s=sail.userData.base;for(let i=0;i<p.count;i++){const y=s[i*3+1],x=s[i*3];p.array[i*3+2]=s[i*3+2]+Math.sin(G.t*1.8+x*1.2+y)*.25*(lookFor(ZONE)?.wind??1)*(-y/3);}p.needsUpdate=true;}
  driftMotes(G.film?G.film.dt*60:1);
}
// k = how far they drift this time: 1 = one picture at 60 a second (SCENE VIEWER: shorter steps, js/boss/viewer.js)
export function driftMotes(k){G.film?.roll();
  for(let i=0;i<MOTES;i++){const s=moteSeed[i];motePos[i*3+1]+=Math.sin(G.t*.7+s)*.004*k;motePos[i*3]+=Math.cos(G.t*.3+s)*.006*k;
    if(Math.abs(motePos[i*3]-player.position.x)>30)motePos[i*3]=player.position.x+R(-28,28);if(Math.abs(motePos[i*3+2]-player.position.z)>30)motePos[i*3+2]=player.position.z+R(-28,28);}
  if(moteGeo)moteGeo.attributes.position.needsUpdate=true;
}
export const keepMotes=()=>{const was=motePos?.slice();return()=>{if(was)motePos.set(was);};};   // SCENE VIEWER
