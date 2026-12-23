// JUST FOR NOW: the checkroom under Stairwater, as data. The plan in words, with why: docs/design/redmoon-dungeon.md. No code reads this yet.
// Meters. Every room has its own middle [0,0]: x to the right, z toward the camera. Doors are at the top and the sides, never at the bottom, except the way you came in.
// Check: node tools/dungeons/check.mjs  (everything inside its room, nothing named that isn't there, and from every state there's a way to the end)
//
// THE LINE: one red rope runs along the walls of the whole building. Everything that opens hangs on it.
//   A cleat (an iron hook on the wall) belongs to one gate. Pull there and the gate opens; hook the rope and it stays open. That takes one LOOP of rope.
//   There's one loop in the building (a second one from the fourth room on). No loop left? Then pulling takes it from the gate that has had it longest, and that gate drops.
//   So nobody can ever get stuck: a cleat always works. What changes is what's open behind you.
//   gate.kind  'pulled'  = open while its cleat holds the rope        'let' = the other way around: SHUT while the rope pulls on it, open when it doesn't (a red band shows it)
//              'latch'   = opened once, stays open for good
//   White ropes are not the Line. They hold up heavy things, and you let them drop.
export const LINE={loops:1,pull:1.4,hookAt:4,drop:.45,gnaw:8,colors:{rope:'#d3273c',band:'#ff8a78',white:'#efe6d2'}};
//   pull = seconds to haul a gate up; hookAt = how far you walk backward with it; drop = seconds a gate takes to fall (it pushes you out, it never crushes a player); gnaw = seconds a moth needs for a hooked rope

