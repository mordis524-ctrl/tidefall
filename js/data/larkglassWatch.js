import {lacquer as p} from './larkglass.js';
export const clues=[
  {at:[27,-32],name:'Vessa · keeper of the aviary',job:'cobbler',color:p.silk,
    line:'All my larks came home at dusk. I counted forty. Look through a feather and you can still see the sky. What did the clock take?',
    after:'Listen. Forty little hearts, all trying to get the first note in.'},
  {at:[43,-55],name:'A receipt under a glass feather',
    line:'Borrowed for the coronation — one dawn chorus. Wind the birdsong into the great dial. Return at first light.'},
  {at:[58,-81],name:'A page torn from the watch book',
    line:'Day 312 of the same evening. The dial waits for the first note of dawn. Our warden has locked every note inside it.'}
];
export const watch=[
  {at:[44,-90],name:'Gilt Rattler',look:'guard',base:'skeleton',color:p.sun},
  {at:[55,-92],name:'Roseglass Bow',look:'guard',base:'archer',color:p.shine},
  {at:[51,-96],name:'Lacquer Guard',look:'guard',base:'sailor',color:p.glass}
];
export const warden={at:[49,-97],name:'Orren, Keeper of Dusk',look:'orren',base:'frostTitan',color:p.shine,
  hp:760,dmg:15,xp:140,size:2.2,scale:1.28,loot:{stones:3,gold:[105,140],potions:2}};
export const strokes=[
  {name:'Minute hands',kind:'cross',angle:0,time:1.4,damage:1},
  {name:'Caged chorus',kind:'ring',time:1.65,damage:1.35},
  {name:'Broken hour',kind:'cross',angle:Math.PI/4,time:1.18,damage:1.18}
];
