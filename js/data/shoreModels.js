// Models of the shore and island kits (assets/models/blender/shore and island), measured from their files.
// fade = [half width, how far behind it a hero is covered, true = the whole thing fades]; fire = [x, y, z, height] of a painted flame.
// blocks = what stands in the way: [x, z, width, depth] around the model's middle. stand = where someone working there stands: [x, height, z].
const S = 'assets/models/blender/shore/', I = 'assets/models/blender/island/';
export const SHORE_MODELS = {
  beachFire: { file: I + 'beach_fire.glb', clip: 'idle', hide: /tongue/i, fire: [0,.22,.05,1.95], blocks: [[0,0,1.55,1.55],[-1.456,0,.65,2.2],[1.456,0,.65,2.2]] },
  pavilion: { file: I + 'class_master_pavilion.glb', clip: 'idle', fade: [4.4,7.5], stand: [0,.34,.166], blocks: [[-2.108,-.409,.53,.53],[2.108,-.409,.53,.53],[-1.278,-1.747,.5,.5],[1.278,-1.747,.5,.5]] },
  forge: { file: I + 'island_forge.glb', clip: 'idle', fade: [4.4,8], fire: [-.05,.95,-.18,.95], stand: [.42,.1,1.374], blocks: [[0,-1.11,5.18,2.47],[-1.5,1.28,1.66,1.04],[2.01,1.145,1.05,1.03],[.866,.338,.87,.61]] },
  stonecutter: { file: I + 'stonecutter_hut.glb', clip: 'idle', fade: [4.4,8.5], stand: [-.392,0,1.43], blocks: [[0,-.926,4.04,2.32],[-1.708,1.251,1.2,.86],[1.36,1.383,2.33,1.03],[-2.3,.095,.68,.9],[2.3,.095,.68,.9],[.4,.55,.8,.8]/* a gap a leap could end in */] },
  dockBoard: { file: I + 'dock_board.glb', base: -.65, blocks: [] },          // open toward +x
  dockStraight: { file: S + 'dock_straight.glb', blocks: [] },
  dockEnd: { file: S + 'dock_end.glb', blocks: [] },
  dockLantern: { file: S + 'dock_lantern.glb', blocks: [[0,0,.4,.4]] },
  crate: { file: S + 'tide_crate.glb', blocks: [[0,0,1.5,1.5]] },
  netRack: { file: S + 'net_rack.glb', blocks: [[0,.29,3.13,.9]] },
  upturnedBoat: { file: S + 'upturned_boat.glb', blocks: [[0,.05,2,3.4]] },
  giantShell: { file: S + 'giant_shell.glb', blocks: [[0,.1,2.2,1.7]] },
  arch: { file: S + 'driftwood_arch.glb', fade: [4.2,5.2,true], blocks: [[-2.28,0,1.38,1.25],[2.28,0,1.38,1.25]] },
  boat: { file: S + 'wendell_ferry.glb', clip: 'idle_bob', blocks: [] },
};
// Sea creatures: y = the model's middle against the water, once = a trick on the way.
export const SWIMMERS = {
  turtle: { file: S + 'garden_turtle.glb', y: -.446, once: 'greet', speed: 1.15, scale: 1 },
  manta: { file: S + 'star_manta.glb', y: .3, once: 'star_bank', speed: 2.1, scale: .85 },
  jelly: { file: S + 'lantern_jelly.glb', y: -.704, once: 'lantern_bloom', speed: .8, scale: .9 },
  hatchling: { file: S + 'serpent_hatchling.glb', y: 0, once: 'huff', speed: 1.5, scale: .85 },
};
