// Music data: one entry per track. loopStart is where the track jumps back to when it reaches the end
// (the loop end is the end of the file; the crossfade is already baked into the file by tools/mkloop.py).
// The first play starts at 0 so the intro is heard once.
export const TRACKS = {
  town: { file: 'assets/audio/music/town.mp3', loopStart: 22.8, title: 'Springtime in the Village' },
  keep: { file: 'assets/audio/music/keep.mp3', loopStart: 16.8, title: 'Tidestone Ruins' },
  ice:  { file: 'assets/audio/music/ice.mp3',  loopStart: 10.8, title: 'Frozen Bell Cave' },
};
// Which track each zone plays. Zones that are not listed (levels built in the editor) use their kind.
export const BY_ZONE = { applebellGreen: 'town', startIsland: 'town', drownedKeep: 'keep', iceCaverns: 'ice', crystalCavern: 'ice' };
export const BY_KIND = { town: 'town', combat: 'keep' };
export function trackFor(zone) {
  const name = BY_ZONE[zone?.id] || BY_KIND[zone?.kind] || 'keep';
  return { name, ...TRACKS[name] };
}
