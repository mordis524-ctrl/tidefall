// THE TOWER IN ONE ROOM: a round room, 24 m across, and everything in it can be swapped. This file says what stands where on each floor.
// Middle [0,0], x to the right, z toward the camera. You always come up at the bottom [0,10.5] (a round hatch) and leave at the top [0,-10.8] (a stair along the wall). The window is on the left [-11.6,0].
// A FLOOR'S ROOM { minutes, look:{floor, wall, light, sound}, props:[{what, at, size:[w,d] or r, solid}], spots:{name:[x,z]}, foes, exit, win, leave, again, second }
//   exit    'open' = the way up is open the whole time, else what opens it          win / leave / again = in plain words
//   second  what the second player does. Nobody ever waits. Three and four players are two pairs.
// WALL is the same mesh each time with another paint. `solid:false` = you can walk through or over it.
export const ROOM={r:12,wall:3.2,hatch:[0,10.5],stair:[0,-10.8],window:[-11.6,0],fade:.7};
const ring=(what,n,r,size,from=0)=>Array.from({length:n},(_,i)=>{const a=from+i/n*Math.PI*2;return {what,at:[+(Math.sin(a)*r).toFixed(2),+(Math.cos(a)*r).toFixed(2)],size,solid:true};});
export const ROOMS={
  1:{minutes:2,look:{floor:'white tiles, polished, your boots leave wet prints',wall:'whitewash and coat hooks',light:'one warm lamp by the door',sound:'a broom'},
    props:[{what:'doormat',at:[0,-7.6],size:[2.4,1.4],solid:false},{what:'umbrellaStand',at:[3,-9.6],size:[.8,.8],solid:true},{what:'slippers',at:[-3.4,-9.8],size:[3,.8],solid:true},{what:'bucket',at:[5.6,-6.4],size:[.8,.8],solid:true}],
    spots:{bristle:[1.9,-7.8],wake:[0,9.4]},foes:['bristle'],exit:'wiped feet',
    win:'Wipe your feet on the mat: left and right, six times. Beating him doesn’t open the door.',leave:'Down the hatch, any time, also in the middle of the fight. He says, “Good night. Mind the wet floor.”',again:'He nods and the door’s open, as soon as you’ve wiped your feet.',
    second:'Both have to wipe. The mat is wide enough for two, and if you do it in step he claps.'},
  3:{minutes:5,look:{floor:'black and white boards in straight lines',wall:'dark wood, a high bench at the back',light:'from the left, like in the morning',sound:'a pen that scratches'},
    props:[{what:'judgeBench',at:[0,-9],size:[5,1.6],solid:true},{what:'sign',at:[5,-9.6],size:[1.6,.3],solid:false},...[-6,-3,0,3,6].map(x=>({what:'chair',at:[x,-5.4],size:[.8,.8],solid:false}))],
    spots:{plumb:[0,-9.4],fighters:[[-6,-4],[-3,-4],[0,-4],[3,-4],[6,-4]]},foes:['loud','sorry','bored','keen','formal'],exit:'the liar is beaten',
    win:'Beat the liar: the other four sit down. Or beat all five.',leave:'Down the hatch. The fight starts over next time, with another liar.',again:'You may walk straight through. If you want the fight, sit down on the empty chair.',
    second:'You only see the words of a fighter who’s aiming at your friend. So you have to call them out.'},
  4:{minutes:12,look:{floor:'worn carpet, crumbs',wall:'streamers, a calendar, a very full coat rail',light:'candles. The only bright spot is the cake',sound:'forty voices, all being careful'},
    props:[{what:'cakeTable',at:[0,-1],r:1.2,solid:true},{what:'presents',at:[6.6,-6.4],size:[3.4,2.4],solid:true},{what:'calendar',at:[-5.4,-9.8],size:[1.2,.2],solid:false},{what:'coatRail',at:[-5.4,8.6],size:[3.4,.8],solid:true},{what:'stool',at:[-3,7.4],size:[.6,.6],solid:false},{what:'floorLamp',at:[8.6,.6],size:[.6,.6],solid:true},{what:'snackTable',at:[8,5],size:[1.6,2.6],solid:true},...ring('tableRound',5,6,[1.8,1.8],.9)],
    spots:{brack:[1.9,-2.4],nettle:[-4,7.6],crumb:[2.6,2.8],fidget:[6.6,5.2],flitter:[0,-4.4],harold:[9,-1.4],clack:[-7.8,-4.4],ledge:[4.2,-7.4],mittens:[4.4,-4.8],hooks:[-7,7.2]},foes:[],exit:'the cake is in front of the right person',
    win:'Put the cake down in front of Nettle.',leave:'Down the hatch. What you’ve found out stays on your napkin.',again:'It’s a party, and there’s a chair for you. The stair is open.',
    second:'One carries the cake, the other holds a hat around the candles: then you can walk at full speed. Before that, you can ask two people at a time.'},
  6:{minutes:3,look:{floor:'warm flat stones, a rug',wall:'the right half is missing: sky, sea, islands',light:'the real evening',sound:'wind, a kettle, bees in the beans'},
    props:[{what:'bench',at:[3,1],size:[3.6,1],solid:true},{what:'smallStove',at:[-1.6,-4],size:[1,1],solid:true},{what:'beanBox',at:[7.4,-5.6],size:[3,.9],solid:true},{what:'bed',at:[-7,-5],size:[2,3],solid:true},{what:'shoe',at:[4.4,2.2],size:[.3,.3],solid:false}],
    spots:{alden:[2,1.1],sit:[[3.2,1.1],[4.3,1.1]],edge:[9.4,0]},foes:[],exit:'open',
    win:'Nothing to win. Walk up whenever you like.',leave:'Down the hatch, or up the stair.',again:'Another evening, with other clouds.',
    second:'There’s room on the bench. If both of you sit until it’s dark, he brings out a second cup.'},
  7:{minutes:4,look:{floor:'a silver tray with a pattern of leaves and a raised rim',wall:'none: a white cloth hangs down all around, like the inside of a sleeve',light:'bright, from above, like in a big kitchen',sound:'plates, a swinging door, somebody very large out of breath'},
    props:[{what:'saltShaker',at:[-5,-4],r:1,solid:true,weight:3},{what:'pepperMill',at:[5,-4],r:1,solid:true,weight:3},{what:'sugarCubes',at:[-4,5],size:[2,2],solid:true,weight:2},{what:'teapot',at:[5,4.6],r:1.3,solid:true,weight:4},{what:'fingers',at:[0,11.6],size:[5,1],solid:false}],
    spots:{voice:[0,11.8]},foes:['pea','dumpling','leftover'],exit:'the tray has arrived',
    win:'Four flights of stairs, forty seconds each. Keep the tray level enough that he gets there.',leave:'Jump over the rim: you land in a napkin, on the floor below.',again:'He carries you up without anybody on the tray but you. It takes ten seconds.',
    second:'Two people on opposite sides are the best balance there is. If you both run to the same side, he shouts.'},
  9:{minutes:5,look:{floor:'dark boards, chalk marks where to stand',wall:'red curtain at the back, rows of empty seats toward the camera, very low',light:'one spotlight on each of you',sound:'a cough from somewhere in the dark'},
    props:[{what:'promptBox',at:[0,8.4],size:[1.6,.8],solid:false},{what:'ghostLamp',at:[-7.6,-5.6],size:[.6,.6],solid:true},{what:'paintedTree',at:[7.4,-6.4],size:[1.6,.4],solid:true},{what:'paintedMoon',at:[-3,-9.6],size:[2.4,.4],solid:false},{what:'trunk',at:[8.4,1],size:[1.6,1],solid:true}],
    spots:{understudy:[0,-5],edge:[2,7.6]},foes:['understudy'],exit:'the understudy sits down',
    win:'Bring it down to nothing: it sits down on the edge of the stage. Doing something new is worth more than hitting harder.',leave:'Down the hatch. It waits, in exactly the place where you left it.',again:'It’s in the third row, with popcorn. If you want the fight, step into the spotlight.',
    second:'Two understudies, and each one plays the other player. So you know its habits better than your friend does. Say them out loud.'},
  10:{minutes:3,look:{floor:'gray slabs, a worn place in front of the door',wall:'gray, bare, all the scratches at hand height',light:'a small cold window, a warm crack under the door',sound:'nothing. Then: “No.”'},
    props:[{what:'blackDoor',at:[0,-8],size:[5,.8],solid:true},{what:'screenLeft',at:[-6.6,-8],size:[8.2,.5],solid:true},{what:'screenRight',at:[6.6,-8],size:[8.2,.5],solid:true},{what:'chair',at:[-2,-10],size:[.8,.8],solid:true},{what:'chalkboard',at:[2.6,-10.6],size:[2.6,.3],solid:false}],
    spots:{door:[0,-7],sit:[.8,-7.2]},foes:[],exit:'one of six ways',
    win:'Break it, pick it, push it, ask it the right question, stay with it, or wait.',leave:'Down the hatch. It says “No,” but only quietly.',again:'It’s open a crack. It says, “No. …I mean, hello.”',
    second:'Each talks to it alone. It opens when both have found a way, and they needn’t be the same.'},
  12:{minutes:6,look:{floor:'only the two ends of the room are there: a ledge at the bottom, a ledge at the top, and 14 m of evening sky between them',wall:'none',light:'all of it',sound:'wind that comes in gusts, with leaves in it'},
    props:[{what:'ledgeLow',at:[0,9.4],size:[12,4.4],solid:false},{what:'ledgeHigh',at:[0,-9.2],size:[10,4.4],solid:false},{what:'wallUnfinished',at:[0,-10.6],size:[7,.7],solid:true},{what:'trowelAndBucket',at:[3.8,-9.4],size:[.9,.6],solid:false}],
    spots:{steps:[[0,6.2],[2.2,4.4],[1.4,2.2],[-1,.6],[-2.4,-1.6],[-1,-3.8],[.4,-5.9]],lay:[0,-9.6]},foes:[],exit:'your stone is in the wall',
    win:'Get across, and put your stone in the wall.',leave:'Down the hatch. The steps you’ve built stay in the air.',again:'The steps are still there. Next to your stone there are new ones.',
    second:'One puts the steps down, the other goes first and says if they hold. Halfway up you change places. You need only one set of things.'}
};
// FLOOR 7: how the tray works, as simple as it can be. Every thing has a weight (you 1, pea .5, dumpling 2, leftover 3, the props as above).
// tilt = the sum of weight x place, divided by `stiff`. Everything that isn't you slides downhill at tilt x `slide`. Nothing is simulated beyond that.
export const TRAY={stiff:[32,29,27,24],most:9,slide:.32,grip:1.1,lazy:.55,brim:.93,tip:2.1,hero:5,warn:.6,spill:3,flights:4,seconds:40,shout:20,level:4};
//   tried out in the game (Dec 23): who only fights sees it get to 55, 70 and 90 percent on flights 2, 3 and 4, who runs to the high side stays at a third
//   stiff = one number for each flight, smaller = tips more · grip = degrees before anything starts to slide · lazy = how quick the tray follows · brim = share of `most` that counts as tipped over · tip = how much steeper it looks than it is · hero = what he weighs (more than he should, so that running to one side helps)
//   most = degrees; above warn x most he groans, at the full tilt for `spill` seconds everything slides off, you too: napkin, and that flight starts over
//   shout = the key for talking, every 20 seconds: “LEFT!” and he holds the tray level for `level` seconds
export const TRAY_FOES={
  pea:{name:'Pea',hp:14,size:.7,weight:.5,does:'Rolls at you in packs of six and bounces off. Knock it over the rim: that weight is gone'},
  dumpling:{name:'Dumpling',hp:60,size:1.4,weight:2,does:'Sits down on you (1 s warning, 2 m around). When it’s beaten it stays where it is, and it’s heavy. So think about where you beat it'},
  leftover:{name:'Leftover',hp:140,size:1.9,weight:3,does:'Nobody knows what it was. It walks slowly to the lowest edge, on purpose, and stamps (1.2 s warning). Lure it to the high side'}
};