export const ROOMS=[
  {id:'counter',n:1,name:'The Counter',size:[16,12],kind:'talk',minutes:2,
    start:[0,4],people:{latch:[0,-1.6]},
    props:[{what:'counter',at:[0,-.4],size:[10,1]},{what:'shelf',at:[-6.6,-3],size:[1.2,5]},{what:'shelf',at:[6.6,-3],size:[1.2,5]},{what:'lamp',at:[-4,2]},{what:'lamp',at:[4,2]},{what:'bell',at:[1.6,-.4]},{what:'bench',at:[-5.4,4],size:[3,1]}],
    gates:[{id:'flap',at:[6,-.4],kind:'latch',to:'small',how:'talk'},{id:'back',at:[-8,2],kind:'latch',to:'animals',how:'far'}],cleats:[],waves:[]},

  {id:'small',n:2,name:'Small Items',size:[20,16],kind:'fight',minutes:5,
    start:[7,6],people:{},
    props:[{what:'shelf',at:[-3.4,1],size:[1.2,8]},{what:'shelf',at:[3.4,1],size:[1.2,8]},{what:'umbrellaStand',at:[-7,4.6]},{what:'umbrellaStand',at:[7.6,-2]},{what:'coatRail',at:[0,-4.6],size:[5,.6]},{what:'lamp',at:[-8.6,-6]},{what:'lamp',at:[8.6,-6]}],
    gates:[{id:'flap2',at:[7,8],kind:'latch',same:'flap',how:'talk',to:'counter'},{id:'A',at:[0,-8],kind:'pulled',cleat:'a',to:'porch'},{id:'S1',at:[-10,4],kind:'let',cleat:'s',to:'nook1',secret:1}],
    cleats:[{id:'a',at:[7.6,-5.6]},{id:'s',at:[-8.6,6.6],sign:'PLEASE DO NOT UNHOOK'}],
    waves:[{when:'pull a',foes:{hangerOn:4}},{when:'A open',foes:{hangerOn:3,insideOut:2}}]},
  {id:'porch',n:2.5,name:'Between Two Gates',size:[5,5],kind:'step',minutes:1,start:[0,2],people:{},props:[{what:'lamp',at:[-2,-1.6]}],
    gates:[{id:'B',at:[0,-2.5],kind:'pulled',cleat:'b',to:'heavy'},{id:'A2',at:[0,2.5],kind:'pulled',cleat:'a2',same:'A',to:'small'}],cleats:[{id:'b',at:[1.9,-1.4]},{id:'a2',at:[1.9,1.6]}],waves:[]},

  {id:'heavy',n:3,name:'Heavy Goods',size:[22,16],kind:'fight',minutes:6,
    start:[-8,6],people:{},
    props:[{what:'crates',at:[-9.6,-6],size:[2,2]},{what:'crates',at:[0,-7],size:[4,1.4]},{what:'crates',at:[9.6,6.4],size:[2,1.6]},{what:'lamp',at:[-10,0]},{what:'lamp',at:[10,-6.6]},{what:'chest',at:[-5,-2],under:'tub'}],
    loads:[{id:'tub',what:'bathtub',at:[-5,-2],cord:[-9.4,-3],r:2.4,over:'chest',rest:.52},{id:'piano',what:'piano',at:[0,1.6],cord:[0,6.6],r:2.8,floor:'boards'},{id:'clock',what:'grandfatherClock',at:[5,-3],cord:[5,-6.8],r:2.2},{id:'stove',what:'stove',at:[7,3],cord:[6,6.8],r:2.4}],
    gates:[{id:'C',at:[11,0],kind:'pulled',cleat:'c',to:'animals'},{id:'B2',at:[-8,8],kind:'pulled',cleat:'b2',same:'B',to:'porch'},{id:'S2',at:[0,1.6],kind:'latch',how:'piano',to:'nook2',secret:2}],
    cleats:[{id:'c',at:[-10,3.6]},{id:'b2',at:[-5.6,7]}],
    waves:[{when:'enter',foes:{porter:2,hangerOn:3}},{when:'pull c',foes:{moth:2}},{when:'clear',foes:{porter:3,looseEnds:1,moth:1}}]},

  {id:'animals',n:4,name:'Live Animals',size:[18,14],kind:'rest',minutes:4,
    start:[-7,0],people:{tibby:[2,-1]},
    props:[{what:'cages',at:[-4.5,-6],size:[5,1.4]},{what:'cages',at:[4.5,-6],size:[5,1.4]},{what:'cages',at:[8,1],size:[1.4,8]},{what:'tortoise',at:[3.6,.4]},{what:'stove',at:[-2,3],lit:true},{what:'bench',at:[-4.6,3.4],size:[2.6,1]},{what:'lamp',at:[5,-3.6]}],
    gates:[{id:'back2',at:[-4,7],kind:'latch',how:'push',same:'back',to:'counter'},{id:'E0',at:[0,-7],kind:'latch',how:'talk',to:'longTerm'},{id:'C2',at:[-9,0],kind:'pulled',cleat:'c2',same:'C',to:'heavy'}],
    cleats:[{id:'c2',at:[-7.6,-3]}],gives:{loop:1},waves:[]},

  {id:'longTerm',n:5,name:'Long-Term',size:[24,18],kind:'boss',minutes:8,
    start:[0,7.6],people:{},
    // three shelves on rails, each 24 long, that roll: `walls` close off a lane; open = rolled a doorway's width aside
    walls:[{id:'E',z:4.6,gap:-9,cleat:'e'},{id:'F',z:.8,gap:9,cleat:'f'},{id:'G',z:-3,gap:-9,cleat:'g'}],
    lanes:[{id:'l1',z:6.8},{id:'l2',z:2.7},{id:'l3',z:-1.1},{id:'l4',z:-6}],
    cleats:[{id:'e',at:[10,6.6],lane:'l1'},{id:'f',at:[-10,2.8],lane:'l2'},{id:'e2',at:[-6,2.8],lane:'l2',same:'e'},{id:'g',at:[10,-1],lane:'l3'},{id:'f2',at:[6,-1],lane:'l3',same:'f'}],
    props:[{what:'lamp',at:[-11,7.6]},{what:'lamp',at:[11,7.6]},{what:'desk',at:[-4.6,-7.2],size:[3,1.2]}],
    gates:[{id:'E0b',at:[0,9],kind:'latch',same:'E0',how:'talk',to:'animals'},{id:'H0',at:[0,-9],kind:'latch',how:'boss',to:'underT'}],
    waves:[{when:'lane l2',foes:{porter:2,looseEnds:1}},{when:'lane l3',foes:{insideOut:3,moth:2,hangerOn:3}},{when:'lane l4',boss:'headPorter'}]},

  {id:'underT',n:5.5,name:'Under T',size:[6,16],kind:'quiet',minutes:2,
    start:[0,6.6],people:{},
    props:[{what:'drawers',at:[-2.5,0],size:[.9,14]},{what:'drawers',at:[2.5,0],size:[.9,14]},{what:'drawerT',at:[-2,-1]},{what:'lamp',at:[0,3]},{what:'lamp',at:[0,-4]}],
    gates:[{id:'H1',at:[0,8],kind:'latch',same:'H0',how:'boss',to:'longTerm'},{id:'H',at:[0,-8],kind:'let',cleat:'h1 h2 h3 h4',to:'hoist',frees:true}],   // frees = the first time it opens, every gate in the building goes up for good
    cleats:[{id:'h1',at:[-1.6,-6.6],hooked:true},{id:'h2',at:[1.6,-6.6],hooked:true},{id:'h3',at:[-1.6,-5.2],hooked:true},{id:'h4',at:[1.6,-5.2],hooked:true}],waves:[]},

  {id:'hoist',n:6,name:'The Big Hoist',size:[24,24],round:true,kind:'boss',minutes:5,
    start:[0,10],people:{latch:[0,-2.4]},
    props:[{what:'deskOnPillar',at:[0,-2.4],size:[3.4,3.4]},{what:'lamp',at:[-10,-5]},{what:'lamp',at:[10,-5]}],
    loads:[{id:'arm1',what:'wardrobe',at:[-6,-6],r:2.6},{id:'arm2',what:'bathtub',at:[6,-6],r:2.6},{id:'arm3',what:'piano',at:[-6,4],r:2.9},{id:'arm4',what:'grandfatherClock',at:[6,4],r:2.4}],
    gates:[{id:'H2',at:[0,12],kind:'latch',same:'H',to:'underT'}],cleats:[],waves:[{when:'enter',boss:'onHold'}]},

  {id:'nook1',n:0,name:'Umbrellas, Lost Twice',size:[5,5],kind:'secret',minutes:1,start:[2,0],people:{},props:[{what:'chest',at:[-1.4,0]}],gates:[{id:'S1b',at:[2.5,0],kind:'let',cleat:'s',same:'S1',to:'small'}],cleats:[],waves:[]},
  {id:'nook2',n:0,name:'The Piano Bar',size:[8,8],kind:'secret',minutes:1,start:[0,3],people:{},props:[{what:'chest',at:[0,-2.6]},{what:'pianoBroken',at:[0,0]}],gates:[{id:'S2b',at:[3,3.4],kind:'latch',how:'open',same:'S2',to:'heavy'}],cleats:[],waves:[]}
];

