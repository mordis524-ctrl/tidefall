// A TEST SCENE for the scene player, no part of the story: ?play&zone=redmoon&scene=lamp. A lamplighter, and a butterfly on the wick.
import {AT} from '../quests/redmoon/places.js';
const [x,z]=AT.firstLamp;
export const SCENES=[{id:'test.lamp',beats:[
  {fade:1,seconds:.01},
  {who:'linnet',put:[x-1.1,z+.7],face:[x,z]},{who:'hero',put:[x-3.6,z+4.6],face:[x,z]},
  {shot:{on:'linnet',size:'wide',back:1.25,angle:.5},cut:true},{fade:0,seconds:1.1},
  {shot:{on:'linnet',size:'mid',angle:.9},seconds:3.2},{wait:1.1},
  {say:'linnet',text:'Could you move? Please? I’m so late.'},
  {wait:1.3},
  {say:'linnet',text:'Okay. You can stay if you want. It’s warm.'},
  {who:'hero',walk:[x-2.3,z+2.3],hold:true},
  {who:'linnet',face:'hero'},{shot:{on:'linnet',with:'hero',size:'over'},cut:true},{wait:.4},
  {say:'linnet',text:'Oh! Hi. Is this yours?',choices:[{text:'It kind of does what it wants.',go:'wants'},{text:'I’ve never seen it before.',go:'never'}]},
  {mark:'wants'},{say:'linnet',text:'Must be nice. I’ve got sixty more of these.'},{go:'out'},
  {mark:'never'},{say:'linnet',text:'Huh. It looks like it knows you.'},
  {mark:'out'},{shot:{on:'linnet',with:'hero',size:'two'},seconds:2.4},{wait:1},
  {say:'linnet',text:'Come on. I’ll take you up.'},
  {who:'linnet',walk:[x-.4,z-6]},{shot:{on:'hero',size:'wide',back:1.3,side:-1},seconds:3},{wait:2.4}
]},
// Every small move, one after the other, seen from the front: ?play&zone=redmoon&scene=moves
{id:'test.moves',beats:[
  {fade:1,seconds:.01},{who:'linnet',put:[x-1.1,z+.7],face:.6},{who:'hero',put:[x-2.7,z+2.5],face:'linnet'},
  {shot:{on:'linnet',size:'mid',back:1.45,angle:.75},cut:true},{fade:0,seconds:.5},{who:'linnet',look:'hero'},{who:'hero',look:'linnet'},
  {say:'linnet',text:'This is just a test. I’m going to move my hands around a little, and you tell me if it looks weird.'},
  ...['nod','shake','up','down','away','flinch','shrug','offer','wave','tired'].map(m=>({who:'linnet',do:m,hold:true})),
  {who:'linnet',do:'reach',at:'hero',hold:true},{who:'hero',do:'nod',hold:true},{who:'hero',do:'offer',hold:true}
]},
// A talk in the middle of a boss fight: he stands still while they talk, and goes on afterwards. From the console, near The Hitch:
//   tfLand.story.duels.fight({body:'hitch'}); tfLand.story.playScene((await import('./js/data/scenes/test.js')).SCENES[2])
{id:'test.fight',fight:0,beats:[
  {shot:{on:'boss',size:'wide',back:2.2,low:.6},seconds:1.2},{wait:.8},{shot:{on:'hero',size:'mid'},cut:true},{who:'hero',look:[0,3,-41]},
  {say:'hero',text:'Give me a second.'},{who:'hero',do:'tired',hold:true},{say:'hero',text:'Okay. Go.'}
]}];
