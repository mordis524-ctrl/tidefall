// 3D model library: one definition per model, used by every copy in the game.
import {sendSoon} from './graphics/sendSoon.js';   // SPEED
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import {isTouch,mulberry32,rng,R,H,$,renderer,scene,FOG,camera,sunDir,skyMat,skyGeo,sky,pmrem,skyScene,hemi,sun,makeTex,speckle,stone,texFlag,texWall,texWood,texNoise,glowTex,M,glowMat,toonRamp,toonCache,toonOf,OUTLINE_COL,olCache,outlineMat,outline,skinOlMat,outlineSkinned} from './core.js';
import {NEW,NEW_MODELS} from './data/newLooks.js';
import {nearGiant,nearWait} from './fx/nearFoes.js';   // NEARFOES: big foes painted for the camera behind the hero
import {addFlow} from './looks/flow.js';import {dressCaptain,paintCaptain} from './boss/captainDress.js';import {nearInk} from './looks/nearPaint.js';import {castDef,castModel} from './looks/castPaint.js';import {CAST} from './data/castLook.js';   // NEAR: heroes seen from close behind
import {doorPaint,prepare} from './boss/doorPaint.js';
import {VESPER_MODEL} from './data/vesperlock.js';
import {ORREN_MODEL} from './data/orrenNow.js';import {dressOrren} from './fx/orrenSkin.js';import {dressOrren as dressOrrenNew,paintOrren} from './fx/orrenCage.js';   // THE GUARDIAN, old and new (switch newOrren)
import {TOLL_MODEL} from './data/tollkeeper.js';
import {HUSH_MODEL} from './data/hush.js';
import {dressHush,inkHush} from './fx/hushSkin.js';   // THE HUSH: the light behind her mask
import {CRAB_MODEL} from './data/lighthouseCrab.js';import {dressCrab} from './fx/crabSkin.js';   // LIGHTHOUSE CRAB
import {MINNOW} from './data/opening.js';   // OPENING
import {MINNOW_BODY} from './data/minnowLook.js';import {addLongCloth} from './looks/longCloth.js';import {addFace} from './looks/face.js';   // NEWMINNOW
import {dressToll,dressClub,dressInk} from './fx/tollSkin.js';   // TOLLKEEPER: the light in the crack of his bell
import {UNFIN_MODEL} from './data/unfinished.js';
import {dressUnfin} from './fx/unfinishedSkin.js';   // THE UNFINISHED: the heat in his armor, his cape and his sword
import {applyLook,addSparkles,keepTime} from './fx/enemyGlow.js';   // LOOK: recolor / glow / sparkles fields
// ---- model library: one definition per model, used by every copy in the game ----
// anims: extra animation files (same Mixamo skeleton) added to the model's own clips by name.
// A missing file is skipped, so the game works before it exists.
// upperOnly: use just the upper body (Meshy's "Idle" turns the whole body around, so the legs and hips stay still).
const HERO_F_ANIMS={idle:{url:'assets/models/anim_f_idle.glb',upperOnly:true},slash:'assets/models/anim_f_slash.glb'};
const HERO_M_ANIMS={idle:{url:'assets/models/anim_m_idle.glb',upperOnly:true},slash:'assets/models/anim_m_slash.glb'};
const MODELS={
  // LOOK: drowned sailors (and archers, same model): grey cloth turned sea-teal, barnacles glow faintly, a teal edge light, a few rising bubbles
  sailor:{url:'assets/models/sailor.glb',height:1.75,recolor:[{from:'#635b5c',to:'#4f8086',range:.24}],
    glow:{color:'#5ff0d8',strength:.45,pulse:.5,lo:.7,hi:.9,rim:.3},sparkles:{count:6,color:'#a8fff0',size:.14,spread:.28}},captain:{url:'assets/models/captain.glb',height:1.9},iceTroll:{url:'assets/models/ice_troll.glb',height:2},
  heroF:{url:'assets/models/hero_f.glb',height:1.8,glow:0x2e2e2e,anims:HERO_F_ANIMS},heroM:{url:'assets/models/hero_m.glb',height:1.9,glow:0x2e2e2e,anims:HERO_M_ANIMS},
  heroFRobe:{url:'assets/models/hero_f_robe.glb',height:1.8,glow:0x2e2e2e,anims:HERO_F_ANIMS},heroMRobe:{url:'assets/models/hero_m_robe.glb',height:1.9,glow:0x2e2e2e,anims:HERO_M_ANIMS},
  // armor outfits (chest piece = the whole look): Meshy model rigged by Meshy, run clip borrowed from hero_m
  // WARRIOR (owner's Meshy "Blue Tide Knight", rigged and animated in Meshy, Dec 19). Meshy clips carry long wind-ups
  // and rests, so `cuts` keeps only the action part: [clip, start s, end s, {flat: pin the hips height, noHipTurn: drop the
  // hips spin (the game spins the hero itself)}]. `abilities` = which cut each ability plays: [cut, seconds or 0 = the
  // ability's own duration]. Every Warrior form uses it until its own model arrives.
  heroWarrior:{url:'assets/models/hero_warrior.glb',height:1.9,glow:0x2e2e2e,alias:{idle:'idle_4',run:'running'},idleArms:{down:24,spread:10},   // Idle_4 (calm sway); idleArms lowers its half-raised arms and spreads them 10 deg so hands and weapon clear the legs (owner, Dec 20) (js/looks/idleArms.js). Plain 'Idle' is in the file but twists the body and warps the face when the head turns
    cuts:{slash:['Left_Slash',.5,1.35],ab_cleave:['Triple_Combo_Attack',1.1,1.95],ab_spin:['Double_Blade_Spin',.5,1.8,{flat:1,noHipTurn:1}],
      ab_jump:['Basic_Jump',1.5,2.7,{flat:1}],ab_shout:['Sword_Shout',.5,1.7]},
    abilities:{cleave:['ab_cleave',.5],spinAttack:['ab_spin',0],jumpAttack:['ab_jump',0],warCry:['ab_shout',1.1]}},
  // SUMMONER (owner's Meshy "Arcane Wayfarer", Dec 20): plays its own spell casts (spellClips: no staff-raise pose).
  // Cuts: cast = quick forward thrust (basic attack); ab_ground = both hands up, then down at the ground (Briar Lash,
  // Raise Skeleton); ab_point = arm up, then swings forward (Pack Signal, Bone Rush); ab_wide = arms flung wide
  // (Guardian Bond, Bone Armor); ab_charge = crouch, gather, both hands high (the ultimates). The Necromancer and
  // Lich King use it until their own models arrive.
  heroSummoner:{url:'assets/models/hero_summoner.glb',height:1.9,glow:0x2e2e2e,alias:{idle:'idle_4',run:'running'},idleArms:{down:20,spread:8},spellClips:1,
    cuts:{slash:['mage_soell_cast',.2,.75],ab_ground:['mage_soell_cast_2',.85,1.75],ab_point:['mage_soell_cast',.6,1.5],
      ab_wide:['mage_soell_cast_1',.6,1.7],ab_charge:['Charged_Spell_Cast',.45,2.15]},
    abilities:{briarLash:['ab_ground',.6],packSignal:['ab_point',.6],guardianBond:['ab_wide',.7],wildheartBloom:['ab_charge',1.2],
      raiseSkeleton:['ab_ground',.6],boneRush:['ab_point',.55],boneArmor:['ab_wide',.7],armyOfTheDead:['ab_charge',1.2]}},
  // COMET MAGE (Blender, Dec 22; tools/blender-heroes/sculpt): switch `mage` in js/data/newLooks.js, off for now (?new=mage)
  heroMage:{url:'assets/models/blender/heroes/mage.glb',height:2.03,glow:0x2e2e2e,alias:{idle:'idle_4',run:'running'},idleArms:{down:20,spread:8},spellClips:1,
    cuts:{slash:['mage_soell_cast',.2,.75],ab_ground:['mage_soell_cast_2',.85,1.75],ab_point:['mage_soell_cast',.6,1.5],ab_charge:['Charged_Spell_Cast',.45,2.15]},
    abilities:{firebolt:['ab_point',.55],frostNova:['ab_ground',.6],stormfall:['ab_charge',1.2]}},
  // THE OWNER'S STARTING HEROES (Meshy, Dec 22), put on the Summoner's skeleton with tools/blender-heroes/rig. Switches heroRogue,
  // heroRanger and heroMage in js/data/newLooks.js. Their clips are cut and timed in tools/blender-heroes/rig/moves.py.
  // ownHold: the clips hold the weapon themselves (no staff raise, no Pose Editor head turn). pair: weapon type held in both hands.
  // hair2: the name of a second hair color that has its own swatches in hero creation (green in <name>.hair.png).
  heroRogue:{url:'assets/models/hero_rogue.glb',height:1.8,glow:0x2e2e2e,spellClips:1,ownHold:1,pair:'dagger',hair2:'Streak',
    alias:{run:'running',ab_twin:'twin',ab_throw:'throw',ab_step:'step',ab_fall:'fall'},
    abilities:{twinStrike:['ab_twin',.6],venomCloud:['ab_throw',.6],shadowstep:['ab_step',.5],nightfall:['ab_fall',1]}},
  heroRanger:{url:'assets/models/hero_ranger.glb',height:1.8,glow:0x2e2e2e,spellClips:1,ownHold:1,
    draw:{arrow:'#c98d52',head:'#ffe9a8',clips:{slash:[[0,.16],[.5,.89]],ab_pierce:[[0,.15]],ab_rain:[[0,.17]],ab_volley:[[0,.33]]}},   // when her hand holds the bowstring (js/looks/bowString.js)
    alias:{run:'running',ab_pierce:'pierce',ab_rain:'rain',ab_volley:'volley',ab_quick:'quick'},
    abilities:{piercingShot:['ab_pierce',.7],arrowRain:['ab_rain',.8],quickstep:['ab_quick',.5],starVolley:['ab_volley',1.1]}},
  heroStarweaver:{url:'assets/models/hero_mage.glb',height:1.95,glow:0x2e2e2e,spellClips:1,ownHold:1,hair2:'Hair tips',
    alias:{run:'running',slash:'cast',ab_point:'point',ab_ground:'ground',ab_charge:'charge',ab_step:'step'},
    abilities:{firebolt:['ab_point',.62],frostNova:['ab_ground',.72],arcStep:['ab_step',.5],stormfall:['ab_charge',1.25]}},
  // THE NEW WARRIOR (the owner's Meshy model, Dec 24), rigged like the three above. Switch `newWarrior` in js/data/newLooks.js. His spin is
  // the old Warrior's own clip; the game turns his body.
  heroDawnguard:{url:'assets/models/hero_dawnguard.glb',height:1.95,glow:0x2e2e2e,ownHold:1,hair2:'Streak',
    alias:{run:'running',ab_cleave:'cleave',ab_spin:'spin',ab_jump:'jump',ab_shout:'cry'},
    abilities:{cleave:['ab_cleave',.6],spinAttack:['ab_spin',0],jumpAttack:['ab_jump',.9],warCry:['ab_shout',1.15]}},
  // THE WARRIOR FOR THE CAMERA BEHIND THE HERO (the owner's Meshy model, Dec 25). Switch `nearWarrior` in js/data/newLooks.js. Same 52 body bones as the
  // others, so every move and weapon fits; his skirt and hair have bones of their own and move live (flow: js/looks/flow.js, numbers
  // js/data/heroFlow.js). near: his own soft shading, shining steel and colored line (js/looks/nearPaint.js). Made by tools/blender-heroes/rig/solar.sh.
  heroSolar:{url:'assets/models/hero_solar.glb',height:1.95,glow:0x2e2e2e,ownHold:1,hair2:'Streak',flow:'solar',near:'solar',sway:1,drag:1,both:1,blow:{cleave:.25},   // both: every weapon is swung with both hands, except one in each (js/looks/bothHands.js, solar_two.py)
      // blow: the hit of this ability waits until the blade is there (solar_moves.py says when)
    alias:{run:'running',ab_cleave:'cleave',ab_cleave2:'cleavetwo',ab_spin:'spin',ab_jump:'jump',ab_shout:'cry'},
    abilities:{cleave:['ab_cleave',.82],spinAttack:['ab_spin',0],jumpAttack:['ab_jump',.9],warCry:['ab_shout',1.15]}},
  // NOLAN, THE MAIN HERO (his look is locked in by the owner). Switch `nolan` in js/data/newLooks.js. The same 52 bones; the knot in his hair, the three loose pieces in front and
  // his tall collar have joints of their own (flow). x_lantern on his left hip is the empty spot for the lantern. movesOf: he moves like the Warrior, fitted to his own arms and legs
  // (js/openCamera/body.js with js/sharedMoves/fit.js). lining: a fourth part one can dye. Made by tools/blender-heroes/rig/nolan.py, notes docs/NOLAN.md.
  heroNolan:{url:'assets/models/hero_nolan.glb',height:1.75,glow:0x2e2e2e,ownHold:1,hair2:'Streak',flow:'nolan',near:'nolan',movesOf:'heroSolar',lining:1,sway:1,drag:1,both:1,blow:{cleave:.25},
    alias:{run:'running',ab_cleave:'cleave',ab_cleave2:'cleavetwo',ab_spin:'spin',ab_jump:'jump',ab_shout:'cry'},
    abilities:{cleave:['ab_cleave',.82],spinAttack:['ab_spin',0],jumpAttack:['ab_jump',.9],warCry:['ab_shout',1.15]}},
  heroMKnight:{url:'assets/models/hero_m_knight.glb',height:1.9,glow:0x2e2e2e,anims:{...HERO_M_ANIMS,run:'assets/models/hero_m.glb'}},
  // opaque: Meshy saved this one as see-through (BLEND); draw it solid.
  crimsonCrab:{url:'assets/models/crimson_crab.glb',height:2,opaque:true},
  // Meshy skeleton with its own clips (Running, Walking, Attack, Dead, Idle); shrunk from 278k to 25k triangles, then to 9k (Dec 22, same look).
  skeleton:{url:'assets/models/skeleton.glb',height:1.8},
  // FIRE: Ember Depths enemies + the Forge Tyrant (owner's Meshy models, 2026-12-20). Rigged ones play their own clips
  // (js/enemyMotion.js 'clips', js/fire/tyrantMotion.js); the beetle and skull have no rig and move in code (js/fire/fireMotion.js).
  // Moving fire on every one of them: js/fire/fireLooks.js (looks set per enemy in js/data/enemies.js `fire`).
  forgeTyrant:{url:'assets/models/fire/forge_tyrant.glb',height:3.4,alias:{idle:'idle_02'}},
  basaltBrute:{url:'assets/models/fire/basalt_brute.glb',height:2.6,alias:{idle:'idle_02',taunt:'chest_pound_taunt'},
    cuts:{attack:['Heavy_Hammer_Swing',.7,1.8],slam:['Charged_Ground_Slam',.7,2.7]}},
  salamander:{url:'assets/models/fire/salamander.glb',height:2.1,alias:{idle:'idle_02',cast:'charged_spell_cast'},cuts:{attack:['Crouch_Pull_and_Throw',2.45,4.4]}},
  lavaBeetle:{url:'assets/models/fire/lava_beetle.glb',height:.95},
  flameSkull:{url:'assets/models/fire/flame_skull.glb',height:1.15},
  // Ice Caverns enemies (owner's Meshy models). alias = extra names for clips (attack, idle).
  // LOOK: recolor / glow / sparkles are optional look fields for any model (see js/fx/enemyGlow.js).
  frostTitan:{url:'assets/models/frost_titan.glb',height:3.1,alias:{attack:'right_hand_sword_slash',idle:'walking'},
    glow:{color:'#6fdcff',strength:1.05,pulse:.6,lo:.7,hi:.95,rim:.45},sparkles:{count:14,color:'#cfefff',size:.26,spread:.32}},
  frostColossus:{url:'assets/models/frostshard_colossus.glb',height:3.4,alias:{attack:'double_combo_attack',idle:'walking'},
    recolor:[{from:'#33363f',to:'#46296f',range:.3}],glow:{color:'#4fa8ff',strength:.4,pulse:.6,lo:.55,hi:.85,rim:.45},sparkles:{count:16,color:'#d4c4ff',size:.26,spread:.32}}};
