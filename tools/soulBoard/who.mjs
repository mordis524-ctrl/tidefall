// Who is photographed for the soul board, and from where. file = under assets/models/ (or `look`, `set` = a background person of js/data/packPeople.js).
// rim = the color of the soul's flame on his edges. clip, t = which move, at which second. wide = how wide the body picture is (1 = as wide as tall).
// cam: size = how much of him the face picture shows (1 = all), ang = from which side, up = from above, dx dy dz = where it looks, from the head bone. turn = from which side the whole body is seen.
const B = 'blender/bosses/', C = 'blender/crew/';
export const WHO = {
  // the real ones
  nell: { nell: 1, rim: '#7fd9ff', wide: 1.05, cam: { ang: .38, dy: .03, size: .235 } },
  tollkeeper: { file: B + 'tollkeeper.glb', rim: '#ffc35a', wide: .85, cam: { size: .46, dy: .07, ang: .3, up: -.02 } },
  mistralune: { file: B + 'mistralune_near.glb', rim: '#e6eeff', wide: 1, cam: { size: .56, dy: .13, ang: .42, turn: .5 } },
  orren: { file: B + 'orren_new.glb', rim: '#c79bff', wide: .8, cam: { size: .25, dy: .03, ang: .4, bright: 1.7 } },
  // stand-ins for the test page only: bodies of the game with made-up names
  captain: { file: B + 'captain_new.glb', rim: '#7fd9ff', wide: .9, cam: { size: .36, dy: .06 } }, hush: { file: B + 'hush.glb', rim: '#dfe9ff', wide: .9, cam: { size: .42, dy: .09, bright: 1.35 } }, razzmatazz: { file: B + 'razzmatazz.glb', rim: '#c79bff', wide: 1, cam: { size: .56, dy: .07, ang: .4 } },
  unfinished: { file: B + 'unfinished.glb', rim: '#ffc35a', wide: .9, cam: { size: .32, dy: .05 } }, unwrapped: { file: B + 'unwrapped.glb', rim: '#8df0b4', wide: 1.1, cam: { size: .58, dy: .1, ang: .4, bright: 1.4 } }, vesperlock: { file: B + 'vesperlock.glb', rim: '#c79bff', wide: 1.44, cam: { size: .56, dy: -.12, dz: 0, ang: .25 } },
  brasscap: { file: B + 'brasscap.glb', rim: '#ffc35a', wide: 1.1, cam: { size: .8, dy: .02, ang: .3 } }, geode: { file: B + 'geode.glb', rim: '#7fd9ff', wide: 1.1, cam: { size: .52, dy: .02, ang: .25 } }, troll: { file: B + 'frost_troll.glb', rim: '#dfe9ff', wide: 1, cam: { size: .62, dy: .02, ang: .3 } }, tyrant: { file: B + 'forge_tyrant.glb', rim: '#ffc35a', wide: 1, cam: { size: .72, dy: -.24, dz: 0, ang: .3 } },
  cook: { file: C + 'cook2.glb', rim: '#8df0b4' }, harpooner: { file: C + 'harpooner2.glb', rim: '#7fd9ff', cam: { size: .19, dy: .03, bright: 1.3 } }, hauler: { file: C + 'hauler2.glb', rim: '#ffc35a', cam: { size: .23, dy: .045 } }, tableboy: { file: C + 'tableboy2.glb', rim: '#dfe9ff' },
  mage: { file: 'hero_mage.glb', clip: 'Idle', rim: '#c79bff' }, ranger: { file: 'hero_ranger.glb', clip: 'Idle', rim: '#8df0b4' }, summoner: { file: 'hero_summoner.glb', clip: 'Idle_4', rim: '#c79bff' }, rogue: { file: 'hero_rogue.glb', clip: 'Idle', rim: '#8df0b4' }, warrior: { file: 'hero_warrior.glb', clip: 'Idle', rim: '#7fd9ff' },
  // background people
  ...Object.fromEntries([['tm', 'townsman2', 5], ['tw', 'townswoman', 5], ['to', 'townsman', 7]].flatMap(([k, look, n]) => Array.from({ length: n }, (_, i) => [k + i, { look, set: look === 'townsman' ? i + 1 : i, rim: ['#7fd9ff', '#ffc35a', '#8df0b4', '#c79bff', '#dfe9ff'][i % 5] }]))),
};
