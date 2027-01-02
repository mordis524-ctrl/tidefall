// NEW LOOKS (Dec 22): the models made in Blender, and the switch for each one.
// What goes on (the owner, Dec 23): we shoot for a 9, and anything a blind second scorer puts over an 8 stays in the game.
// TO SWITCH ONE BACK TO ITS OLD MODEL: change its `true` to `false` in NEW. That is the only line to touch.
// To compare without changing anything: add &old=captain,crab (or &old=all) to a game link.
import { CREATOR } from './creator.js';   // CREATOR MODE is off
import { ASKED, DEMO, HOME, IN } from './evershore.js';   // EVERSHORE
import { KEEP_DEMO, OFF } from './keepDemo.js';   // KEEPDEMO
export const NEW = {
  // heroes
  mage: false,          // the Comet Mage. OFF until the owner says yes; try him with &new=mage on a game link
  heroMage: true,       // the owner's three starting heroes (Dec 22): Starweaver, the Mage
  heroRogue: true,      // Nightstride, the Rogue
  heroRanger: true,     // Verdant, the Ranger
  newWarrior: true,     // on by the owner's word (Dec 24, 7:50 am). The new Warrior in blue, steel and gold; the old one: &old=newWarrior on a game link
  nearWarrior: false,   // the Warrior made for the camera behind the hero (the owner's Meshy model, Dec 25): sun on his back, live skirt and hair, shining steel. Waits for the owner: &new=nearWarrior, together with the test: &new=openCamera,nearWarrior
  nolan: false,         // NOLAN, the main hero, in the Warrior's place (docs/NOLAN.md). Not in nearAll. In the demo since Dec 29, his yes (ASKED in js/data/evershore.js). Elsewhere: &new=nearAll,packHits,lowBlade,nolan
  noEcho: true,         // NO ECHO (the owner, Dec 29: "a weird echo around him when he's moving"): the soft contact shade no longer draws ghost edges around whoever stands close to the camera (js/graphics/post.js). Before: &old=noEcho
  newNolan: true,       /* on by the owner's word (Jan 1, 12:58 pm: "Turn Nolan on"), wherever Nolan plays. Before: &old=newNolan */ // NEWNOLAN: Nolan out of the owner's newer model (Jan 1), in the old one's place: assets/models/hero_nolan2.glb (tools/blender-heroes/rig/nolan2.py, docs/NOLAN.md). Only where `nolan` is on (the demo); &new=newNolan turns nolan and castLook on elsewhere
  nolanFace: true,      /* on since Jan 1, 2027, by his rule that finished things go on. Before: &old=nolanFace */ // NOLANFACE: the new Nolan with real eyes, lids, a mouth that opens, brows that move and a chin that stays with his head (tools/blender-heroes/rig/nolan2_face.py, js/looks/face.js, docs/NOLAN.md). Off: assets/models/hero_nolan2_plain.glb
  olderNolan: true,     /* his go for the build, Jan 1, 9:37 pm; on by his rule that finished things go on. Before: &old=olderNolan */ // OLDERNOLAN: Nolan at about 26 instead of 19, to fit his voice: assets/models/hero_nolan3.glb (tools/blender-heroes/rig/nolan3.py, docs/NOLAN.md). Needs nolanFace
  nolanStubble: true,   /* his pick, Jan 1, 10:04 pm: "I like him with the stubble", up into his sideburns. Clean-shaven: &old=nolanStubble */ // NOLANSTUBBLE: the older Nolan with light stubble, hero_nolan3s.glb
  newMinnow: true,      /* on by the owner's word (Jan 1, 2:49 and 3:02 pm: "100% a yes"), wherever Minnow shows up. Before: &old=newMinnow */ // NEWMINNOW: Minnow out of the owner's Meshy model (Jan 1, 2027), in the old one's place: assets/models/minnow2.glb (tools/blender-heroes/minnow/build.py and rig/minnow.py, js/data/minnowLook.js, docs/MINNOW.md). Turns castLook on
  benchSit: true,       /* on, Jan 1, 2027 (his go, 3:31 pm). Before: &old=benchSit */ // BENCHES: Nolan really sits down on the benches in Hoist while the hours go by (js/town/benches.js), and Nell sits on her rowboat with the recorded sitting motion (js/soulDemo/soulBody.js). Both: js/looks/sitMotion.js, docs/MOTIONS.md
  minnowShow: false,    // NEWMINNOW: only by ?minnowShow in Hoist, never by itself: she stands between the new Nolan and Nell, the key 9 goes through her motions (js/looks/minnowShow.js)
  castLook: false,      // CAST LOOK: Nell's paint on Nolan and Minnow, no ink line; Nolan 1.83 m with bigger eyes and bolder brows (js/looks/castPaint.js, castFace.js, numbers js/data/castLook.js, docs/CAST_LOOK.md). Not in nearAll. In the demo since Dec 29, his yes. Elsewhere: &new=nolan,castLook. ?castShow in Hoist = the three in a row, before and after
  sturdyNolan: true,    // on by the owner's word (Dec 31, 5:09 pm: "2 looks better"). STURDY: Nolan broader at the same height, wherever he wears castLook (js/looks/sturdy.js, numbers `sturdy` in js/data/castLook.js, docs/CAST_LOOK.md). Before: &old=sturdyNolan. ?sturdyShow = the key 9 goes back and forth
  sturdyShow: false,    // STURDY: only by ?sturdyShow, never by itself
  newTownsmen: false,   // NEW TOWNSMEN: four townspeople out of the owner's Meshy townsman (Dec 29) stand beside Nolan and Nell in Hoist (js/looks/townShow.js, js/data/packPeople.js townsman2, docs/PACKS.md). Only there, and nobody of the village changes. Waits for the owner: &new=...,newTownsmen
  newTownswomen: false, // NEW TOWNSWOMEN: four women out of the owner's Meshy townswoman (Dec 29) between them in the same row (js/looks/townShow.js, js/data/packPeople.js townswoman, docs/PACKS.md). Turns newTownsmen on. Waits for the owner: &new=...,newTownswomen
  moreMotions: true,    // MOREMOTIONS (the owner's go, Jan 1, 2027, 6:16 pm): the second batch of Mixamo motions in Hoist: a second way to talk, laughing, waving, a mug at the bar, Patty tends the bar, dancing, leaning on a wall, turning with real steps. Before: &old=moreMotions. js/data/townMotions.js, js/town/bodies.js, docs/MOTIONS.md
  townMotions: true,    // TOWNMOTIONS (the owner's go, Jan 1, 2027): the Mixamo motions on the people of Hoist: they sit down and get up, talk, and pick things up at the shops. Before: &old=townMotions. js/data/townMotions.js, js/packs/motions.js, js/town/seating.js, js/town/errands.js, docs/MOTIONS.md
  newWendell: true,     /* on by the owner's word (Jan 1, 1:48 pm: "Yes, please turn them on"). Before: &old=newWendell */ // NEWWENDELL: Old Wendell in Hoist out of the owner's Meshy model (Jan 1, 2027): assets/models/packs/people/wendell.glb (tools/atelier/packs/wendell.py, docs/PACKS.md "Old Wendell"). ?wendellShow in Hoist = he stands in a row with Nolan, Nell and two villagers
  waterMenus: true,     /* on by the owner's word (Jan 1, 2027, 6:15 pm: "Yes, turn them on. They look beautiful."). Before: &old=waterMenus */ // WATERMENUS: the title, pause and settings are words on water, no boxes, no gold; it ripples under the chosen word (js/menuWater/, css/menuWater.css, looks js/data/menuLooks.js, docs/WATER_MENUS.md).
  newOrison: true,      /* on since Jan 1, 2027, his rule "finished things go on right away". Before: &old=newOrison */ // NEWORISON: Orison over Halfstorm out of the owner's Meshy model (Jan 1, 2027), in the old flying whale's place: assets/models/blender/newvale/orison.glb (tools/atelier/orison/), js/land/newvale/orison.js, numbers js/data/land/newvale/orison.js, docs/NEWBELLWAKE.md "Orison"
  tessShow: false,      // FACEKIT: only by ?tessShow in Hoist: Tess in a row with Nolan, Nell and two villagers
  wendellShow: false,   // NEWWENDELL: only by ?wendellShow, never by itself
  calmEdge: true,       // CALM EDGE: Nell has the warm edge of light everybody has, never the sea green one, in a fight neither (js/soulDemo/soulBody.js, js/data/soulBodies.js `calm`). The owner, Dec 29, 11:07 pm. The green one: &old=calmEdge
  newFolk: true,        // NEW FOLK: everybody grown up in Hoist, on Halfstorm and at the attack wears the owner's townsman or townswoman (FOLK in js/data/packPeople.js, js/town/bodies.js). On for everybody since Dec 29, his word ("we want them both switched on"). Before: &old=newFolk
  castShow: false,      // CAST LOOK: only by ?castShow, never by itself
  swordHold: false,     // SWORD HOLD: Nolan's hand really closes around the handle (js/data/swordHold.js, tools/heroes/close_grip.py), a fighting stance out of the free move pack while enemies are near, and a calm one while there are none (js/openCamera/ready.js). Not in nearAll. In the demo since Dec 29, his yes (ASKED in js/data/evershore.js). Elsewhere: &new=nearAll,packHits,lowBlade,nolan,swordHold
  trueHold: false,      // HUMAN HANDS for the new Warrior: his wrists and forearms stay within what a real arm can do, the sharp side leads, no weapon goes through the ground (js/looks/trueHold.js, numbers js/data/trueHold.js). Not in nearAll until the owner says yes: &new=nearAll,trueHold
  oneHand: false,       // ONE HAND for the new Warrior's small weapons: the free arm keeps one place, bent, fist closed, and pulls back against each swing (js/looks/freeArm.js, numbers js/data/oneHand.js). Big weapons keep both hands. Turns trueHold on. Not in nearAll until the owner says yes: &new=nearAll,oneHand
  animeSwing: false,    // ANIME: the new Warrior's third hit with a twisted wind-up, a very quick cut and a deep lunge (js/data/animeSwing.js). Only with both hands on one weapon. Waits for the owner: &new=openCamera,nearWarrior,animeSwing
  packHits: false,      // THE PACK'S HITS for the new Warrior's small weapons: hits one and two from the free move pack (CC0), the anime third hit, and a free arm that swings along instead of staying at his chest (js/data/packHits.js, tools/blender-heroes/rig/solar_pack.py). Turns oneHand and animeSwing on. Waits for the owner: &new=nearAll,packHits. The version before: &new=nearAll,oneHand,animeSwing
  // bosses
  captain: true,        // The Drowned Captain, his anchor and lantern
  captainFine: true,    // on by the owner's word (Dec 26, 2:25 pm: "I think he's perfect"). THE CAPTAIN UP CLOSE: ChatGPT's finer sculpt of him, his anchor and his lantern (Dec 26). Same bones, moves and seconds. Looks only, his fight for the close camera is `captainNear`. The one before: &old=captainFine on a game link
  newCaptain: false,    // NEWCAPTAIN: the owner's Meshy Captain (Dec 29): candle crown, tablecloth cape, a new anchor, all his moves, a new entrance and end. His fight and its numbers stay. In the demo since Dec 29, his yes (ASKED in js/data/evershore.js). Elsewhere (docs/NEWCAPTAIN.md)
  captainCandles: true,  // his candles go out one by one as he loses health (the owner, Dec 29: yes). Only with `newCaptain`. As before: &old=captainCandles
  iceTroll: true,       // The Frost Troll and his hammer
  emberTyrant: true,    // The Forge Tyrant and his hammer
  brasscap: true,       // world boss
  mistralune: true,     // world boss
  giantSwings: false,    // SWINGS: Halfstorm's two bosses have a plain blow of their own between the big ones: Brasscap's claws, Mistralune's antlers over the grass (numbers: SWINGS in js/data/land/newvale/giants.js, clips: tools/atelier/giants/swings.py). In the demo since Dec 29, his yes. Elsewhere: &new=giantSwings
  mistraluneNear: false, // MISTRALUNE UP CLOSE: ChatGPT's finer sculpt (Dec 26), a mane that lies along his neck, and a death of his own: he lies down and his moon goes back to the sky. Waits for the owner: &new=mistraluneNear
  orren: true,          // Orren, Keeper of Dusk (castle)
  // enemies
  sailor: true,         // Drowned Sailor
  archer: true,         // Puffer Gunner (was Drowned Archer; fires a water ball)
  crab: true,           // Plunder Crab (was Crimson Crab; the barrel crab)
  skeleton: true,       // Rattling Skeleton
  frostTitan: true,     // Frost Titan
  basaltBrute: true,    // Basalt Hammer Brute
  iceMobs: true,        // Ice Caverns: Snowglobe Imps and Icicle Lobbers instead of sailors, skeletons and archers
  castleGuards: true,   // Lacquer Guard, Gilt Rattler, Roseglass Bow
  cinderSnail: true,    // Ember Depths: Cinder Snails among the Lava Beetles (made by ChatGPT)
  // weapons and gems (made by ChatGPT)
  cutlass: true, broadsword: true, sabre: true, greatsword: true, warhammer: true, lastWatch: true,
  staff: true, crystalstaff: true, moonstaff: true, wand: true, emberwand: true, dagger: true, kris: true, stiletto: true,
  longbow: true, shortbow: true, recurvebow: true, battleaxe: true, cleaver: true, morningstar: true, runeblade: true, claymore: true,   // Dec 22, made by Claude
  owltotem: true, seedtotem: true,
  boatbuilder: false,   // HOUSE: the boatbuilder's house (ChatGPT's sculpt) as a test piece in the Dandledown, to walk around it (js/land/bloom/house.js). Not in nearAll. Its real place is the village by Bellwake's docks. Try: ?play&zone=bloomland&lvl=14&new=nearAll,boatbuilder&noarrival&nogiants
  playerBoat: false,    // OWNBOAT: the hero's own boat out of loose pieces (ChatGPT's sculpt, js/data/playerBoat.js), beside the pier of the new Bellwake: walk on it, change every piece at its wheel. Not in nearAll. Turns on newBellwake. Try: ?play&zone=newBellwake&lvl=10&new=nearAll,playerBoat&spot=boat&noarrival
  villageHomes: false,  // HOMES: the village homes kit (ChatGPT's sculpt, js/data/villageHomes.js) in the new Bellwake: a street by the village gate to walk around in with the Kiln House (HOUSES in js/data/packVillage.js), and the rooftops in the cove. Not in nearAll. Turns on newBellwake. Try: ?play&zone=newBellwake&lvl=10&new=nearAll,villageHomes&spot=homes&noarrival
  tavernRoom: false,    // Also the camera inside houses (js/house/) and no weapons in towns and houses (js/places/calm.js), both waiting for the owner. FURNITURE: the furniture kit (ChatGPT's sculpt, js/data/furniture.js) in a test tavern with a store and a guest room on the meadow of the new Bellwake (js/data/land/newvale/tavernRoom.js). Not in nearAll. Turns on newBellwake. Try: ?play&zone=newBellwake&lvl=10&new=nearAll,tavernRoom&spot=tavern&noarrival
  townCalm: false,      // TOWNCALM: no weapons and no blows in towns and houses (js/places/calm.js). Comes on with tavernRoom and hoist. Waits for the owner
  hoistPieces: false,   // PIECES: the owner's eight small pieces in Hoist (ChatGPT's sculpts): big wheel, rope baskets, three stalls, flower tubs (js/data/land/hoist/pieces.js, docs/HOIST.md). On in the demo (IN in js/data/evershore.js). Off = the stand-ins. Try: ?play&zone=hoist&lvl=6&new=nearAll,packHits,lowBlade,hoist,hoistPieces&noarrival&fps
  fireIsland: false,    // FIREISLAND: the fire island, two zones made for the camera behind the hero: fireFoot (the landing and the pillar) and fireIsland (the land on top, the reverse volcano). js/data/land/fireisland/, js/land/fireisland/, docs/FIREISLAND.md. Test: ?play&zone=fireFoot&lvl=1&new=fireIsland,nearAll,packHits,lowBlade
  homeIsland: false,    // HOMEISLAND: Nolan's island with the broken lighthouse, a zone of its own made for the camera behind the hero (js/data/land/northland/, js/land/northland/, docs/NORTHLAND.md). Not in nearAll. Live by its own address, ?play&zone=homeIsland&lvl=1 (below); false here keeps every other land as it is
  islandBeauty: true,    // ISLANDBEAUTY: step 2 of Nolan's island: grass, a river of white flowers along the old stones, blossoms on the cliffs, his camp, shells and washed up things, gulls (js/data/land/northland/flora.js, camp.js, js/land/northland/camp.js). Only on that island. On since Dec 30, 0:47 am, his yes. Before: ?play&zone=homeIsland&lvl=1&old=islandBeauty
  homeStart: false,     // HOMESTART: the demo begins on Nolan's island, and a stand-in boat on its big beach takes him to Halfstorm's pier (HOME in js/data/evershore.js, js/evershore/home.js). Only with evershore. On in the demo since Dec 30 (ASKED there). Without it: &old=homeStart
  openingFilm: false,   // OPENINGFILM: the painted opening film with the Seer's voice between New Hero and Nolan's island (js/evershore/openingFilm.js, OPENING_FILM in js/data/evershore.js). Only in the demo, on there since Jan 1, his yes (ASKED in js/data/evershore.js). Without: ?evershore&old=openingFilm
  rockCrab: false,      // ROCKCRAB: the crab fight on Nolan's island, from the fire down to the raft beach, with the big rock crab at its end (js/evershore/crabFight/, js/boss/rockCrab.js, numbers js/data/rockCrab.js, docs/ROCKCRAB.md). Only with its own link: ?play&zone=homeIsland&lvl=1&evershore&new=rockCrab. Waits until day two is built around it
  threeDays: false,     // THREEDAYS: the three days on Nolan's island, day one so far (js/evershore/dayOne/, words and places js/data/dayOne/story.js, docs/NORTHLAND.md "Step 3"). Only in the demo, where it is ON since Jan 1 (`ASKED`, js/data/evershore.js). Before: ?evershore&old=threeDays
  wendellBrings: false, // THREEDAYS: Wendell brought them to Halfstorm. Comes on with day three; until then he sails there by himself and nobody in Hoist says anything else
  dayTwo: false,        // DAYTWO (ON in the demo since Jan 2, 2027): day two on Nolan's island, from the night by the fire through the crab fight to the storm (js/evershore/dayTwo/, words and places js/data/dayTwo/story.js, docs/NORTHLAND.md "Day two"). Needs threeDays, brings rockCrab with it on the island, and joins dayThree. Only in the demo. Before: ?evershore&old=dayTwo
  bigTalk: false,       // BIGTALK: whoever talks stands big on the screen, from the waist up, over one calm picture (js/talk/stage/, js/data/talkStage.js, docs/NORTHLAND.md "The talking test"). The owner's pick, Jan 1, 2027. ON in the demo (`ASKED`): days one and three on Nolan's island. The quests of the lands come next. Before: ?evershore&old=bigTalk
  newTess: true,        /* his list for the night of Jan 1, 2027: put her in place of the old one. Before: &old=newTess */ // FACEKIT: Tess out of the owner's Meshy model, with a face that lives: assets/models/packs/people/tess.glb (tools/atelier/packs/tess.py, docs/PACKS.md "Tess")
  flySlash: false,      // FLYSLASH: Nolan's slash throws a short flying crescent (same damage, reaches 9 m, heavier hit and sound), his spin is a bit bigger and brighter. js/data/flySlash.js, js/fx/flySlashFx.js. ON in the demo since Jan 2, 2027 (`ASKED`). Before: ?evershore&old=flySlash
  nellFace: false,      // FACEKIT: Nell's face lives: eyes that turn, lids, brows, a mouth with teeth (assets/models/souls/nell_face.glb, tools/blender-heroes/facekit/). ON in the demo since Jan 2, 2027 (`ASKED`). Before: ?evershore&old=nellFace
  townTalk: false,      // TOWNTALK: the big people in the quest talks of a town, mouths without recordings (js/talk/stage/town.js). Hoist (all its talks) and Nell's meeting on Halfstorm so far. ON in the demo since Jan 2, 2027 (`ASKED`). Needs bigTalk. Before: ?evershore&old=townTalk
  dayThree: false,      // DAYTHREE: day three on Nolan's island, from the morning after the storm to Halfstorm's pier, and the necklace he wears from then on (js/evershore/dayThree/, words and places js/data/dayThree/story.js, docs/NORTHLAND.md "Day three"). Only in the demo. ON in the demo since Jan 2, 2027, after day two. Alone: ?evershore&old=dayTwo&new=dayThree
  hoist: false,         // HOIST: the fishing village of Halfstorm, a zone of its own: streets, people with a day of their own, a tavern, a store, four side quests, and towns that talk about what you did (js/town/, js/fame/, docs/HOIST.md). Also turns on newBellwake, where two of its quests lead. Not in nearAll. Waits for the owner. Try: ?play&zone=hoist&lvl=6&new=nearAll,packHits,lowBlade,hoist
  villageRaid: false,   // RAID: the Drowned Captain's crew comes out of the sea and attacks Halfstorm's village, with the pieces on the beach and the street that comes down (js/data/land/newvale/raid.js, js/land/newvale/raid/, docs/NEWBELLWAKE.md "The attack"). Not in nearAll. Turns on newBellwake. Waits for the owner. Try: ?play&zone=newBellwake&lvl=5&new=nearAll,villageRaid&spot=raid&raid=now&noarrival
  tessAtGate: false,    // TESSGATE: after the attack on the beach Tess stands by the drawbridge, thanks him and sends him in to Ike (TESS in js/data/evershore.js). On in the demo since Dec 29, his yes (ASKED in js/data/evershore.js). Off (?evershore&old=tessAtGate) = only the line in the corner and the light lead him in
  tessSword: false,     // TESSSWORD: his sword breaks on the last blow on the beach, nothing but fists until Tess has made him a new one at the cold forge, a chain on the Keep's door only that sword cuts, Hank in his cell (js/data/tessSword.js, js/tessSword/, docs/EVERSHORE.md "Tess's sword"). Only with hoist and villageRaid. Waits for the owner. Try: ?evershore&new=tessSword
  keepDemo: false,      // KEEPDEMO: the small demo, only the Drowned Keep with its two bosses (js/keepDemo/, js/data/keepDemo.js, docs/KEEPDEMO.md). Only by its own address, ?keepdemo
  evershore: false,     // EVERSHORE: the demo of Halfstorm in one piece, pier to lit forge, with heroes of its own (js/evershore/, js/data/evershore.js, docs/EVERSHORE.md). Alone, only the Warrior. Its own address: ?evershore. Waits for the owner
  valeLife: false,      // VALELIFE: Halfstorm's monsters, bosses and chests (js/data/land/newvale/camps.js, docs/NEWBELLWAKE.md "Step 3"). Comes on with newBellwake. Without them: &old=valeLife
  newBellwake: false,   // NEWVALE: the redesigned Bellwake Vale for the camera behind the hero, a land of its own beside the old one (docs/NEWBELLWAKE.md). Waits for the owner. Try: ?play&zone=newBellwake&lvl=10&new=nearAll,newBellwake
  bloomland: false,     // BLOOM: the Dandledown, the first land attached to Bellwake Vale, and the crack in the rim that leads there (docs/BLOOMLAND.md). Waits for the owner. Try: ?play&zone=bellwake&new=bloomland&valeSpot=pass&lvl=12
  softHills: false,     // BLOOM: a hill between the camera and the hero turns to thin mist, and clicks go through it (js/land/bloom/veil.js, numbers js/data/land/bloomVeil.js). Waits for the owner: &new=bloomland,softHills
  butterflyView: false, // BLOOM: B or the button under the small map: the blue butterfly carries the camera up, and one looks out over the Dandledown (js/land/bloom/butterflyView.js, numbers js/data/land/bloomView.js). Waits for the owner: &new=bloomland,butterflyView
  squeeze: false,       // BLOOM: the pass between Bellwake and the Dandledown with real rock: the hero squeezes through, the camera sinks behind him, and the first time he comes out it flies over the land (js/land/bloom/squeeze.js, arrive.js, numbers js/data/land/bloomSqueeze.js). Waits for the owner. &spot=arrive: only the coming out, &flight: the flight every time
  nearBloom: false,     // BLOOM: small flowers with depth and stems, softer grass and calmer rock in the Dandledown, made for the camera behind the hero (js/land/bloom/coverNear.js, rock.js, numbers NEARCOVER and NEARROCK in js/data/land/bloomColors.js). Waits for the owner: &new=openCamera,nearBloom
  windmill: false,      // BLOOM: the real windmill on Millstone Hill in the Dandledown, asleep (js/land/bloom/mill.js, numbers and words js/data/land/bloomMill.js). Waits for the owner. &mill=ready: the brake by its door wakes it, &mill=awake: it turns
  clearBlows: false,    // BLOWS: the Dandledown's enemies lean back and flash before a blow, give way when they are hit, and red shapes on the ground get a low wall. Needs openCamera (js/data/blows.js). Waits for the owner: &new=openCamera,clearBlows
  bossSigns: true,     /* on by the owner's word (Jan 1, 11:29 am: turn all of it on for one big test). Before: &old=bossSigns */ // BOSS SIGNS: every boss of the demo paints his warnings in his own picture: stars, anchors in black water, cage bars, bells (js/data/bossSigns.js, js/fx/bossSigns.js)
  quietFoes: true,     /* on by the owner's word (Jan 1, 11:29 am: turn all of it on for one big test). Before: &old=quietFoes */ // QUIET FOES: no red shapes on the ground for ordinary creatures, their bodies say it alone, louder than before (QUIET in js/data/blows.js, js/land/foes/tells.js)
  blueSpark: true,     /* on by the owner's word (Jan 1, 11:29 am: turn all of it on for one big test). Before: &old=blueSpark */ // BLUE SPARK: a swirl of blue sparkles instead of the gold star over whoever he should go to (SPARK in js/data/questLook.js, js/quests/spark.js)
  dangerMarks: false,   // the tide seal by the names of elites, rares and bosses: how dangerous he is for YOU (js/data/bossMarks.js, js/marks/). Waits for the owner
  butterflyFriend: false, // FLUTTER: the blue butterfly comes along and warns once about a boss who is far too strong (js/butterfly/, numbers and words js/data/butterflyFriend.js). Waits for the owner
  bossStories: false,   // STORIES: after the first win over a big boss, a voice tells who he was. Read them again in the pause menu (js/stories/, words js/data/bossStories.js). Waits for the owner
  wanderers: false,     // PEACE: creatures who walk about and never attack first (js/peace/, js/data/wanderers.js). Waits for the owner
  duskGuardian: false,  // Orren, Keeper of Dusk, as the brutal guardian of Larkglass Castle (js/data/duskGuardian.js, js/boss/orren.js). Waits for the owner
  newOrren: false,      // THE NEW ORREN (the owner's Meshy body, Dec 27): a dark royal guard without legs, a real cage with a morning and four birds in his chest, a fight without a clock (js/data/orrenNew.js, docs/NEWORREN.md). In the demo since Dec 29, his yes (ASKED in js/data/evershore.js). Turns nothing else on
  soulFlames: true,     // on by the owner's word (Dec 24; frozen glass with black marks, 1:28 pm). SOULS: all twelve are flames of glass with their own mark cut in. The old balls: &old=soulFlames (js/data/soulFlames.js)
  tidestones: true,     // the five gem pictures, one per rank
  // extras
  bossClips: false,     // after a boss falls: a button that saves the fight as a video (js/share/clip.js)
  // places
  livingCamps: true,    // Bellwake: camps are already there, doing something, and notice you (js/bellwake/calm.js)
  valeGround: true,     // Bellwake (on by the owner's word, Dec 23, 10:47 am): painted meadow and paths, its own light, groves with clearings (js/kit/groundStrokes.js, colors in js/data/valeGround.js)
  giantBlows: true,     // Bellwake's two world bosses: spikes, slabs and stars that really come out of the ground and the sky (js/fx/valeGiantFx.js; what plays when: js/data/valeGiants.js)
  strangeThings: false,  // Bellwake: rare events and their big shout (js/strange/, odds in js/data/strangeThings.js)
  petalWindow: true,     // on by the owner's word (Dec 23). Bellwake: trees keep their size and open a soft window in their petals (numbers in js/data/petalWindow.js)
  groveTree: true,      // Applebell Green: the painted leafy trees (colors in js/data/treeLooks.js). Scored 8.7; the owner looked and said yes (Dec 22)
  lanternPost: true,    // Applebell Green: paper lantern posts (colors in js/data/townLooks.js)
  flowerPlanter: true,  // Applebell Green: flower beds, and the flower boxes on stalls and cottages
  gateTops: true,       // the carved tops of the dungeon gate posts (colors: `top` in GATE_LOOKS, js/data/runs.js)
  // screens
  glassTide: true,       // health bar, boss bar and the Bag: Floating Glass Tide (js/hud/, css/glassTide.css, css/glassTide-bag.css)
  halfstormCard: true,  // on by the owner's word (Dec 29, 9:53 pm). HALFSTORM'S NEW NAME: ChatGPT's letters, storm stone above and flowers below, alone over the real land in the opening (js/data/zoneTitles.js). The one before, with its painted picture: &old=halfstormCard
  zoneTitles: true,     // the name of a place in its own lettering when you arrive (js/zoneTitle/, pictures and colors in js/data/zoneTitles.js)
  nightTitle: true,     // on by the owner's word (Dec 23). the night title screen (js/title/night/, colors in look.js)
  iceFloor: true,       // Ice Caverns: the painted ice floor (colors in js/data/icePaint.js)
  // LOOKS (Dec 24)
  smoothEdges: true,    // High graphics: smooth edges on everything in the game picture, heroes and petals first (js/graphics/post.js)
  softPetals: true,     // on by the owner's word (Dec 24, after old and new side by side). Bellwake's trees and bushes: whole flowers turned to the eye, calm colors, lit top and dark belly (js/bellwake/bloom.js, numbers in js/data/petalLooks.js)
  fineInk: true,        // the ink line on weapons is never thicker than the hero's own, however close the camera is (js/weapons.js)
  roundPaving: true,    // Bellwake: the round places where the roads meet are paved with worn stones (js/bellwake/brush.js, colors in js/data/valeGround.js)
  fineGround: true,     // the grounds of the demo's finds, the first camp and the Bosun's yard: blades, grit and pebbles, sharp up close (js/graphics/fineGround.js, numbers in js/data/fineGround.js). The Vale itself: closeGround
  softShade: true,      // shadows on High and Low with one smooth edge instead of fine stripes (js/graphics/softShade.js)
  closeTalks: true,     // DEMO talks: closer, less empty ground, and the camera steps aside when a lamp stands in front of a face (js/quests/world.js, js/demo/talkView.js)
  closeGround: true,    // on by the owner's word (Dec 24, 8:12 am). Bellwake: the ground is sharp near the camera: fine grain, real tufts, little flowers and stones (js/bellwake/closeGround.js, numbers in js/data/closeGround.js)
  // sounds
  freeSounds: true,     // on by the owner's word (Dec 28, 9:41 pm: "I want to turn on a bunch of new sounds"). The old ones: &old=freeSounds. FREESOUNDS: real recordings by Kenney (CC0) for steps, hits, coins, doors and menus (js/data/freeSounds.js, docs/FREE_SOUNDS.md)
  valeSounds: true,     // on by the owner's word (Dec 24). Bellwake: birds, wind and water, made in code (js/audio/ambience.js, numbers in js/data/ambience.js)
  // fighting
  twoHands: false,      // greatswords and warhammers are held and swung with both hands (numbers in js/data/twoHands.js)
  spreadOut: true,      // enemies who can't get past each other walk around you instead of piling up on one spot, Bellwake only (js/game/spread.js, numbers in js/data/spread.js)
  bigHits: true,        // the burst where a blow lands is bigger and throws shards (js/fx/contactBurst.js, sizes in js/data/hitFeel.js)
  hitFeel: true,        // enemies flash and lean when hit, heavy hits shake the camera (numbers in js/data/hitFeel.js)
  bigUltimates: true,   // the big ultimates: wind-up, dark moment, blow, mark (looks in js/fx/ultimates.js, numbers in js/data/ultimates.js)
  skillEffects: true,   // SKILLS: skills that look like their marble buttons: Bone Armor, Bone Rush, Briar Lash, Pack Signal, Piercing Shot, Venom Cloud (js/fx/skillFx.js, numbers in js/data/animationsSkills.js). Live since Dec 24, 11:28 pm, by the owner's word. The old looks: &old=skillEffects
  bloomAndStars: true,  // the same for the Summoner's and the Ranger's ultimate only (the two that scored 9)
  markLooks: false,     // what the Tidemarks and orange powers draw; they work and sound either way (js/items/markLooks.js; those that scored over 8 are on by themselves, OVER8)
  shops: false,         // the blacksmith and the Gambler in Applebell Green, on a test link until the story brings them (js/smith/)
  weaponGems: false,    // your Tidestones are real gems on the weapon in your hand (js/fx/weaponGems.js)
  weaponGlow: true,     // weapons glow in the color of their rarity (js/data/weaponGlow.js)
  fairFights: true,     // every hit has a warning, bosses fight in strings and hit hard, nothing starts off screen (js/data/bossFair.js)
  heroMark: false,      // finding your hero in a big crowd: his line, his ring, quieter enemies, bars and numbers around him (js/game/heroMark.js, numbers in js/data/heroMark.js)
  statusRow: true,      // buffs and status effects: the row of pearls over the health bar and what each one does (js/hud/statusRow.js). Blind 8.3 and 8.6
  abilityTips: false,   // ABILITY TIP: point at an ability button (or hold a finger on it) and a bubble says what it does, with your own numbers (js/hud/abilityTip.js, words in js/data/abilityTips.js). OFF until the owner says yes; try it with &new=abilityTips
  statusLooks: true,    // the same on the body: flames, bubbles, frost, stars, ice, glass (js/data/statuses.js). On by the owner's word (Dec 23, 2:08 pm)
  vesperlock: false,    // a door in Bellwake Vale (js/bellwake/shutGate.js; everything about it in js/data/vesperlock.js)
  heroAilments: false,  // some enemies set the hero on fire or poison him for a while (numbers: AILMENTS in js/data/statuses.js), until the owner says yes
  bossDoor: false,      // the one boss door, boss entrances and death scenes, back at the door after a death (js/boss/entrance.js)
  captainEnters: false, // the Drowned Captain's slow entrance and his death scene in the Keep, without the boss door (js/game/bossScene.js). On in the demo (owner, Dec 24)
  demo: false,          // DEMO (?demo): the first hour for new players, js/demo/. Turns on abilityUnlocks and heroMark too. Without it the game stays as it is
  lightFoes: false,      // SPEED: enemies are drawn with a third to a half of their triangles from the game's camera (js/game/foeBodies.js)
  fewLamps: false,       // SPEED: only the lamps that light something in this picture are real ones (js/graphics/lampPool.js, numbers in js/data/lampPool.js)
  autoSharp: false,      // SPEED: a computer that can't keep up works out fewer dots, a little softer and a lot faster (js/game/sharpen.js, numbers in js/data/sharpness.js)
  demoFix: true,         // DEMO FIXES on by the owner's word (Dec 24, 11:34 pm: 120 FPS on his 3080, it was 24): the hero mark's stencil is no longer copied (24 FPS on Windows, js/graphics/post.js), only trees open for the hero in Bellwake, the lookout has a glow and is easier to use, Mistralune walks in the far view, no yellow trail
  demoKeep: false,       // THE NEW KEEP (owner, Dec 24, 11:17 pm; waits for his test, ?demo&new=demoKeep): the demo's Drowned Keep is the real map with the Captain and the Tollkeeper (js/data/mapWish.js). Turns on movingBosses and bossDeaths too, and the demo's new fight numbers (js/data/demo/fights.js)
  movingBosses: false,   // THE NEW KEEP: the Captain and the Tollkeeper make you move, with something new in every phase (numbers in js/data/bossMoves.js)
  bossDeaths: false,     // THE NEW KEEP: when a boss dies the hero, all effects, numbers and bars are gone and the camera comes close (js/game/bossScene.js, js/boss/deathStage.js)
  smallFixes: false,     // SMALL FIXES (owner, Dec 24, 11:34 pm; waits for his test, ?demo&new=smallFixes): Lookout Hill (camera never inside the rock, clicks go through it, the race trail stays off it), the Bag's moon, birds that fly forward, the Keep's door shut until the story opens it, a hero who doesn't grow in a crowd, bubbles over everything you point at (js/hud/sayTip.js; turns abilityTips on), a cursor you can find (js/ui/cursor.js)
  readyCheck: false,    // "Are you ready?" before a dungeon, alone or for two (js/ui/ready.js, js/coop/gate.js, words in js/data/ready.js). On in the demo
  coopAggro: true,     // two players: packs split up, elites go for whoever hurt them most, bosses take turns, with a mark under the hero whose turn it is (js/coop/aggro.js, turnMark.js, numbers in js/data/coop.js)
  coopTeam: true,       // two players: War Cry and Wildheart Bloom reach the friend too (js/coop/teamHelp.js), pings on T and a sign for a friend off the picture (js/coop/pings.js)
  dualWield: true,      // on by the owner's word (Dec 24, 7:38 pm): a real weapon in each hand for the Rogue, and for the Gladiator from level 20 (js/data/dualWield.js)
  storyMode: false,     // a third difficulty, Story (numbers: TIERS in js/data/scaling.js; the buttons: js/ui/difficulty.js)
  openCamera: false,    // OPENCAM: a camera behind the hero, 3-hit attacks and a jump, only in the Dandledown, only the Warrior, only alone (js/openCamera/, numbers js/data/openCamera.js, docs/OPEN_CAMERA.md). Turns on what it needs, see below. Waits for the owner: &new=openCamera
  softBuild: false,     // SPEED: effects are built beside the game instead of stopping it, and side by side behind the loading screen (js/graphics/softBuild.js). Comes on with openCamera. For the whole game after the owner's test: &new=softBuild
  lightLand: false,     // SPEED: far dandelions of the Dandledown as flat pictures, and nothing of them or the windmill is drawn that is out of the picture or behind a hill (js/land/bloom/puffs.js, js/openCamera/hide.js). Comes on with openCamera. Without it: &old=lightLand
  openKeep: false,      // OPENCAM IN A DUNGEON: the same camera in the new Drowned Keep, alone, only the Warrior (js/openCamera/keep.js, rooms seen from inside js/kit/keepNear.js). Turns on openCamera and demoKeep, and opens the map by itself. Waits for the owner: ?play&zone=drownedKeep&new=openKeep
  newKeep: false,       // NEWKEEP: the redesigned Drowned Keep, one deep shaft with halls around it (docs/NEWKEEP.md). Step 1, the shape in plain gray. Alone, only the Warrior. Turns on openKeep. Waits for the owner: ?play&zone=drownedKeep&lvl=6&new=nearAll,newKeep
  captainNear: false,   // THE CAPTAIN FROM BEHIND THE HERO: slower to read, four blows with four answers, a second half that changes the yard (js/data/captainNear.js, js/boss/captainNear.js). Turns on movingBosses and bossDeaths. Waits for the owner: together with openKeep
  nearAll: false,       // everything made for the camera behind the hero at once, for the owner's test: &new=nearAll. A single one off again: &new=nearAll&old=nearWarrior
  keepDress: false,     // KEEPDRESS: the halls of the new Drowned Keep with everything the sea left in them, puddles and silt on the floors (tools/atelier/newkeep/dress.py, js/kit/deep/stone.js, docs/NEWKEEP.md). Turns on newKeep. Not in nearAll. Waits for the owner: ?play&zone=drownedKeep&lvl=6&new=nearAll,newKeep,keepDress
  newHauler: true,      // NEWHAULER: the Hauler's second body (ChatGPT's sculpt of Dec 29, tools/atelier/raiders/hauler2.py), on by the owner's word (Dec 29) wherever the crew is: village attack and new Keep. The first one: &old=newHauler
  haulerBack: true,     // HAULERBACK (the owner's go, Jan 1, 2027, 10:30 pm): the big raider with a back that bends (three bones, a neck) and Mixamo's Mutant motions: standing, walking, a roar when he comes ashore (tools/atelier/raiders/hauler3.py, docs/RAIDERS.md "The third rig"). Before: &old=haulerBack
  haulerCarry: false,   // HAULERCARRY: he picks Tess up and carries her to the sea in his arms, instead of dragging her on his rope (js/land/newvale/raid/carry.js). Waits for the owner, he wants to see it first: &new=haulerCarry, or carry-test.html
  newCrew: true,        // NEWCREW: second bodies for the Table Boy, the Cook and the Harpooner (ChatGPT's sculpts of Dec 30, tools/atelier/raiders/crew2.py), on by the owner's word (Dec 30: "The new crew is a yes") wherever the crew is: village attack and new Keep, the demo too. The first ones: &old=newCrew
  keepCrew: false,      // KEEPCREW: the Captain's crew (Table Boy, Cook, Harpooner, Hauler) in the halls of the new Drowned Keep instead of sailors, skeletons, gunners and crabs (js/runs/deep/crew.js, waves in js/data/dungeons/newKeep.js, docs/RAIDERS.md). Turns on newKeep. In the demo: &new=nearAll,keepDress,keepCrew elsewhere
  softCliffs: false,    // SOFTCLIFFS: walls of rock with a dark foot, a lit brow and cracks, and ground that climbs into them, stones and ferns at their feet: Halfstorm, Hoist, the Dandledown (js/land/softCliffs.js, numbers js/data/softCliffs.js, docs/SOFT_CLIFFS.md). Not in nearAll. In the demo since Dec 29, his yes (ASKED in js/data/evershore.js). Elsewhere: &new=nearAll,softCliffs
  nearFoes: false,      // NEARFOES: Clockmane, the Pick-Me-Not and the small creatures of the Dandledown for the camera behind the hero: no black line around the big ones, new paint for Clockmane, a thin line in their own dark color around the small ones (js/fx/nearFoes.js, numbers js/data/nearFoes.js). Waits for the owner: &new=openCamera,nearFoes
  lightRoom: false,     // LIGHTROOM: Nolan's room inside the broken lighthouse, one walks in through its door (js/data/land/northland/room.js, js/land/northland/room.js, docs/NORTHLAND.md). Turns on homeIsland and townCalm. Live on the home island and only there (below), his yes Dec 29. Before: &old=lightRoom
  banks: true,          // BANKS (the owner, Dec 29, 5:58 pm: yes): he walks up a short, steep bank instead of stopping in front of it, a little slower. Cliffs stay shut. Halfstorm, the home island, the Dandledown (`land.banks`, BANK in js/land/heights.js). As before: &old=banks
  cleanFalls: false,    // CLEANFALLS: a jump never pulls him around any more: he steps up onto low things, stands on rocks, slides down steep ones, and goes over an edge without a hitch (js/openCamera/clean.js, numbers js/data/cleanFalls.js, docs/OPEN_CAMERA.md). Every land and the new Keep. On wherever the camera is behind the hero since Dec 29, his yes. Off: &old=cleanFalls
  lockArrow: true,      // LOCKARROW (the owner, Jan 1, 2027): a blue arrow over whoever he is locked on to instead of four corners around him (js/screens/lockArrow.js, numbers ARROW in js/data/newScreens.js)
  newScreens: false,    // SCREENS: the fight screen that fades while exploring, and the full-screen Bag with the hero standing big, both for the camera behind the hero (js/screens/, numbers and words js/data/newScreens.js, docs/NEW_SCREENS.md). Turns on glassTide and dangerMarks. In nearAll (through stillWater) and in the demo since Dec 28, his yes
  controller: false,    // play with a controller (js/data/controller.js, js/controls/pad*.js)
  coopTown: false,      // two players start side by side in Applebell and go to the Keep and back together (js/coop/gate.js, js/demo/coopTown.js). Try it: ?demo&town
  quickDodge: false,    // DODGE: a quick flash out of the way instead of leaning back, for every class (js/fx/quickDodge.js, looks in js/data/quickDodge.js). Same distance, time and safety. Waits for the owner: &new=quickDodge
  stillWater: false,    // STILL WATER: the owner's button signs on a PlayStation controller, and the Bag as dark, still water (his Look 1 of Dec 28). Turns on newScreens (js/ui/stillSigns.js, js/screens/stillBag.js, js/hud/stillStage.js, css/stillWater.css, docs/NEW_SCREENS.md). In nearAll and in the demo since Dec 28, his yes
  lowBlade: false,      // LOWBLADE: the new Warrior's lighter weapons point down at the same angle as his heavy ones when he stands, in the Bag and in the world (js/looks/stand.js, bodies: LOW_BODIES below). Not in nearAll. In the demo since Dec 28, his yes. Elsewhere: &new=nearAll,packHits,newScreens,lowBlade
  dashHit: false,       // DASHHIT: an attack at somebody a few steps away begins with a dash up to him, to whoever the stick points at (DASHHIT in js/data/openCombat.js, js/openCamera/fight.js). On wherever the camera is behind the hero since Dec 29, his yes. Off: &old=dashHit
  dashFeel: false,      // DASHFEEL: the attack dash is easier to see and feel, not longer: the camera hangs back and catches up, the view opens, a longer trail, a harder first hit (DASHFEEL in js/data/openCombat.js, js/openCamera/fight.js, index.js). Needs dashHit. On wherever the camera is behind the hero, and in the demo, since Dec 30, his yes. Off: &old=dashFeel
  heroRuns: false,      // RUNS: the Rogue and the Warrior run in their own way, with one weapon, two, or a very big sword (js/looks/stand.js, clips by tools/blender-heroes/rig/runs.py). Waits for the owner: &new=heroRuns
  soulBoard: true,      // SOULBOARD: the Bag's Souls page is the soul board: two souls to take along, memories with two upgrades to choose from (js/soulBoard/, data js/data/soulBoard.js, docs/SOUL_BOARD.md). On for everybody since Dec 31, his yes. Before (the Soul Altar): &old=soulBoard. With four souls and memories: &soulTest
  nellCall: true,       // NELLCALL: Nell sits beside the road to Hoist, joins him, and comes out of nowhere when he calls her: Healing Wave, Tidal Surge, a soaked sword, a splash on his third hit. Her upgrades on the soul board count (js/nellCall/, places, words and seconds js/data/nellCall.js, docs/SOUL_CALL.md). Needs soulBoard and the camera behind the hero. On in the game and the demo since Dec 31, 6:01 pm, his yes. Before: &old=nellCall
  memories: true,       // MEMORIES: three golden drops in the new Drowned Keep that make souls stronger: the Captain's, one under the altar, the Tollkeeper's (js/memories/, places, words and numbers js/data/memories.js, docs/MEMORIES.md). Needs nellCall and soulBoard. On in the demo since Dec 31, 7:30 pm, in the game since 7:48 pm, his yes after playing ("I liked the memories"). Without: &old=memories
  newChests: true,     /* on by the owner's word (Jan 1, 11:29 am: turn all of it on for one big test). Before: &old=newChests */ // NEWCHESTS: the three sculpted chests (ChatGPT, cleaned up by Claude, Dec 31): traveler on Halfstorm and in Hoist, sunken in the Keep's secrets and behind the waterfall, grand only for the thief leader's (js/fx/sculptChest.js, js/data/chest.js). Not in nearAll. ?chestShow = all three side by side
  chestShow: false,     // NEWCHESTS: only by ?chestShow, never by itself
  noStones: true,       // TIDESTONES ARE OUT of the whole game for now (the owner, Dec 31, 8:21 pm: they make him too strong, souls are the main thing, "something we turn on later"): none drop or can be bought, set ones do nothing, no tab, no sockets, no Stonecutter. What a hero owns stays in his save. docs/NO_STONES.md. Before: &old=noStones,noStonewords
  noStonewords: true,   // STONEWORDS ARE OUT of the whole game (the owner, Dec 31, 7:27 pm): stones in a row spell nothing, no tab, no book. Single Tidestones work as before, what a hero found stays in his save (js/stones/stoneRules.js `wordOn`). Before: &old=noStonewords
  noOldSouls: true,     // OLDSOULS: the old soul orbs don't drop any more and what lay on an altar gives no bonus: the soul board took their place (js/souls/). His yes, Dec 31. Before: &old=noOldSouls
  soulDemo: false,      // SOULDEMO: the soul fight, a small arena with Nell and Wick at the hero's side (js/soulDemo/, numbers and words js/data/soulDemo.js, docs/SOUL_DEMO.md). Works only there: ?play&zone=soulArena&lvl=10&new=soulDemo. Not in nearAll. Waits for the owner
  opening: false,       // OPENING (?zone=startIsland&opening): waking on the beach, js/opening/. Turns on abilityUnlocks too
  abilityUnlocks: false, // a new hero starts with one ability and remembers the others at levels 2, 3 and 4 (js/data/abilityUnlocks.js)
};
{
  const P = new URLSearchParams(typeof location !== 'undefined' ? location.search : ''), q = P.get('old'), on = P.get('new');
  if (P.get('bossTest') === 'vesperlock') NEW.vesperlock = true;
  if (P.get('bossTest') === 'hush') NEW.bossDoor = NEW.glassTide = true;   // THE HUSH: her entrance, her death and her health bar
  if (P.get('bossTest') === 'lighthouseCrab') NEW.bossDoor = NEW.glassTide = true;   // LIGHTHOUSE CRAB: his waking, his death and his health bar
  if (P.get('bossTest') === 'tollkeeper') NEW.bossDoor = NEW.glassTide = true;   // TOLLKEEPER: his entrance, his death and his health bar
  if (P.get('bossTest') === 'unfinished') NEW.bossDoor = NEW.glassTide = true;   // THE UNFINISHED: his entrance, his death and his health bar
  if (P.has('demo')) NEW.demo = NEW.abilityUnlocks = NEW.heroMark = NEW.readyCheck = NEW.captainEnters = true;   // DEMO. New Hero = the class cards; ?demo&new=opening = the beach first (the owner, Dec 24: not needed for the demo)
  if (P.has('demo') && P.has('town')) NEW.coopTown = true;   // TOGETHER IN TOWN: ?demo&town
  if (P.has('opening')) NEW.opening = NEW.abilityUnlocks = true;   // OPENING
  if (on) for (const k of on.split(',')) if (k in NEW) NEW[k] = true;
  if (globalThis.tfOnlyEvershore) NEW.evershore = true; else if (P.has(DEMO.param) && !P.has('coop') && !P.has('demo') && !P.has('edit')) NEW.evershore = true; if (NEW.evershore) { for (const k of IN) NEW[k] = true; for (const k in ASKED) if (ASKED[k]) NEW[k] = true; }   // EVERSHORE
  if (NEW.keepDemo = NEW.evershore && P.has(KEEP_DEMO.param)) for (const k of OFF) NEW[k] = false;   // KEEPDEMO: stands right behind the line of the big demo
  if (!NEW.evershore || q?.split(',').includes('homeStart')) NEW.homeStart = false; if (NEW.homeStart) { DEMO.zones[HOME.id] = HOME.place; if (P.get('zone') === HOME.id) NEW.lightRoom = true; }   // HOMESTART: his room too, and only on that island
  if (!NEW.homeStart || q?.split(',').includes('threeDays')) NEW.threeDays = false;   // THREEDAYS: it needs the way in and out of the island
  if (NEW.dayThree && (!NEW.homeStart || q?.split(',').includes('dayThree'))) NEW.dayThree = false; if (NEW.dayThree) { if (!NEW.dayTwo) NEW.threeDays = NEW.rockCrab = false; NEW.wendellBrings = true; }   // DAYTHREE: with day two the three days follow each other, without it day three stands alone on the island
  if (!NEW.bigTalk || q?.split(',').includes('bigTalk')) NEW.townTalk = false;   // TOWNTALK
  if (!NEW.threeDays || q?.split(',').includes('dayTwo')) NEW.dayTwo = false; if (NEW.dayTwo && P.get('zone') === HOME.id) NEW.rockCrab = true;   // DAYTWO: the crab fight is the middle of it
  if (NEW.rockCrab && (P.get('zone') !== HOME.id || !NEW.homeStart)) NEW.rockCrab = false; if (NEW.rockCrab && !NEW.dayTwo) NEW.threeDays = false;   // ROCKCRAB: alone on the island, until day two brings it in
  if (NEW.soulDemo && (P.get('zone') !== 'soulArena' || P.has('coop') || P.has('demo'))) NEW.soulDemo = false; if (NEW.soulDemo) NEW.openCamera = NEW.nearWarrior = NEW.packHits = NEW.lowBlade = true;   // SOULDEMO: today's Warrior, only in the arena, only alone
  if (P.get('zone') === 'homeIsland' && !NEW.evershore && !['demo', 'coop', 'edit'].some(k => P.has(k))) NEW.nearAll = NEW.packHits = NEW.lowBlade = NEW.lightRoom = true;   // LIGHTROOM: live on the home island, and only there (the owner, Dec 29, 5:51 pm). With the camera and fighting he walked it with. Everywhere else both switches stay off, because they would change the camera of every land
  if (NEW.packHits) NEW.oneHand = NEW.animeSwing = true;
  if (NEW.oneHand) NEW.trueHold = true;
  if (NEW.nearAll) NEW.openCamera = NEW.nearWarrior = NEW.nearFoes = NEW.nearBloom = NEW.clearBlows = NEW.dangerMarks = NEW.openKeep = NEW.captainNear = NEW.stillWater = true;
  if (NEW.newTownswomen) NEW.newTownsmen = true;   // NEW TOWNSWOMEN: the same row, with the women in it
  if (P.has('tessShow') && P.get('zone') === 'hoist') NEW.tessShow = NEW.wendellShow = NEW.newTess = NEW.newTownsmen = true;   // FACEKIT: the row to compare
  if (P.has('wendellShow') && P.get('zone') === 'hoist') NEW.wendellShow = NEW.newWendell = NEW.newTownsmen = true;   // NEWWENDELL: the row to compare
  if (NEW.newTownsmen && P.get('zone') !== 'hoist') NEW.newTownsmen = NEW.newTownswomen = false; if (NEW.newTownsmen) NEW.castLook = NEW.nolan = true;   // NEW TOWNSMEN: only in Hoist, beside Nolan with his new look
  if (P.has('castShow') && P.get('zone') === 'hoist') NEW.castShow = NEW.castLook = NEW.nolan = true;   // CAST LOOK: the row to compare
  if (P.has('chestShow')) NEW.chestShow = NEW.newChests = true;   // NEWCHESTS
  if (P.has('sturdyShow')) NEW.sturdyShow = NEW.sturdyNolan = NEW.castLook = NEW.nolan = true;   // STURDY
  if (P.has('minnowShow') && P.get('zone') === 'hoist') NEW.minnowShow = NEW.newMinnow = NEW.nolan = true; if (P.has('castShow') || (q?.split(',').includes('newMinnow') && !P.has('minnowShow'))) NEW.newMinnow = false; if (NEW.newMinnow) NEW.castLook = true;   // NEWMINNOW: the row to look at, and her paint. The castShow row is about the old body
  if (on?.split(',').includes('newNolan')) NEW.nolan = true; if (!NEW.nolan || P.has('sturdyShow') || q?.split(',').includes('newNolan')) NEW.newNolan = false; if (NEW.newNolan) NEW.castLook = true;   // NEWNOLAN: never a Nolan where there was none; the sturdyShow row is about the old body
  if (NEW.nolan) NEW.openCamera = NEW.nearWarrior = true;   // NOLAN: he moves like the Warrior of that camera
  if (NEW.villageHomes || NEW.playerBoat || NEW.tavernRoom) NEW.newBellwake = true;   // HOMES, OWNBOAT
  if (NEW.lightRoom) NEW.homeIsland = true;   // LIGHTROOM
  if (NEW.tavernRoom || NEW.hoist || NEW.lightRoom) NEW.townCalm = true;   // TOWNCALM
  if (P.has('coop')) NEW.villageRaid = false; if (NEW.villageRaid) NEW.newBellwake = true;   // RAID: alone only, for now
  if (!NEW.hoist || P.has('coop')) NEW.tessSword = false;   // TESSSWORD
  if (NEW.hoist) NEW.newBellwake = true;   // HOIST: its quests lead out to the mill, the forest and the castle road
  if (NEW.keepDress || NEW.keepCrew) NEW.newKeep = true;   // KEEPDRESS (stands before the line that decides about newKeep)
  if (NEW.fireIsland) NEW.openCamera = NEW.nearBloom = true;   // FIREISLAND
  if (NEW.homeIsland) NEW.openCamera = NEW.nearBloom = true;   // HOMEISLAND
  if (NEW.softCliffs) NEW.nearBloom = true;   // SOFTCLIFFS
  if (NEW.newBellwake) NEW.valeLife = NEW.openCamera = NEW.nearBloom = true;   // NEWVALE: made for the camera behind the hero, and with the finer grass, flowers and stone
  if (P.has('coop')) NEW.openKeep = NEW.captainNear = false;   // OPENCAM IN A DUNGEON: alone only. With the high camera its high walls would hide the rooms
  if (P.has('coop') || P.has('demo') || (CREATOR && P.has('edit')) || P.has('horde')) NEW.newKeep = NEW.keepDress = NEW.keepCrew = false; if (NEW.newKeep) NEW.openKeep = true;   // NEWKEEP
  if (NEW.openKeep) NEW.openCamera = NEW.demoKeep = true;
  if (NEW.openCamera) NEW.bloomland = NEW.windmill = NEW.controller = NEW.quickDodge = NEW.dashHit = NEW.dashFeel = NEW.cleanFalls = NEW.heroRuns = NEW.heroMark = NEW.softBuild = NEW.lightLand = NEW.autoSharp = true;   // OPENCAM
  if (NEW.soulDemo) NEW.bloomland = NEW.windmill = NEW.lightLand = NEW.newScreens = NEW.dangerMarks = false;   // SOULDEMO: nothing of the big lands
  if (NEW.stillWater) NEW.newScreens = !NEW.soulDemo;   // STILL WATER
  if (NEW.newScreens) NEW.glassTide = NEW.dangerMarks = true;   // SCREENS
  if (NEW.smallFixes) NEW.abilityTips = true;
  if (P.has('demo') && P.get('map') === 'new') NEW.demoKeep = true;   // THE NEW KEEP: the friend's page only gets `map` from the host (js/coop/lobby.js)
  if (NEW.demoKeep || NEW.captainNear) NEW.movingBosses = NEW.bossDeaths = true;
  if (q) for (const k of q === 'all' ? Object.keys(NEW) : q.split(',')) if (k in NEW) NEW[k] = false;
}

