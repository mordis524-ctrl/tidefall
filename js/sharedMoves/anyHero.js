// SHARED MOVES: stands in for js/data/openCamera.js on heroes-test.html (import map there). Everything as it is, only the camera behind the hero is for every hero, not just the Warrior.
export * from '../data/openCamera.js?own';
export const WHERE = { zone: 'bloomland', get cls() { return globalThis.tfOpen?.G.hero?.cls || 'warrior'; } };