// NEW LOOKS: the Blender models and their on/off switches are in js/data/newLooks.js.
Object.assign(MODELS,NEW_MODELS,{bossTollkeeper:TOLL_MODEL,bossVesperlock:VESPER_MODEL});
MODELS.bossOrrenDusk=ORREN_MODEL;MODELS.bossLighthouseCrab=CRAB_MODEL;   // LIGHTHOUSE CRAB
Object.assign(MODELS,{bossHush:HUSH_MODEL,bossUnfinished:UNFIN_MODEL});
// SPEED: enemy and boss models are only downloaded in the zones that use them. needModel(key) starts a download; the warm-up
// (js/game/warmFight.js) asks for everything its zone can spawn while the loading screen is up, spawnModel asks for a missing one.
const ON_DEMAND=new Set([...(NEW.mage?[]:['heroMage']),'heroRogue','heroRanger','heroStarweaver','heroDawnguard','heroSolar','heroNolan',...Object.keys(NEW_MODELS),'bossTollkeeper','bossVesperlock','captain','iceTroll','forgeTyrant','crimsonCrab','basaltBrute','salamander','lavaBeetle','flameSkull','frostTitan','frostColossus']);
MODELS.minnow=MINNOW.body;ON_DEMAND.add('minnow');   // OPENING
if(NEW.newNolan){Object.assign(MODELS.heroNolan,{url:!NEW.nolanFace?'assets/models/hero_nolan2_plain.glb':NEW.olderNolan?`assets/models/hero_nolan3${NEW.nolanStubble?'s':''}.glb`:'assets/models/hero_nolan2.glb',height:1.83,flow:'nolan2',face:NEW.nolanFace&&(NEW.olderNolan?'nolan3':'nolan')});CAST.people.heroNolan={};}   // NEWNOLAN: his paint is Nell's, without the old one's face, head and broader body
if(NEW.newMinnow){Object.assign(MODELS.minnow,MINNOW_BODY);}   // NEWMINNOW: her body out of the owner's Meshy model, in the old one's place
if(NEW.castLook)for(const k in CAST.people){if(NEW.castShow){MODELS['before_'+k]={...MODELS[k]};ON_DEMAND.add('before_'+k);}castDef(MODELS[k],k);}   // CAST LOOK
ON_DEMAND.add('bossHush');ON_DEMAND.add('bossUnfinished');
ON_DEMAND.add('bossLighthouseCrab');ON_DEMAND.add('bossOrrenDusk');
const gltfLoader=new GLTFLoader();
const asked=new Set();
function needModel(key){const def=MODELS[key];if(!def||asked.has(key))return;asked.add(key);loadModel(key,def);}
const toonMesh=(o,def)=>{const see=o.material.transparent;o.material=toonOf(o.material);if(see&&o.material.opacity<.9)o.material.depthWrite=false;if(o.material.map){o.material.emissiveMap=o.material.map;o.material.emissive.set(def.glow??0x5a5a5a);}};
// Weapons in their own files: mounted on their bone in the resting pose, so every copy of the model holds its own.
const X=new THREE.Vector3(),Y=new THREE.Vector3();
async function mountProps(def,sceneM){
  const files=await Promise.all(def.props.map(w=>gltfLoader.loadAsync(w.url)));
  def.props.forEach((w,i)=>{const m=files[i].scene;m.traverse(o=>{if(o.isMesh){const own=o.material.name;toonMesh(o,def);if(def.dress==='orrenNew')paintOrren(o.material,own,w.name);if(def.host)paintCaptain(o.material);if(def.dress==='hush')dressHush(o.material,def,true);o.castShadow=true;o.frustumCulled=false;}});
    Y.set(...w.dir).normalize();X.set(...w.face);X.addScaledVector(Y,-X.dot(Y)).normalize();
    const g=new THREE.Group();g.name='prop_'+w.name;g.userData.weapon=w.name;g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,X.clone().cross(Y)));
    m.position.y=-w.grip;g.add(m);g.scale.setScalar(w.length);
    const head=new THREE.Object3D();head.name='head_'+w.name;head.position.y=.36-w.grip;g.add(head);   // the striking end, for effects
    sceneM.updateMatrixWorld(true);const bone=sceneM.getObjectByName(w.bone);bone.getWorldPosition(g.position);sceneM.add(g);bone.attach(g);outline(m,w.ink??.012,def.inkBack);if(def.dress==='hush')inkHush(m);if(def.dress==='unfin')m.traverse(o=>{if(o.isMesh&&!o.userData.ol)dressUnfin(o,def,true);});if(def.dress==='toll')m.traverse(o=>{if(o.isMesh&&!o.userData.ol)dressClub(o.material);});});}