const B = 'assets/models/blender/bosses/', E = 'assets/models/blender/enemies/';
const off = { tint: undefined, fire: undefined, weapon: undefined, tauntOnSpawn: false, slamEvery: 0, idleSpeed: 0 };   // painted models: no recolor, no extra weapon

// ---- the models (added to MODELS in js/models.js). height = metres in the game, lean = small glowing parts drawn without shadow and ink line,
// props = things held in their own files:
// bone, length, grip height, shaft direction and striking side, all in the resting pose (from the .json beside each file).
const walk = { walking: 'walk', running: 'walk', run: 'idle' };
export const LOW_BODIES = ['heroSolar', 'heroNolan'];   // LOWBLADE: bodies (js/models.js) whose lighter weapons hang as low as the heavy ones. For another hero: give his body the clip IdleBig (tools/blender-heroes/rig/stances.py), then write his name here
export const LOW_ROOM = .35;   // LOWBLADE: the Bag leaves this much more room beside him for them (meters of weapon), so no tip leaves the picture while he sways
export const NEW_MODELS = {
  bossCaptain: NEW.newCaptain ? { url: B + 'captain_new.glb', height: 4.1, alias: walk, host: true, inkBack: .10, props: [{ name: 'anchor', url: B + 'captain_new_anchor.glb', bone: 'weapon', length: 3.1, grip: -.16, dir: [.0243, .0971, .995], face: [.9997, -.0024, -.0242] }] } : { url: B + (NEW.captainFine ? 'drowned_captain_near.glb' : 'drowned_captain.glb'), height: 5, alias: walk, props: [
    { name: 'anchor', url: B + (NEW.captainFine ? 'drowned_captain_anchor_near.glb' : 'drowned_captain_anchor.glb'), bone: 'weapon', length: 2.9, grip: -.18, dir: [-.3813, .8228, -.4214], face: [-.9, -.2, .35] },
    { name: 'lantern', url: B + (NEW.captainFine ? 'drowned_captain_lantern_near.glb' : 'drowned_captain_lantern.glb'), bone: 'lantern', length: 1.05, grip: .455, dir: [0, 1, 0], face: [1, 0, 0] }] },
  bossTroll: { url: B + 'frost_troll.glb', height: 4.8, alias: walk, props: [
    { name: 'hammer', url: B + 'frost_troll_hammer.glb', bone: 'weapon', length: 3.2, grip: -.259, dir: [-.3404, .891, .3003], face: [-.25, -.3, 1] }] },
  bossTyrant: { url: B + 'forge_tyrant.glb', height: 5, alias: walk, props: [
    { name: 'hammer', url: B + 'forge_tyrant_hammer.glb', bone: 'weapon', length: 3.15, grip: -.265, dir: [-.3005, .9116, .2805], face: [-.2, -.25, 1] }] },
  bossBrasscap: { url: B + 'brasscap.glb', height: 4.8, alias: walk },
  bossMistralune: { url: B + (NEW.mistraluneNear ? 'mistralune_near.glb' : 'mistralune.glb'), height: 7.4, alias: walk, ...(NEW.mistraluneNear ? { inkBack: .22 } : {}) },
  bossOrren: { url: B + 'orren.glb', height: 5, alias: walk },
  drownedSailor: { url: E + 'drowned_sailor.glb', height: 1.75, alias: { run: 'running' }, lean: true },
  drownedGunner: { url: E + 'drowned_gunner.glb', height: 1.95, alias: { run: 'running' }, lean: true },
  barrelCrab: { url: E + 'barrel_crab.glb', height: 1.85, alias: { run: 'running' }, lean: true },
  rattlingSkeleton: { url: E + 'rattling_skeleton.glb', height: 1.8, alias: { run: 'running' }, lean: true },
  frostTitan2: { url: E + 'frost_titan.glb', height: 3.7, alias: { run: 'running' }, lean: true },
  basaltBrute2: { url: E + 'basalt_brute.glb', height: 2.5, alias: { run: 'running' }, lean: true },
  snowglobeImp: { url: E + 'snowglobe_imp.glb', height: 1.45, alias: { run: 'running' }, lean: true },
  icicleLobber: { url: E + 'icicle_lobber.glb', height: 1.85, alias: { run: 'running' }, lean: true },
  lacquerGuard: { url: E + 'lacquer_guard.glb', height: 1.95, alias: { run: 'running' }, lean: true },
  giltRattler: { url: E + 'gilt_rattler.glb', height: 1.75, alias: { run: 'running' }, lean: true },
  cinderSnail: { url: 'assets/models/blender/cinder_snail_game.glb', height: 1.45, alias: { run: 'slide', running: 'slide', walking: 'slide' }, lean: true },   // 6,400 triangles; the full one (18,500) is cinder_snail.glb
  roseglassBow: { url: E + 'roseglass_bow.glb', height: 1.85, alias: { run: 'running' }, lean: true },
};

