// (The rules, js/runs/mapGame.js, are loaded by js/main.js after the world: they need it, and it waits for this file.)
// ZONES THAT ARE REAL MAPS, still on a test link: ?play&zone=drownedKeep&map=new. js/world.js loads this file only then.
import { KIT } from '../../kit.js';
import { MAP_KIT } from '../../kit/mapKit.js';
import { layoutMap } from '../../runs/mapLayout.js';
import { BOSS_KITS } from '../../data/bossKits.js';
import { runSeed } from '../../runs/runPicker.js';
import { KEEP_MAP } from '../../data/dungeons/drownedKeep.js';
import { TEST_MAP } from '../../data/dungeons/testMap.js';
import { EMBER_MAP } from '../../data/dungeons/emberDepths.js';
import { EMBER_MAP_KIT } from '../../kit/mapKitEmber.js';
import { ICE_MAP } from '../../data/dungeons/iceCaverns.js';
import { ICE_MAP_KIT } from '../../kit/mapKitIce.js';
import { icePieces } from './iceCaverns.js';
import { KEEP_ART } from '../../kit/keepArt.js';   // THE NEW KEEP, painted (switch `demoKeep`)
import { KEEP_NEAR } from '../../kit/keepNear.js';   // the same rooms seen from inside (switch `openKeep`)
import { keepPieces } from './drownedKeep.js';
import { emberPieces } from './emberDepths.js';
import { NEW } from '../../data/newLooks.js';
const DEEP = NEW.newKeep ? await import('./newKeep.js') : null;   // NEWKEEP: the new Drowned Keep, one deep shaft (docs/NEWKEEP.md)
Object.assign(KIT, KEEP_ART, KEEP_NEAR, MAP_KIT, EMBER_MAP_KIT, ICE_MAP_KIT);
// ?room=7 starts at the door of room 7 (rooms before it are done), ?room=boss at the great door
function startRoom(layout, v) { if (!v) return 0; const n = layout.shown.length; return v === 'boss' ? n - 1 : Math.max(0, Math.min(n - 1, (parseInt(v) || 1) - 1)); }

const MAPS = { drownedKeep: { new: [KEEP_MAP, keepPieces], test: [TEST_MAP, L => [{ type: 'keepDusk' }, { type: 'mapFloor', layout: L }]] },
  emberDepths: { new: [EMBER_MAP, emberPieces] }, iceCaverns: { new: [ICE_MAP, icePieces] } };
// Somebody lives behind the last door (map.last.boss, or &last=<enemy id> to try the way there with a stand-in): its room is a boss room then
function withLast(map) {
  if (!map.last) return map; const want = new URLSearchParams(location.search).get('last'), boss = want === 'none' ? null : want || map.last.boss; if (!boss) return { ...map, last: { ...map.last, boss: null } };
  return { ...map, last: { ...map.last, boss }, places: map.places.map(p => p.id === map.last.room ? { ...p, closed: false, lock: true, boss: true, last: true } : p) };
}
// zone = the zone as it is today. Returns the same zone with the map's floors and rooms, or null.
export function mapZone(zone, which) {
  if (which === 'deep') return DEEP.newKeepZone(zone, startRoom);   // NEWKEEP
  const found = MAPS[zone.id]?.[which || 'new']; if (!found) return null;
  const [plain, pieces] = found, map = withLast(plain), layout = layoutMap(map), seed = runSeed(), first = layout.entry(0), mini = layout.rooms.find(r => r.def.boss);
  const end = map.last && layout.by[map.last.room], kit = BOSS_KITS[map.last?.boss];
  if (kit?.arena && map.last.half) Object.assign(kit.arena, { x: end.c[0], z: end.c[1], half: map.last.half });   // his fight knows where his room is (before any brain is made)
  const from = p => [+(end.c[0] + p[0]).toFixed(2), +(end.c[1] + p[1]).toFixed(2)];
  return { ...zone, map, ...(end ? { tollRoom: { stones: (map.last.stones || []).map(from), columns: (map.last.columns || []).map(from) }, lastSpawn: from(map.last.at), lastBoss: map.last.boss } : {}), layout, runSeed: seed, shape: 'island', floorAt: layout.floorAt, stand: layout.stand, waterY: -6, playerStart: [first.x, first.z],
    walk: (mini || layout.rooms[0]).poly, walkMore: [...layout.shown.slice(0, -1).map(r => r.poly), ...layout.corridors, ...(end && !end.closed ? [end.poly] : [])], arena: null,
    startRoom: v => startRoom(layout, v), pieces: pieces(layout, zone) };
}
