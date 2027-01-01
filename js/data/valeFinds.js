import {NEW} from './newLooks.js';   // noStones
export const finds=[
  {id:'mail',at:[-25,105],name:'The paper flotilla',
    line:'A letter in a sail · “From here go north. I left your wages between three copper foxes.”'},
  {id:'foxes',at:[-24,69],name:'The toll keeper’s back pay',line:'A tin of coins lies under the moss.',
    gift:{gold:[85,105],potions:1}},
  {id:'steps',at:[-63,37],name:'The honeycomb scale',hint:'Walk from one light to two, then three.',
    line:NEW.noStones?'A three-note chord shakes loose a few coins.':'A three-note chord shakes loose a Tidestone.',gift:{gold:[14,26],stones:1}},
  {id:'lotus',at:[-23,-44],name:'The listening lily',hint:'Stand still in the flower. Let it listen.',
    line:'The flower beats in time with your heart.',gift:{gold:[20,35],potions:2}},
  {id:'drift',at:[67,-19],name:'The upside-down shoal',
    line:'The brook is so clear here that the fish sometimes forget which way is up.'},
  {id:'glass',at:[-68,-81],name:'A pocket of winter',
    line:'Snow under glass. One flake stays cold in your hand.',gift:{gold:[40,55],stones:1}},
  {id:'arch',at:[25,-67],name:'The backwards gate',hint:'An arrow faces south. Pass under the arch from the north.',
    line:'For a moment your shadow arrives before you do.',gift:{gold:[38,56],stones:2}}
];
export const pads=[[-2.8,1],[0,-1.6],[2.8,1]];
