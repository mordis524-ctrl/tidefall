// DEMO: every spot the three short stories use. Move one here and people, steps and props (js/demo/storyProps.js) follow.
// Meters, x east, z south. face: radians, 0 looks at the camera (south).
export const AT={
  // Good Enough
  roz:[10,70],rozBench:[11.35,70.35],mile:[6.6,-4.6],mileSide:[8,-4],
  rozTown:[11.4,.35],rozTownBench:[12.75,.7],gert:[14.3,1.05],
  // She Won a Grandfather
  merry:[-24.2,35.6],merryTable:[-23.8,36.7],otis:[-21.9,36.3],nedAtTable:[-25.7,37.2],
  ned:[-75.6,48.3],porch:[-74,45.9],otisHome:[-73.4,47.75],
  merryTown:[-6.3,10.1],merryTownTable:[-5.9,11.2],otisTown:[-8.2,10.7],
  // Indoor Voice
  harlan:[-1.2,39.4],cabin:[12,35.2],door:[11.5,39.1],pickle:[13.45,37.02],pickleOut:[10.75,38.35],harlanIn:[12.7,36.5],harlanWindow:[14.9,39],harlanPorch:[9.2,38.75],gate:[3.6,39.9],watch:[16.2,40.3]
};
// No tree and no bush may stand here (js/data/demo/places.js hands them to the Vale).
export const CLEAR=[AT.roz,[11,72],AT.mile,AT.merry,[-24,39.5],AT.otis,[-27.5,38],AT.ned,AT.porch,[-71,46],[-78,49],[-73,50],[-74,43],AT.harlan,AT.cabin,AT.door,[8.5,36],[15.5,36],[16.5,40.5],[8,40.5],AT.gate,[1.5,40]];
