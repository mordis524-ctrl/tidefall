// Crystal Cavern (TEST ZONE): one big Meshy model is the whole zone, built as a shell around the lake arena.
// Play it with ?zone=crystalCavern. The walkable area is the walk polygon below (the lake floor, traced from the model
// and shrunk a little), and the islands are solid rock. Edit these numbers by hand to change where heroes can go.
export const CRYSTAL_CAVERN={
  id:'crystalCavern',name:'Crystal Cavern',boss:'iceTroll',size:20,shape:'cave',kind:'combat',
  playerStart:[0,17],bossSpawn:[0,-8],
  enemySpawns:[[-9,-13],[10,-12],[-12,9],[8,8]],
  // walkable lake edge, [x,z] points in order (world units, the model is centered at 0,0)
  walk:[[1.7,-22.6],[0.4,-22.6],[-0.1,-21.6],[-3.6,-21.0],[-3.3,-20.0],[-4.9,-18.9],[-5.7,-17.6],[-7.6,-17.6],[-7.9,-17.0],[-8.7,-17.0],[-9.2,-15.7],[-11.6,-16.2],[-10.0,-14.9],[-10.6,-13.5],[-10.3,-11.7],[-11.1,-10.6],[-12.4,-10.6],[-13.0,-9.8],[-14.3,-9.5],[-14.3,-8.2],[-15.6,-6.3],[-15.9,-4.7],[-16.4,-4.4],[-16.4,-3.1],[-17.0,-2.3],[-16.7,-1.5],[-18.3,0.1],[-18.0,2.0],[-18.6,2.2],[-18.6,3.1],[-16.2,4.7],[-15.4,7.1],[-13.2,9.2],[-12.4,12.7],[-11.6,11.6],[-10.3,11.6],[-9.5,12.1],[-8.4,11.9],[-6.8,13.5],[-6.6,16.2],[-4.1,18.0],[-3.9,20.7],[2.8,21.0],[4.7,17.8],[6.5,17.2],[6.5,16.7],[5.7,16.7],[5.2,15.9],[3.9,15.4],[3.9,14.3],[4.7,13.8],[4.7,13.0],[6.5,12.1],[8.9,9.7],[11.1,9.2],[14.0,11.3],[14.8,10.0],[14.6,9.2],[17.2,7.3],[18.3,6.0],[18.3,4.9],[19.9,3.1],[19.9,2.5],[18.6,2.5],[17.8,1.7],[17.8,0.9],[16.7,0.6],[16.4,-0.7],[15.1,-1.5],[15.6,-5.0],[17.0,-5.5],[16.4,-7.7],[14.6,-7.4],[12.4,-9.0],[10.3,-8.7],[9.5,-9.8],[9.5,-10.9],[10.5,-12.7],[9.5,-13.3],[7.9,-13.0],[6.0,-13.8],[5.2,-13.5],[3.6,-14.9],[3.6,-16.2],[4.4,-17.0],[4.1,-18.6],[2.0,-20.0],[2.0,-21.3],[2.5,-21.8]],
  // rock islands in the lake: [x,z,radius]
  islands:[[-12.3,-0.2,4.3],[13.0,1.9,2.9],[-4.2,12.4,2.6]],
  pieces:[
    // modelScale = world units per model unit; lakeY = the model's lake floor height, which is put at ground level
    {type:'caveShell',file:'assets/models/zones/crystal_cavern.glb',modelScale:36,lakeY:-0.2062},
    {type:'caveIslands'},
    {type:'caveWater'},
    {type:'caveLights'},
    {type:'motes',count:180,color:[.9,2.2,2.4]},
  ]
};
