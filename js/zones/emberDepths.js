import { workshopPieces } from './scenery.js';
// RUNS: Ember Depths is a dungeon run (js/data/runs.js): 3 fight rooms, an elite room and a treasure room on a path
// that ends in this caldera, which is the boss room. The rooms' floors, corridors and decor come from the layout.
import { RUNS } from '../data/runs.js';
import { layoutRun } from '../runs/runLayout.js';
import { pickRun, runSeed } from '../runs/runPicker.js';   // SHUFFLE: rooms picked from the run's pool by this page's seed
const SEED = runSeed(), RUN = layoutRun(pickRun(RUNS.emberDepths, SEED));
// Both the triangulated basalt shelf and world.js use these banks.
export const EMBER_DEPTHS={
  id:'emberDepths',name:'Ember Depths',kind:'combat',shape:'cave',size:18,boss:'emberTyrant',
  run:'emberDepths',walkMore:RUN.walks,runSeed:SEED,   // RUNS: the run's rooms and corridors (walkable floor besides `walk`)
  playerStart:[0,9],bossSpawn:[0,-12],
  enemySpawns:[[-14,3],[14,-4],[-6,-14],[6,14]],
  walk:[
    [-18,-14],[-12,-18],[10,-18],[18,-13],[19,-8],[17,-1],
    [12,1],[10,4],[12,6],[17,7],[17,13],[11,18],[4,18],
    [2,15],[-2,15],[-6,18],[-14,17],[-18,11],[-18,2],
    [-16,-1],[-11,-2],[-9,-5],[-12,-7],[-18,-8]
  ],
  pieces:[
    {type:'caldera'},
    {type:'forgeArch',x:0,z:-15},
    ...[[-12,-12],[12.8,11.5],[-11.8,13],[16,-9]].map(([x,z])=>({type:'obsidianFan',x,z})),
    ...[[-6,10],[6,8],[7,-7],[-5,-9],[-12,1],[11,-2],[0,3]].map(([x,z])=>({type:'cinderSeam',x,z,dim:true})),   // TRIM: dim, so they don't look like the Tyrant's warnings
    {type:'motes',count:180,color:[3,.74,.16]},
    {type:'foundrySeal',x:0,z:-2},
    // EMBERLOOK: molten falls and a basalt column rim frame the floor; brass forge pipes and a pouring crucible
    {type:'lavaFall',x:-11,z:-24,width:4.5,height:10},
    {type:'lavaFall',x:11,z:-24,width:4.5,height:10},
    {type:'lavaFall',x:27,z:2,width:4,height:8,rot:-90},
    {type:'lavaFall',x:-27,z:-4,width:4,height:8,rot:90},
    {type:'basaltRim'},
    {type:'slagScatter'},
    {type:'brassPipes',x:-8.5,z:-16.9,length:5},
    {type:'brassPipes',x:6.8,z:-16.9,length:4.5},
    {type:'crucible',x:14.3,z:-13.2},
    // TRIM: 4 mushroom clusters at the edges (were 10), one cart and one anvil by the forge
    ...workshopPieces.filter(p=>p.type==='emberMushrooms'?[[-16,6],[-15,-9],[12,13],[5,16]].some(([x,z])=>p.x===x&&p.z===z)
      :!(p.type==='mineCart'&&p.z>0)&&!(p.type==='anvil'&&p.z>0)),
    ...RUN.pieces   // RUNS: run floor + room decor + lava falls
  ]
};
