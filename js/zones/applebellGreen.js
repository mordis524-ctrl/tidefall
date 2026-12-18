// Applebell Green — the walkable village plan from docs/design/town.md.
// Local +Z is south (towards the camera). Stall fronts face the lanes.
export const TOWN_SHAPE = {
  heightAt(x,z) {
    const edge = Math.max(0, Math.abs(x)-23, Math.abs(z)-25);
    return Math.min(9, edge*.38)*(1+.2*Math.sin(x*.21)*Math.cos(z*.24));
  }
};
const at = (type,x,z,opts={}) => {
  // Native yaw keeps rotated town props in the shared instance batches.
  if(type.startsWith('town') && opts.rot){const {rot,...rest}=opts;opts={...rest,yaw:rot*Math.PI/180};}
  return {type,x,z,...opts};
};
const building = (name,x,z,yaw=0) => at('town'+name,x,z,{tier:1,yaw});
const line = (x,z,dx,dz,n,rot=0) =>
  Array.from({length:n},(_,i)=>at('townCobblestonePath',x+dx*i,z+dz*i,{rot}));
const fences = (x,z,dx,dz,n,rot=0) =>
  Array.from({length:n},(_,i)=>at('townFenceSegment',x+dx*i,z+dz*i,{rot}));
const lamp = (x,z,rot=0) => at('townLampPost',x,z,{rot});
const flowers = (x,z,rot=0) => at('townFlowerBed',x,z,{rot});

export const APPLEBELL_GREEN = {
  id:'applebellGreen', name:'Applebell Green', kind:'town', size:23, shape:'town',
  playerStart:[0,12], bossSpawn:[0,-19], enemySpawns:[],
  pieces:[
    {type:'coastTerrain',floor:.01},
    // Main boulevard, with side lanes forming three loops around the plaza.
    ...line(0,-21,0,2.8,16),
    ...line(-15,-8,3,0,5,90), ...line(3,-8,3,0,5,90),
    ...line(-15,2,3,0,5,90), ...line(3,2,3,0,5,90),
    ...line(-15,12,3,0,5,90), ...line(3,12,3,0,5,90),
    ...line(-9,-5,0,2.8,6), ...line(9,-5,0,2.8,6),
    // Wider bell plaza with open centre, and a broad approach to the gate.
    ...line(-3,-3,0,2.8,4), ...line(3,-3,0,2.8,4),
    ...line(-3,-20,0,2.8,3), ...line(3,-20,0,2.8,3),

    // North: expedition gate, sanctuary, glass-fruit tree, trophies.
    building('Gate',0,-22),
    at('zonePortal',0,-17.7,{destination:'choose',label:'Expedition Portal'}),
    building('Sanctuary',-14,-13),
    building('WishTree',-4.8,-10.8),
    building('Hall',14,-13),
    // Middle and south stalls face into the clear plaza / arrival lane.
    building('Atelier',-14,-2),
    building('Forge',14,-2),
    building('Garden',-14,8),
    building('Kitchen',14,8),
    building('Printshop',0,21,Math.PI),
    at('townWell',5.5,-11),
    at('townMarketStall',-15,17,{yaw:Math.PI}),
    at('townMarketStall',15,17,{yaw:Math.PI}),
    at('townSignpost',2.7,13.6),
    at('townSignpost',4.8,-17,{rot:180}),
    // Warm lighting and small resting pockets along the streets.
    ...[[-4,-19],[4,-19],[-5,-5],[5,-5],[-5,8],[5,8],
      [-10,-11],[10,-11],[-10,5],[10,5],[-5,19],[5,19]].map(([x,z],i)=>lamp(x,z,i%2?180:0)),
    ...[[-7,-12],[7,-12],[-16,3],[16,3],[-5,16],[5,16],[-9,-18],[9,-18]].map(([x,z],i)=>flowers(x,z,i%2?90:0)),
    at('townBench',-5.5,-7,{rot:90}), at('townBench',6,-7,{rot:-90}),
    at('townBench',-6,5,{rot:90}), at('townBench',6,5,{rot:-90}),
    at('townCrates',17,-2,{rot:20,scale:.8}),at('townBarrels',17,8),
    at('townCrates',-18,17,{scale:.8}),at('townBarrels',-18,-2),
    at('townBarrels',3,21,{scale:.8}),
    // Orchard edges and a flower-lined village enclosure (open through the north and south paths).
    ...fences(-21,-20,0,3,14,90), ...fences(21,-20,0,3,14,90),
    ...fences(-18,-24,3,0,5), ...fences(6,-24,3,0,5),
    ...fences(-18,24,3,0,5), ...fences(6,24,3,0,5),
    ...[[-18,-20],[18,-20],[-19,5],[19,5],[-18,21],[18,21],[-10,20],[10,20],[-24,-12],[24,-12],[-24,13],[24,13]].map(([x,z],i)=>at('townSmallTree',x,z,{scale:i%3===0?1.4:1})),
    at('blossomTree',-11,-21,{seed:451,vines:false,skipRng:0,petals:150,scale:.8}),
    at('blossomTree',11,-21,{seed:452,vines:false,skipRng:0,petals:150,scale:.8}),
    at('blossomTree',-20,-8,{seed:453,vines:false,skipRng:0,petals:110,scale:.72}),
    at('blossomTree',20,12,{seed:454,vines:false,skipRng:0,petals:110,scale:.72}),
    at('torch',-3.1,-23),at('torch',3.1,-23),
    at('banner',-6,-21,{color:'#e64b88',glow:'#410f40'}),
    at('banner',6,-21,{color:'#2599b5',glow:'#092c47'}),
    {type:'grassAndFlowers',clumps:310,inside:270},
    {type:'motes',count:160,color:[1.6,1.15,.5]},
  ]
};
