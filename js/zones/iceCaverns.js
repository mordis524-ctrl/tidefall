import { winterPieces } from './scenery.js';
import { NEW } from '../data/newLooks.js';   // ICE PAINT: iceFloor = the painted ground
// RUNS (Dec 20): Ice Caverns is a run now: canyons carved into the ice shelf lead to the hall (the boss room).
import { RUNS } from '../data/runs.js';
import { layoutRun } from '../runs/runLayout.js';
import { pickRun, runSeed } from '../runs/runPicker.js';   // SHUFFLE: rooms picked from the run's pool by this page's seed
const SEED = runSeed(), RUN = layoutRun(pickRun(RUNS.iceCaverns, SEED));
const PAINTED = NEW.iceFloor, FLOOR = RUN.pieces[0];   // the run's floor piece carries its polygons, rooms and gates
// Flat fighting surface. The snow shelf rolls up into the cavern rim.
const size=18;
export const ICE_SHAPE={
  heightAt(x,z){
    const edge=Math.max(0,Math.max(Math.abs(x),Math.abs(z))-size);
    return Math.min(7,edge*.53)*(1+.19*Math.sin(x*.41)*Math.cos(z*.39));
  }
};

export const ICE_CAVERNS={
  id:'iceCaverns',name:'Ice Caverns',boss:'iceTroll',size,shape:'ice',
  // TRAVEL: mark expedition zones.
  kind:'combat',
  run:'iceCaverns',walkMore:RUN.walks,runSeed:SEED,runWall:.75,   // RUNS: the canyons (js/data/runs.js); runWall = how steeply the canyon walls rise
  playerStart:[0,9],bossSpawn:[0,-12],
  enemySpawns:[[-14,3],[14,-4],[-6,-14],[6,14]],
  pieces:[
    {type:'iceTerrain',painted:PAINTED},
    {type:'iceWallRun',axis:'x',at:-18,from:-18,to:-4,height:3.6,gaps:[[-13.4,-6.2]]},
    {type:'iceWallRun',axis:'x',at:-18,from:4,to:18,height:3.6,gaps:[[6.2,13.4]]},
    {type:'iceWallRun',axis:'z',at:-18,from:-18,to:18,height:2.6},
    {type:'iceWallRun',axis:'z',at:18,from:-18,to:18,height:2.6},
    {type:'iceWallRun',axis:'x',at:18,from:-18,to:18,height:1.4,gaps:[[-3.4,3.4]]},   // RUNS: gap where the canyon path comes in
    {type:'iceArch',x:0,z:-18},
    ...PAINTED?[]:[{type:'frostPatches'}],
    {type:'iceArena',x:0,z:-10.55,r:6,gateClearance:1.15},
    {type:'iceLantern',x:-3.4,z:-2.6},
    {type:'iceLantern',x:3.4,z:-2.6},
    {type:'frozenLake',x:-10,z:8,r:3.5,depth:2.3},
    {type:'frozenLake',x:12,z:-1.5,r:2.7,depth:2.2},
    {type:'icicles',x:-16,z:-4,axis:'z'},
    {type:'crystalCluster',hue:2,x:-11,z:-9,size:1.5},
    {type:'crystalCluster',hue:0,x:11,z:6,size:1.25},
    {type:'crystalCluster',hue:1,x:-7,z:13,size:.84},
    {type:'crystalCluster',hue:0,x:14,z:-14,size:1.62},
    {type:'crystalCluster',hue:2,x:-15,z:13,size:.94},
    {type:'crystalCluster',hue:1,x:1,z:-21,size:1.25},
    {type:'frostPine',x:-15.6,z:-14.65,size:.84},
    {type:'frostPine',x:-13.2,z:-12.35,size:.52},
    {type:'frostPine',x:15.45,z:14.9,size:.83},
    {type:'frostPine',x:-12.2,z:14.8,size:.68},
    {type:'snowDrift',x:-14.65,z:-7.6,size:1.45},
    {type:'snowDrift',x:14,z:10,size:1.75},
    {type:'snowDrift',x:11,z:-15,size:1.5},
    {type:'snowDrift',x:-9,z:15,size:1.5},
    {type:'glowingFrostFlowers',x:9,z:7},
    {type:'glowingFrostFlowers',x:13,z:-10},
    {type:'glowingFrostFlowers',x:-14,z:10},
    {type:'snowfall'},
    ...[-9.83,9.83].map(x=>({type:'iceCascade',x,z:-17.85})),
    ...[-1,1].flatMap(s=>[
      {type:'snowDrift',x:s*16,z:6,size:1.25},
      {type:'snowDrift',x:s*7.55,z:-15.12,size:.78},
      ...Array.from({length:7},(_,j)=>({type:'frostPine',x:s*20.05,z:j*5-16,size:.78+j%3*.11}))
    ]),
    // TRIM: the glowing cracks are painted into the ice, five flower patches are left (by the crystals and walls), no barrels.
    ...PAINTED?[]:[{type:'iceFloorPaint',spots:[[-8.5,-4.5,.3,4.4],[8.2,-3.6,-.5,4],[-10.5,3,-.2,4.6],[7.5,5,.5,4.4],[-4,8.5,.15,4],[4.5,12,-.35,4.2]]}],
    {type:'glowingFrostFlowers',x:-13,z:-6},{type:'glowingFrostFlowers',x:-4,z:14},
    ...winterPieces.filter(p=>p.type==='frozenLantern'||p.type==='icicles'),
    ...RUN.pieces.filter(p=>!(PAINTED&&p.type==='auroraVein')).map(p=>p===FLOOR?{...p,painted:PAINTED}:p),   // RUNS: canyon floor dressing + room decor
    // ICE PAINT: last, so the frozen shapes under the ice can keep clear of everything that stands on it
    ...PAINTED?[{type:'iceGround',polys:FLOOR.polys,rooms:FLOOR.rooms,gates:FLOOR.gates,seed:SEED,veins:RUN.pieces.filter(p=>p.type==='auroraVein').map(p=>[p.x,p.z]),
      lakes:[[-10,8,3.5],[12,-1.5,2.7],...RUN.pieces.filter(p=>p.type==='frozenLake').map(p=>[p.x,p.z,p.r])]}]:[]
    // No return portal at the start: the way home opens when the boss falls (js/travel.js addArena).
  ]
};