function loadModel(key,def){
  gltfLoader.load(def.url,g=>{const sceneM=g.scene;
    sceneM.traverse(o=>{if(o.isMesh){const own=o.material;toonMesh(o,def);if(def.dress==='vesper'&&own.name==='Paint'){o.geometry=prepare(o.geometry).painted;o.material=doorPaint(own,null,true);}/* VESPERLOCK: the paint of the door he is */if(def.opaque){o.material.transparent=false;o.material.depthWrite=true;}applyLook(o.material,def);if(NEW.nearFoes&&def.near2)nearGiant(o,def,own.name);if(def.edge!=null)o.material.userData.edge=def.edge;if(def.host)paintCaptain(o.material);if(def.dress==='toll')dressToll(o.material,def);if(def.dress==='unfin')dressUnfin(o,def);if(def.dress==='crab')dressCrab(o.material,own.name);if(def.dress==='orren')dressOrren(o.material,own.name);if(def.dress==='orrenNew')paintOrren(o.material,own.name);if(def.dress==='hush')dressHush(o.material,def);o.castShadow=true;o.frustumCulled=false;if(def.lean&&(!o.material.map||o.userData.softMane)){o.castShadow=false;if(!o.material.transparent||o.userData.softMane)o.userData.noOutline=true;}}});   // SPEED: lean = little glowing parts (eyes, lamps) skip the shadow and the ink line: fewer draws per enemy
    const clips={};for(const c of g.animations){
      for(const tr of c.tracks){if(/hips\.position$/i.test(tr.name)&&!def.sway){const v=tr.values;for(let i=0;i<v.length;i+=3){v[i]=v[0];v[i+2]=v[2];}}}   // sway: his hips may move sideways, the clips keep them over his spot themselves
     
      clips[c.name.toLowerCase()]=c;}
    for(const [k,src] of Object.entries(def.alias||{}))if(clips[src])clips[k]=clips[src];   // an alias set by hand wins over a clip of the same name
    // HEROCLIPS: cut the action part out of long Meshy clips (see heroWarrior)
    for(const [k,[src,a,z,o={}]] of Object.entries(def.cuts||{})){const c=clips[src.toLowerCase()];if(!c)continue;
      const sub=THREE.AnimationUtils.subclip(c,k,Math.round(a*30),Math.round(z*30),30);
      for(const tr of sub.tracks)if(o.flat&&/hips\.position$/i.test(tr.name)){const v=tr.values;for(let i=0;i<v.length;i+=3)v[i+1]=v[1];}
      if(o.noHipTurn)sub.tracks=sub.tracks.filter(tr=>!/hips\.quaternion$/i.test(tr.name));
      if(o.faceFwd!=null)faceForward(sub,sceneM,o.faceFwd,clips[o.ref||'running']);
      clips[k]=sub;}
    const box=new THREE.Box3().setFromObject(sceneM);const sz=box.getSize(new THREE.Vector3());
    def.scale=def.height/sz.y;def.lift=-box.min.y*def.scale;def.scene=sceneM;def.clips=clips;if(def.cast)castModel(def,def.cast);/* CAST LOOK */
    const extra=Object.entries(def.anims||{});
    Promise.allSettled(extra.map(([name,spec])=>{const o=typeof spec==='string'?{url:spec}:spec;return gltfLoader.loadAsync(o.url).then(a=>{const c=a.animations[0];if(!c)return;
      // keep only bone rotations for bones this model has, so each hero keeps its own proportions and hip height
      c.tracks=c.tracks.filter(tr=>tr.name.endsWith('.quaternion')&&sceneM.getObjectByName(tr.name.slice(0,-11))&&!(o.upperOnly&&/Hips|UpLeg|Leg|Foot|Toe/.test(tr.name)));
      retarget(c,a.scene,sceneM);c.name=name;clips[name]=c;});})).then(()=>def.props&&mountProps(def,sceneM).catch(e=>console.warn('Weapon failed:',def.url,e))).then(()=>nearWait(def)).then(()=>{def.ready=true;sendSoon(sceneM);});
  },undefined,err=>{def.failed=true;console.warn('Model failed, using fallback shape:',def.url);});}
