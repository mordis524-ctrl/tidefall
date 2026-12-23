// MAIN QUEST 3: THE KNOT. Dust falls out of the bell tower, and the only person who could say why was laughed at twenty years ago.
// Shapes: js/quests/rules.js. The fight: the men who caught the moon, still holding their end. Knowing how the haul works makes it smaller.
import {AT} from './places.js';
const J='redmoon.josiah',morning={picked:[J,'morning']},hold={picked:[J,'hold']},truth={picked:[J,'truth']};
const shift=n=>({foe:'sailor',n,at:AT.shaft,name:'The First Shift'});
export const QUEST={
  id:'redmoon.knot',name:'The Knot',giver:'crane',land:'redmoon',kind:'main',level:21,
  topic:'About the dust',
  tale:'Something under the bell tower has been breathing for a hundred years.',
  needs:{quest:['redmoon.lights','done']},
  steps:{
    start:{note:'Dust is falling on the Bellwarden.',at:'crane',talk:'knot.crane',next:'marl'},
    marl:{note:'Take the Bellwarden’s letter to Marl Dunnock, the stonecutter. Her yard is west of the city.',at:'marl',talk:'knot.marl',next:'back'},
    back:{note:'Marl will come if Ottavia Crane says sorry in the market, out loud. Tell her.',at:'crane',talk:'knot.back',next:'holding'},
    holding:{note:'Hold the rope while the Bellwarden is gone.',at:AT.bell,talk:'knot.holding',next:'tap'},
    tap:{note:'They’re back. Let Marl listen to the tower.',at:'marl',talk:'knot.tap',next:'shaft'},
    shaft:{note:'Marl has gone down the old well beside the bell tower. Go after her.',at:AT.shaft,talk:'knot.shaft'},
    foreman:{note:'One of them never joined the fight. He’s still holding the end of the rope.',at:'josiah',talk:'knot.josiah',next:'tell'},
    tell:{note:'Tell Ottavia Crane who is down there.',at:'crane',talk:'knot.tell',next:'wedge'},
    wedge:{note:'Marl wants a word.',at:'marl',talk:'knot.wedge',next:[{when:morning,to:'morning'},{when:hold,to:'hold'},{to:'truth'}]}
  },
  end:{
    morning:{memory:'You told Josiah Crane it was morning. He had been holding on for a hundred years, and he let go.',rep:{letgo:5},reward:{gold:180,xp:700}},
    hold:{memory:'Josiah Crane asked if it was morning. You asked him to hold a while longer. He said of course.',rep:{holdon:5},reward:{gold:180,xp:700}},
    truth:{memory:'You told Josiah Crane how long it had been. He asked if his boy did all right.',reward:{gold:180,xp:700}}
  },
  trace:'Marl has a table with a stone and a small hammer on your island, and a stall in the market. The lid of the old well beside the tower stays open. morning and truth: a red sash is tied around the rope where it goes down. hold: stand by the well and you can hear someone breathing in time.'
};
export const SCENES=[
  {id:'knot.crane',lines:[
    {who:'crane',text:'Hold out your hand.'},
    {who:null,text:'Grit trickles into it. It’s falling out of the tower, a little at a time, onto her shoulders. She hasn’t brushed it off.'},
    {who:'crane',text:'It began the week you came. I don’t say it’s your fault. I say it began.'}],
   choices:[
    {text:'Is the tower coming down?',to:'knot.crane.marl'},
    {text:'I’ll come back later.',do:{stay:true}}]},
  {id:'knot.crane.marl',lines:[
    {who:'crane',text:'One person could tell me. Marl Dunnock, the stonecutter. Twenty years ago she stood right there, in front of the whole city, and told me that this tower would fail.'},
    {who:'crane',text:'I laughed. I’m told it carries.'}],
   choices:[
    {text:'And she’s still angry?',to:'knot.crane.angry'},
    {text:'So tell her you’re sorry.',to:'knot.crane.sorry'}]},
  {id:'knot.crane.angry',lines:[
    {who:'crane',text:'I don’t know. I’ve had twenty years to ask her, and I’ve been busy for all of them.'},
    {who:null,text:'She gives you a letter with three seals on it. It’s surprisingly heavy.'}]},
  {id:'knot.crane.sorry',lines:[
    {who:'crane',text:'I’ve put it in writing.'},
    {who:null,text:'She gives you a letter with three seals on it. It’s surprisingly heavy.'}]},

  // ---- Marl's yard ----
  {id:'knot.marl',lines:[
    {who:null,text:'A big woman knocks on a block of stone with one knuckle, and listens to it. She doesn’t look up. She knocks on your shoulder, and listens to that.'},
    {who:'marl',text:'You’ll do. What do you want?'}],
   choices:[
    {text:'The bell tower is dropping dust.',to:'knot.marl.dust'},
    {text:'The Bellwarden sent you a letter.',to:'knot.marl.letter'}]},
  {id:'knot.marl.dust',lines:[
    {who:'marl',text:'Is it.'},
    {who:null,text:'She doesn’t sound pleased. She sounds like somebody who’s been waiting for the mail for twenty years, and here it is, and it’s a bill.'}],
   next:'knot.marl.letter'},
  {id:'knot.marl.letter',lines:[
    {who:'marl',text:'Those are her seals. That’s three of her seals. You read it. My eyes are full of dust.'}],
   choices:[
    {text:'(Break the seals and read it.)',to:'knot.read'}]},
  {id:'knot.read',lines:[
    {who:null,text:'“The Court regrets that certain remarks were received as unkind.” It goes on like that for three pages. You look for the word “sorry.” You look on the back.'},
    {who:'marl',text:'Well? Is it in there?'}],
   choices:[
    {text:'No. It isn’t.',do:{pick:['redmoon.letter','no']},to:'knot.read.no'},
    {text:'Yes. She says she’s sorry.',do:{pick:['redmoon.letter','yes']},to:'knot.read.yes'},
    {text:'She can’t write it. I think she wants to.',do:{pick:['redmoon.letter','tried']},to:'knot.read.tried'}]},
  {id:'knot.read.no',lines:[
    {who:'marl',text:'Good. If you’d said yes, you’d be walking home.'}],
   next:'knot.terms'},
  {id:'knot.read.yes',lines:[
    {who:null,text:'She takes the letter out of your hand and reads all three pages. There’s nothing wrong with her eyes.'},
    {who:'marl',text:'That was kind, and it was a lie. I’ll keep the first half.'}],
   next:'knot.terms'},
  {id:'knot.read.tried',lines:[
    {who:'marl',text:'Three pages of trying. …Huh. She’s crossed something out here. Pressed so hard that she went through the paper.'}],
   next:'knot.terms'},
  {id:'knot.terms',lines:[
    {who:'marl',text:'She laughed at me in front of everyone I buy bread from. So she can come down to the market, where I buy it, and say it there. Out loud. Then I’ll look at her tower.'}],
   choices:[
    {text:'She never lets go of that rope.',to:'knot.terms.cost'},
    {text:'I’ll tell her.',to:'knot.terms.tell'}]},
  {id:'knot.terms.cost',lines:[{who:'marl',text:'I know. If it didn’t cost her anything, what would I want it for?'}]},
  {id:'knot.terms.tell',lines:[{who:'marl',text:'Tell her I’ll be by the fountain. I’ll be the one not laughing.'}]},

  // ---- Crane lets go ----
  {id:'knot.back',lines:[
    {who:'crane',text:'In the market. Out loud. …No.'},
    {who:'crane',text:'You don’t understand. I haven’t left this spot in fifty years. I was married holding this rope. My husband had to come up here to do it.'}],
   choices:[
    {text:'I’ll hold it for you.',to:'knot.lend'},
    {text:'The whole city holds it.',to:'knot.city'}]},
  {id:'knot.city',lines:[
    {who:'crane',text:'Once an hour, the whole city holds it. Who do you think holds it in between?'}],
   choices:[
    {text:'Right now? Me.',to:'knot.lend'}]},
  {id:'knot.lend',lines:[
    {who:'crane',text:'One hand. Don’t squeeze. She doesn’t care for it. And talk to her, if she… if it hums. I never told you that.'},
    {who:null,text:'She opens her fingers, one at a time. It takes a while. They’ve forgotten how.'},
    {who:null,text:'Then she walks out of the tower, holding on to nothing, like someone who’s just stepped off a boat.'}]},

  {id:'knot.holding',lines:[
    {who:null,text:'It’s only you now, and the rope, and the dust coming down.'},
    {who:null,text:'It hums. It’s not the hum from last time. It goes up at the end, like a question.'}],
   choices:[
    {text:'“She’ll be right back.”',to:'knot.holding.back'},
    {text:'“It’s me again.”',to:'knot.holding.me'},
    {text:'(Listen.)',to:'knot.holding.listen'}]},
  {id:'knot.holding.back',lines:[
    {who:null,text:'The rope thinks about that. Then it goes a little looser in your hand, the way a leash does when the dog finally sits down.'}],
   next:'knot.holding.listen'},
  {id:'knot.holding.me',lines:[
    {who:null,text:'Two quick squeezes. I know, I know.'}],
   next:'knot.holding.listen'},
  {id:'knot.holding.listen',lines:[
    {who:null,text:'There’s something else under the humming. It comes up through the floor. It sounds like people, a long way down, all breathing in together, and out together.'}],
   choices:[
    {text:'(Don’t let go.)',to:'knot.holding.steps'}]},
  {id:'knot.holding.steps',lines:[{who:null,text:'You don’t let go. After a quarter of an hour that feels like fifty years, there are shoes on the stone outside. Two pairs.'}]},

  // ---- the tower is fine ----
  {id:'knot.tap',lines:[
    {who:'marl',text:'She said it. She went a funny color, and she said it twice.'},
    {who:'crane',text:'I said it once. Then a man with a melon said, “Louder.”'},
    {who:null,text:'Marl puts her ear to the tower and knocks. She goes all the way around it like that. She comes back a lot slower than she left.'}],
   choices:[
    {text:'How bad is it?',to:'knot.tap.good'}]},
  {id:'knot.tap.good',lines:[
    {who:'marl',text:'It’s good.'},
    {who:'marl',text:'It’s a good tower. It’ll stand for a thousand years. I was wrong. Twenty years ago, in front of everyone, I was just… wrong.'},
    {who:null,text:'Nobody says anything. Crane opens her mouth, and it’s clear to all three of you what wants to come out. She shuts it again. Her shoulders shake a little.'}],
   choices:[
    {text:'Then what’s making the dust?',to:'knot.tap.under'}]},
  {id:'knot.tap.under',lines:[
    {who:'marl',text:'Nothing’s crumbling. The rope’s rubbing it off. And the rope goes on down, under this floor. What’s it tied to?'},
    {who:'crane',text:'A beam. In the old well. Nobody goes near it. It isn’t locked. People just walk around it.'}],
   choices:[
    {text:'I’ll take a look.',to:'knot.tap.go'}]},
  {id:'knot.tap.go',lines:[{who:'marl',text:'We’ll take a look. I’ve just been wrong in front of her. I’d like to go and stand in a hole.'}]},

  // ---- the well ----
  {id:'knot.shaft',lines:[
    {who:null,text:'You climb down after Marl, a long way. The rope comes down with you, and around a stone beam that stands on end, as thick as a ship’s mast. And there’s the knot. You’d thought a knot would be smaller.'},
    {who:null,text:'It’s the size of a cottage. The loops are moving. Very slowly, each one is pulling the next one tighter.'},
    {who:'marl',text:'There’s your dust. It’s eating the beam. …I know every knot there is, and I can’t read that one. It’s like somebody did it with one hand.'}],
   choices:[
    {text:'Can you loosen it?',to:'knot.shaft.chisel'},
    {text:'What’s holding the other end?',to:'knot.shaft.end'}]},
  {id:'knot.shaft.chisel',lines:[
    {who:'marl',text:'No. I could make it a softer bed, though. Hold my hammer.'},
    {who:null,text:'The chisel touches the beam. The breathing stops.'}],
   next:'knot.rise'},
  {id:'knot.shaft.end',lines:[
    {who:null,text:'Behind the knot, the rope runs on, into black water. It’s tight. You both lean over to look, and your boot scrapes on the stone. The breathing stops.'}],
   next:'knot.rise'},
  {id:'knot.rise',lines:[
    {who:null,text:'The water bulges, and there are men in it. They come up the rope hand over hand. They caught the moon, the night of the flood, and nobody ever told them they could stop.'},
    {who:null,text:'And now somebody is touching their rope.'}],
   choices:[
    {text:'Fight them back down.',do:{fight:shift(6),step:'foreman'}},
    {text:'(Stamp three times.)',to:'knot.stamp'},
    {text:'“Good evening. Local 13.”',when:{member:'monsters'},to:'knot.local'}]},
  {id:'knot.stamp',lines:[
    {who:null,text:'Six heads come up. It’s the haul. Four of them turn around, grab the rope, lean back, and pull so hard that the well groans.'},
    {who:null,text:'The other two never were good at listening.'}],
   choices:[
    {text:'Fight.',do:{fight:shift(2),step:'foreman'}}]},
  {id:'knot.local',lines:[
    {who:null,text:'One of them takes his hat off. Three more look at the ones in front, as if to say, well, now it’s awkward.'},
    {who:null,text:'The two in front come on anyway. They look sorry about it.'}],
   choices:[
    {text:'Fight.',do:{fight:shift(2),step:'foreman'}}]},

  // ---- the foreman ----
  {id:'knot.josiah',lines:[
    {who:null,text:'One man never left his place. He stands in the water at the very end of the rope, in what’s left of a red sash, leaning back with all his weight.'},
    {who:'josiah',text:'Evening. Sorry about the boys, they get jumpy. Is it morning yet?'}],
   choices:[
    {text:'Who told you to hold on?',to:'knot.josiah.who'},
    {text:'There’s a name on your sash.',to:'knot.josiah.sash'}]},
  {id:'knot.josiah.who',lines:[
    {who:'josiah',text:'Everybody. Everybody was yelling it. Till morning, they said. It’s been a long one, hasn’t it?'}],
   next:'knot.josiah.boy'},
  {id:'knot.josiah.sash',lines:[
    {who:null,text:'The thread is nearly gone. J. CRANE.'},
    {who:'josiah',text:'Josiah. They stitched them on, in case. …It’s been a long night, hasn’t it?'}],
   next:'knot.josiah.boy'},
  {id:'knot.josiah.boy',lines:[
    {who:'josiah',text:'The line slipped once, early on. I thought, they’ll say that was Josiah. I never let go. My boy’s up there, he’s nine. Would you tell him? I never did.'}],
   choices:[
    {text:'It’s morning, Josiah. You can let go.',do:{pick:[J,'morning']},to:'knot.josiah.morning'},
    {text:'Not yet. Can you hold a while longer?',do:{pick:[J,'hold']},to:'knot.josiah.hold'},
    {text:'It’s been a hundred years.',do:{pick:[J,'truth']},to:'knot.josiah.truth'}]},
  {id:'knot.josiah.morning',lines:[
    {who:null,text:'He looks up. There’s the well, and the dark, and a small round piece of red sky.'},
    {who:'josiah',text:'Well, that’s nice. I’d have thought it’d be brighter.'},
    {who:null,text:'He opens his hands. They open easily, as if they’d been waiting to be asked. The sash floats on the water for a moment, and you catch it.'}]},
  {id:'knot.josiah.hold',lines:[
    {who:'josiah',text:'’Course I can. I was only asking.'},
    {who:null,text:'He spits in his palms and takes a fresh grip. As you climb out, you hear him start again. In. Out. The dust has nearly stopped.'}]},
  {id:'knot.josiah.truth',lines:[
    {who:'josiah',text:'A hundred.'},
    {who:null,text:'He turns that over for a while. He doesn’t let go to do it.'},
    {who:'josiah',text:'So my boy’s… And did he do all right?'}],
   choices:[
    {text:'His daughter is holding the other end.',to:'knot.josiah.daughter'}]},
  {id:'knot.josiah.daughter',lines:[
    {who:'josiah',text:'Is she. Is she! …Well. Then one of us can go home.'},
    {who:null,text:'He takes off the sash and ties it around the rope, so that he’s still holding it, in a way. Then he goes down into the water, and it closes over him, and it’s quiet.'}]},

  // ---- Crane hears it ----
  {id:'knot.tell',lines:[
    {who:'crane',text:'I heard fighting, and I couldn’t come. I had my hand full. What’s down there?'}],
   choices:[
    {text:'Josiah Crane.',to:'knot.tell.name'}]},
  {id:'knot.tell.name',lines:[
    {who:'crane',text:'…That’s the name on the wall that was scratched out. The rope slipped, that first night, and somebody must have let go. They decided it was my grandfather.'},
    {who:'crane',text:'My father cut the name back in himself. He was ten. After that, one of us has always held it. So that nobody could ever say it again.'}],
   choices:[
    {text:'He never let go. Not once.',to:'knot.tell.never'}]},
  {id:'knot.tell.never',lines:[
    {who:'crane',when:morning,text:'And now? …You told him it was morning. Oh. That was well done. I’ve had fifty years, and I’d never have thought of that.'},
    {who:'crane',when:hold,text:'He’s down there NOW? He’s holding it now?'},
    {who:null,when:hold,text:'She looks at her hand on the rope. She moves it over a little, the way you make room for somebody on a bench.'},
    {who:'crane',when:truth,text:'You told him about me. What did he… no. Say it exactly the way he said it, please.'},
    {who:null,when:truth,text:'You do. “Is she. Is she!” She has you say it twice.'}],
   choices:[
    {text:'(Wait.)',to:'knot.tell.three'}]},
  {id:'knot.tell.three',lines:[
    {who:null,text:'Ottavia Crane takes her hand off the rope. Nobody asked her to. She counts to three, out loud, and puts it back.'},
    {who:'crane',text:'There. Nothing fell down.'}]},

  // ---- Marl ----
  {id:'knot.wedge',lines:[
    {who:'marl',text:'I’ve put a wedge under the beam. It’s good for now. But the knot’s still getting tighter, and a rope only gets tighter if somebody’s pulling on it.'},
    {who:'marl',text:'So which end is it? Us or her? I’d want to see the other end before I touched that again. You’d need to be somewhere very high up.'}],
   choices:[
    {text:'Did you two make up?',to:'knot.wedge.laugh'},
    {text:'What will you do now?',to:'knot.wedge.now'}]},
  {id:'knot.wedge.laugh',lines:[
    {who:'marl',text:'I told her I was sorry for being wrong. She laughed. She couldn’t help it. …It’s not a bad laugh, when you’re standing next to it.'}],
   next:'knot.wedge.now'},
  {id:'knot.wedge.now',lines:[
    {who:'marl',text:'I’ve been angry in that yard for twenty years. I went back to be angry in it today, and it was just a lot of stone.'},
    {who:'marl',text:'You’ve got a boat. How much does it carry?'}],
   choices:[
    {text:'How much do you have?',to:'knot.wedge.join'},
    {text:'There’s always room for a hammer.',to:'knot.wedge.join'}]},
  {id:'knot.wedge.join',lines:[
    {who:null,text:'She knocks on your shoulder again, and listens.'},
    {who:'marl',text:'Better than last time. You rang a little hollow, last time.'}]}
];
export const CHOICES={
  'redmoon.letter':{answers:['no','yes','tried'],at:'knot.read'},
  [J]:{answers:['morning','hold','truth'],at:'knot.josiah.boy'}
};