// Facts the quest waits for (js/data/quests/redmoon/justForNow.js): the dungeon sets hero.story.done[...] when it happens.
export const FACTS={small:'redmoon.checkroom.small',heavy:'redmoon.checkroom.heavy',longTerm:'redmoon.checkroom.longTerm',letGo:'redmoon.checkroom.letGo',hoist:'redmoon.checkroom.hoist'};
export const SECRETS=[
  {n:1,room:'small',how:'The rope is hooked at the sign PLEASE DO NOT UNHOOK when you come in. The moment you pull anywhere else, it slips off there, and a gate behind you goes up. You hear it. Look back.',gives:'A chest, and the first hint of the last door: some things only open when nobody’s pulling.'},
  {n:2,room:'heavy',how:'The floor under the piano is boards, not stone. Drop it once and they crack. Haul it up and drop it again.',gives:'You fall one floor, softly, into a tiny bar with four stools. A chest, and the piano plays by itself for the rest of the dungeon, badly.'},
  {n:3,room:'animals',how:'In Heavy Goods one Porter carries a very small box: FRAGILE. PLEASE DON’T PUT DOWN. Take it from him and carry it all the way to Live Animals without setting it down: no blows, no dodge. It’s lettuce. It’s for Express.',gives:'The tortoise gets up. He’s been sitting on something: a pet egg, still warm.'}
];
