// GOOD AS NEW, 3: ONE LETTER. A friendship comes in, in two boxes. It broke on a single letter: a T, or a W.
// Shapes: js/quests/rules.js.
import {AT} from './places.js';
const L='redmoon.oneLetterEnd',stroke={picked:[L,'stroke']},her={picked:[L,'her']};
export const QUEST={
  id:'redmoon.oneLetter',name:'One Letter',giver:'pim',land:'redmoon',kind:'guild',guild:'keepers',level:23,
  topic:'About the two boxes',
  tale:'“I’ve thought about it all winter, and I can no_ forgive you.”',
  needs:{quest:['redmoon.fridayPlate','done']},
  steps:{
    start:{note:'Pim has two boxes of mail, and he’s sitting on them.',at:'pim',talk:'mail.pim',next:'nan'},
    nan:{note:'Ask Nan Brody, at the market, what she really wrote.',at:'nan',talk:'mail.nan',next:'oskar'},
    oskar:{note:'Oskar Vell is waiting outside the Mendery for his box.',at:'oskar',talk:'mail.oskar',next:[{when:stroke,to:'stroke'},{when:her,to:'her'},{to:'truth'}]}
  },
  end:{
    stroke:{memory:'You turned a T into a W. It was forgery, and it was true. It’s holding.',reward:{gold:120,xp:500}},
    her:{memory:'You gave Nan Brody the pen. The ink was still wet when he read it.',reward:{gold:120,xp:500}},
    truth:{memory:'You told Oskar Vell that he’d read it right the first time, and that she was sorry. He asked what day it was.',reward:{gold:120,xp:500}}
  },
  trace:'Two old people on a bench by the fountain in the market, every Thursday, with a bag of tomatoes. stroke: he carries the letter in his hat. her: it hangs in a frame, with a blot on it. truth: he has a calendar on a string around his neck.'
};
export const SCENES=[
  {id:'mail.pim',lines:[
    {who:'pim',text:'Somebody brought in a friendship! It’s in a box! And LAST week somebody brought in the other HALF! I haven’t told them! I didn’t know if you’re allowed to!'}],
   choices:[
    {text:'Let me see.',to:'mail.pim.box'},
    {text:'That sounds private.',do:{stay:true}}]},
  {id:'mail.pim.box',lines:[
    {who:null,text:'You lay them out side by side. It’s forty years of mail. Tomatoes, children, knees. He always gets the date wrong, at the top, and she always corrects it.'},
    {who:null,text:'Then there’s the last one. It’s hers. “You missed my wedding. You had the wrong DAY. I’ve thought about it all winter, and I can no_ forgive you.”'},
    {who:null,text:'The last letter of that word is smudged. Rain got to it, or something did. It could be a W. It could be a T.'}],
   choices:[{text:'And he read a T.',to:'mail.pim.waited'}]},
  {id:'mail.pim.waited',lines:[
    {who:'pim',text:'He read “not,” and so he never wrote back! And she waited for him to write back! For TWELVE YEARS! …I could fix it. It’s one line. It’s the smallest thing I’ve ever had to fix.'},
    {who:'pim',text:'Only, what did she WRITE?'}]},
  {id:'mail.nan',lines:[
    {who:'nan',text:'What did I write? I wrote NOT. I was furious. I pressed down so hard that I broke the pen!'},
    {who:null,text:'She’s picking over some tomatoes. She puts one back that was perfectly good.'},
    {who:'nan',text:'I was sorry before the mail had even left. I thought, he’ll write back, and he’ll be all stiff about it, and I’ll tell him. And he never did.'}],
   choices:[
    {text:'You could write to him now.',to:'mail.nan.what'}]},
  {id:'mail.nan.what',lines:[
    {who:'nan',text:'And say what? “Dear Oskar, I’ve changed one letter”?'},
    {who:null,text:'You’ve got her letter in your pocket. You’ve got Pim’s good pen.'}],
   choices:[
    {text:'(Make the T into a W yourself. Tell nobody.)',do:{pick:[L,'stroke']},to:'mail.do.stroke'},
    {text:'(Give her the letter, and the pen.)',do:{pick:[L,'her']},to:'mail.do.her'},
    {text:'(Leave it. Tell him the truth, all of it.)',do:{pick:[L,'truth']},to:'mail.do.truth'}]},
  {id:'mail.do.stroke',lines:[{who:null,text:'One line up, one line down. You blow on it. It’s a very good W. It’s what she’d write today. It isn’t what she wrote. You put the pen away as if it were hot.'}]},
  {id:'mail.do.her',lines:[
    {who:null,text:'She holds the pen over it. She doesn’t do it. She puts on her coat.'},
    {who:'nan',text:'Well, I’m not going to do it HERE. He should see me do it.'}]},
  {id:'mail.do.truth',lines:[
    {who:'nan',text:'You’ll tell him that I meant it?'},
    {who:'nan',text:'…Tell him that I meant it for about an hour.'}]},
  {id:'mail.oskar',lines:[
    {who:null,when:stroke,text:'Oskar Vell unfolds the letter. He’s read it so many times that it falls open by itself. He gets to the end.'},
    {who:'oskar',when:stroke,text:'“…I can NOW forgive you.” It says NOW. It’s said NOW for twelve YEARS? I got the DAY wrong, and then I got the LETTER wrong? I’m an IDIOT!'},
    {who:null,when:her,text:'Nan Brody walks right up to him, and takes the letter out of his hands. She licks the pen. She draws two lines, and gives it back.'},
    {who:'oskar',when:her,text:'“…I can now forgive you.” It’s wet.'},
    {who:'nan',when:her,text:'It took me a while.'},
    {who:'oskar',when:{not:{any:[stroke,her]}},text:'So I did read it right. …Well. I wouldn’t have forgiven me, either. I had it down for the Tuesday. I was standing outside that church for an hour, with a fish kettle.'},
    {who:'oskar',when:{not:{any:[stroke,her]}},text:'And she’s sorry? She said so? She’s sorry NOW? …Quick, what day is it?'}],
   choices:[{text:'It’s Thursday.',to:'mail.oskar.go'}]},
  {id:'mail.oskar.go',lines:[
    {who:null,when:stroke,text:'He’s gone, with one shoe untied, all the way down the hill. Pim watches him from the door. “Is that a mend,” he says, very quietly, “or a lie?” You both look at it for a while. “It’s holding,” says Pim.'},
    {who:null,when:her,text:'“Thursday,” says Oskar Vell. “I’ll remember that.” “You won’t,” says Nan. She takes his arm, and they go off to look at the tomatoes. She’s telling him what he missed. She starts with the cake.'},
    {who:null,when:{not:{any:[stroke,her]}},text:'“Then I’m going right now,” says Oskar Vell, “before it’s some other day.” He puts on his good coat. He takes the fish kettle. He’s still got it. It has a ribbon on it.'}]}
];
export const CHOICES={[L]:{answers:['stroke','her','truth'],at:'mail.nan.what'}};