// ---- bosses: rig 'sculpt' (js/boss/sculptMotion.js). The fight says "this move, its hit lands in N seconds" (e.cue) and
// the clip below is sped up or slowed so its own hit second lands right then.
//   moves[name] = [clip, second the hit lands in the clip, { rate: speed when the fight gives no time, from: start second,
//                  walks: true = keep playing while the boss moves }]
//   stride = metres per second the walk clip covers at normal speed; melee.reach = how close he swings from
const sculpt = (model, o) => ({ ...off, model, rig: 'sculpt', ownMoves: true, sculpt: { roar: 1.5, ...o } });
export const NEW_BOSS = {
  captain: NEW.newCaptain ? sculpt('bossCaptain', { stride: 1.85, melee: { reach: 2.8 }, moves: {          // NEWCAPTAIN: the blows land when they always did. Clips: tools/atelier/captain/moves.py
    roar: ['roar', 1], melee: ['sweep', .78], Q: ['throw', .8], yank: ['yank', 0, { walks: true }], wrench: ['pull', 1.8, { rate: 1 }], W: ['cloth', 1.6, { hold: [1.0, 1.32] }], E: ['crew', .53], R: ['broadside', 1.8], salute: ['salute', 0],
    sweep: ['sweep', .78, { hold: [.44, .54] }], sweepBack: ['sweepback', .57, { hold: [.28, .40] }], chop: ['chop', 1.15, { hold: [.80, .93] }], pull: ['pull', 1.8, { rate: 1.15 }],
    whirl: ['whirl', 1.5, { hold: [.95, 1.3] }], caught: ['caught', .42, { rate: 1 }], pinch: ['pinch', 1.1], rush: ['rush', 0, { walks: true }], cut: ['sweep', .78, { from: .5, rate: 1 }], silver: ['silver', 1.35], serve: ['serve', 3.0] /* HIS OWN ATTACKS: js/boss/captainOwn.js */ } }) :
    sculpt('bossCaptain', { stride: 1.2, melee: { reach: 2.8 }, moves: {
    roar: ['roar', 1], melee: ['attack', .57], Q: ['anchor_throw', .8], yank: ['anchor_yank', 0, { walks: true }], wrench: ['anchor_wrench', 1.8, { rate: 1 }],
    W: ['tide_surge', 2.4], E: ['call_the_crew', .53], R: ['broadside', 1.8], salute: ['salute', 0],
    sweep: ['attack', .57, { hold: [.20, .34] }], chop: ['anchor_throw', 1.0, { hold: [.56, .70] }], turn: ['attack', .57, { hold: [.16, .30] }], rise: ['tide_surge', 2.4], chopDown: ['anchor_throw', 1.0, { from: .64 }], pull: ['anchor_wrench', 1.8, { rate: 1.15 }] /* CAPTAIN NEAR (js/boss/captainNear.js): hold = the wound-up pose lasts longer */ } }),
  iceTroll: sculpt('bossTroll', { stride: 1.3, melee: { reach: 3.3 }, head: 'hammer', moves: {
    roar: ['roar', 1], melee: ['attack', .6], Q: ['spike_trail', .9], W: ['hammer_slam', 1.2], E: ['icefall', .8], R: ['avalanche', 2.8], charge: ['charge', .73, { walks: true }] } }),
  emberTyrant: sculpt('bossTyrant', { stride: 1.2, melee: { reach: 3.2 }, mouth: [2.5, 1.5], moves: {
    roar: ['roar', 1], melee: ['attack', .6], Q: ['magma_lob', .33, { from: .22, rate: 1.3 }], W: ['flame_sweep', 1.07], E: ['floor_eruption', .67], R: ['cataclysm', 1.17], overheat: ['overheat', .2] } }),
  brasscap: sculpt('bossBrasscap', { stride: 1.2, ownLift: true, under: .45, moves: {
    roar: ['roar', 1], Groundbreak: ['groundbreak', 1.3], Burrow: ['burrow', 1.47, { walks: true }], Aftershock: ['aftershock', 1.37], 'Long Rumble': ['groundbreak', 1.3], 'Claw': ['attack', .5], 'Claw back': ['attack_back', .5] /* SWINGS */ } }),
  mistralune: sculpt('bossMistralune', { stride: 1.5, ...(NEW.mistraluneNear ? { fall: { clip: 'death', seconds: 5.4, sounds: [[0, 'starCall'], [2, 'haloCall']] } } : {}) /* fall = his death: the clip, how long he stays, [second, sound] */, moves: {
    roar: ['roar', 1], Starfall: ['starfall', 1.1], 'Moon halo': ['moon_halo', 1.4], 'Falling stars': ['falling_stars', 1], 'Antlers': ['sweep', 1.2], 'Antlers back': ['sweep_back', 1.2] /* SWINGS */ } }),
  orren: sculpt('bossOrren', { stride: 2.2, melee: { reach: 2.2 }, square: true, moves: {   // square: his swords point along the painted hands
    roar: ['roar', 1], melee: ['attack', .53], 'Minute hands': ['minute_hands', 1.4], 'Caged chorus': ['caged_chorus', 1.67], 'Broken hour': ['broken_hour', 1.17] } }),
};
// embers from the crown and sparks where the hammer lands (js/fire/fireLooks.js)
NEW_BOSS.emberTyrant.fire = { sparksOnHit: 30, emit: [{ kind: 'embers', bone: 'crown', at: [0, .5, 0], rate: 12, spread: .5 }, { kind: 'embers', bone: '@weapon', at: [0, 0, 0], rate: 5, spread: .3 }] };