// SPEED: the Dandledown has creatures of its own and no townspeople, so of the bodies every land used to fetch it needs one: the sailor (the Ghost Shipmate of a soul).
// The hero's own body is asked for by js/heroModel.js. Another land may only join after a look at who calls spawnModel there without asking first (Redmoon's people do).
const LEAN=new URLSearchParams(typeof location==='undefined'?'':location.search).get('zone')?.match(/^(bloomland|newBellwake|hoist|homeIsland|fireIsland|fireFoot)$/)?new Set(['sailor']):null;
for(const key in MODELS)if(!ON_DEMAND.has(key)&&(!LEAN||LEAN.has(key)))needModel(key);
// Rigs made in different places can rest their bones at different angles. Apply each rotation relative to the
// bone's resting angle (target rest * inverse(source rest) * key), so a clip from one rig plays upright on another.
function retarget(clip,src,dst){const pre=new THREE.Quaternion(),q=new THREE.Quaternion();
  for(const tr of clip.tracks){const n=tr.name.slice(0,-11);const a=src.getObjectByName(n),b=dst.getObjectByName(n);if(!a||!b)continue;
    pre.copy(b.quaternion).multiply(a.quaternion.clone().invert());const v=tr.values;
    for(let i=0;i<v.length;i+=4){q.fromArray(v,i).premultiply(pre);q.toArray(v,i);}}}
