// THE UNMISSED, THE JOINING TEST: NOBODY MISSES IT. They only take what nobody would miss. If you miss it within a week, it comes back, polished.
// Shapes: js/quests/rules.js.
import {AT} from './places.js';
export const QUEST={
  id:'redmoon.nobodyMissesIt',name:'Nobody Misses It',giver:'tansy',land:'redmoon',kind:'guild',guild:'thieves',level:20,
  topic:'About that button',
  tale:'A woman at the market has stolen a button from you, and she’d like to talk about it.',
  needs:{},
  steps:{
    start:{note:'The button seller at the market is holding something of yours.',at:'tansy',talk:'miss.button',next:'house'},
    house:{note:'Visit Corvin Hale, behind the green door on Upper Row. Take one thing he won’t miss.',at:'corvin',talk:'miss.house',meanwhile:{tansy:'Green door, dear. It’s the one that’s open.'},
      next:[{when:{picked:['redmoon.took','clock']},to:'wrong'},{when:{picked:['redmoon.took','boots']},to:'wrong'},{to:'back'}]},
    wrong:{note:'Bring it to Tansy.',at:'tansy',talk:'miss.wrong',next:'again'},
    again:{note:'That goes back. Look around his house once more. What does he do without noticing?',at:'corvin',talk:'miss.again',next:'back'},
    back:{note:'Go and see Tansy.',at:'tansy',
      talk:'miss.back',next:[{when:{picked:['redmoon.tansy','went']},to:'stall'},{when:{picked:['redmoon.tansy','told']},to:'tell'},{to:'quiet'}]},
    stall:{note:'Watch the button stall.',at:AT.buttonStall,talk:'miss.stall',next:'key'},
    tell:{note:'Go and tell Corvin who sells him his buttons.',at:'corvin',talk:'miss.tell',next:'key'},
    quiet:{note:'Go up to Corvin. Say nothing about her.',at:'corvin',talk:'miss.quiet',next:'key'},
    key:{note:'Talk to Tansy.',at:'tansy',talk:'miss.key',next:'joined'}
  },
  end:{
    joined:{memory:[
      {when:{picked:['redmoon.tansy','went']},text:'Tansy went up forty steps to her brother’s house. She was thirty-one years late for supper.'},
      {when:{picked:['redmoon.tansy','told']},text:'You told Corvin Hale who sells him his buttons. It wasn’t your secret. He took the soup down to her in the pot.'},
      {text:'Corvin Hale still doesn’t know who sells him his buttons. He sets two cups. So does she.'}],
      join:'thieves',reward:{gold:150,xp:500}}
  },
  trace:'went: the stall has a little sign, BACK AFTER SUPPER, and Corvin’s green door is propped open with a tin of buttons. told: a soup pot stands on the button stall. quiet: a second blue cup stands on the stall, beside hers.'
};
export const SCENES=[
  // ---- the button ----
  {id:'miss.button',lines:[
    {who:'tansy',text:'Excuse me, dear. Is this yours?'},
    {who:null,text:'A small woman behind a stall full of buttons is holding up one more. It matches the ones you’re wearing. All of them but one.'},
    {who:'tansy',text:'I’ve had it since you came off the boat. You were looking at the moon. Everybody looks at the moon.'}],
   choices:[
    {text:'Give it back.',to:'miss.button.back'},
    {text:'Keep it. I hadn’t noticed.',to:'miss.button.keep'},
    {text:'What else did you take?',to:'miss.button.else'},
    {text:'I have to go.',do:{stay:true}}]},
  {id:'miss.button.back',lines:[
    {who:'tansy',text:'Of course.'},
    {who:null,text:'You look down. It’s already back on. You didn’t feel that, either.'}],
   next:'miss.rule'},
  {id:'miss.button.keep',lines:[
    {who:'tansy',text:'No. You hadn’t.'},
    {who:null,text:'She drops it into a jar, looking very pleased with one of you.'}],
   next:'miss.rule'},
  {id:'miss.button.else',lines:[
    {who:'tansy',text:'Oh, I like you. Nothing. …Nothing you’ve missed.'}],
   next:'miss.rule'},
  {id:'miss.rule',lines:[
    {who:'tansy',text:'We’re called the Unmissed. We take things. If the owner misses it inside a week, it goes back, and we polish it first.'},
    {who:'tansy',text:'If they don’t, well. Then they didn’t really have it, did they? It was only in their house.'}],
   choices:[
    {text:'So you’re thieves.',to:'miss.thieves'},
    {text:'And you want me to try.',to:'miss.job'}]},
  {id:'miss.thieves',lines:[
    {who:'tansy',text:'In a city where nobody’s thrown out a spoon in a hundred years? I think of it as dusting.'}],
   next:'miss.job'},
  {id:'miss.job',lines:[
    {who:'tansy',text:'Upper Row, the green door. Corvin Hale. He’s kept everything he ever touched. Go in, take a look around, and bring me one thing he won’t miss.'}],
   choices:[
    {text:'And if he catches me?',to:'miss.job.caught'},
    {text:'One thing. All right.',to:'miss.job.go'},
    {text:'I’m not a thief.',do:{stay:true}}]},
  {id:'miss.job.caught',lines:[
    {who:'tansy',text:'He’ll give you tea. He’s awfully nice. It makes the work very hard.'}]},
  {id:'miss.job.go',lines:[
    {who:'tansy',text:'Don’t look for what he’s forgotten. He’ll tell you all about that. Look for what he doesn’t see himself doing.'}]},

  // ---- the house ----
  {id:'miss.house',lines:[
    {who:'corvin',text:'It’s open! It’s always open. If I shut it, it sticks. Are you here about the roof?'},
    {who:'corvin',text:'No? Then you’re company. Even better. Sit anywhere. Well. Not that chair.'},
    {who:null,text:'There’s a path through the room, about as wide as one man. The rest is things.'}],
   choices:[
    {text:'Look around.',to:'miss.room'}]},
  {id:'miss.room',lines:[
    {who:null,text:'He’s talking about the roof again. Nobody’s watching your hands.'}],
   choices:[
    {text:'Look at the silver clock.',to:'miss.look.clock'},
    {text:'Look at the red boots.',to:'miss.look.boots'},
    {text:'Look at the table.',to:'miss.look.table'},
    {text:'(Pocket something.)',to:'miss.take'}]},
  {id:'miss.look.clock',lines:[
    {who:null,text:'A little silver clock. Dust on the top, dust on the sides. The key beside it shines like new.'},
    {who:'corvin',text:'I wind her every night. She loses an hour a week. Still good, though! There’s nothing wrong with an hour.'}],
   next:'miss.room.again'},
  {id:'miss.look.boots',lines:[
    {who:null,text:'A child’s boots, red, by the door. Somebody polished them this morning.'},
    {who:'corvin',text:'My sister’s. Six years old, and there wasn’t a puddle she’d walk around. Still good. They’d fit somebody.'}],
   next:'miss.room.again'},
  {id:'miss.look.table',lines:[
    {who:null,text:'The table’s set for two. One blue cup has tea in it. The other is clean, and the wood under it is worn into a pale ring.'}],
   choices:[
    {text:'Who’s the second cup for?',to:'miss.late'},
    {text:'(Say nothing. Look at something else.)',to:'miss.room.again'}]},
  {id:'miss.late',lines:[
    {who:'corvin',text:'Hm? Did I put that out? …Well, look at that. It’s for my sister, I suppose. She’s late.'}],
   choices:[
    {text:'I’m so sorry.',to:'miss.late.sorry'},
    {text:'Late for what?',to:'miss.late.what'}]},
  {id:'miss.late.sorry',lines:[
    {who:'corvin',text:'So am I, the soup’s getting… oh! No, no. Not that kind of late. She went out one night and said she’d be back for supper.'},
    {who:'corvin',text:'That’s thirty-one years in the spring. If we had one.'}],
   next:'miss.room.again'},
  {id:'miss.late.what',lines:[
    {who:'corvin',text:'Supper. She went out one night and said she’d be back for it.'},
    {who:'corvin',text:'That’s thirty-one years in the spring. If we had one.'}],
   next:'miss.room.again'},
  {id:'miss.room.again',lines:[
    {who:null,text:'He turns around to straighten a pile of plates. He straightens it for a good long while.'}],
   choices:[
    {text:'Look at the silver clock.',to:'miss.look.clock'},
    {text:'Look at the red boots.',to:'miss.look.boots'},
    {text:'Look at the table.',to:'miss.look.table'},
    {text:'(Pocket something.)',to:'miss.take'}]},
  {id:'miss.take',lines:[
    {who:null,text:'One thing he won’t miss.'}],
   choices:[
    {text:'The silver clock.',do:{pick:['redmoon.took','clock']},to:'miss.take.clock'},
    {text:'The red boots.',do:{pick:['redmoon.took','boots']},to:'miss.take.boots'},
    {text:'The second cup.',do:{pick:['redmoon.took','cup']},to:'miss.take.cup'},
    {text:'Nothing. He’d miss all of it.',do:{pick:['redmoon.took','nothing']},to:'miss.take.nothing'}]},
  {id:'miss.take.clock',lines:[{who:null,text:'It ticks in your bag, all the way to the door. He says to come again, and to watch the third step.'}]},
  {id:'miss.take.boots',lines:[{who:null,text:'They weigh nothing at all. He says to come again, and to watch the third step.'}]},
  {id:'miss.take.cup',lines:[{who:null,text:'You take it out of its ring on the table. He’s looking straight at you, telling you about gutters. He doesn’t see it go.'}]},
  {id:'miss.take.nothing',lines:[{who:null,text:'He walks you to the door. “You didn’t take a cookie,” he says, and gives you one.'}]},

  // ---- the wrong thing ----
  {id:'miss.wrong',lines:[
    {who:'tansy',when:{picked:['redmoon.took','clock']},text:'His clock? He winds it every night. He’ll be standing there with the key in his hand by bedtime. That goes back.'},
    {who:'tansy',when:{picked:['redmoon.took','boots']},text:'No. Those go back. Right now, please, and in the same place. That isn’t the test.'},
    {who:null,when:{picked:['redmoon.took','boots']},text:'She says it very fast, and she hasn’t looked at them once.'},
    {who:'tansy',text:'You took something he looks at. What does he do with his hands while he’s talking? He never sees that. Look again.'}]},
  {id:'miss.again',lines:[
    {who:'corvin',text:'Back again! Good. You’re just in time.'},
    {who:null,text:'While he talks, his hands set the table. One spoon, two spoons. One blue cup, two blue cups. He never looks down.'}],
   choices:[
    {text:'Who’s that one for?',to:'miss.again.who'},
    {text:'(Put it back. Take the second cup.)',do:{pick:['redmoon.took','cup']},to:'miss.again.cup'},
    {text:'(Put it back. Take nothing.)',do:{pick:['redmoon.took','nothing']},to:'miss.take.nothing'}]},
  {id:'miss.again.who',lines:[
    {who:'corvin',text:'Did I do that? …My sister. She’s late for supper. She’s thirty-one years late for supper. I should stop putting it out.'},
    {who:null,text:'He doesn’t move it.'}],
   choices:[
    {text:'(Put it back. Take the second cup.)',do:{pick:['redmoon.took','cup']},to:'miss.again.cup'},
    {text:'(Put it back. Take nothing.)',do:{pick:['redmoon.took','nothing']},to:'miss.take.nothing'}]},
  {id:'miss.again.cup',lines:[{who:null,text:'You put the old thing back where it was, and slip the blue cup off the table. He doesn’t see it go.'}]},

  // ---- Tansy sees the cup, or hears about it ----
  {id:'miss.back',lines:[
    {who:null,when:{picked:['redmoon.took','cup']},text:'You put the blue cup down between the buttons. Tansy doesn’t touch it.'},
    {who:'tansy',when:{picked:['redmoon.took','cup']},text:'There were six of those. I broke two. …I mean, somebody will have. They come in sixes.'},
    {who:'tansy',when:{picked:['redmoon.took','nothing']},text:'Nothing? Nobody’s ever brought me nothing.'},
    {who:null,when:{picked:['redmoon.took','nothing']},text:'You tell her there’s a second cup on his table, and that he doesn’t know he puts it out. She sits down on a box of buttons.'}],
   choices:[
    {text:'You’re his sister.',to:'miss.sister'},
    {text:'You’re late for supper, Tansy.',to:'miss.sister'}]},
  {id:'miss.sister',lines:[
    {who:'tansy',text:'I was nineteen, and I took the silver spoons. I got forty steps down the hill. I was going to go back up as soon as I’d thought of something to say.'},
    {who:'tansy',text:'He buys his buttons here, dear. Every year, for the green coat. He looks at the buttons.'}],
   choices:[{text:'He still sets the table for you.',to:'miss.slippers'}]},
  {id:'miss.slippers',lines:[
    {who:null,text:'Up the hill, a door bangs. A man in slippers comes out onto the wet steps. “Excuse me! Has anyone seen a cup?”',when:{picked:['redmoon.took','cup']}},
    {who:'tansy',text:'That’s not a week. That’s not even a quarter of an hour.',when:{picked:['redmoon.took','cup']}},
    {who:'tansy',text:'…Every night? I thought he’d have stopped by the first winter.',when:{picked:['redmoon.took','nothing']}}],
   choices:[
    {text:'Then go up. I’ll watch the stall.',do:{pick:['redmoon.tansy','went']},to:'miss.went'},
    {text:'I won’t tell him. It’s yours to tell.',do:{pick:['redmoon.tansy','quiet']},to:'miss.hush'},
    {text:'He should know. I’m telling him.',do:{pick:['redmoon.tansy','told']},to:'miss.telling'}]},
  {id:'miss.went',lines:[
    {who:null,when:{picked:['redmoon.took','cup']},text:'She polishes the cup on her sleeve. Then she polishes it again. It was clean the first time.'},
    {who:null,when:{picked:['redmoon.took','nothing']},text:'She takes a flat old parcel out from under the stall. It clinks, like spoons.'},
    {who:'tansy',text:'If anyone wants the brass ones, they’re two for a copper.'},
    {who:null,text:'Forty steps isn’t far. You watch her do every one of them.'}]},
  {id:'miss.hush',lines:[
    {who:'tansy',text:'Thank you. …Go up anyway, would you? See that he’s got shoes on.'}]},
  {id:'miss.telling',lines:[
    {who:'tansy',text:'You will not. That’s mine. That’s the one thing in this whole city that is actually mine.'},
    {who:null,text:'You’re already on the steps.'}]},

  // ---- three ways up the hill ----
  {id:'miss.stall',lines:[
    {who:null,text:'You sell a brass button to a man who wanted a horn one. You sell a horn one to his wife.'},
    {who:null,text:'Up the hill, a green door shuts. It sticks. You can hear two people pushing at it from the inside, and then you can hear them laughing.'},
    {who:null,text:'It’s a long supper. When Tansy comes back down, she smells of soup, and she’s wearing somebody else’s scarf.'}]},
  {id:'miss.tell',lines:[
    {who:'corvin',text:'The button woman? At the market? But I’ve been going there for thirty years. She does a very good button.'},
    {who:null,text:'He sits down. Then he gets up and starts looking for his other shoe.'},
    {who:'corvin',text:'What do I say? I had something to say. I had it ready for years. …Did she look cold?'}]},
  {id:'miss.quiet',lines:[
    {who:null,when:{picked:['redmoon.took','cup']},text:'You tell him you found the cup on the steps. He sets it down in its pale ring, and turns the handle to face the empty chair.'},
    {who:null,when:{picked:['redmoon.took','nothing']},text:'He’s setting the table. He turns the handle of the second cup to face the empty chair.'},
    {who:'corvin',when:{picked:['redmoon.took','cup']},text:'I ran out in my slippers for that. In the wet. I don’t even like that cup.'},
    {who:'corvin',text:'You’ll stay for soup? There’s plenty. There’s always plenty.'}]},

  // ---- the key ----
  {id:'miss.key',lines:[
    {who:'tansy',when:{picked:['redmoon.tansy','went']},text:'He kept my boots. Did you see? He polishes them. I’m fifty years old.'},
    {who:'tansy',when:{picked:['redmoon.tansy','quiet']},text:'Did he have shoes on? …No. He never does. Thank you, dear.'},
    {who:'tansy',when:{picked:['redmoon.tansy','told']},text:'That was the worst thing anybody’s ever taken from me. He brought the soup down, the fool. In the pot. Through the whole market.'},
    {who:'tansy',when:{picked:['redmoon.took','cup']},text:'I sent you for the one thing he wouldn’t miss, and he missed it before the tea was cold. It’s the worst bit of thieving I ever saw.'},
    {who:'tansy',when:{picked:['redmoon.took','nothing']},text:'I sent you out to steal one thing, and you came back with nothing and a cookie. It’s the worst bit of thieving I ever saw.'}],
   choices:[
    {text:'So I failed.',to:'miss.key.yes'},
    {text:'You start me tomorrow, then?',to:'miss.key.yes'},
    {text:'I need a moment.',do:{stay:true}}]},
  {id:'miss.key.yes',lines:[
    {who:'tansy',text:'There’s a door behind my stall. It’s been there forty years, and nobody has ever noticed it. Don’t point it out. They’d only feel silly.'},
    {who:null,text:'She gives you a small brass key. You check your buttons. They’re all there. She looks a little offended that you checked.'}]}
];
export const CHOICES={
  'redmoon.took':{answers:['clock','boots','cup','nothing'],at:'miss.take'},
  'redmoon.tansy':{answers:['went','quiet','told'],at:'miss.slippers'}
};
