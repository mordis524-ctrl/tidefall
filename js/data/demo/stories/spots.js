// DEMO: every spot the three short stories use. Move one here and people, steps and props (js/demo/storyProps.js) follow.
// Meters, x east, z south. face: radians, 0 looks at the camera (south).
export const AT={
  // Good Enough
  roz:[10,70],rozBench:[11.35,70.35],mile:[6.6,-4.6],
  rozTown:[11.4,.35],rozTownBench:[12.75,.7],gert:[14.3,1.05],
  // She Won a Grandfather
  merry:[-25.2,38],merryTable:[-24.8,39.1],otis:[-22.9,38.7],nedAtTable:[-26.9,39.3],
  ned:[-79.3,47.2],porch:[-80.6,46.2],otisHome:[-81.6,47.1],
  merryTown:[-4.1,4.4],merryTownTable:[-3.7,5.45],otisTown:[-6.2,5.35],
  // Indoor Voice
  harlan:[-1.2,39.4],cabin:[12,35.4],door:[11.6,39.3],pickle:[13.35,38.15],harlanWindow:[9.4,39.2],harlanPorch:[9.6,38.6],gate:[4.2,39.8]
};
// No tree and no bush may stand here (js/data/demo/places.js hands them to the Vale).
export const CLEAR=[AT.roz,[11,72],AT.mile,AT.merry,[-24,41],AT.otis,[-28,40],AT.ned,AT.porch,[-83,48],[-79,50],AT.harlan,AT.cabin,AT.door,[8.5,36],[15.5,36],[15,40],[8,40.5],AT.gate,[1.5,40]];
