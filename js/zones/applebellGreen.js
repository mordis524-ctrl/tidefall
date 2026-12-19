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
  if(type.startsWith('town'))opts.village=true;
  return {type,x,z,...opts};
};
const building = (name,x,z,yaw=0) => at('town'+name,x,z,{tier:1,yaw});
// TRAVEL: compact the lanes at the real gameplay camera scale.
// Tile a single connected network; deduplicate intersections to avoid coplanar stones.
const paths=()=>{
  const cells=new Map(),put=(x,z)=>cells.set(x+','+z,at('townCobblestonePath',x*2.90,z*2.85));
  for(let z=-8;z<=8;z++)put(0,z);
  for(const x of [-2,2])for(let z=-4;z<=4;z++)put(x,z);
  for(const z of [-3,0,4])for(let x=-3;x<=3;x++)put(x,z);
  for(let z=-1;z<=2;z++)for(let x=-1;x<=1;x++)put(x,z);
  for(let z=-7;z<=-5;z++)for(let x=-1;x<=1;x++)put(x,z);
  // Decorate exposed verges only. Keep all intersections open.
  for(const [key,tile] of cells){
    const [x,z]=key.split(',').map(Number);
    tile.verges=[[1,0],[-1,0],[0,1],[0,-1]].filter(([i,j])=>!cells.has((x+i)+','+(z+j)));
    if(x===0 && z>=-5 && z<=4)tile.inlay=[4,0,-5].includes(z)?'star':'north';
  }
  return [...cells.values()];
};
const paving=paths();
// Keep the original paving order. The new roads share its verge treatment.
const roads=[
  ...[-1,1].flatMap(s=>Array.from({length:5},(_,i)=>
    at('townCobblestonePath',s*(8.7+i*2.9),2.85,{verges:[[0,-1],[0,1]]}))),
  ...[23.2,26.1,29,31.9].map(x=>at('townCobblestonePath',x,2.85,{verges:[[0,-1],[0,1]]})),
  ...Array.from({length:8},(_,i)=>at('townCobblestonePath',-17.4,-i*2.85,{verges:[[-1,0],[1,0]]}))
];
// Omit flower tufts at intersections, including the original loop.
const network=[...paving,...roads];
for(const tile of network)tile.verges=tile.verges.filter(([dx,dz])=>
  !network.some(p=>Math.abs(p.x-tile.x-dx*2.9)<.01 && Math.abs(p.z-tile.z-dz*2.85)<.01));
const fences = (x,z,dx,dz,n,rot=0) =>
  Array.from({length:n},(_,i)=>at('townFenceSegment',x+dx*i,z+dz*i,{rot}));
const lamp = (x,z,rot=0) => at('townLampPost',x,z,{rot});
const flowers = (x,z,rot=0) => at('townFlowerBed',x,z,{rot});