// ---- enemies: play their own clips (js/enemyMotion.js). stride = metres per second the run clip covers.
const mob = (model, stride, o = {}) => ({ ...off, model, rig: 'clips', ownMoves: true, stride, finish: true, ...o });
const shooter = (model, stride, shot, o = {}) => mob(model, stride, { noBow: true, releaseAt: 1, shot, ...o });
export const NEW_ENEMY = {
  sailor: mob('drownedSailor', 2.2),
  archer: shooter('drownedGunner', 2.4, 'water'),
  crab: mob('barrelCrab', 1.5, { flipY: 1.6 }),
  skeleton: mob('rattlingSkeleton', 2.4),
  frostTitan: mob('frostTitan2', 1.9),
  basaltBrute: mob('basaltBrute2', 1.9, { tauntOnSpawn: true, fire: { sparksOnHit: 26, emit: [{ kind: 'embers', bone: 'chest', at: [0, .5, 0], rate: 7, spread: .35 }] } }),
};
export const ICE_MOBS = {
  imp: mob('snowglobeImp', 2.85),
  lobber: shooter('icicleLobber', 1.9, 'icicle'),
};
export const SNAIL = mob('cinderSnail', 3, { fire: { sparksOnHit: 14, emit: [{ kind: 'embers', bone: 'flare', at: [0, .1, 0], rate: 5, spread: .12 }, { kind: 'drip', bone: '@body', at: [0, .12, -.6], rate: 5, when: 'move', spread: .3 }] } });
export const NEW_GUARD = {
  sailor: mob('lacquerGuard', 2),
  skeleton: mob('giltRattler', 2.6),
  archer: shooter('roseglassBow', 2, 'rose'),
};
// ---- weapons: item name -> the model in the hand (js/weapons.js) and the card picture. grip = the hand's height on the 1-unit
// model; fx = the lowest point a stoneword's fire, frost or lightning covers, so the handle stays plain;
// slim = width (above 1 = broader: the sabre's blade got lost next to its ink line).
// length = metres in the hand. Dec 24, the owner: "the daggers are just too large", some others "a bit oversized": daggers -22%, weapons for
// one hand -10%. The two-handed ones stay big, he wants them big.
const W = 'assets/models/blender/';
const BOW = { pos: [-0.04, 0.0, -0.01], rot: [-130.0, 55.0, -180.0], size: 1 };
const AXE = { pos: [.0395, -.1, -.0027], rot: [0, 0, 0], size: 1 }, TOTEM = { pos: [.064, .05, -.03], rot: [-42, 0, 0], size: 1 };
export const NEW_ARMS = {
  cutlass: { item: 'Cutlass', type: 'sword', url: W + 'cutlass.glb', length: .96, grip: -.335, fx: -.141 },
  broadsword: { item: 'Broadsword', type: 'sword', url: W + 'broadsword.glb', length: 1.1, grip: -.343, fx: -.106 },
  sabre: { item: 'Sabre', type: 'sword', url: W + 'sabre.glb', length: 1.14, grip: -.355, fx: -.1945, slim: 1.3 },
  greatsword: { item: 'Greatsword', type: 'sword2h', url: W + 'greatsword.glb', length: 1.69, grip: -.313, fx: -.058 },
  warhammer: { item: 'Warhammer', type: 'mace', url: W + 'warhammer.glb', length: 1.46, grip: -.36, fx: .231 },
  lastWatch: { item: 'Last Watch', type: 'sword', url: W + 'last_watch.glb', length: 1.14, grip: -.341, fx: -.042 },
  // Same ids as the older Meshy models in js/weapons.js, so switching one off brings its old model back.
  staff: { item: 'Staff', type: 'staff', url: W + 'staff.glb', length: 1.5, grip: -.12, fx: .1 },
  crystalstaff: { item: 'Crystal Staff', type: 'staff', url: W + 'crystal_staff.glb', length: 1.68, grip: -.12, fx: .12 },
  moonstaff: { item: 'Moon Staff', type: 'staff', url: W + 'moon_staff.glb', length: 1.68, grip: -.12, fx: .14 },
  wand: { item: 'Wand', type: 'wand', url: W + 'wand.glb', length: .82, grip: -.284, fx: .07 },
  emberwand: { item: 'Ember Wand', type: 'wand', url: W + 'ember_wand.glb', length: .86, grip: -.291, fx: .06 },
  dagger: { item: 'Dagger', type: 'dagger', url: W + 'dagger.glb', length: .62, grip: -.32, fx: -.05 },
  kris: { item: 'Kris', type: 'dagger', url: W + 'kris.glb', length: .67, grip: -.321, fx: -.051 },
  stiletto: { item: 'Stiletto', type: 'dagger', url: W + 'stiletto.glb', length: .69, grip: -.324, fx: -.03 },
  // Dec 22, made by Claude. hold 'middle' = held in the middle, both limbs count for stoneword effects.
  // hand = where it sits in the fist (metres, degrees), used instead of its type's numbers (js/data/grips.js), which were tuned for the old models.
  longbow: { item: 'Longbow', type: 'bow', hold: 'middle', url: W + 'longbow.glb', length: 1.42, grip: 0, fx: .12, hand: BOW },
  shortbow: { item: 'Shortbow', type: 'bow', hold: 'middle', url: W + 'shortbow.glb', length: 1.15, grip: 0, fx: .13, hand: BOW },
  recurvebow: { item: 'Recurve Bow', type: 'bow', hold: 'middle', url: W + 'recurvebow.glb', length: 1.35, grip: 0, fx: .12, hand: BOW },
  battleaxe: { item: 'Battle Axe', type: 'axe', url: W + 'battleaxe.glb', length: 1.1, grip: -.36, fx: 0, hand: AXE },
  cleaver: { item: 'Hand Axe', type: 'axe', url: W + 'cleaver.glb', length: 1, grip: -.36, fx: .05, hand: AXE },
  morningstar: { item: 'Morningstar', type: 'mace', url: W + 'morningstar.glb', length: 1.04, grip: -.36, fx: .09 },
  runeblade: { item: 'Runeblade', type: 'sword', url: W + 'runeblade.glb', length: 1.1, grip: -.345, fx: -.105 },
  claymore: { item: 'Claymore', type: 'sword2h', url: W + 'claymore.glb', length: 1.66, grip: -.34, fx: -.005 },
  owltotem: { item: 'Owl Totem', type: 'totem', url: W + 'owltotem.glb', length: 1.52, grip: -.12, fx: .07, hand: TOTEM },
  seedtotem: { item: 'Seed Totem', type: 'totem', url: W + 'seedtotem.glb', length: 1.6, grip: -.12, fx: .06, hand: TOTEM },
  // Future quest rewards (docs/EPIC_ITEMS.md): they never drop. Hold one with ?gear=Bellringer.
  bellringer: { item: 'Bellringer', type: 'mace', url: W + 'bellringer.glb', length: 1.43, grip: -.36, fx: .034, later: true },
  cometwick: { item: 'Cometwick', type: 'wand', url: W + 'cometwick.glb', length: .88, grip: -.305, fx: .037, later: true },
  winkBetween: { item: 'The Wink Between', type: 'dagger', url: W + 'the_wink_between.glb', length: .65, grip: -.299, fx: -.007, slim: 1.25, later: true },
  pocketParade: { item: 'Pocket Parade', type: 'totem', url: W + 'pocket_parade.glb', length: 1.675, grip: -.121, fx: .18, later: true },
  // THE OWNER'S OWN WEAPONS (Meshy, Dec 24), as test items: they never drop. Hold one with ?gear=Riftbound. Made ready by tools/atelier/arms/forge.py.
  // metal = real steel instead of cartoon paint (js/fx/metal.js); square = the edge follows the knuckles (turn = degrees away from them, out to the side, so the scythe shows its shape); pair = one for each hand;
  // thin = how slim the handle gets INSIDE THE HAND only (1 = as made), over `handle` (half its length, and where it is full again). The Bag and the cards show it as made.
  riftbound: { item: 'Riftbound', type: 'sword', url: 'assets/models/arms/riftbound.glb', length: 1.5, grip: -.355, fx: -.13, thin: .62, handle: [.036, .056], metal: { shine: 1.2, glow: 1.5 }, square: true, stance: 'big', ink: .006, later: true },
  // CHATGPT'S SWORDS for the camera behind the hero (Blender, Dec 25, branch chat/tidefall-armory), as test items: they never drop. ?gear=Hook, ?gear=Second Pulse. alive = what moves on them (js/fx/aliveArms.js).
  hook: { item: 'Hook', type: 'sword', url: 'assets/models/armory/hook.glb', length: 1.14, grip: -.362, fx: -.293, thin: .64, handle: [.046, .057], metal: { shine: .94, glow: 1, bumps: .29 }, square: true, turn: 18, ink: .00009, alive: 'hone', later: true },
  secondPulse: { item: 'Second Pulse', type: 'sword2h', url: 'assets/models/armory/secondPulse.glb', length: 1.59, grip: -.278, fx: -.215, thin: .54, handle: [.037, .055], metal: { shine: 1.16, glow: 1, bumps: .56 }, square: true, turn: 18, stance: 'big', ink: .0003, alive: 'pulse', later: true },
  // The rest of his armory (Dec 26). levy and court = plain early steel without any effect.
  levy: { item: 'Levy', type: 'sword', url: 'assets/models/armory/levy.glb', length: 1.1, grip: -.29, fx: -.192, thin: .82, handle: [.045, .065], metal: { shine: .91, glow: 0, bumps: .52 }, square: true, turn: 18, ink: .00009, later: true },
  court: { item: 'Court', type: 'sword', url: 'assets/models/armory/court.glb', length: 1.1, grip: -.29, fx: -.192, thin: .82, handle: [.045, .065], metal: { shine: 1.01, glow: 0, bumps: .34 }, square: true, turn: 18, ink: .00009, later: true },
  walkingKiln: { item: 'Walking Kiln', type: 'sword2h', url: 'assets/models/armory/walkingKiln.glb', length: 1.64, grip: -.251, fx: -.148, thin: .64, handle: [.036, .059], metal: { shine: 1.08, glow: 1, bumps: .55 }, square: true, turn: 18, stance: 'big', ink: .0002, alive: 'kiln', later: true },
  carrionDebt: { item: "Carrion's Debt", type: 'staff', url: 'assets/models/armory/carrionDebt.glb', length: 1.98, grip: -.114, fx: .252, thin: .65, metal: { shine: 1.18, glow: 1.36, bumps: .74 }, square: true, turn: -62, ink: .00025, alive: 'debt', later: true },
  // CHATGPT'S TEN SWORDS (Dec 29), test items: they never drop. Originals: branch `originals`, swords/ten/. Made light by tools/atelier/arms/ten.mjs. What moves: js/fx/tenSwords.js. low = how far under the grip the handle is slim (for the left fist), noInk = parts without a dark line.
  tessFirst: { item: "Tess's First", type: 'sword', art: NEW.tessSword ? 'tessSky' : null, url: 'assets/models/armory/' + (NEW.tessSword ? 'tessSky' /* TESSSWORD: in the crystal cavern's colors, tools/atelier/arms/tess_sky.py */ : 'tessFirst') + '.glb', length: 1.1, grip: -.365, fx: -.27, thin: .44, handle: [.044, .052], low: .05, metal: { shine: .96, glow: 0, bumps: .8 }, square: true, turn: 18, ink: .0002, later: true },
  lionsTooth: { item: "Lion's Tooth", type: 'sword', url: 'assets/models/armory/lionsTooth.glb', length: 1.1, grip: -.336, fx: -.13, thin: .58, handle: [.044, .052], low: .05, metal: { shine: 1.05, glow: 0, bumps: .8 }, square: true, turn: 18, ink: .0002, later: true },
  carvingKnife: { item: 'The Carving Knife', type: 'sword', url: 'assets/models/armory/carvingKnife.glb', length: 1.1, grip: -.324, fx: -.24, thin: .58, handle: [.044, .052], low: .05, metal: { shine: 1.05, glow: 0, bumps: .8 }, square: true, turn: 18, ink: .0002, later: true },
  blackPetal: { item: 'Black Petal', type: 'sword', url: 'assets/models/armory/blackPetal.glb', length: 1.1, grip: -.349, fx: -.25, thin: .54, handle: [.044, .052], low: .05, metal: { shine: 1.05, glow: 1.3, bumps: .8 }, square: true, turn: 18, ink: .0002, alive: 'petal', later: true },
  struckTwice: { item: 'Struck Twice', type: 'sword', url: 'assets/models/armory/struckTwice.glb', length: 1.1, grip: -.356, fx: -.24, thin: .54, handle: [.044, .052], low: .05, metal: { shine: 1.15, glow: 1.6, bumps: .8 }, square: true, turn: 18, ink: .0002, alive: 'bolt', noInk: ['Lightning'], later: true },
  moonAntler: { item: 'Moon Antler', type: 'sword2h', url: 'assets/models/armory/moonAntler.glb', length: 1.65, grip: -.3063, fx: -.2, thin: .54, handle: [.030, .036], low: .1, metal: { shine: .6, glow: 1.1, bumps: .8 }, square: true, turn: 18, stance: 'big', ink: .0002, alive: 'moon', noInk: ['Moon'], later: true },
  unpaidToll: { item: 'Unpaid Toll', type: 'sword2h', url: 'assets/models/armory/unpaidToll.glb', length: 1.65, grip: -.3163, fx: -.18, thin: .54, handle: [.030, .036], low: .1, metal: { shine: 1.05, glow: 0, bumps: 1 }, square: true, turn: 18, stance: 'big', ink: .0002, later: true },
  stolenMorning: { item: 'Stolen Morning', type: 'sword2h', url: 'assets/models/armory/stolenMorning.glb', length: 1.65, grip: -.3223, fx: -.16, thin: .54, handle: [.030, .036], low: .1, metal: { shine: 1.1, glow: 1.25, bumps: .8 }, square: true, turn: 18, stance: 'big', ink: .0002, alive: 'dawn', noInk: ['Sunrise'], later: true },
  honeyStinger: { item: 'Honey Stinger', type: 'sword2h', url: 'assets/models/armory/honeyStinger.glb', length: 1.65, grip: -.3213, fx: -.17, thin: .54, handle: [.030, .036], low: .1, metal: { shine: 1, glow: .9, bumps: .8 }, square: true, turn: 18, stance: 'big', ink: .0002, alive: 'honey', noInk: ['AmberShell', 'Honey'], later: true },
  drillhead: { item: 'Drillhead', type: 'sword2h', url: 'assets/models/armory/drillhead.glb', length: 1.65, grip: -.3183, fx: -.22, thin: .54, handle: [.030, .036], low: .1, metal: { shine: 1.1, glow: 1.3, bumps: .8 }, square: true, turn: 18, stance: 'big', ink: .0002, alive: 'drill', later: true },
  amethystReaver: { item: 'Amethyst Reaver', type: 'dagger', url: 'assets/models/arms/amethystReaver.glb', length: .84, grip: -.195, fx: .03, thin: .74, handle: [.06, .085], metal: { shine: 1.25, glow: 1.9 }, square: true, pair: true, ink: .007, later: true },
  voidreaper: { item: 'Voidreaper', type: 'staff', url: 'assets/models/arms/voidreaper.glb', length: 1.92, grip: 0, fx: .2, thin: 1, metal: { shine: 1.25, glow: 3 }, square: true, turn: -62, ink: .005, later: true },
};
// the ones in use: id -> row
export const ARMS = Object.fromEntries(Object.entries(NEW_ARMS).filter(([id, a]) => a.later || NEW[id]));
// Who stands in for whom in a zone. The rooms (js/data/runs.js) keep asking for sailors, skeletons and archers.
// [who, share]: share 1 = always, 1/3 = one in three.
export const STAND_INS = {
  ...(NEW.iceMobs ? { iceCaverns: { sailor: ['snowglobeImp', 1], skeleton: ['snowglobeImp', 1], archer: ['icicleLobber', 1] } } : {}),
  ...(NEW.cinderSnail ? { emberDepths: { lavaBeetle: ['cinderSnail', 1 / 3] } } : {}),
};
// the type that really appears. roll = 0..1 (js/game/enemySpawn.js)
export const standIn = (type, zone, roll) => { const s = STAND_INS[zone]?.[type]; return s && roll < s[1] ? s[0] : type; };
// everyone who can appear for a type, for the loading screen
export const allFor = (type, zone) => { const s = STAND_INS[zone]?.[type]; return !s ? [type] : s[1] >= 1 ? [s[0]] : [type, s[0]]; };
