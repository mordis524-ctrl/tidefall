// HOW THE QUEST SCREENS LOOK AND FEEL: every color and number the talk panel, the journal and the lights in the world draw with.
// Code: js/quests/paint.js (the brush), talk.js, journal.js, guildPage.js, world.js. Layout and type: css/quests.css.
// A land may bring its own `look`; people may bring `color` (the brush stroke behind their name).
export const TALK={
  // the panel is a piece of deep water, painted by hand: base = top left to bottom right, strokes = the brush, water = the tide along the bottom
  looks:{
    tide:{ink:'#07122e',rim:'#a8fff2',rimSoft:'#a8fff266',base:['#1f7688','#0f3a5f','#0a1a40'],strokes:['#2b98a0','#1b5f80','#123a6a','#16245a','#3fb6ae'],
      water:['#17708acc','#1f93a0b8','#54d6cc66'],foam:'#e6fffa',mote:'#ffe9b0',name:'#d6426b'},
    redmoon:{ink:'#150a24',rim:'#ffd9a0',rimSoft:'#ffd9a05c',base:['#6d2a56','#3c1a50','#1a0f38'],strokes:['#8f3560','#5c2560','#3a1c58','#261448','#b04a62'],
      water:['#1d6f6acc','#2a9a86b0','#7af0c466'],foam:'#eafff2',mote:'#ffcf8a',name:'#c9482f',
      answer:{base:['#5a2650','#36194a','#1d1138'],strokes:['#74305a','#48205a','#2a1746'],rim:'#f2c08c'}},
    // the storyteller: the same water at night, no name
    story:{ink:'#07122e',rim:'#c9c4ff',rimSoft:'#c9c4ff55',base:['#3d3a86','#241f62','#120f3c'],strokes:['#5450a4','#37327e','#272060','#1a1548','#6a62b4'],
      water:['#2c2a78cc','#4a469cb0','#a49cf066'],foam:'#f0edff',mote:'#ffe9b0',name:'#6a5ac0'}
  },
  answer:{base:['#123d5c','#0c2a4c','#0a1c40'],strokes:['#1a5a72','#12406a','#0e2a58'],rim:'#8fe6de'},
  chosen:{base:['#ff8f7a','#ec4a68','#b0245a'],strokes:['#ffab8c','#ff6f74','#d93a66','#a01f58'],rim:'#fff3ee'},
  shut:{base:['#2a3456','#1f2848','#1a2140'],strokes:['#333f64','#28325a','#1e2748'],rim:'#7688ac'},
  splash:7,calm:2.2,                    // how high the tide in the panel jumps with every syllable, and how it lies when nobody talks
  voice:{volume:1.15,music:.5,wait:1.2},   // recorded lines: loudness next to the mumble, how much of the music stays (.5 = 6 dB less), longest wait for a file in seconds
  // the camera while people talk (world.js `view`): share of the usual distance, how low it comes, how far the two stand off the middle (share of the window)
  view:{back:.47,low:.46,aside:.165,ease:3.2},
  giant:{back:1.15,low:.42,near:.42}                         // the same for somebody as tall as a house; near: how close to him the camera looks (0 the hero, 1 him)
};
export const LIGHTS={
  gold:{core:'#ffe98a',mid:'#ffb01f',deep:'#c9500c'},done:{core:'#ffe98a',mid:'#ffb01f',deep:'#c9500c'},      // a new quest
  blue:{core:'#eaffff',mid:'#59cdfa',deep:'#1c5cc0'},      // something new to say
  step:{core:'#ffd9b8',mid:'#ff6a5e',deep:'#b0204f'},      // the next step of what he is doing
  ...Object.fromEntries(['smith','gambler','stones','wares'].map(k=>[k,{core:'#e9f9ff',mid:'#4ab8ff',deep:'#0b3b96'}])),   // something new at the shop
  height:2.7,size:1.42,near:26                                     // meters over the ground; how far away it still shows
};
export const TRAIL={color:'#ffd25e',edge:'#ff7a3c',size:.58,every:.95,count:10,first:1.15,show:9};   // the soft guide on the ground, meters and seconds
export const MARK={color:'#ffcf7a',edge:'#ff7f6b',radius:1.5};                                                // the ring at a place he should go to
// The journal and the guild page: one sheet of the same painted water.
export const BOOK={look:'tide',deep:118,lanterns:14,          // design units of water along the bottom; every finished story is a lantern floating on it (this many at most)
  lands:{redmoon:'Redmoon Coast',applebellGreen:'Applebell Green',bellwake:'Bellwake Vale',newBellwake:'Halfstorm',hoist:'Hoist',homeIsland:'Home',demo:'The practice steps'},
  kinds:{main:'The big story',guild:'Guild stories',side:'Short stories'},
  brush:{main:'#d6426b',guild:'#8a5fd0',side:'#1d8f97',done:'#3a5478'}};
export const MOMENTS={next:'Somebody’s waiting for you',begin:4.6,end:7.2,rank:4.6,join:4.6,foe:3.2,colors:{foe:['#7a1030','#ff5d5d'],begin:['#c8385f','#ff8a72'],end:['#c07a1c','#ffd069'],failed:['#3b4a78','#8da2d8'],join:['#5b3fae','#a58cf0'],rank:['#1b7f86','#74e2cf']}};   // seconds; [deep, bright] of the brush stroke
