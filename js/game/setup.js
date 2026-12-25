// Shared state and page options. G holds every value that more than one file changes (G.hero, G.kit, G.wave, G.boss, G.running...); st is the hero's live fight numbers.
import { startMusic } from '../music.js';
import { ZONE } from '../world.js';
import { loadout } from '../skills.js';
import { newStreak } from '../comboRules.js';
import { story, tierFor, xpToNext } from '../scaling.js';
import { DEFAULT_TIER, TIERS } from '../data/scaling.js';
import { NEW } from '../data/tonight.js';   // STORY
import { coop } from '../coop/state.js';
import '../data/abilityOverrides.js';   // Ability Lab edits, applied over the default data

// Shared values that several files change. Read and write them as G.name (a plain import is read-only).
export const G={
  run:undefined,
  kit:loadout({lvl:1}),
  wards:{},
  heroWalk:false,
  moving:false,
  held:false,
  wave:0,
  waveTimer:1.5,
  toSpawn:0,
  spawnTick:0,
  godMode:false,
  shake:0,
  runFoe:null,
  bannerT:0,
  toastT:0,
  hub:null,
  hero:null,
  quickHero:false,
  saveT:15,
  saveSoon:false,
  paused:false,
  showcase:null,
  running:false,
  vale:null,
  t:0,
  walkT:0,
  boss:null,
  bossBeaten:false,
};
export const companion={};

// TRAVEL: missing kind on older custom zones means combat.
export const IS_TOWN=ZONE.kind==='town';
startMusic(ZONE);

export const st={hp:200,maxHp:200,lvl:1,xp:0,next:xpToNext(1)/* SCALING: was 60 */,gold:0,dmg:22,buff:0,invuln:0,dead:false,
  cd:{Q:0,W:0,E:0,R:0,S:0},crit:.12,ms:0,regen:2,gb:{dmg:0,hp:0,crit:0,ms:0,regen:0},inv:[],eq:{},kills:0,pick:null,pots:2,potCd:0,hit:null,spin:0,spinTick:0,jump:null,dodge:null,swing:0,atkCd:0,target:null,
  streak:newStreak()};   // COMBO: basic attacks landed in a row (js/comboRules.js), never saved
export const PARAMS=new URLSearchParams(location.search);
// STORY: with a friend the host's choice counts for both; the friend's browser hears it in js/game/coopGame.js (`tier`)
export const TIER=()=>NEW.storyMode&&coop.guest?(TIERS[coop.tier]?coop.tier:DEFAULT_TIER):tierFor(G.hero,ZONE.id,PARAMS.get('tier'));   // SCALING: this visit's difficulty tier (hero's pick if unlocked here; ?tier=hard for tests)
story.on=()=>TIER()==='story';
// ABILITY LAB (?lab): practice room with training dummies that never die, no waves, and the Lab panel. Add &cls=mage for another class.
export const LAB=PARAMS.has('lab');
// BOSS TEST MODE (?bossTest=iceTroll): straight to the boss, with a panel to jump phases, fire one attack, stop his brain, god mode.
export const BOSS_TEST=PARAMS.has('bossTest');

// GRIP EDITOR (?grip): position gear in the hands, curl fingers, tune holding poses (js/gripEditor.js).
export const GRIP=PARAMS.has('grip');
// POSE EDITOR (?pose): bone corrections for the hero and pets (js/poseEditor.js). EDITING = either editor is open.
export const POSE=PARAMS.has('pose'),EDITING=GRIP||POSE;
