// DEMO: every spot the three short stories use. Move one here and people, steps and props (js/demo/storyProps.js) follow.
// Meters, x east, z south. face: radians, 0 looks at the camera (south).
export const AT={
  // Good Enough
  roz:[10,70],rozBench:[11.35,70.35],mile:[6.6,-4.6],mileSide:[8,-4],
  rozTown:[11.4,.35],rozTownBench:[12.75,.7],gert:[14.3,1.05],
  // She Won a Grandfather
  merry:[-24.3,36.35],merryTable:[-23,36.6],otis:[-21.1,36.2],nedAtTable:[-25.2,37.95],
  ned:[-75.6,48.3],porch:[-74,45.9],otisHome:[-73.4,47.75],
  merryTown:[-5.3,-1.1],merryTownTable:[-4.9,0],otisTown:[-7.1,-.35],
  // Indoor Voice
  harlan:[.4,49.2],cabin:[15.5,46.8],door:[15,50.7],pickle:[16.95,48.62],pickleOut:[14.25,49.95],harlanIn:[16.1,47.62],harlanWindow:[18.4,50.6],harlanPorch:[12.7,50.35],gate:[7.1,51.5],watch:[19.7,51.9]
};
// No tree and no bush may stand here (js/data/demo/places.js hands them to the Vale).
export const CLEAR=[AT.roz,[11,72],AT.mile,AT.merry,[-24,39.5],AT.otis,[-27.5,38],AT.ned,AT.porch,[-71,46],[-78,49],[-73,50],[-74,43],AT.harlan,AT.cabin,AT.door,[12,47.5],[19,47.5],[20,52],[11.5,52],AT.gate,[3,46.5],[5,49.5],[15,55]];
