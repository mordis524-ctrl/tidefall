// MAIN QUEST 1: FOUR HUNDRED AND TWELVE STEPS. From Wendell's boat up to the great bell.
// Shapes: js/quests/rules.js. who:null = the storyteller. with:'linnet' = she walks along to the next step (a wish for the engine; it plays without).
import {AT} from './places.js';
export const QUEST={
  id:'redmoon.steps',name:'Four Hundred and Twelve Steps',giver:'wendell',land:'redmoon',kind:'main',level:20,
  tale:'A city on a hill, and a rope that goes up and doesn’t come down.',
  needs:{},
  steps:{
    start:{note:'Talk to Wendell on the quay.',at:'wendell',talk:'steps.boat',next:'lamp'},
    lamp:{note:'Go up to the first street lamp. Something blue is sitting on it.',at:AT.firstLamp,talk:'steps.lamp',next:'line'},
    line:{note:'Climb with Linnet. She lights the lamps as you go.',at:AT.tideLine,talk:'steps.line',next:'haul',with:'linnet'},
    haul:{note:'Go on up to the market.',at:AT.haul,talk:'steps.haul',next:'lemons',with:'linnet'},
    lemons:{note:'A woman by a lemon cart is waving you over.',at:'bet',talk:'steps.lemon',next:'knife',with:'linnet'},
    knife:{note:'Keep climbing. There are raised voices on Upper Row.',at:AT.knife,talk:'steps.knife',next:'gate',with:'linnet'},
    gate:{note:'Climb to the very top, where the lamps end.',at:AT.gate,talk:'steps.gate',next:'carving',with:'linnet'},
    carving:{note:'Cross the Bell Court. There’s a big carving on the wall, if you like pictures.',at:AT.carving,talk:'steps.carving',next:'bell'},
    bell:{note:'Somebody is waiting under the bell.',at:'crane',talk:'steps.crane',
      next:[{when:{picked:['redmoon.rope','told']},to:'told'},{when:{picked:['redmoon.rope','asked']},to:'asked'},{to:'kept'}]}
  },
  end:{
    told:{memory:'The rope squeezed your hand, and you said so. The Bellwarden asked you to keep it quiet.',rep:{letgo:3},reward:{gold:120,xp:400}},
    kept:{memory:'The rope squeezed your hand. You told the Bellwarden you felt a rope.',rep:{holdon:3},reward:{gold:120,xp:400}},
    asked:{memory:'The rope squeezed your hand. It once did the same to a nine-year-old girl, who is the Bellwarden now.',reward:{gold:120,xp:400}}
  },
  trace:'The lamps Linnet lit with you stay lit, and the butterfly is on a different one each time you come. One more scratch is on the wall at step sixty-one.'
};
export const SCENES=[
  // ---- the quay ----
  {id:'steps.boat',lines:[
    {who:'wendell',text:'There she is. Stairwater. I’ve brought a lot of people here, and I never once managed to do it in daylight.'},
    {who:'wendell',text:'It isn’t late, {name}. It’s always like this. The sun’s doing fine back home. Here they’ve got the one night, and they keep it up nice.'},
    {who:'wendell',text:'Now look at the moon. Then look at the bell tower. Then look in between. Take your time.'},
    {who:null,text:'A thin red line runs from the tower up into the sky. It’s a rope. It goes all the way.'}],
   choices:[
    {text:'They tied up the moon?',to:'steps.boat.moon'},
    {text:'Why would anyone do that?',to:'steps.boat.why'},
    {text:'Aren’t you coming up?',to:'steps.boat.you'}]},
  {id:'steps.boat.moon',lines:[
    {who:'wendell',text:'They did. And they don’t care to see the face you’re making, so get it done down here.'},
    {who:'wendell',text:'Go on up. A city that tall, somebody at the top has been watching you since you were a dot.'}]},
  {id:'steps.boat.why',lines:[
    {who:'wendell',text:'The sea was coming up the stairs. People will grab whatever’s in reach. I wouldn’t laugh at it. It worked.'},
    {who:'wendell',text:'Go on up. A city that tall, somebody at the top has been watching you since you were a dot.'}]},
  {id:'steps.boat.you',lines:[
    {who:'wendell',text:'Me? Four hundred steps? No. Somebody has to watch the boat, and I’ve got a line in the water.'},
    {who:'wendell',text:'Nothing yet. But it’s a big bay. Go on, before your legs hear about it.'}]},

  // ---- the first lamp ----
  {id:'steps.lamp',lines:[
    {who:null,text:'A girl on a ladder is trying to light a street lamp. She can’t. A blue butterfly is sitting on the wick.'},
    {who:'linnet',text:'Shoo. No? Fine. Eleven lamps behind, and now there’s wildlife.'},
    {who:'linnet',text:'Is that yours? It’s been up here since your boat came in. I offered it a ride down to the quay, on my hat. It wouldn’t.'}],
   choices:[
    {text:'It’s been showing me the way.',to:'steps.lamp.way'},
    {text:'Did you try saying please?',to:'steps.lamp.please'}]},
  {id:'steps.lamp.way',lines:[
    {who:'linnet',text:'Well, the way is up. There isn’t another one. I could’ve told you that, and I’m much bigger.'},
    {who:null,text:'The butterfly lifts off the wick and settles on the next lamp up the hill. The flame catches.'}],
   next:'steps.lamp.go'},
  {id:'steps.lamp.please',lines:[
    {who:'linnet',text:'…Please.'},
    {who:null,text:'The butterfly lifts off the wick and settles on the next lamp up the hill. The flame catches.'},
    {who:'linnet',text:'Huh. I have three brothers, and that has never worked before.'}],
   next:'steps.lamp.go'},
  {id:'steps.lamp.go',lines:[
    {who:'linnet',text:'I’m Linnet. I light the Steps. Four hundred and twelve of them, and you’ve done nine.'}],
   choices:[
    {text:'I’ll carry the ladder.',to:'steps.lamp.ladder'},
    {text:'Do you ever get to the end?',to:'steps.lamp.end'}]},
  {id:'steps.lamp.ladder',lines:[
    {who:'linnet',text:'You will? Then I’ll carry the talking. It’s heavier than it looks.'}]},
  {id:'steps.lamp.end',lines:[
    {who:'linnet',text:'Every night. By the time I’m at the top, the bottom ones are out. I’ve brought it up. Nobody wants to talk about it. Come on.'}]},

  // ---- step sixty-one ----
  {id:'steps.line',lines:[
    {who:null,text:'A line of brass is set into the street, and it goes on up the walls. Beside it, somebody has scratched rows and rows of little marks.'},
    {who:'linnet',text:'Step sixty-one. That’s how far the sea got, the night of the flood. Everything under here was gone, and it was still coming.'},
    {who:'linnet',text:'Then they caught the moon and it stopped. Right there. My grandma’s grandma was on sixty-two with a cat under each arm.'}],
   choices:[
    {text:'What are the scratches for?',to:'steps.line.marks'},
    {text:'Did both cats make it?',to:'steps.line.cats'}]},
  {id:'steps.line.marks',lines:[
    {who:'linnet',text:'One for every year it stayed down. The whole city lines up to do it, and there’s only room for one elbow at a time.'}],
   next:'steps.line.over'},
  {id:'steps.line.cats',lines:[
    {who:'linnet',text:'Both. One of them never forgave her. There’s a painting. You can tell which one.'}],
   next:'steps.line.over'},
  {id:'steps.line.over',lines:[
    {who:'linnet',text:'Nobody here steps on the brass. You don’t get told. You just don’t.'},
    {who:null,text:'You look down. You stepped over it too.'}]},

  // ---- the haul ----
  {id:'steps.haul',lines:[
    {who:null,text:'Somewhere above, someone stamps three times. The market stops. A man with half a shave gets out of his chair.'},
    {who:null,text:'Everybody reaches for the red rope that runs along the wall.'},
    {who:'linnet',text:'It’s the haul! She pulls, so it slips. A hand’s width every hour. So we take it back. You don’t have to. But there’s a gap next to the fish man.'}],
   choices:[
    {text:'Take the rope.',do:{pick:['redmoon.haul','pulled'],rep:{holdon:4}},to:'steps.haul.pull'},
    {text:'Keep your hands in your pockets.',do:{pick:['redmoon.haul','watched'],rep:{letgo:4}},to:'steps.haul.watch'}]},
  {id:'steps.haul.pull',lines:[
    {who:null,text:'It’s wet, and warm, and much heavier than any rope. Sixty strangers lean back together, and you lean with them.'},
    {who:null,text:'Something gives, a hand’s width. The whole street breathes out.'},
    {who:null,text:'Then they let go, and go right back to arguing about the price of squid. The fish man pats your arm like he’s known you for years.'}]},
  {id:'steps.haul.watch',lines:[
    {who:null,text:'Sixty people lean back like one animal. Nobody says a word. The gap next to the fish man just stays a gap.'},
    {who:null,text:'One other person isn’t pulling. She’s beside a cart of lemons with her arms crossed, and she’s looking right at you.'}]},

  // ---- Bet Lowe ----
  {id:'steps.lemon',lines:[
    {who:'bet',when:{picked:['redmoon.haul','pulled']},text:'Nice pull. You’ve got the look now, too. Everybody gets it, the first time. Have a lemon.'},
    {who:'bet',when:{picked:['redmoon.haul','watched']},text:'You looked before you grabbed. We don’t get many of those. Have a lemon.'},
    {who:'bet',text:'Four years, that took. By lamplight. My grandfather’s trees did it in one summer. I’ve never seen a summer. I’ve got it written down.'},
    {who:'bet',text:'Bet Lowe. I’d like to untie her. They say I’d drown the bottom of the city. We’re all very polite about it.'}],
   choices:[
    {text:'What if the water does come back?',to:'steps.lemon.water'},
    {text:'What is the rope doing to her?',to:'steps.lemon.wrist'},
    {text:'It’s a good lemon.',to:'steps.lemon.good'}]},
  {id:'steps.lemon.water',lines:[
    {who:'bet',text:'Then it comes back, and we carry the beds upstairs and swear. We’ve had a hundred years to pack.'}],
   next:'steps.lemon.hands'},
  {id:'steps.lemon.wrist',lines:[
    {who:'bet',text:'Hold somebody by the wrist for a hundred years, {name}. See what color they go.'}],
   next:'steps.lemon.hands'},
  {id:'steps.lemon.good',lines:[
    {who:'bet',text:'I know it is. That’s what makes it hard.'}],
   next:'steps.lemon.hands'},
  {id:'steps.lemon.hands',lines:[
    {who:null,text:'She turns up her palms. They’re smooth as plates. There isn’t a line left on them.'},
    {who:'bet',text:'Thirty years on that rope. I went to a fortune teller once. She gave me my money back.'}]},

  // ---- the knife ----
  {id:'steps.knife',lines:[
    {who:null,text:'A small knife lies on the steps, with red thread wound around the grip. A guard and a girl with ink on her chin are standing over it.'},
    {who:'thole',text:'No blades within ten steps of the rope. It’s our shortest law. I’m told people can remember it.'},
    {who:'quill',text:'It’s not mine. If it was mine, I’d have a speech ready.'},
    {who:'thole',text:'Then it fell from the sky. You there. You were behind us. Whose pocket did that come out of?'}],
   choices:[
    {text:'(Look closely at the knife first.)',to:'steps.knife.look'},
    {text:'Hers.',do:{pick:['redmoon.knife','girl'],rep:{holdon:5}},to:'steps.knife.girl'},
    {text:'Mine. I dropped it. Sorry.',do:{pick:['redmoon.knife','mine']},to:'steps.knife.mine'}]},
  {id:'steps.knife.look',lines:[
    {who:null,text:'The thread has been wound, and picked off, and wound again, for years. It’s what bored hands do on a long watch.'},
    {who:null,text:'It goes around the left way. The sergeant wears his sword on his right side.'}],
   choices:[
    {text:'It’s yours, Sergeant.',do:{pick:['redmoon.knife','thole'],rep:{letgo:5}},to:'steps.knife.thole'},
    {text:'It’s hers.',do:{pick:['redmoon.knife','girl'],rep:{holdon:5}},to:'steps.knife.girl'},
    {text:'Mine. I dropped it. Sorry.',do:{pick:['redmoon.knife','mine']},to:'steps.knife.mine'}]},
  {id:'steps.knife.thole',lines:[
    {who:null,text:'He goes as red as his coat.'},
    {who:'thole',text:'…So it is. Apples. A man on a night watch has an apple.'},
    {who:'quill',text:'I didn’t have a speech for that at all.'}]},
  {id:'steps.knife.girl',lines:[
    {who:'thole',text:'There. That’s a week without the library, miss.'},
    {who:'quill',text:'Wow. Okay. I’m good with faces, you know. I’m going to be so good with yours.'},
    {who:null,text:'The sergeant puts the knife in his coat. He doesn’t have to look for the pocket.'}]},
  {id:'steps.knife.mine',lines:[
    {who:'thole',text:'Yours.'},
    {who:null,text:'He looks at you for much longer than one word needs. Then he picks it up and hands it to you, grip first.'},
    {who:'thole',text:'Then keep it in your bag. And keep it away from the rope. …Good evening.'}]},

  // ---- the last lamp ----
  {id:'steps.gate',lines:[
    {who:null,text:'The last lamp stands just outside the gate. The butterfly is on it already.'},
    {who:'linnet',text:'That’s us. It won’t go in, look. It doesn’t like the tower. My cat’s the same.'},
    {who:'linnet',text:'I don’t go in either. She asks how you are, and then she waits until you say it. Tell her the lamps are lit.'}],
   choices:[
    {text:'Thanks for the company.',to:'steps.gate.bye'},
    {text:'I made it four hundred and thirteen steps.',to:'steps.gate.count'}]},
  {id:'steps.gate.bye',lines:[
    {who:'linnet',text:'You walked right past two of my brothers and talked to me. That’s going to last me a month.'}]},
  {id:'steps.gate.count',lines:[
    {who:'linnet',text:'Shh! Don’t say that. There’s a man whose whole job is that it’s twelve.'}]},

  // ---- the carving ----
  {id:'steps.carving',lines:[
    {who:null,text:'The night of the flood, cut into the stone. Forty people on one rope, leaning back, mouths open. You can nearly hear them.'},
    {who:null,text:'Under it is a list of names. Forty names. One of them has been scratched out, and then carefully cut back in.'},
    {who:null,text:'You count the people again. There’s one more, at the very end of the rope, with his back to you. The others pull with all they’ve got. He’s holding it in one hand, like a dog’s leash.'}]},

  // ---- the Bellwarden ----
  {id:'steps.crane',lines:[
    {who:null,text:'The bell is as big as a house, and it has no rope of its own. An old woman stands under it. She has one hand on the red rope, the way you’d hold a stair rail.'},
    {who:'crane',when:{picked:['redmoon.haul','pulled']},text:'There was a new pull on the line an hour ago. That was you. You lean from the legs. I approve.'},
    {who:'crane',when:{picked:['redmoon.haul','watched']},text:'There was a gap on the line an hour ago. That was you. Don’t look guilty, I’m only telling you that I can feel it.'},
    {who:'crane',text:'I’m Ottavia Crane. I look after this. Everybody who comes up says hello to it. Go on. It’s only manners.'}],
   choices:[
    {text:'Put your hand on the rope.',to:'steps.hand'},
    {text:'Shouldn’t I ask her first?',to:'steps.ask'}]},
  {id:'steps.ask',lines:[
    {who:'crane',text:'Ask the moon? …In fifty years, nobody has asked. Go ahead.'}],
   choices:[
    {text:'“May I?”',to:'steps.hand'}]},
  {id:'steps.hand',lines:[
    {who:null,text:'It’s warm. It hums, too low to hear, like a cat in the next room.'},
    {who:null,text:'Then it squeezes. Once. The way somebody squeezes your hand under a table, when you’re both supposed to be serious.'},
    {who:'crane',text:'Well? What did you feel?'}],
   choices:[
    {text:'It squeezed my hand.',do:{pick:['redmoon.rope','told']},to:'steps.told'},
    {text:'A rope.',do:{pick:['redmoon.rope','kept']},to:'steps.kept'},
    {text:'What did you feel, the first time?',do:{pick:['redmoon.rope','asked']},to:'steps.asked'}]},
  {id:'steps.told',lines:[
    {who:'crane',text:'Ropes do that. When they dry.'},
    {who:null,text:'Water runs off the rope and drips on her shoe. You both watch it.'},
    {who:'crane',text:'I’d be grateful if you told nobody who would enjoy it.'}],
   choices:[{text:'I won’t. What now?',to:'steps.end'}]},
  {id:'steps.kept',lines:[
    {who:'crane',text:'A rope. Good. Sensible.'},
    {who:null,text:'She waits a little too long. Whatever she was hoping for, she puts it away again.'},
    {who:'crane',text:'If it’s ever anything else, come and tell me. Any hour. They’re all the same hour.'}],
   choices:[{text:'I will. What now?',to:'steps.end'}]},
  {id:'steps.asked',lines:[
    {who:'crane',text:'I was nine. I told my father it held my hand. He said I must never say that to anyone again.'},
    {who:'crane',text:'So I haven’t. It has been a very long time to be polite.'}],
   next:'steps.end'},
  {id:'steps.end',lines:[
    {who:'crane',text:'You have the run of the city. If a door is shut, there’s somebody behind it, so knock.'},
    {who:'crane',text:'You’ll have met Bet Lowe by now. She’s not a fool. Go down and look at the lights on the bay. Look properly. Then come and tell me you’d untie it.'}]}
];
export const CHOICES={
  'redmoon.haul':{answers:['pulled','watched'],at:'steps.haul'},
  'redmoon.knife':{answers:['thole','girl','mine'],at:'steps.knife'},
  'redmoon.rope':{answers:['told','kept','asked'],at:'steps.hand'}
};
