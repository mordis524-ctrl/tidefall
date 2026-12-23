// SHORT STORY: TWO HUNDRED AND SIX AND A HALF. The man who counts the Lantern Steps has one too many.
// Shapes: js/quests/rules.js. The odd step can be found by looking: every step in the city is wet, this one isn't.
import {AT} from './places.js';
export const QUEST={
  id:'redmoon.halfStep',name:'Two Hundred and Six and a Half',giver:'ambrose',land:'redmoon',kind:'side',level:20,
  topic:'About the count',
  tale:'Four hundred and twelve steps. Until tonight.',
  needs:{quest:['redmoon.steps','done']},
  steps:{
    start:{note:'The man who counts the Steps looks like he needs to sit down.',at:'ambrose',talk:'half.meet',next:'look'},
    look:{note:'One of the steps on the street below Ambrose is new. Every step in Stairwater has been wet for a hundred years.',at:AT.lowerSteps,talk:'half.wet',next:'warm'},
    warm:{note:'Find the step that isn’t like the others.',at:AT.warmStep,guide:false,talk:'half.warm',next:'tell'},
    tell:{note:'Ambrose is waiting for a number.',at:'ambrose',talk:'half.tell',
      next:[{when:{picked:['redmoon.halfStep','thirteen']},to:'thirteen'},{when:{picked:['redmoon.halfStep','twelve']},to:'twelve'},{to:'met'}]}
  },
  end:{
    thirteen:{memory:'It’s official. The Lantern Steps have four hundred and thirteen steps. One of them is a secret, and only you know which.',rep:{holdon:3},reward:{gold:90,xp:350}},
    twelve:{memory:'You told Ambrose Tally he’d miscounted. He believed you.',reward:{gold:90,xp:350}},
    met:{memory:'Ambrose Tally met step two hundred and six and a half. They’ve been talking.',reward:{gold:90,xp:350}}
  },
  trace:'thirteen: two hundred little brass number plates above the step are new and shiny. twelve: Linnet does the counting now, out loud, and Ambrose sits on his chair. met: a cushion and a lantern stand beside one step, and it’s a slightly different one every visit.'
};
export const SCENES=[
  {id:'half.meet',lines:[
    {who:'ambrose',text:'Careful with that one, please. Two hundred and one. It’s a good step. They’re all good steps. I’m not supposed to have a favorite.'},
    {who:'ambrose',text:'I’m Ambrose Tally. I count them, every night. My mother counted them, and before her, her uncle. Four hundred and twelve.'},
    {who:'ambrose',text:'Tonight there are four hundred and thirteen. I’ve done it six times. To be exact, seven.'}],
   choices:[
    {text:'Maybe you miscounted.',to:'half.miscount'},
    {text:'Maybe somebody built a new one.',to:'half.built'},
    {text:'I’m bad with numbers.',do:{stay:true}}]},
  {id:'half.miscount',lines:[
    {who:'ambrose',text:'I have two children. I check that, too.'}],
   next:'half.ask'},
  {id:'half.built',lines:[
    {who:'ambrose',text:'Without a form?'}],
   next:'half.ask'},
  {id:'half.ask',lines:[
    {who:'ambrose',text:'It’s one of the ones around here. I can feel it. But my feet have known these steps for forty years, and now they just say yes to everything.'}],
   choices:[
    {text:'I’ll find it.',to:'half.go'}]},
  {id:'half.go',lines:[
    {who:'ambrose',text:'Walk slowly. And if you catch me crying, to be exact, it’s the damp.'}]},

  {id:'half.wet',lines:[
    {who:null,text:'Cold stone, worn down in the middle, with water running over the edge. There’s been no sun to dry it since the flood. They’re all like that.'},
    {who:null,text:'They should all be like that.'}]},

  {id:'half.warm',lines:[
    {who:null,text:'This one is dry. It’s also warm, right through your boot.'}],
   choices:[
    {text:'Knock on it.',to:'half.knock'},
    {text:'Lift your foot off. Slowly.',to:'half.lift'}]},
  {id:'half.knock',lines:[
    {who:'step',text:'…Somebody’s in here.'}],
   next:'half.talk'},
  {id:'half.lift',lines:[
    {who:'step',text:'Oh, you don’t have to. You’re not heavy.'}],
   next:'half.talk'},
  {id:'half.talk',lines:[
    {who:'step',text:'Please don’t tell the man. He’s so nice. He says good evening to every single one of us.'},
    {who:'step',text:'I’m not really a step. I used to be a chest. I sat in a cellar and waited for people to open me. And then, you know. Teeth.'}],
   choices:[
    {text:'Why would a chest want to be a step?',to:'half.why'},
    {text:'Are you going to bite anyone?',to:'half.bite'}]},
  {id:'half.why',lines:[
    {who:'step',text:'Nobody was ever happy to have met me. But four hundred people a day walk on me now, and every one of them ends up a little higher.'}],
   next:'half.moved'},
  {id:'half.bite',lines:[
    {who:'step',text:'I haven’t bitten anybody since spring.'},
    {who:null,text:'It thinks.'},
    {who:'step',text:'I bit a cheese. It was in a bag. I apologized to the bag.'}],
   next:'half.moved'},
  {id:'half.moved',lines:[
    {who:'step',text:'I started over by the wall. Then an old lady nearly fell, right here, where it’s steep. So I moved over. She hasn’t nearly fallen since.'}],
   choices:[
    {text:'I have to tell him something.',to:'half.something'}]},
  {id:'half.something',lines:[
    {who:'step',text:'I know. He’ll be so worried. Could you say it kindly? He walks on me very softly. I think he knows, in his feet.'}]},

  {id:'half.tell',lines:[
    {who:'ambrose',text:'You went very quiet at two hundred and seven. Well? What’s the number?'},
    {who:null,text:'He has the book open. The pencil is shaking a little.'}],
   choices:[
    {text:'Four hundred and thirteen. Write it down.',do:{pick:['redmoon.halfStep','thirteen']},to:'half.thirteen'},
    {text:'Four hundred and twelve. You’re tired.',do:{pick:['redmoon.halfStep','twelve']},to:'half.twelve'},
    {text:'Come with me. There’s someone to meet.',do:{pick:['redmoon.halfStep','met']},to:'half.met'}]},
  {id:'half.thirteen',lines:[
    {who:null,text:'He writes it. He looks at it. He blows on the ink, even though it’s a pencil.'},
    {who:'ambrose',text:'Thirteen. Then every number above it is wrong. Two hundred and six brass plates. I’ll have to do them all again.'},
    {who:null,text:'He looks like a man who’s been given a birthday.'}]},
  {id:'half.twelve',lines:[
    {who:'ambrose',text:'Twelve.'},
    {who:null,text:'He closes the book. You thought he’d be relieved.'},
    {who:'ambrose',text:'I was so sure. …Well. It’s a job for young feet. I’ll ask the lamp girl if she can count.'}]},
  {id:'half.met',lines:[
    {who:null,text:'He kneels down on the wet stone, one knee at a time.'},
    {who:'ambrose',text:'Good evening.'},
    {who:'step',text:'Good evening, Mr. Tally. …I always say it. You’ve just never been down here to hear.'}],
   choices:[{text:'(Stay very still.)',to:'half.met2'}]},
  {id:'half.met2',lines:[
    {who:null,text:'Ambrose takes out his pencil. It takes him three tries to find the page.'},
    {who:'ambrose',text:'I’ll need something to put you down as.'},
    {who:'step',text:'Could I be two hundred and six and a half?'}]}
];
export const CHOICES={'redmoon.halfStep':{answers:['thirteen','twelve','met'],at:'half.tell'}};
