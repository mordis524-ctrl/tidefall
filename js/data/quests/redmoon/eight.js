// THE NINTH COUNT, 5: EIGHT. The end of the guild's story. Nobody has hit her. She sat down in her own ring, and the hall is counting very slowly.
// Shapes: js/quests/rules.js.
import {AT} from './places.js';
const E='redmoon.eight',hand={picked:[E,'hand']},lie={picked:[E,'lie']};
export const QUEST={
  id:'redmoon.eightQuest',name:'Eight',giver:'davy',land:'redmoon',kind:'guild',guild:'fighters',level:24,
  topic:'She’s down',
  tale:'“They’ve been on seven since supper.”',
  needs:{quest:['redmoon.coveredNail','done']},
  steps:{
    start:{note:'The boy from the second row is outside the Count House, without a coat.',at:'davy',talk:'eight.davy',next:'ring'},
    ring:{note:'Big Constance is sitting in the ring.',at:AT.countRing,talk:'eight.ring',next:'end'},
    end:{note:'Talk to Big Constance.',at:'constance',talk:'eight.end',next:[{when:hand,to:'up'},{when:lie,to:'down'},{to:'nine'}]}
  },
  end:{
    up:{memory:'You held out one hand, and Big Constance took it. She fights on Sundays now. She laughs the whole time.',reward:{gold:200,xp:900}},
    down:{memory:'You lay down next to Big Constance, and then everyone else did. The ring has benches now, and a stove. People come there not to fight.',reward:{gold:200,xp:900}},
    nine:{memory:'Somebody had to say nine. It was you. Then nobody knew what comes after it, and that got her up.',reward:{gold:200,xp:900}}
  },
  trace:'THE HALL. up: the ring is swept and there’s a poster outside: SUNDAYS, BIG CONSTANCE, BRING SOMETHING SOFT. The stove has a boy at it. down: the ropes are off, there are four benches, a rug and the stove inside the ring, and people lie on their backs and look up. nine: a big blackboard hangs over the ring with the numbers one to nine on it, and a ten that has been rubbed out many times. All three: the dent wall has one new nail with a wooden soup spoon on it, and under it, RUFUS.'
};
export const SCENES=[
  {id:'eight.davy',lines:[
    {who:'davy',text:'You’ve got to come. She’s down. Nobody hit her! She walked in, and she sat down in the ring, and she won’t get up. So we started counting. We didn’t know what else to do.'}],
   choices:[
    {text:'What are you on?',to:'eight.davy.seven'},
    {text:'Give me a moment.',do:{stay:true}}]},
  {id:'eight.davy.seven',lines:[{who:'davy',text:'Seven. We’ve been on seven since supper. Nobody wants to say the next one.'}]},
  {id:'eight.ring',lines:[
    {who:null,text:'The whole hall stands around the ring. The stove’s cold. She’s sitting in the middle of the floor with her hands in her lap. Her apron’s folded up next to her.'},
    {who:null,text:'“Eight,” somebody whispers, and everyone looks at him, and he starts to cry.'}],
   choices:[
    {text:'What happened, Constance?',to:'eight.ring.went'}]},
  {id:'eight.ring.went',lines:[
    {who:'constance',text:'I went to see him. Rufus Dale. I walked all the way out there, with a pot. He’s got a farm, and three kids. I said, “I’m the one who hit you.”'},
    {who:'constance',text:'He said, “Oh, THAT was you?” He said that it was the best thing that ever happened to him. He had to stay in bed for a day, and a girl brought him some water. He married her.'}],
   choices:[{text:'But that’s wonderful.',to:'eight.ring.beans'}]},
  {id:'eight.ring.beans',lines:[
    {who:'constance',text:'It is! It’s wonderful! Twelve YEARS, honey! Twelve years of beans! I gave up the only thing that I was ever any good at, and he’d forgotten my NAME!'},
    {who:'constance',text:'I don’t have a reason anymore. I’ve been looking for one all day. I can’t find anything that’s keeping me down here. And I can’t get up.'}],
   choices:[
    {text:'(Hold out one hand.)',do:{pick:[E,'hand']},to:'eight.do.hand'},
    {text:'(Climb in. Lie down next to her.)',do:{pick:[E,'lie']},to:'eight.do.lie'},
    {text:'“Nine.”',do:{pick:[E,'nine']},to:'eight.do.nine'}]},
  {id:'eight.do.hand',lines:[
    {who:null,text:'She looks at it.'},
    {who:'constance',text:'That’s the hard one. I always tell them that that’s the hard one. I had NO idea.'},
    {who:null,text:'She takes it. It’s like trying to lift a house. Then there’s another hand, and another, and the ropes break, and Big Constance goes up through the middle of them all like the sun with the eyebrows.'}]},
  {id:'eight.do.lie',lines:[
    {who:null,text:'You lie down. The floor’s cold. After a while, her head comes down next to yours, with a bump.'},
    {who:'constance',text:'It needs a nose. I never gave it a nose.'},
    {who:null,text:'The ropes creak. The boy from the second row lies down on her other side. Then the man with the neck. Then all of them, forty people on their backs, looking at a very bad painting of the sun.'}]},
  {id:'eight.do.nine',lines:[
    {who:null,text:'It’s the loudest thing that anyone’s ever said in there. All of them stare at you. She stares at you.'},
    {who:'constance',text:'…Well, go on, then. Don’t stop there.'},
    {who:null,text:'You look around. Nobody helps. Nobody in this hall has ever said the next one. The boy opens his mouth, and tries it out, without any sound: “T…”'},
    {who:'constance',text:'Don’t you DARE! Not in MY ring!'}],
   choices:[{text:'(She’s standing up.)',to:'eight.do.nine.up'}]},
  {id:'eight.do.nine.up',lines:[{who:null,text:'She notices it a second after everybody else does. She looks at her feet. She’s got the ladle in her hand. Nobody’s ever found out how it got there.'}]},
  {id:'eight.end',lines:[
    {who:'constance',when:hand,text:'I fought the barrel fellow on Sunday. I lost! I went down like a barn! I lay there, and I thought, well, there’s the sun. And the whole hall was yelling “Take your TIME!”'},
    {who:'constance',when:lie,text:'I’ve had the ropes taken off. They got in the way of the benches. We’ve had two weddings in there, and a man who only wanted somewhere to be quiet. Nobody’s hit anybody since Tuesday.'},
    {who:'constance',when:{not:{any:[hand,lie]}},text:'They asked me what comes after nine. I said, “Soup.” Now they all yell it. “EIGHT! NINE! SOUP!” I’ve never been so proud of anything in my life.'},
    {who:null,text:'She gives you a nail. It’s an old one. Then she points up at the wall, to the place right beside her own.'}],
   choices:[{text:'What should I hang on it?',to:'eight.end.nail'}]},
  {id:'eight.end.nail',lines:[{who:'constance',text:'Whatever it is, when you’re ready. No cloth. And if you ever catch us being polite about it, you knock over a chair.'}]}
];
export const CHOICES={[E]:{answers:['hand','lie','nine'],at:'eight.ring.beans'}};
