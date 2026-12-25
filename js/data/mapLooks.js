// DUNGEON MAPS IN PLAIN GRAY (js/kit/mapKit.js, js/runs/keepLooks.js): the colors of the test look. Art comes later (job 18).
// Low ground is cool and dark, high ground is light and warm, so you can read where the water will not reach.
import { NEW } from './newLooks.js';
import { KEEP_PAINT } from './keepArt.js';
export const MAP_GRAY = {
  low: '#8a97ad', high: '#e2dccf', deep: '#6f7d99', side: '#4a5068', edge: '#cdbf9c', sand: '#b7a27c',
  // plain blocks lie in full sun: anything lighter than this turns white
  slab: '#666d86', step: '#a89d88',
  kerb: '#6d748b', wall: '#8b91a6', wallTop: '#8188a2', wood: '#8d7f78', cloth: '#7b8196', dark: '#2b2f45', prop: '#8d93a8', bell: '#8c6a35',
  lamp: '#ffc46b', lampCore: '#fff0c8', go: [1.5, 1.05, .45],
  seaTop: '#2f9fb0', seaDeep: '#0d4a68', foam: '#a9ece4', bed: '#123a55', roof: '#4f7488', look: '#5fd0cc', window: '#ffb85a',
  wet: '#2f6f8f', drip: '#7fe6ff', dry: '#a08f78', coat: '#25b5ac', gold: '#ffc650', tag: '#ffe2ab',
};
if (NEW.demoKeep) Object.assign(MAP_GRAY, KEEP_PAINT);   // THE NEW KEEP: the demo's only dungeon is painted; everything that moves in it (js/runs/keepLooks.js, mapLooks.js) takes its colors from here
// The same plain shapes in the other two dungeons (`look` in a map file)
export const MAP_LOOKS = {
  gray: MAP_GRAY,
  ember: { ...MAP_GRAY, low: '#c9b8c8', high: '#ffe9d6', deep: '#9a90ae', side: '#3a2a3c', edge: '#d9a066', slab: '#6b5c6e', step: '#a08478', kerb: '#5d4a5c', wall: '#7f6a7c', wallTop: '#94788a', wood: '#8a6a5a', dark: '#2c1f30', prop: '#8d7a88',
    lamp: '#ffb050', lampCore: '#ffeab8', go: [1.6, 1, .3], look: '#ffb04a', brass: '#c08a42', iron: '#4a3c50', hot: '#ff6a1c', gold: '#ffcf5a', armor: '#241b2c', rim: '#ff8a3a', pool: '#2f8fd0', poolDeep: '#123a78', cool: '#6fd6f0' },
  ice: { ...MAP_GRAY, low: '#c4d4f4', high: '#ffffff', deep: '#9ab0dc', side: '#33447c', edge: '#bfe6f2', slab: '#6a7fae', step: '#a6b8d8', kerb: '#6d86bc', wall: '#7f98cc', wallTop: '#c6d8f4', wood: '#8a7064', dark: '#26305c', prop: '#9ab0d8',
    lamp: '#ffc070', lampCore: '#fff0cc', go: [1.5, 1.05, .45], look: '#7fe6ff', ice: '#8fd0f4', glass: '#5aa4dc', shape: '#16264e', thin: '#cfefff', blood: '#26305c', gold: '#ffc650' },
};