// faceFwd: take the hips' turn around the up axis out of a clip so the body faces its resting way (keep = share of
// the clip's own back-and-forth turn that stays, 0..1). Tilts and every other bone are untouched.
function faceForward(clip,root,keep,ref){root.updateMatrixWorld(true);
  for(const tr of clip.tracks){if(!/hips\.quaternion$/i.test(tr.name))continue;const hips=root.getObjectByName(tr.name.slice(0,-11));if(!hips)continue;
    const pq=new THREE.Quaternion();hips.parent.getWorldQuaternion(pq);const up=new THREE.Vector3(0,1,0).applyQuaternion(pq.invert());
    const twistAng=q=>{const d=q.x*up.x+q.y*up.y+q.z*up.z;return 2*Math.atan2(d,q.w);};
    const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),v=tr.values,q=new THREE.Quaternion(),tw=new THREE.Quaternion();
    // facing to aim for: the average turn of a reference clip that already faces forward (the run), else the bind pose
    const avg=vals=>{let x=0,y=0;for(let i=0;i<vals.length;i+=4){q.fromArray(vals,i);const a=twistAng(q);x+=Math.cos(a);y+=Math.sin(a);}return Math.atan2(y,x);};
    const rt=ref?.tracks.find(t=>t.name===tr.name);const rest=rt?avg(rt.values):twistAng(hips.quaternion);let sx=0,sy=0;const angs=[];
    for(let i=0;i<v.length;i+=4){q.fromArray(v,i);const a=twistAng(q);angs.push(a);sx+=Math.cos(a);sy+=Math.sin(a);}
    const mean=Math.atan2(sy,sx);
    angs.forEach((a,n)=>{const i=n*4;q.fromArray(v,i);
      const swing=tw.setFromAxisAngle(up,a).invert().multiply(q);                    // q = twist * swing (up is in parent space)
      q.copy(tw.setFromAxisAngle(up,rest+wrap(a-mean)*keep)).multiply(swing);q.toArray(v,i);});}}
