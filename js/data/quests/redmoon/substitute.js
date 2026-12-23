// THE EVENING CLASS, 4: THE SUBSTITUTE. The professor has fallen asleep, for the first time in a hundred years. Something from the moor puts on her robe.
// Shapes: js/quests/rules.js.
import {AT} from './places.js';
const S='redmoon.substitute',seat={picked:[S,'seat']},told={picked:[S,'told']};
export const QUEST={
  id:'redmoon.substitute',name:'The Substitute',giver:'otto',land:'redmoon',kind:'guild',guild:'mages',level:23,
  topic:'She’s asleep',
  tale:'Under the window of the Late Room there’s a dent in the ground, sixty years deep.',
  needs:{quest:['redmoon.copied','done'],any:[{quest:['redmoon.absent','done']}]},
  steps:{
    start:{note:'Otto wants you. He’s whispering, which is a bad sign.',at:'otto',talk:'moss.otto',next:'lesson'},
    lesson:{note:'Sit down, and don’t stare at the teacher.',at:'moss',talk:'moss.lesson',next:'window'},
    window:{note:'Look at the ground under the window of the Late Room.',at:AT.underWindow,talk:'moss.window',next:'wake'},
    wake:{note:'Professor Dill is waking up.',at:'dill',talk:'moss.wake',next:[{when:seat,to:'seat'},{when:told,to:'told'},{to:'secret'}]}
  },
  end:{
    seat:{memory:'Moss has a seat in the Evening Class now. It’s two seats. He asked his first question, and it took a week to answer.',reward:{gold:130,xp:600}},
    told:{memory:'You told Professor Dill who had taught her class. She asked him for his notes.',reward:{gold:130,xp:600}},
    secret:{memory:'You didn’t say who had taught the class. Professor Dill falls asleep quite often now. She always leaves her robe on the chair.',reward:{gold:130,xp:600}}
  },
  trace:'seat: one bench in the Late Room has been sawn through and made wider, and something large and mossy sits on it. told: two robes hang by the board, one of them enormous. secret: the window is always open, and there’s a cushion on the ground outside, in the dent.'
};
export const SCENES=[
  {id:'moss.otto',lines:[
    {who:'otto',text:'She’s ASLEEP. She sat down, and she shut her eyes, and she’s been like that for an hour. Clementine held a mirror under her nose. She’s just asleep!'},
    {who:'otto',text:'And then somebody came in, and put her robe on, and started the lesson. And nobody’s said anything. Because it’s… I mean, he’s… and it’s really GOOD.'}],
   choices:[
    {text:'Who came in?',to:'moss.otto.who'},
    {text:'I’m sure it’s fine.',do:{stay:true}}]},
  {id:'moss.otto.who',lines:[{who:'otto',text:'You’ll see. Sit in the back. Don’t say “moor.” Don’t say “teeth.”'}]},
  {id:'moss.lesson',lines:[
    {who:null,text:'The robe comes down to his elbows. He’s nine feet tall, and he’s got bark on one side, and moss on the other. He’s holding the chalk between two claws, as if it were an egg.'},
    {who:'moss',text:'So. Why does the water run down the steps? Does anybody know?'},
    {who:null,text:'Forty hands go up. “Because of the slope!” “Because it’s wet!” He nods at each of them.'},
    {who:'moss',text:'I don’t know, either. Should we go and ask it?'}],
   choices:[{text:'(Go out with them.)',to:'moss.lesson.out'}]},
  {id:'moss.lesson.out',lines:[
    {who:null,text:'In a hundred years, no lesson has ever gone through that door. They crouch down on the steps, all forty of them, the oldest one, too. They follow one drop of water for half an hour. Somebody names it.'},
    {who:null,text:'“He doesn’t know ANYTHING,” Clementine whispers to you. She’s got wet knees. She’s never looked so happy.'}],
   choices:[{text:'Where did you learn to teach?',to:'moss.lesson.where'}]},
  {id:'moss.lesson.where',lines:[
    {who:'moss',text:'Here.'},
    {who:null,text:'He looks over at the wall of the Late Room, and he goes a little greener.'},
    {who:'moss',text:'I can’t read. I can do the voice, though. “Sit UP.” …Please don’t tell her.'}]},
  {id:'moss.window',lines:[
    {who:null,text:'Under the window there’s a dent in the ground. It’s as wide as a cart, and it’s been pressed down smooth. The moss in it is older than you are.'},
    {who:null,text:'He’s been sitting here. It must have been every evening. When he was small, he’d have fit right under the sill. Later on he’d have had to lie down.'}],
   choices:[{text:'(Lie down in it.)',to:'moss.window.hear'}]},
  {id:'moss.window.hear',lines:[{who:null,text:'You can hear everything from here. The chalk, and the benches, and Otto breathing through his mouth. The one thing you can’t do is put your hand up.'}]},
  {id:'moss.wake',lines:[
    {who:null,text:'Professor Dill sits up with a jerk. The robe’s back on the chair. It’s inside out, and there’s a bit of fern in the sleeve. Forty people look at the ceiling.'},
    {who:'dill',text:'I was resting my eyes. …Why does everyone have wet knees?'}],
   choices:[
    {text:'There’s somebody who’d like a seat.',do:{pick:[S,'seat']},to:'moss.do.seat'},
    {text:'You had a substitute. He’s very good.',do:{pick:[S,'told']},to:'moss.do.told'},
    {text:'We had a lesson about water, Professor.',do:{pick:[S,'secret']},to:'moss.do.secret'}]},
  {id:'moss.do.seat',lines:[
    {who:null,text:'You open the window. There’s a very large face there, much too close to it. It tries to duck. There’s nowhere to duck to.'},
    {who:'dill',text:'How long have you been out there?'},
    {who:'moss',text:'Sixty years. …I can go.'},
    {who:'dill',text:'You’re LATE. Sixty years! Come in and sit down! …Has he got a question? You need a question.'}],
   choices:[{text:'(He has. He’s had sixty years.)',to:'moss.do.seat.q'}]},
  {id:'moss.do.seat.q',lines:[
    {who:'moss',text:'What does it say? On the board? You’re always looking at it. Nobody ever reads it OUT.'},
    {who:null,text:'And Professor Dill, who has an answer for everything, turns around, and looks at the board for a long time.'}]},
  {id:'moss.do.told',lines:[
    {who:'dill',text:'A substitute. I see. Did he keep order?'},
    {who:'otto',text:'No!'},
    {who:'dill',text:'Did you learn anything?'},
    {who:null,text:'They all start talking at once. She listens. She picks the fern out of her sleeve. Then she goes to the window, and says to nobody in particular, “I’d like to see your notes.”'}]},
  {id:'moss.do.secret',lines:[
    {who:'dill',text:'About water. Did you. And who…'},
    {who:null,text:'She finds the fern. She turns it over. She looks at the open window, and at the forty innocent faces.'},
    {who:'dill',text:'I get so tired in the evening, lately. I wouldn’t be surprised if it happened again. Around Wednesday, I imagine.'}]}
];
export const CHOICES={[S]:{answers:['seat','told','secret'],at:'moss.wake'}};
