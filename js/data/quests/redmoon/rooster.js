// SHORT STORY: THE NINTH PROMPT. A rooster who has never seen a morning, and you, who have.
// Shapes: js/quests/rules.js.
import {AT} from './places.js';
export const QUEST={
  id:'redmoon.rooster',name:'The Ninth Prompt',giver:'ansel',land:'redmoon',kind:'side',level:20,
  topic:'About the rooster',
  tale:'A man and a rooster, both looking east.',
  needs:{},
  steps:{
    start:{note:'A man and a rooster are sitting on the garden wall.',at:'ansel',talk:'cock.meet',next:'wall'},
    wall:{note:'Walk to the far end of the wall. Ansel didn’t say why.',at:AT.farWall,talk:'cock.wall',next:'home',meanwhile:{ansel:'Just down to the end. Walk normally. Whatever that is, for you.'}},
    home:{note:'Talk to Ansel about Prompt.',at:'ansel',talk:'cock.home',next:[{when:{picked:['redmoon.rooster','island']},to:'island'},{to:'stay'}]}
  },
  end:{
    island:{memory:'Prompt the Ninth lives on your island now. He crows at every sunrise. He’s very bad at it.',reward:{gold:90,xp:350}},
    stay:{memory:'Prompt the Ninth is still on his wall. He crows when your boat comes in.',reward:{gold:90,xp:350}}
  },
  trace:'island: a rooster stands on the dock post of your island and crows at first light, cracked in the middle. Ansel still sits on the wall, facing east, with a letter in his hat. stay: Prompt crows each time you arrive in Stairwater, and a few windows light up.'
};
export const SCENES=[
  {id:'cock.meet',lines:[
    {who:null,text:'A man and a rooster are sitting on the garden wall. They’re both looking east. They look like they’ve been at it for a while.'},
    {who:'ansel',text:'Don’t talk to him, please. He’s working.'},
    {who:'ansel',text:'That’s Prompt. His father was Prompt, too. Nine Prompts, back to the flood. Not one of them has ever crowed. There’s been nothing to crow at.'}],
   choices:[
    {text:'Then why keep a rooster?',to:'cock.why'},
    {text:'Would he even know a sunrise?',to:'cock.know'}]},
  {id:'cock.why',lines:[
    {who:'ansel',text:'We used to wake the whole city, my family. If it ever gets light again, somebody has to have one ready.'}],
   next:'cock.turn'},
  {id:'cock.know',lines:[
    {who:'ansel',text:'Shh. He can hear you. …That’s what keeps me up at night. Well. That and the hours.'}],
   next:'cock.turn'},
  {id:'cock.turn',lines:[
    {who:null,text:'The rooster turns around. He looks at you with one eye. Then he checks with the other one.'},
    {who:'ansel',text:'That’s odd. He doesn’t care for people. …Would you walk down to the far end of the wall? Just humor me.'}],
   choices:[
    {text:'All right.',to:'cock.go'},
    {text:'Maybe later.',do:{stay:true}}]},
  {id:'cock.go',lines:[{who:null,text:'Behind you, there’s a small thump, and then claws on stone.'}]},

  {id:'cock.wall',lines:[
    {who:null,text:'When you stop, he stops. He’s staring at your shoulder as if there’s something written on it.'},
    {who:'ansel',text:'He’s never left that spot. Not for corn. Not for a hen, and I knew the hen, she was lovely. Where were you, before the boat?'}],
   choices:[
    {text:'On an island. The sun’s out there.',to:'cock.crow'},
    {text:'On a beach. I woke up there one morning.',to:'cock.crow'}]},
  {id:'cock.crow',lines:[
    {who:null,text:'The rooster puts one foot on your boot. He leans in and breathes. His chest goes round as a jug.'},
    {who:null,text:'And he crows. It’s terrible. It cracks in the middle and falls down the stairs. All over the city, windows open.'},
    {who:null,text:'Ansel has both hands over his mouth.'}],
   choices:[
    {text:'What just happened?',to:'cock.smell'}]},
  {id:'cock.smell',lines:[
    {who:'ansel',text:'It’s on you. The morning. It’s in your coat, and he can smell it.'},
    {who:'ansel',text:'What’s it like? The books all say gold. That can’t be right. Gold’s a color for spoons.'}],
   choices:[
    {text:'Quiet. And then all at once.',to:'cock.told'},
    {text:'Your feet are cold and your face is warm.',to:'cock.told'},
    {text:'You never catch it. It’s just light, suddenly.',to:'cock.told'}]},
  {id:'cock.told',lines:[
    {who:null,text:'He takes a pencil from behind his ear. He doesn’t write it down. He just holds the pencil.'},
    {who:'ansel',text:'I’ve read every book in that library, and nobody ever put that in.'}]},

  {id:'cock.home',lines:[
    {who:null,text:'Prompt is back on the wall. He isn’t looking east any more. He’s looking down the hill, at the boat.'},
    {who:'ansel',text:'He ought to see one. A real one. You’ve got a boat, and I’ve got ears, I know what he’s asking for.'},
    {who:'ansel',text:'But there’s no tenth. If he goes, and it does get light here one day… it’ll come up, and nobody will say a word.'}],
   choices:[
    {text:'Come with us, Ansel. Both of you.',to:'cock.both'},
    {text:'Let him come with me.',do:{pick:['redmoon.rooster','island']},to:'cock.island'},
    {text:'Keep him. This city will need him.',do:{pick:['redmoon.rooster','stay']},to:'cock.stay'}]},
  {id:'cock.both',lines:[
    {who:'ansel',text:'Me? No. No, I couldn’t. My father sat here, and his father. I can’t be the one who went and had a look.'},
    {who:'ansel',text:'And what if it’s only nice? I’d have to come home and sit here, knowing that it’s only nice.'}],
   choices:[
    {text:'Then let him come with me.',do:{pick:['redmoon.rooster','island']},to:'cock.island'},
    {text:'Then keep him. This city will need him.',do:{pick:['redmoon.rooster','stay']},to:'cock.stay'}]},
  {id:'cock.island',lines:[
    {who:null,text:'He tells the rooster where to stand, and to lift his chin, and not to rush it. Then he tells you, in case the rooster wasn’t listening.'},
    {who:'ansel',text:'You’ll write and tell me how he did? You can say it was good. If it was good.'},
    {who:null,text:'When you look back, he’s on the wall again, facing east. He’s left some room beside him.'}]},
  {id:'cock.stay',lines:[
    {who:'ansel',text:'You think so? You really think there’ll be one?'},
    {who:null,text:'The rooster watches the boat a while longer. Then he turns back around, one foot at a time.'},
    {who:'ansel',text:'You come back and see him, though. Bring that coat.'}]}
];
export const CHOICES={'redmoon.rooster':{answers:['island','stay'],at:'cock.home'}};
