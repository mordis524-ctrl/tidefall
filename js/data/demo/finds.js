import {NEW} from '../newLooks.js';
// DEMO: the things to find in the Vale. One line per find; what it does is in js/demo/finds/<id>.js.
//   { id, at:[x,z], name, line, gift, clear:[[x,z],...] }   name and line are shown when it is found, `gift` as in js/data/valeFinds.js,
//   clear = more spots where no tree or flower may stand (4 m around each)
//   egg / dye / weapon: a pet's egg, a dye, a weapon of that rarity. got = the line that says what you got (a dye writes its own).
//   letter = something to read in the same card. pin = where the map shows it, when that is not `at`
// No tree on the spot itself, nor south of it, where a crown would stand between it and the camera.
const open=(x,z,w=1,s=2)=>{const l=[];for(let i=-w;i<=w;i++)for(let j=0;j<=s;j++)l.push([x+i*4,z+j*4]);return l;};
export const FINDS=[
  {id:'door',at:[3.6,36.5],name:'The people in the tree',
    line:'They were home the whole time.',
    letter:['Dear visitor, we are not in. We have not been in since spring. Please take the color and tell nobody.','Signed, nobody. P.S. The shelf is fine.'],
    dye:'emberGlow',clear:open(3.5,36,1,2)},
  {id:'cat',at:[6,95],to:[15.6,92.4],name:'A cat and its shadow',
    line:'They had an argument in spring. Neither of them remembers what it was about.',
    dye:'moonsilver',clear:[...open(6,94,2,2),...open(15,92,1,2)]},
  {id:'egg',at:[-39.5,61],name:'An egg with a plan',
    line:'It has been waiting for somebody who can sit still. It has decided that you are home.',
    egg:'pip',got:'A pet egg. It hatches in Pets',gotElse:NEW.noStones?'Some coins. It kept them for you':'A Tidestone. It kept one for you',clear:open(-39,60,1,3)},
  {id:'race',at:[95,75],near:78,name:'The great race',
    // the old way ran into the foot of Lookout Hill between the third and the ninth point
    way:NEW.smallFixes?[[48.6,79.4],[52.4,82.8],[54.2,86.5],[57.5,90],[63.5,89.2],[67.5,86],[73,85.6],[77.5,89],[83.5,89],[88.5,85],[92,80.5],[93.4,76.6]]:[[48.6,79.4],[52.4,82.8],[54.2,88],[57.5,92.5],[63.5,92],[67,96.5],[73.5,97],[78,91.5],[84,91.5],[88.5,86],[92,80.5],[93.4,76.6]],
    days:NEW.smallFixes?[['DAY 9',61,87.4],['DAY 88',70.4,83.4],['DAY 214',80.6,86.6],['DAY 303',91.6,84.6]]:[['DAY 9',61,89.9],['DAY 88',70.4,94.8],['DAY 214',81,88.8],['DAY 303',91.6,84.6]],
    line:'He set off on a Tuesday, before there was a road here. Nobody else turned up.',
    gift:{gold:[24,34],coins:6,stones:1},got:NEW.noStones?'The cup, with some coins in it':'The cup, with a Tidestone in it',
    clear:[...(NEW.smallFixes?[[66,88],[70,85],[74,85],[78,88],[73,82]]:[]),[49,79],[49,83],[54,88],[54,92],[58,92],[62,92],[62,88],[66,95],[70,95],[70,99],[74,97],[78,93],[82,91],[82,87],[86,89],[88,86],[92,84],[92,80],...open(94,74,1,2)]},
  {id:'wedding',at:[-33.5,.1],name:'A small wedding',
    line:'You stood still, so you were a guest. From now on you are invited to every birthday.',
    again:'They had to begin again, and the cake is flatter than planned. You are invited all the same.',
    gift:{gold:[10,16],coins:4,potions:2},got:'Two potions, from the good punch',clear:[...open(-33.5,-4,2,2),[-46,0],[-46,4],[-24,0],[-24,-4],[-42,10],[-46,10],[-38,11],[-34,11],[-30,11],[-42,15],[-38,15],[-34,15],[-30,15],[-34,19],[-38,19],[-26,6],[-22,6],[-26,10],[-22,10],[-26,14]]},
  {id:'rod',at:[39.5,-4],out:[-.376,-.927],name:'The other fisherman',
    line:'He had you on his line, too. He was hoping for something with fins.',
    says:['Shh. You’ll scare the people.','They bite best at this hour. People, I mean.','I threw you back. You’re welcome.'],
    dye:'auroraTide',clear:[...open(39.5,-3,2,2)]},
  {id:'bell',at:[88,-15.9],bank:[-.4,4.7],name:'The bell in the brook',
    line:'It fell in on a Sunday. The fish have been late for everything since.',
    gift:{gold:[20,30],coins:5,stones:2},got:NEW.noStones?'The coins that lay under it':'Two Tidestones that lay under it',clear:[...open(88,-10,2,2),[84,-22],[88,-22],[92,-22]]},
  {id:'hat',at:[-85.5,62.5],seat:[-3.1,-2.4],name:'The hat that ran',hint:'Never look ahead. Only back. Only back!',
    line:'A crab, running from a hat. He had it on.',
    says:['I wear it now. It stopped chasing me at once.','Keep your friends close, and your hat closer.','You look fast. Has anything ever sat on you?'],
    gift:{gold:[40,55],coins:8,potions:1},got:'Everything he had hidden in the hay',clear:[...open(-85.5,60,1,3),[-90,56],[-86,56],[-82,56]]},
  {id:'frog',at:[-1.6,-40],name:'The frog that repeats everything',asks:'My turn. You repeat.',
    line:'It has been holding that yawn since somebody left their weapon in its mouth.',
    weapon:'rare',weaponAt:[1.2,.6],got:'A rare weapon, only slightly wet',clear:open(-1.6,-40,1,3)},
  {id:'well',at:[-86.6,-33],name:'The well with a view',
    line:'Somebody far below is laying a table for a great many guests. One card is still empty.',
    letter:['This was in the bucket. “To bring: twelve spoons, twelve forks, eleven knives (one is lost). Candles that burn under water. Pie.”','“And a table. A LONG one.”'],
    gift:{gold:[12,18],coins:4,stones:1},got:NEW.noStones?'Some coins, from the bottom of the bucket':'A Tidestone, from the bottom of the bucket',clear:open(-86.6,-33,1,2)}
];