const tintCache=new Map();
// tint: a color ('#hex'), or (LOOK) an object of look overrides for this enemy: {color?, recolor?, glow?, sparkles?} (see js/fx/enemyGlow.js).
import { actorMaterial } from './graphics/actors.js';   // GRAPHICS
function spawnModel(key,tint){const def=MODELS[key];if(!def||!def.ready){needModel(key);return null;}
  const inst=SkeletonUtils.clone(def.scene);
  const tObj=tint&&typeof tint==='object'?tint:null,tCol=tObj?tObj.color:tint;
  const look=tObj?{...def,...tObj}:{...def,recolor:null};   // a plain color tint replaces the model's own recolor
  if(tint){const tk=tObj?JSON.stringify(tObj):tint;inst.traverse(o=>{if(o.isMesh){const ck=o.material.uuid+tk;if(!tintCache.has(ck)){const m=o.material.clone();if(tCol){m.color.set(tCol);m.emissive.set(tCol).multiplyScalar(.45);}applyLook(m,look);tintCache.set(ck,m);}o.material=tintCache.get(ck);}});}
  inst.traverse(o=>{if(o.isSkinnedMesh)actorMaterial(o.material,key.startsWith('boss')||def.height>=4||key==='forgeTyrant'?'boss':/^hero/.test(key)?'hero':'');});  // GRAPHICS
  inst.scale.setScalar(def.scale);inst.position.y=def.lift;
  const body=new THREE.Group();body.userData.modelKey=key;if(def.both)body.userData.both=true;body.add(inst);if(!(NEW.nearFoes&&def.near2)&&!def.cast)outlineSkinned(inst,def.inkBack);if(def.host)dressCaptain(inst,body);/* NEWCAPTAIN */if(def.dress==='orrenNew')dressOrrenNew(inst,body);if(def.flow)addFlow(inst,def.flow);if(def.longCloth)addLongCloth(inst,def.longCloth);if(def.face)addFace(inst,def.face);/* NEWMINNOW */if(def.near)nearInk(inst,def.near);if(def.dress==='toll')dressInk(inst);if(def.dress==='hush')inkHush(inst);   // inkBack: see outlineMat in js/core.js. modelKey: per-model grips (js/data/grips.js)
  if(look.glow)keepTime(inst);addSparkles(body,tObj&&tObj.sparkles?key+JSON.stringify(tObj.sparkles):key,look);   // LOOK
  const mixer=new THREE.AnimationMixer(inst);const acts={};for(const k in def.clips){acts[k]=mixer.clipAction(def.clips[k]);}
  const first=acts.run||Object.values(acts)[0];if(first){first.play();first.time=Math.random()*first.getClip().duration;}
  roomOf(body);
  return {body,mixer,acts,run:first};}
