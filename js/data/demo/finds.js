// DEMO: the things to find in the Vale. One line per find; what it does is in js/demo/finds/<id>.js.
//   { id, at:[x,z], name, line, gift, clear:[[x,z],...] }   name and line are shown when it is found, `gift` as in js/data/valeFinds.js,
//   clear = more spots where no tree or flower may stand (4 m around each)
//   egg / dye / weapon: a pet's egg, a dye, a weapon of that rarity. got = the line that says what you got (a dye writes its own).
//   letter = something to read in the same card. pin = where the map shows it, when that is not `at`
// No tree on the spot itself, nor south of it, where a crown would stand between it and the camera.
const open=(x,z,w=1,s=2)=>{const l=[];for(let i=-w;i<=w;i++)for(let j=0;j<=s;j++)l.push([x+i*4,z+j*4]);return l;};
export const FINDS=[
  {id:'door',at:[7,37],name:'The people in the tree',
    line:'They were home the whole time.',
    letter:['Dear visitor, we are not in. We have not been in since spring. Please take the color and tell nobody.','Signed, nobody. P.S. The shelf is fine.'],
    dye:'emberGlow',clear:open(7,37,1,2)},
  {id:'cat',at:[6,95],to:[15.6,92.4],name:'A cat and its shadow',
    line:'They had an argument in spring. Neither of them remembers what it was about.',
    dye:'moonsilver',clear:[...open(6,94,2,2),...open(15,92,1,2)]},
  {id:'egg',at:[-37,63],name:'An egg with a plan',
    line:'It has been waiting for somebody who can sit still. It has decided that you are home.',
    egg:'pip',got:'A pet egg. It hatches in Pets',gotElse:'A Tidestone. It kept one for you',clear:open(-37,61,1,3)}
];
