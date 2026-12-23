// GOOD AS NEW, A FIRST FAVOR: HANDLE, THEN HEAD. Two brothers, two axes, and both are the only real one.
// Shapes: js/quests/rules.js. There is a third answer, for whoever looks at the wagon. No arrow points at it.
import {AT} from './places.js';
const A='redmoon.axe',woke={picked:['redmoon.grandpa','woke']};
export const QUEST={
  id:'redmoon.handleHead',name:'Handle, Then Head',giver:'pim',land:'redmoon',kind:'side',level:20,
  topic:'About the axe',
  tale:'New handle, twice. New head, twice. It’s never left the family.',
  needs:{quest:['redmoon.steps','done']},
  steps:{
    start:{note:'A young man in the gardens has glued himself to something.',at:'pim',talk:'axe.pim',next:'brothers'},
    brothers:{note:'Two brothers are waiting outside the Mendery with two axes. Decide which one is their grandfather’s.',at:'wat',talk:'axe.brothers',next:'boss'},
    boss:{note:'The head of the Mendery has come out to see.',at:'seventeen',talk:'axe.boss',next:[{when:{picked:[A,'marit']},to:'marit'},{when:{picked:[A,'wat']},to:'wat'},{to:'gil'}]}
  },
  end:{
    marit:{memory:'You put the same tag on both axes. “Marit’s.” She was small, she was left-handed, and she did the whole hill.',reward:{gold:110,xp:400}},
    wat:{memory:'You tagged Wat’s axe. It had none of the old wood in it, and all of the work.',reward:{gold:110,xp:400}},
    gil:{memory:'You tagged Gil’s axe. It had all of the old wood in it, and wouldn’t cut butter.',reward:{gold:110,xp:400}}
  },
  trace:'marit: two axes hang crossed over the door of a farm on the terraces, both with a tag. wat or gil: one axe in a chopping block outside that farm, and one brother sitting very far from it.'
};
export const SCENES=[
  {id:'axe.pim',lines:[
    {who:null,text:'A young man is gluing three things at once. One of them is his sleeve.'},
    {who:'pim',text:'Good as New, we mend anything! Not you. You look fine. Unless… no? Good!'},
    {who:'pim',text:'Are you any good with families? There are two men over there, and I told them the boss would be right out, and the boss is having his knee boiled.'}],
   choices:[
    {text:'What’s broken?',to:'axe.pim.what'},
    {text:'I’m not good with families.',do:{stay:true}}]},
  {id:'axe.pim.what',lines:[
    {who:'pim',text:'Nothing! That’s what’s so awful! It’s an axe, and it’s perfect. And so’s the other one.'}]},

  {id:'axe.brothers',lines:[
    {who:'wat',text:'This is our grandpa’s axe. New handle, twice. New head, twice. It’s never left the family.'},
    {who:'gil',text:'He THINKS it is. I kept every piece he ever threw out, and I put them back together. THIS is Grandpa’s axe.'},
    {who:null,text:'They hold them up. They’re both breathing through their noses.'},
    {who:'wat',text:'So put a tag on the real one.'}],
   choices:[
    {text:'Look at Wat’s axe.',to:'axe.look.wat'},
    {text:'Look at Gil’s axe.',to:'axe.look.gil'},
    {text:'What was your grandpa like?',to:'axe.grandpa'},
    {text:'(Write the tag.)',to:'axe.tag'}]},
  {id:'axe.look.wat',lines:[
    {who:null,text:'Good steel, clean edge. It’s been used today. The grip is a small one. Wat’s hand goes around it one and a half times.'},
    {who:'wat',text:'You always copy the old handle. That’s how it’s done. It’s murder on the knuckles.'}],next:'axe.more'},
  {id:'axe.look.gil',lines:[
    {who:null,text:'It’s mostly cracks and good intentions. The old wood is worn thin in one place, low down on the left. By a small hand, holding on tight.'},
    {who:'gil',text:'You can FEEL him in it.'}],next:'axe.more'},
  {id:'axe.grandpa',lines:[
    {who:'wat',text:'Best woodcutter on the terraces.'},
    {who:'gil',text:'Hands like shovels. Never sat down in his life.'},
    {who:null,text:'Behind them, in their wagon, there’s a big heap of blankets. It’s snoring.'}],next:'axe.more'},
  {id:'axe.more',lines:[
    {who:null,text:'They’re still holding up the axes. Their arms are starting to shake.'}],
   choices:[
    {text:'Look at the axes again.',to:'axe.look.gil'},
    {text:'What was your grandpa like?',to:'axe.grandpa'},
    {text:'(Look at the wagon.)',to:'axe.wagon'},
    {text:'(Write the tag.)',to:'axe.tag'}]},
  {id:'axe.wagon',lines:[
    {who:null,text:'You lift up a blanket. There’s a very old man under it, wide awake, with a sandwich. His hands really are like shovels. There isn’t a scratch on them.'},
    {who:'grandpa',text:'Are they still going on about that axe?'}],
   choices:[
    {text:'It’s your axe, isn’t it?',do:{pick:['redmoon.grandpa','woke']},to:'axe.wagon.marit'}]},
  {id:'axe.wagon.marit',lines:[
    {who:'grandpa',text:'Me? I’ve never chopped a thing in my life. I’ve got a bad back. I had a bad back when I was nine.'},
    {who:'grandpa',text:'It was Marit’s. My wife. Little bit of a thing. Left-handed. She did that whole hill, and I did the sandwiches. I’ve told those boys a hundred times. They say, “Good one, Grandpa.”'}],
   choices:[
    {text:'Why don’t you tell them again?',to:'axe.wagon.why'}]},
  {id:'axe.wagon.why',lines:[
    {who:'grandpa',text:'They’re so proud of me. You try it. …Do you want half of this? It’s egg.'}],next:'axe.tag'},
  {id:'axe.tag',lines:[
    {who:null,text:'Pim has given you a paper tag, a bit of string, and a pencil that he’s sharpened at both ends.'}],
   choices:[
    {text:'“Grandpa’s axe.” Tie it on Wat’s.',do:{pick:[A,'wat']},to:'axe.tag.wat'},
    {text:'“Grandpa’s axe.” Tie it on Gil’s.',do:{pick:[A,'gil']},to:'axe.tag.gil'},
    {text:'“Marit’s.” Ask Pim for a second tag.',when:woke,do:{pick:[A,'marit']},to:'axe.tag.marit'}]},
  {id:'axe.tag.wat',lines:[
    {who:'wat',text:'HA! …Ha.'},
    {who:'gil',text:'So what’s mine, then?'},
    {who:'wat',text:'Firewood.'},
    {who:null,text:'They go home, about twenty steps apart. In the wagon, a corner of the blanket comes up. Somebody looks at you, and shakes his head, and puts it down again.'}]},
  {id:'axe.tag.gil',lines:[
    {who:'gil',text:'HA! …Ha.'},
    {who:'wat',text:'So what have I been chopping with all these years?'},
    {who:'gil',text:'An axe.'},
    {who:null,text:'They go home, about twenty steps apart. In the wagon, a corner of the blanket comes up. Somebody looks at you, and shakes his head, and puts it down again.'}]},
  {id:'axe.tag.marit',lines:[
    {who:'wat',text:'Who’s Marit?'},
    {who:'gil',text:'GRANDMA was Marit.'},
    {who:null,text:'They look at the small grip, and at the worn place, low down on the left. Then, very slowly, they turn around and look at the wagon.'},
    {who:'grandpa',text:'Don’t look at me. I’ve been saying it for forty years. I just make a very good sandwich.'}]},

  // ---- the head of the house ----
  {id:'axe.boss',lines:[
    {who:null,text:'A brass man limps out of the Mendery, humming. He doesn’t quite match. One hand is copper, one is tin, and his left ear used to be a doorbell.'},
    {who:null,when:{quest:['redmoon.loudestSong','done']},text:'You know that tune. Only he does the whole thing, both halves, and then he starts it over because he likes it.'},
    {who:'seventeen',text:'I kept my old arm for a while. It lay on the shelf. People used to say good morning to it, and I never knew if I should answer.'}],
   choices:[
    {text:'So which one’s the real you?',to:'axe.boss.both'},
    {text:'“Good morning”?',to:'axe.boss.morning'}]},
  {id:'axe.boss.both',lines:[
    {who:'seventeen',text:'I’d like both, please. That’s what I say when anybody asks me to pick. It hardly ever works, but you’d be surprised how nicely people say no.'}],next:'axe.boss.end'},
  {id:'axe.boss.morning',lines:[
    {who:'seventeen',text:'Oh, did I say that? I’m rather old, you know. Some of me is. It’s only the one piece by now.'}],next:'axe.boss.end'},
  {id:'axe.boss.end',lines:[
    {who:null,text:'He straightens your collar with the copper hand, and limps back in. The humming goes on behind the door for quite some time.'}]}
];
export const CHOICES={
  'redmoon.grandpa':{answers:['woke'],at:'axe.wagon'},
  [A]:{answers:['wat','gil','marit'],at:'axe.tag'}
};