export const APPLEBELL_GREEN = {
  id:'applebellGreen', name:'Applebell Green', kind:'town', size:34.5, scale:1.5, shape:'town',
  playerStart:[0,12], bossSpawn:[0,-19], enemySpawns:[],
  pieces:[
    {type:'coastTerrain',floor:.01},
    // Connected loop lanes and wider stone plazas, with no overlapping tiles.
    ...paving,

    // North: expedition gate, sanctuary, glass-fruit tree, trophies.
    building('Gate',0,-22),
    at('zonePortal',0,-17.7,{destination:'choose',label:'Expedition Portal'}),
    building('Sanctuary',-10,-12.6),
    building('WishTree',-4.8,-10.8),
    building('Hall',10,-12.6),
    // Middle and south stalls face into the clear plaza / arrival lane.
    building('Atelier',-9,-1.8),
    building('Forge',9,-1.8),
    building('Garden',-9,8.7),
    building('Kitchen',9,8.7),
    building('Printshop',0,21,Math.PI),
    at('townWell',5.5,-11),
    at('townMarketStall',-9.5,17,{yaw:Math.PI}),
    at('townMarketStall',9.5,17,{yaw:Math.PI}),
    at('townSignpost',2.7,13.6),
    at('townSmallTree',-4,12.8,{scale:1.25}),at('townSmallTree',4,12.8,{scale:1.25}),
    at('townSignpost',4.8,-17,{rot:180}),
    // Warm lighting and small resting pockets along the streets.
    ...[[-4,-19],[4,-19],[-4,-5],[4,-5],[-3.8,8],[3.8,8],
      [-7.3,-11],[7.3,-11],[-7.3,5],[7.3,5],[-4,19],[4,19]].map(([x,z],i)=>lamp(x,z,i%2?180:0)),
    ...[[-6.5,-13],[6.5,-13],[-10,5.15],[10,5.75],[-4.3,15.5],[4.3,15.5],[-8,-18],[8,-18],[-8.6,12.5],[8.6,12.5]].map(([x,z],i)=>flowers(x,z,i%2?90:0)),
    at('townBench',-4.3,-7,{rot:90}), at('townBench',4.3,-7,{rot:-90}),
    at('townBench',-4.2,5,{rot:90}), at('townBench',4.2,5,{rot:-90}),
    at('townCrates',12,-2,{rot:20,scale:.8}),at('townBarrels',12,8),
    at('townCrates',-12,17,{scale:.8}),at('townBarrels',-12,-2),
    at('townBarrels',3,21,{scale:.8}),
    // Orchard edges and a flower-lined village enclosure (open through the north and south paths).
    // Move two rails per side to the pen, opening the east and west roads.
    ...[-15,15].flatMap(x=>fences(x,-20,0,3,14,90).map((p,i)=>
      i===7||i===8?at('townFenceSegment',x<0?-23:-17,8+(i-7)*3,{rot:90}):p)),
    ...fences(-12,-24,3,0,3), ...fences(6,-24,3,0,3),
    ...fences(-12,24,3,0,3), ...fences(6,24,3,0,3),
    ...[[-13,-20],[13,-20],[-13,5],[13,5],[-13,21],[13,21],[-7,21],[7,21],[-22,-12],[17,-12],[-20,15],[17,16]].map(([x,z],i)=>at('townSmallTree',x,z,{scale:i%3===0?1.4:1})),
    at('blossomTree',-11,-21,{seed:451,vines:false,skipRng:0,petals:150,scale:.8}),
    at('blossomTree',11,-21,{seed:452,vines:false,skipRng:0,petals:150,scale:.8}),
    at('blossomTree',-13,-8,{seed:453,vines:false,skipRng:0,petals:110,scale:.72}),
    at('blossomTree',13,12,{seed:454,vines:false,skipRng:0,petals:110,scale:.72}),
    at('torch',-3.1,-23),at('torch',3.1,-23),
    at('banner',-6,-21,{color:'#e64b88',glow:'#410f40'}),
    at('banner',6,-21,{color:'#2599b5',glow:'#092c47'}),
    {type:'grassAndFlowers',clumps:310,inside:270,extent:23,avoidTiles:network.map(({x,z})=>[x,z,1.45,1.425])},
    {type:'motes',count:160,color:[1.6,1.15,.5]},
    // Keep new scenery after the original random sequence.
    ...[-1,1].flatMap(s=>[
      ...Array.from({length:12},(_,i)=>at('orchardWall',-22+i*4,s*28)),
      ...Array.from({length:14},(_,i)=>i*4-26)
        .filter(z=>s<0||z!==2&&z!==-2&&z!==6).map(z=>at('orchardWall',24*s,z,{vertical:true})),
      at('bellTurret',24*s,-28),at('bellTurret',24*s,28),
      ...[-21,-16,-7,8,17,22].map(z=>at('townSmallTree',s*27,z)),
      ...[-24,5,20].map(z=>lamp(s*15.9,z)),
      ...[-25,16,22].map(z=>flowers(s*21.8,z,90))
    ]),
    at('bellTurret',24,-4),at('bellTurret',24,8),
    ...roads,
    ...[-1,1].flatMap(s=>Array.from({length:11},(_,i)=>at('townSmallTree',s*35,-35+i*7))),
    ...[-1,1].flatMap(s=>Array.from({length:11},(_,i)=>at('townSmallTree',-32+i*6.4,s*38))),
    // West bazaar, rabbit run and east smithy annex.
    ...[-5,-10,-15,-20].map(z=>at('townMarketStall',-21,z,{yaw:Math.PI/2})),
    at('townBarrels',-21,-23),at('townCrates',-19,-24),
    ...fences(-21.5,6.5,2.5,0,2),...fences(-21.5,12.5,2.5,0,2),
    at('penBunny',-21,8),at('penBunny',-22,10),at('penBunny',-20,11),
    at('townForge',20,-5),at('townCrates',21,-1),at('townBarrels',17,-5),
    at('villageLife',10.2,-2.23),at('villageLife',21.2,-5.43),
    ...[17,19.4,21.8].map(x=>at('strawTarget',x,10)),
    ...fences(17,8,3,0,2),at('townBench',20,18),
  ]
};
