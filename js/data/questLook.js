// HOW THE QUEST SCREENS LOOK AND FEEL: every color and number the journal and the lights in the world draw with, the camera and the loudness of a talk.
// The window of a talk: js/data/talkLook.js. Code: js/quests/paint.js (the brush), journal.js, guildPage.js, world.js. Layout and type: css/quests.css.
// A land may bring its own `look`; people may bring `color` (the brush stroke behind their name).
export const TALK={
  // the journal is a piece of deep water, painted by hand: base = top left to bottom right, strokes = the brush, water = the tide along the bottom
  looks:{
    tide:{ink:'#07122e',rim:'#a8fff2',rimSoft:'#a8fff266',base:['#1f7688','#0f3a5f','#0a1a40'],strokes:['#2b98a0','#1b5f80','#123a6a','#16245a','#3fb6ae'],
      water:['#17708acc','#1f93a0b8','#54d6cc66'],foam:'#e6fffa',mote:'#ffe9b0',name:'#d6426b'}
  },
  voice:{volume:1.15,music:.5,wait:1.2},   // recorded lines: loudness, how much of the music stays (.5 = 6 dB less), longest wait for a file in seconds
  // the camera while people talk (world.js `view`): share of the usual distance, how low it comes, how far the two stand off the middle (share of the window)
  view:{back:.47,low:.46,aside:.165,ease:3.2},
  calm:{back:1,low:1,far:6.4,aside:.6,settle:1.8},                // behind the big people (js/talk/stage/town.js): so many times as far, as high, never farther than this (meters), and after so many seconds it stands still. aside = the two small ones stand so far off the middle, as a share of before
  giant:{back:1.15,low:.42,near:.42}                         // the same for somebody as tall as a house; near: how close to him the camera looks (0 the hero, 1 him)
};
export const LIGHTS={
  gold:{core:'#ffe98a',mid:'#ffb01f',deep:'#c9500c'},done:{core:'#ffe98a',mid:'#ffb01f',deep:'#c9500c'},      // a new quest
  blue:{core:'#eaffff',mid:'#59cdfa',deep:'#1c5cc0'},      // something new to say
  step:{core:'#ffd9b8',mid:'#ff6a5e',deep:'#b0204f'},      // the next step of what he is doing
  ...Object.fromEntries(['smith','gambler','stones','wares'].map(k=>[k,{core:'#e9f9ff',mid:'#4ab8ff',deep:'#0b3b96'}])),   // something new at the shop
  height:2.7,size:1.42,near:26                                     // meters over the ground; how far away it still shows
};
// BLUE SPARK (switch `blueSpark`; the owner, Jan 1, 2027, instead of the gold star): a soft swirl of blue sparkles like the trail of his butterfly, over whoever has a story or the next step of one.
// size = meters, wide and tall · up = how much higher than the star it hangs · turns = how fast it swirls · step = the next step gets this much more of everything and a thread of light down to the head
export const SPARK={size:[1.75,2.1],up:.12,turns:.42,step:1.18,deep:'#0c2a86',mid:'#2f8dff',light:'#8fe6ff',core:'#ffffff',pool:'#3aa0ff'};
export const TRAIL={color:'#ffd25e',edge:'#ff7a3c',size:.58,every:.95,count:10,first:1.15,show:9};   // the soft guide on the ground, meters and seconds
export const MARK={color:'#ffcf7a',edge:'#ff7f6b',radius:1.5};                                                // the ring at a place he should go to
// The journal and the guild page: one sheet of the same painted water.
export const BOOK={look:'tide',deep:118,lanterns:14,          // design units of water along the bottom; every finished story is a lantern floating on it (this many at most)
  lands:{redmoon:'Redmoon Coast',applebellGreen:'Applebell Green',bellwake:'Bellwake Vale',newBellwake:'Halfstorm',hoist:'Hoist',homeIsland:'Home',demo:'The practice steps'},
  kinds:{main:'The big story',guild:'Guild stories',side:'Short stories'},
  brush:{main:'#d6426b',guild:'#8a5fd0',side:'#1d8f97',done:'#3a5478'}};
export const MOMENTS={next:'Somebody’s waiting for you',begin:4.6,end:7.2,rank:4.6,join:4.6,foe:3.2,colors:{foe:['#7a1030','#ff5d5d'],begin:['#c8385f','#ff8a72'],end:['#c07a1c','#ffd069'],failed:['#3b4a78','#8da2d8'],join:['#5b3fae','#a58cf0'],rank:['#1b7f86','#74e2cf']}};   // seconds; [deep, bright] of the brush stroke
