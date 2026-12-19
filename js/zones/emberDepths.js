import { workshopPieces } from './scenery.js';
// Both the triangulated basalt shelf and world.js use these banks.
export const EMBER_DEPTHS={
  id:'emberDepths',name:'Ember Depths',kind:'combat',shape:'cave',size:18,boss:'emberTyrant',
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
    ...[[-6,10],[6,8],[7,-7],[-5,-9],[-12,1],[11,-2],[0,3]].map(([x,z])=>({type:'cinderSeam',x,z})),
    {type:'motes',count:180,color:[3,.74,.16]},
    {type:'foundrySeal',x:0,z:-2},
    {type:'slagFall',x:-11,z:-23},
    {type:'slagFall',x:11,z:-23},
    ...workshopPieces
  ]
};
