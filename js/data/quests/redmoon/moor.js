// MAIN QUEST 4: WHAT GROWS UNDER IT. Over the moor, past the Shepherd of No Sheep, to the one place where you can see both ends of the rope.
// Shapes: js/quests/rules.js. No fight: he is level 40, and he means well. While this quest is on its step `pasture`, his boss fight should stay
// asleep (he sits and counts). He can't kill anybody here: he only puts lost sheep back where they belong.
import {AT} from './places.js';
const F='redmoon.fourHundred',E='redmoon.ewan',P='redmoon.lastParcel',who={picked:[F,'who']},baa={picked:[F,'baa']},told={picked:[E,'told']},kept={picked:[E,'kept']},saw={picked:[E,'saw']};
export const QUEST={
  id:'redmoon.moor',name:'What Grows Under It',giver:'marl',land:'redmoon',kind:'main',level:22,
  topic:'About the other end',
  tale:'“Three hundred and ninety-eight. Three hundred and ninety-nine.”',
  needs:{quest:['redmoon.knot','done']},
  steps:{
    start:{note:'Marl Dunnock has drawn something on a slab in her yard.',at:'marl',talk:'moor.marl',next:'ewan'},
    ewan:{note:'Find Ewan Marsh at the Moor Gate, behind the Bell Court. He has sheep.',at:'ewan',talk:'moor.ewan',next:'pasture'},
    pasture:{note:'Cross the quiet pasture. Walk while he counts. Stand still when he stops.',at:AT.quietPasture,talk:'moor.pasture',next:'tor'},
    tor:{note:'Climb Bald Tor and look at the rope. All of it.',at:AT.baldTor,talk:'moor.tor',next:'back'},
    back:{note:'Tell Ewan Marsh you made it.',at:'ewan',talk:'moor.back',next:'tell'},
    tell:{note:'Tell Marl which end is pulling.',at:'marl',talk:'moor.tell',next:[{when:saw,to:'saw'},{when:told,to:'told'},{to:'kept'}]}
  },
  end:{
    told:{memory:'The moon isn’t pulling. The city is. And Ewan Marsh went up to be counted.',reward:{gold:200,xp:800}},
    saw:{memory:'The moon isn’t pulling. The city is. And Ewan Marsh found out that the Shepherd saw him take the blanket, and would have given him his own.',reward:{gold:200,xp:800}},
    kept:{memory:'The moon isn’t pulling. The city is. You didn’t tell Ewan Marsh who the Shepherd is missing. You think he may know.',reward:{gold:200,xp:800}}
  },
  trace:'The Shepherd still sits on his pasture and starts over every night, so he can still be fought, much later. told and saw: some nights there’s a second, very small lantern beside his. kept: Ewan has moved his stool, so that he sits facing the moor. baa: you own a little bell on a collar (a look).'
};
export const SCENES=[
  {id:'moor.marl',lines:[
    {who:null,text:'Marl has drawn the rope on a slab, in chalk. There’s the city at one end, and the moon at the other. In the middle there’s an arrow. She’s rubbed it out and turned it around so often that there’s a dent.'},
    {who:'marl',text:'Either she’s pulling us, or we’re pulling her. From down here, you can’t tell. You’d have to see both ends at once.'}],
   choices:[
    {text:'Where could you do that?',to:'moor.marl.tor'},
    {text:'I’m not ready for that yet.',do:{stay:true}}]},
  {id:'moor.marl.tor',lines:[
    {who:'marl',text:'Bald Tor. Other side of the moor. Ask for Ewan Marsh at the Moor Gate. He’ll tell you not to go. Let him finish, he’s right about all of it. Then go.'}]},

  // ---- Ewan ----
  {id:'moor.ewan',lines:[
    {who:null,text:'An old man sits on a stool by the gate, with six sheep. Every sheep has a blanket on, and a straw hat.'},
    {who:'ewan',text:'Don’t touch the hats.'}],
   choices:[
    {text:'Why are they wearing hats?',to:'moor.hats'},
    {text:'I need to get to Bald Tor.',to:'moor.nogo'}]},
  {id:'moor.hats',lines:[
    {who:'ewan',text:'Moonlight. Leave a sheep out in that for a month, and it’s the size of a cow. Two months, a barn. Dorothy got out of her hat in the spring. That’s her.'},
    {who:null,text:'He points at a hill. It’s chewing.'}],next:'moor.nogo2'},
  {id:'moor.nogo',lines:[
    {who:'ewan',text:'No, you don’t. Nobody needs to get to Bald Tor. It’s bald. There’s nothing on it.'}],next:'moor.nogo2'},
  {id:'moor.nogo2',lines:[
    {who:'ewan',text:'And he’s on the way. The Shepherd of No Sheep.'}],
   choices:[
    {text:'People say he’s a monster.',to:'moor.shepherd'},
    {text:'Why “no sheep”?',to:'moor.shepherd'}]},
  {id:'moor.shepherd',lines:[
    {who:'ewan',text:'He’s a shepherd. He had a flock up there, all in blankets, and he tucked them in himself, every night. Then one night, one of them didn’t have its blanket on.'},
    {who:'ewan',text:'It grew. It broke the pen, and the rest got out. And they all kept growing, until they were so big you couldn’t see them anymore.'}],
   choices:[
    {text:'That’s not how big works.',to:'moor.big'},
    {text:'How did it lose its blanket?',to:'moor.blanket'}]},
  {id:'moor.big',lines:[
    {who:'ewan',text:'No? What does the weather look like? Where does it start? …They’re up there. You’ll see the grass lie down.'}],next:'moor.count'},
  {id:'moor.blanket',lines:[
    {who:'ewan',text:'Things happen.'},
    {who:null,text:'He straightens a hat that was already straight.'}],next:'moor.count'},
  {id:'moor.count',lines:[
    {who:'ewan',text:'He’s grown, too, from looking for them. He isn’t cruel. He’s counting. He gets to the end, and he’s one short, so he starts over. If you’re standing there at the wrong moment, he’ll think it’s you.'}],
   choices:[
    {text:'And then what?',to:'moor.kept'}]},
  {id:'moor.kept',lines:[
    {who:'ewan',text:'Then you’re a sheep. He’ll keep you. He’ll be ever so good to you.'},
    {who:'ewan',text:'Walk while he counts. Stand still when he stops. And whatever you do, don’t run. He can’t stand to see one run.'}],
   choices:[
    {text:'How do you know all this?',to:'moor.worked'}]},
  {id:'moor.worked',lines:[{who:'ewan',text:'I used to work up there. …It was a long time ago. I was small.'}]},

  // ---- the pasture ----
  {id:'moor.pasture',lines:[
    {who:null,text:'It’s quiet up here. Then the hill in front of you turns its head, and it isn’t a hill.'},
    {who:null,text:'He’s sitting down, and he’s as tall as a house. A felt coat, a lantern on a crook, and hundreds of small bells, each on an empty collar. All around him, the grass lies down and gets up again, in wide, slow circles.'},
    {who:'shepherd',text:'Three hundred and one. Three hundred and two.'}],
   choices:[
    {text:'(Walk.)',to:'moor.walk'},
    {text:'(Run for it.)',to:'moor.caught'}]},
  {id:'moor.caught',lines:[
    {who:null,text:'Every bell on him rings at once. The lantern swings around, and the whole moor goes white. Then the ground is a long way down, and you’re lying in the palm of a hand.'},
    {who:'shepherd',text:'There, now. There, now. Don’t wander.'},
    {who:null,text:'He puts you down at the edge of the pasture, the right way up. He pats you on the head with one finger. It’s about the size of a door.'}],
   choices:[
    {text:'(Try that again. Walk.)',to:'moor.walk'}]},
  {id:'moor.walk',lines:[
    {who:null,text:'You walk. The grass goes flat beside you, in one long line. Something breathes on the back of your neck. It’s very warm, and it smells of wool.'},
    {who:'shepherd',text:'Three hundred and fifty…'},
    {who:null,text:'He stops.'}],
   choices:[
    {text:'(Stand still.)',to:'moor.still'},
    {text:'(Run!)',to:'moor.caught'}]},
  {id:'moor.still',lines:[
    {who:null,text:'You stand still. The lantern goes over you, and past you, and comes back, and goes away again.'},
    {who:'shepherd',text:'…and one. Three hundred and fifty-two.'},
    {who:null,text:'You’re nearly across. You’ve started to think that it’s nice, being counted around.'}],
   choices:[
    {text:'(Keep walking.)',to:'moor.last'}]},
  {id:'moor.last',lines:[
    {who:'shepherd',text:'Three hundred and ninety-eight. Three hundred and ninety-nine.'},
    {who:null,text:'He bends down, and looks right at you. His eyes are as old as anything you’ve ever seen, and there’s so much hope in them that you’d like to look somewhere else.'},
    {who:'shepherd',text:'…Four hundred?'}],
   choices:[
    {text:'(Shake your head.)',do:{pick:[F,'no']},to:'moor.no'},
    {text:'“Baa.”',do:{pick:[F,'baa']},to:'moor.baa'},
    {text:'“Who’s missing?”',do:{pick:[F,'who']},to:'moor.who'}]},
  {id:'moor.no',lines:[
    {who:'shepherd',text:'No. No, you’ve got the wrong feet.'},
    {who:null,text:'He rubs his face with both hands. It sounds like somebody moving furniture.'},
    {who:'shepherd',text:'One. Two.'}]},
  {id:'moor.baa',lines:[
    {who:null,text:'He puts his hand over his mouth. Then he picks out the smallest collar he has, and ties it around your wrist, with fingers as big as doors. It takes him eleven tries.'},
    {who:'shepherd',text:'Four hundred.'},
    {who:null,text:'He lies down. The grass lies down, all of it, as far as you can see. For the first time tonight there isn’t one bell. You walk away on tiptoe. You feel like the worst person in the world.'}]},
  {id:'moor.who',lines:[
    {who:'shepherd',text:'The boy. I always count the boy last. He was cold, the little fool, and he took a blanket off a ewe. I saw him do it.'},
    {who:'shepherd',text:'I’d have given him mine.'},
    {who:null,text:'The grass goes down all around him, close, on every side, the way dogs lie down.'},
    {who:'shepherd',text:'He ran off before I could say so. …One. Two.'}]},

  // ---- Bald Tor ----
  {id:'moor.tor',lines:[
    {who:null,text:'You can see everything from here. There’s the city, like a spilled box of candles. There’s the bay, with all its lamps. The rope goes by so close that you can hear it.'},
    {who:null,text:'And there she is. You’ve never been this near. All the way around the moon runs a groove, deep and smooth, the kind a ring wears into a finger.'},
    {who:null,text:'There’s something in it. It’s red. It goes under the rope, all the way around. It’s two thousand and eighty yards of knitting.'}],
   choices:[
    {text:'(Look for the last parcel.)',to:'moor.tor.parcel'}]},
  {id:'moor.tor.parcel',lines:[
    {who:null,when:{not:{picked:[P,'asked']}},text:'There, at the very end. Hazel’s last row is a little crooked. Somebody has smoothed it down.'},
    {who:null,when:{picked:[P,'asked']},text:'There’s a gap at one end, as wide as two hands. That’s where the first piece used to be, before she sent it home.'},
    {who:null,text:'Then, far down in the city, all the little lights lean backward together. It’s the haul. You can’t hear the stamping from here. You can only see it.'}],
   choices:[
    {text:'(Watch the rope.)',to:'moor.tor.turn'}]},
  {id:'moor.tor.turn',lines:[
    {who:null,text:'It was hanging loose. It had been hanging loose the whole time. Now the city pulls, and it snaps tight, and bites into her.'},
    {who:null,text:'She doesn’t pull back. She holds still. She holds still until they’re finished.'},
    {who:null,text:'And then she moves, just a little, to where it doesn’t hurt. About a hand’s width.'}],
   choices:[
    {text:'“She isn’t pulling. We are.”',to:'moor.tor.crow'}]},
  {id:'moor.tor.crow',lines:[{who:null,text:'There’s nobody up here to hear it, except for a crow. He looks like he’s known for years.'}]},

  // ---- Ewan again ----
  {id:'moor.back',lines:[
    {who:'ewan',when:{not:baa},text:'You’re back. And you’re not a sheep. …How was he?'},
    {who:'ewan',when:baa,text:'You’re back. …That’s one of his collars. That’s the little one. How was he?'},
    {who:null,text:'He has a blanket around his own shoulders. It’s very old, and much too small for him. It would fit a sheep.'}],
   choices:[
    {text:'He’s one short. He counts a boy last.',do:{pick:[E,'told']},to:'moor.back.told'},
    {text:'He saw you take it. He’d have given you his.',when:who,do:{pick:[E,'saw']},to:'moor.back.saw'},
    {text:'He seemed lonely. That’s all.',do:{pick:[E,'kept']},to:'moor.back.kept'}]},
  {id:'moor.back.told',lines:[
    {who:'ewan',text:'A boy.'},
    {who:null,text:'He looks down at the blanket, as if somebody else had put it on him.'},
    {who:'ewan',text:'I was nine. I was only cold.'}],
   choices:[{text:'(Sit down next to him.)',to:'moor.back.up'}]},
  {id:'moor.back.saw',lines:[
    {who:null,text:'He sits down on a sheep. The sheep lets him.'},
    {who:'ewan',text:'He SAW me? He saw, and he… he’d have… Fifty years I’ve been sitting at this gate, putting hats on sheep! And the old fool would have given me HIS!'}],
   choices:[{text:'(Hold his stool for him.)',to:'moor.back.up'}]},
  {id:'moor.back.up',lines:[
    {who:'ewan',text:'He’ll have started over by now. If I went up. He’d be at one hundred, or thereabouts. …I could just stand somewhere near the end.'},
    {who:null,text:'He gives you the stool, and tells you which hats need watching. You see his lantern go up the path. It’s a very small lantern.'},
    {who:null,text:'You wait with the sheep. It’s a long count. And then, from far away over the moor, there’s a sound like thunder being put to bed.'}],
   choices:[{text:'(Listen.)',to:'moor.back.hundred'}]},
  {id:'moor.back.hundred',lines:[{who:null,text:'“Four hundred.”'}]},
  {id:'moor.back.kept',lines:[
    {who:'ewan',text:'Lonely. Yes. I’d think he would be.'},
    {who:null,text:'He counts his sheep. There are six. He counts them again.'},
    {who:'ewan',text:'Seven. If you count… no. Six.'}]},

  // ---- Marl ----
  {id:'moor.tell',lines:[
    {who:null,text:'You take her chalk, and draw the arrow. You don’t rub it out.'},
    {who:'marl',text:'It’s us.'},
    {who:'marl',when:{picked:[P,'told']},text:'That hour, when she’d heard about old Mrs. Thrupp, and nobody dared to touch the rope. Did it slip? …It didn’t, did it? Not an inch. And not one of us said a word about it.'},
    {who:'marl',when:{not:{picked:[P,'told']}},text:'Every hour, for a hundred years, we’ve hauled on that thing because it slips. And it slips because we haul on it.'}],
   choices:[
    {text:'So we could just stop.',to:'moor.tell.stop'}]},
  {id:'moor.tell.stop',lines:[
    {who:'marl',text:'Somebody would have to stop first. In front of everybody. With the sea right there. …Would you?'},
    {who:'marl',text:'Crane’s ordered a chain. I’m not supposed to know. Iron. There’s a blacksmith down in the gorge who’s been working on it since the week I went up that tower. Who are you going to tell about this?'}],
   choices:[
    {text:'Ottavia Crane. She should hear it first.',do:{pick:['redmoon.whoKnows','crane'],rep:{holdon:4}},to:'moor.tell.crane'},
    {text:'Bet Lowe. She’s waited long enough.',do:{pick:['redmoon.whoKnows','bet'],rep:{letgo:4}},to:'moor.tell.bet'},
    {text:'Nobody. Not until I’ve seen that chain.',do:{pick:['redmoon.whoKnows','nobody']},to:'moor.tell.nobody'}]},
  {id:'moor.tell.crane',lines:[{who:'marl',text:'Then say it to her sitting down. You sitting, I mean. She’ll be standing. She’s always standing.'}]},
  {id:'moor.tell.bet',lines:[{who:'marl',text:'She’ll be right, and she’ll hate it. She pulled for thirty years. Tell her that nobody’s counting.'}]},
  {id:'moor.tell.nobody',lines:[{who:'marl',text:'Hm. That’s what I did, for twenty years. It isn’t restful.'}]}
];
export const CHOICES={
  [F]:{answers:['no','baa','who'],at:'moor.last'},
  [E]:{answers:['told','saw','kept'],at:'moor.back'},
  'redmoon.whoKnows':{answers:['crane','bet','nobody'],at:'moor.tell.stop'}
};