// SPEED: how much room an animated body takes, so three.js knows when it is off screen. three.js works that out point by point for every
// new body, in the frame you first see it (a camp of five cost several frames' worth). One count per model is enough: the copies share it.
const rooms=new WeakMap();
function roomOf(body){let fresh=false;body.traverse(o=>{if(!o.isSkinnedMesh||o.boundingSphere)return;let s=rooms.get(o.geometry);
  if(!s){if(!fresh){body.updateMatrixWorld(true);fresh=true;}o.computeBoundingSphere();s=o.boundingSphere.clone();s.radius*=1.15;rooms.set(o.geometry,s);}
  o.boundingSphere=s.clone();});}


// Attach an object (weapon, shield, prop) to a bone so it follows the animation.
// size = how big it should be in the model's own units (so it grows with the model); rot = rotation in the bone's space; offset = shift inside the object (its own units).
function attachToBone(root,boneName,obj,{size=1,rot=[0,0,0],offset=[0,0,0]}={}){
  const bone=root.getObjectByName(boneName);if(!bone)return null;root.updateMatrixWorld(true);
  const ps=root.getWorldScale(new THREE.Vector3()).x;const ws=bone.getWorldScale(new THREE.Vector3()).x/ps;const pivot=new THREE.Group();obj.position.set(...offset);pivot.add(obj);
  pivot.scale.setScalar(size/ws);pivot.rotation.set(...rot);bone.add(pivot);return pivot;}
export {attachToBone,MODELS,gltfLoader,tintCache,spawnModel,needModel};
