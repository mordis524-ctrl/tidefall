// Keep the original order and flicker phases. These are ordinary editable
// records. Old saved maps can also expand their former group IDs from here.
function sites(type, points) {
  return points.map(([x,z], phase) => ({ type, x, z, phase }));
}
export const workshopPieces = [
  ...sites('brazier',[[-7.7,12],[7.8,10.6],[-9,-13],[9,-12],[-15,7],[15,-7]]),
  {type:'mineCart',x:-14,z:9}, {type:'mineCart',x:12,z:-11},
  {type:'anvil',x:-15,z:-11}, {type:'anvil',x:15.6,z:11.7},
  ...sites('steamVent',[[-10,6],[11,7],[-10,-8],[14,-1.8]]),
  ...[[-6,14.5],[5,16],[-16,6],[9,4],[13,-6],[-9,-7],[-15,-9],[8,-15],[12,13],[-9,3]]
    .map(([x,z])=>({type:'emberMushrooms',x,z})),
  ...[[-15,-4],[-13,-4.8],[-11.5,-4],[12,3],[14,4],[16,3],[18,5],[-3,18],[0,17],[3,19]]
    .map(([x,z])=>({type:'lavaStone',x,z,submerged:true}))
];
export const harborPieces = [
  ...sites('harborLantern',[[-8,5],[8,5],[-6,-7],[6,-7],[-7,12],[7,12]]),
  ...[[-11,4],[10.5,9],[10,-4],[5,-12],[-10,11.5],[-13,-2],[13,2]]
    .map(([x,z])=>({type:'tidePool',x,z})),
  ...[[-15,-10,2.4],[14,-12,1.63],[12.7,5,2.2]].map(([x,z,height])=>({type:'brokenColumn',x,z,height})),
  {type:'tornPennant',x:8.8,z:-11.2},
  {type:'netBarrels',x:-11,z:7}, {type:'netBarrels',x:11,z:15},
  {type:'beachedAnchor',x:-14,z:2}, {type:'rowboat',x:6,z:20},
  {type:'gulls',x:0,z:16}, {type:'seaSpray',x:0,z:0,shoreline:true}
];
export const winterPieces = [
  ...sites('frozenLantern',[[-13,0],[13,-7],[-11,15],[10,11]]),
  ...[[-14,7],[-12.7,7],[14,8]].map(([x,z])=>({type:'frozenBarrel',x,z})),
  ...[[-12,3],[13,-5],[-4,14],[5,13],[-13,-6],[11,-11]].map(([x,z])=>({type:'glowingFrostFlowers',x,z})),
  ...[-16.2,16.2].map(x=>({type:'icicles',x,z:-9,axis:'z',length:3.3}))
];
