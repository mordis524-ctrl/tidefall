// EVERY SPOT THE REDMOON QUESTS USE, in one place: move a spot here and all quests follow. Meters, x east, z south.
// Fitted to js/data/land/redmoon.js (streets, houses, stalls, spots). Heights come from the land, not from here.
export const AT={
  // Harbor Row
  boat:[19,116],          // Wendell and his boat, at the end of the pier
  firstLamp:[6.2,92.4],     // the first lamp of the Lantern Steps
  fish:[33,93.5],         // the Fish Man, by his stall
  berth:[42,92],          // Bastian Reed mends his net here
  rowboat:[59,108],       // rowboats by the breakwater, out of his sight
  bumpDoor:[-33.2,88.8],    // the sunken red door of Local 13
  bumpHall:[-30.6,83.4],  // until the hall is built, the hearing is held on the quay beside the door
  ring:[-35,85.5],        // a ring drawn in chalk
  posters:[-29.5,80.5],   // where Oswin's poster goes up
  // the Tower Nobody Finished, on its island (js/tower/)
  towerDoor:[92,129.9],   // its door
  sill:[89.1,130.6],     // Mrs. Sill, between her table and the door
  // the tide line, step sixty-one
  tideLine:[0,70.6],
  supper:[1.7,68.7],      // your place at the long table, just east of it (the table: js/data/land/redmoonDress.js)
  // Awning Market
  haul:[-6,63.4],         // where the red rope runs along the wall
  lemonCart:[8,58.4],     // Bet Lowe, behind her stall
  buttonStall:[-28,58.4], // Tansy, behind hers
  joStall:[41,57.6],      // Jo Tarrow's stall, by the fire basket, once her story is over
  marlStall:[-46,57.6],   // Marl Dunnock's, the same
  // Upper Row
  knife:[2,34.4],
  greenDoor:[-19,31],     // Corvin Hale's house
  guard:[6.4,32],
  countStep:[17.2,16],    // Ambrose Tally, on the landing
  lowerSteps:[13.8,26],
  warmStep:[13,9.5],      // the step that is dry and warm
  // the Hanging Gardens
  dawnTable:[-9,-12.2],   // Hector and Lucius
  fountain:[-24,-4.6],
  eastWall:[55,-17],      // Ansel Coop and Prompt
  farWall:[55.5,-5.5],
  // Bell Court
  gate:[3,-30],
  carving:[24.5,-50.2],       // the wall with the night of the flood
  bell:[0,-47.6],         // under the bell tower
  // Main 2: the lights
  landing:[52,95],        // Sergeant Thole's rowboat
  breakwater:[58.5,115],  // Hazel, with a lamp boat under her arm
  thrupps:[24,49.8],      // Thrupp's shop, on the market
  // Main 3: the knot
  yard:[-83.2,-15.2],     // Marl's cutting yard, west of the city
  shaft:[-14.4,-41.3],    // south of the old well beside the bell tower. The way down (room underBell)
  // the Evening Class
  lateRoom:[-20,15.6],    // the door of the Late Room, on Upper Row
  classStep:[-15.4,16],   // the step outside it
  dicePier:[-27.6,103.5],   // Merry's barrel, on the fish pier
  // the Ninth Count
  countHouse:[-30,-16.6], // the door of the Count House
  countRing:[-34,-14.4],  // until the hall is built, the ring is out front
  // the Kindly Dark and Good as New
  darkBench:[-44.6,-8.8],    // Lull's bench, where the lamps don't reach. Behind it, sometimes, a door
  geranium:[-43.6,31.6],  // Basil's window, one side of the alley
  shutters:[-36.6,31.6],  // Mina's window, the other side
  mendery:[36,-14.4],     // the Mendery
  brothers:[30.5,-12.6],  // Wat, Gil and their wagon
  sweeper:[20.4,-8.6],    // Nello, by the big fountain
  wishes:[27.4,-8.4],     // the edge of the big fountain, where it listens
  // short stories outside the city
  villa:[-112,-23.5],     // Filomena, in front of the empty villa
  villaHall:[-104.5,-22], // its front door, until there is an inside
  tollHouse:[141,-11.6],  // Ines Calloway, at the far end of the aqueduct
  tollTable:[138,-11.4],  // her book
  eastFarm:[150,36],      // Wren and her grandfather, on their wall
  moorGate:[-30.6,-102],     // Ewan Marsh, a stool and six sheep in hats
  quietPasture:[-70,-130], // the edge of the Shepherd's pasture
  baldTor:[72,-146.5],    // the highest point: both ends of the rope
  // Main 5 to 8
  forge:[82.6,86.5],      // Jo Tarrow, in the dry riverbed
  sidewaysHouse:[87.6,79.9],  // the first Bellwarden's house, on its side
  marketSquare:[5,57.5],  // by the fountain
  cut:[7.4,33.2],         // the frayed place, by the guard post on Upper Row
  courtRing:[0,-41],      // the middle of the Bell Court: the Hitch
  courtView:[-20,-32.6],  // the edge of the court, over the whole bay
  gardenWalk:[-1,-10],    // three spots on the way down, beside the street
  rowWalk:[8,34.6],
  quayWalk:[41.6,91.6],
  // the guilds, second and third quests
  bertaDoor:[30,31],      // Berta Lunn, Upper Row
  bakery:[40,31],         // Abel Pinder
  hugoBed:[25,31.6],      // Hugo Penn's house, until there is an inside
  luskDoor:[49,31.6],     // Sim and Dora Lusk
  doorstep:[-46,32],      // Edda and Joss
  backRoom:[-26,60],      // the door nobody notices, behind Tansy's stall
  beam:[-24.4,15.4],      // under the main beam of the Late Room
  marketGate:[-55,58],    // where a sheet jumps out at people
  alley:[-41,57],         // the alley with the rumor in it
  founderRock:[-78,-120],   // a flat rock on the moor, out of the wind
  guesthouse:[-92,28.5],   // Cosima Vale, a farmhouse on the terraces
  underWindow:[-17,18],   // the dent under the window of the Late Room
  gorgeView:[101,-2],   // where people sit under the third arch
  larchFoot:[94.6,-20],   // his foot. Beside the aqueduct, on the ground
  candleShop:[-45,37],   // the candle maker’s shutters, across from Edda’s door
  marketClock:[-3,57],   // the foot of the market clock, by the fountain
  barrelCorner:[12.5,56.5],   // an old man with a lemon
  behindButtons:[-31.5,57],   // an old lady, about to be surprised
  checkroom:[-18,64],   // the checkroom window, in the market wall. The way down to the dungeon
  checkBench:[-21,64.4],   // a bench beside it
  checkDrawer:[-16,64],   // in the dungeon: room underT, drawerT. Out here only until the dungeon is built
  moorHut:[36,-122],      // Ida Tobb and a bucket
  moorWindow:[42.5,-122.6], // the window with the eye in it
};
