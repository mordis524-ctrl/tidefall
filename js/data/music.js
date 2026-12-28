// Music data: one entry per track. loopStart is where the track jumps back to when it reaches the end
// (the loop end is the end of the file; the crossfade is already baked into the file by tools/mkloop.py).
// The first play starts at 0 so the intro is heard once.
export const TRACKS = {
  town: { file: 'assets/audio/music/town.mp3', loopStart: 22.8, title: 'Springtime in the Village' },
  keep: { file: 'assets/audio/music/keep.mp3', loopStart: 16.8, title: 'Tidestone Ruins' },
  ice:  { file: 'assets/audio/music/ice.mp3',  loopStart: 10.8, title: 'Frozen Bell Cave' },
  // Waiting for the owner's songs from Suno. While `here` is false nothing is asked for, and the music stays what it was.
  // When a song comes: tools/mkloop.py in.mp3 assets/audio/music/vale.mp3 (it prints loopStart), put loopStart in, here: true, a line in CREDITS.md.
  vale:    { file: 'assets/audio/music/vale.mp3',    loopStart: 0, title: 'Bellwake Vale',        here: false },
  captain: { file: 'assets/audio/music/captain.mp3', loopStart: 0, title: 'The Drowned Captain', here: false },
};
// Which track each zone plays. Zones that are not listed (levels built in the editor) use their kind.
export const BY_ZONE = { applebellGreen: 'town', startIsland: 'town', hoist: 'town', bellwake: 'vale', drownedKeep: 'keep', iceCaverns: 'ice', crystalCavern: 'ice' };
export const BY_KIND = { town: 'town', combat: 'keep' };
// Bosses with a song of their own (ids as in js/data/enemies.js). It starts with his entrance and ends when he falls or the fight starts over.
export const BY_BOSS = { captain: 'captain' };
const here = name => name && TRACKS[name] && TRACKS[name].here !== false;
const track = name => ({ name, ...TRACKS[name] });
export const trackFor = zone => track([BY_ZONE[zone?.id], BY_KIND[zone?.kind]].find(here) || 'keep');
export const trackForBoss = type => here(BY_BOSS[type]) ? track(BY_BOSS[type]) : null;   // null = the zone's music goes on
