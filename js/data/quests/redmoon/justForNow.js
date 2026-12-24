// THE DUNGEON'S STORY: JUST FOR NOW. The checkroom under the market, and item number one.
// Shapes: js/quests/rules.js. Rooms and foes: js/data/dungeons/checkroom.js, checkroomFoes.js. The steps that only have a `when` wait for the dungeon (FACTS there).
// The turn is in the drawer. The door isn't opened by pulling.
import {AT} from './places.js';
const T='redmoon.ticket',you={picked:[T,'you']},self={picked:[T,'self']},free={picked:['redmoon.moon','free']};
const inside=(note,fact,next)=>({note,lead:AT.checkroom,when:{done:'redmoon.checkroom.'+fact},next});
export const QUEST={
  id:'redmoon.justForNow',name:'Just for Now',giver:'latch',land:'redmoon',kind:'side',level:24,
  topic:'About the checkroom',
  tale:'“ONE HERO. SLIGHTLY DAMP. JUST FOR NOW.”',
  needs:{quest:['redmoon.steps','done']},
  steps:{
    start:{note:'There’s a window in the market wall, one step above the brass line. It says CHECKROOM.',at:'latch',talk:'check.window',next:'small'},
    small:inside('You’ve been checked in. Get through Small Items. It’s all on the one rope.','small','heavy'),
    heavy:inside('Heavy Goods. Please don’t stand under the piano.','heavy','animals'),
    animals:{note:'There’s somebody in Live Animals who isn’t an animal.',at:'tibby',talk:'check.tibby',next:'longTerm'},
    longTerm:inside('Go through Long-Term. The Head Porter is in there, and he’s carrying a lot.','longTerm','drawer'),
    drawer:{note:'It’s a hallway full of drawers, from A to Z. Tibby said something about a ticket.',at:AT.checkDrawer,talk:'check.drawer',next:'door'},
    door:inside('Four ropes are pulling on the last door, and it won’t open.','letGo','hoist'),
    hoist:inside('Mr. Latch won’t let anything leave. That means you.','hoist','counter'),
    counter:{note:'It’s over. You’ve still got the ticket.',at:'latch',talk:'check.counter',next:[{when:you,to:'you'},{when:self,to:'self'},{to:'told'}]}
  },
  end:{
    you:{memory:'You had the ticket, so you picked her up. She knew you weren’t her mother. She said, “Okay. You’re late.”',reward:{gold:220,xp:1000}},
    self:{memory:'You gave Tibby the ticket. She went around to the front of the counter, and picked herself up.',reward:{gold:220,xp:1000}},
    told:{memory:'You gave the ticket back to Mr. Latch, and he told her himself. He’d been meaning to do it in the morning.',reward:{gold:220,xp:1000}}
  },
  trace:'All: the shutters of the checkroom are up, and the market is full of people carrying lamps, chairs and one bathtub UP the stairs. Tibby wears a small knitted hat. you: she sits on the lemon cart and tells Bet Lowe how to stack lemons. self: she’s behind the window, on a suitcase, with the stamp, and Mr. Latch is out front in a chair in the sun, or what passes for it. told: the two of them have a bench outside, and there’s a third place on it. On later visits to the dungeon the hoist runs by itself, because nobody can find the brake.'
};
export const SCENES=[
  {id:'check.window',lines:[
    {who:null,text:'It’s a small window in the market wall, with a very old man behind it. The sign says CHECKROOM. LEAVE IT WITH US. And under that, in smaller letters: JUST FOR NOW.'},
    {who:'latch',text:'Good evening. Are we checking in, or picking up?'}],
   choices:[
    {text:'What is this place?',to:'check.window.what'},
    {text:'Picking up.',to:'check.window.up'},
    {text:'Neither. Good evening.',do:{stay:true}}]},
  {id:'check.window.up',lines:[{who:'latch',text:'Oh! OH! Do you have your ticket? …No. No, that’s all right. That’s quite all right. You’re the first one who’s asked, that’s all.'}],next:'check.window.what'},
  {id:'check.window.what',lines:[
    {who:'latch',text:'The night of the flood, everybody was running up the stairs. Have you ever tried that with a wardrobe? So I said, “Leave it with me. Just for now. You can pick it up in the morning.”'},
    {who:'latch',when:free,text:'I heard there was some morning, the other day. About a minute of it. I pulled the shutters down. We weren’t ready.'},
    {who:'latch',when:{not:free},text:'So I’ve got nine thousand and four items. Nobody’s late. It just hasn’t been morning yet.'}],
   choices:[{text:'(Somebody’s moving around behind him.)',to:'check.window.voice'}]},
  {id:'check.window.voice',lines:[
    {who:null,text:'“Is it her?” somebody says, in back. It’s a child’s voice. “No, Tibby,” says the old man. He doesn’t turn around. “Not yet.”'}],
   choices:[
    {text:'Who’s that?',to:'check.window.one'},
    {text:'Can I go in back?',to:'check.window.rule'}]},
  {id:'check.window.one',lines:[{who:'latch',text:'Item number one. I really can’t discuss the items.'}],
   choices:[{text:'Then let me go in back.',to:'check.window.rule'}]},
  {id:'check.window.rule',lines:[{who:'latch',text:'I’m so sorry. Only things that’ve been checked can go in back. It isn’t my rule. Well, it is. But it’s a good one.'}],
   choices:[
    {text:'Then check me.',to:'check.window.tag'},
    {text:'I’ll think about it.',do:{stay:true}}]},
  {id:'check.window.tag',lines:[
    {who:null,text:'He thinks it over. He can’t find anything wrong with it. He fills out a tag, and ties it to your wrist with a very good knot. ONE HERO. SLIGHTLY DAMP. JUST FOR NOW.'},
    {who:'latch',text:'Mind your head in there. And please don’t unhook anything. It’s all on the one rope.'}]},

  {id:'check.tibby',lines:[
    {who:null,text:'There must be a hundred cages, and all the little doors are open. In front of each one there’s a bowl of fresh water. A girl of about six is going down the row with a can. She’s got a tag on her wrist, too.'},
    {who:'tibby',text:'They all got picked up. People ALWAYS come back for a dog. That’s Express, he’s a tortoise. He’s the only one in here who’s gotten any older.'}],
   choices:[
    {text:'What does your tag say?',to:'check.tibby.tag'},
    {text:'How long have you been here?',to:'check.tibby.long'}]},
  {id:'check.tibby.long',lines:[{who:'tibby',text:'About a minute. …It’s a LONG one.'}],next:'check.tibby.tag'},
  {id:'check.tibby.tag',lines:[
    {who:'tibby',text:'“ONE GIRL. NO HAT. JUST FOR A MINUTE.” I’m number ONE! Mama said it was too cold to go up without a hat. So she went back down to get it, and she said, “Hold still.” And I’m really good at it.'}],
   choices:[
    {text:'You could come with me.',to:'check.tibby.ticket'},
    {text:'(Don’t say anything.)',to:'check.tibby.ticket'}]},
  {id:'check.tibby.ticket',lines:[
    {who:'tibby',text:'You have to have the TICKET. Otherwise just anybody could walk off with me. …You’ve got a tag now. So you’ll be staying, too. Most of the others are chairs.'},
    {who:null,text:'She looks at your tag for a while. Then she pulls a piece of red rope out of her pocket.'},
    {who:'tibby',text:'Here. That’s my jump rope. It’s off the wall, so don’t tell. I’m up to four million, and I don’t think there’s a prize.'}]},

  {id:'check.drawer',lines:[
    {who:null,text:'The drawers go up to the ceiling, with a brass letter on every row. You stop at T. TABLECLOTHS. TEAPOTS. TEETH. And then one that sticks a little, as if it isn’t used to being opened. TICKETS.'}],
   choices:[{text:'(Open it.)',to:'check.drawer.open'}]},
  {id:'check.drawer.open',lines:[
    {who:null,text:'There’s a child’s hat in it, knitted, with flaps for the ears. There’s one ticket. NUMBER ONE. ONE GIRL.'},
    {who:null,text:'There’s a tag, of course. “TICKET, ONE. HAT, SMALL, ONE. Both wet. Found together on the stairs, three steps below the line, the same night.” It’s his handwriting. It’s very neat, up to the last word.'}],
   choices:[{text:'(Put them in your pocket.)',to:'check.drawer.pocket'}]},
  {id:'check.drawer.pocket',lines:[
    {who:null,text:'So he’s had it all along. He wrote it down, because that’s the rule. He filed it under T. Then he went back to his window, and somebody behind him said, “Is it her?”'}]},

  {id:'check.counter',lines:[
    {who:null,text:'All the ropes are hanging straight down, with nothing on them. Mr. Latch sits on the floor, with nine thousand things around him. He’s still holding one end of a rope. The other end isn’t tied to anything.'},
    {who:'latch',text:'You can’t go. You don’t have a ticket. Nobody does. I only said I’d look after it all. I only said…'},
    {who:null,text:'A wardrobe opens, and Tibby climbs out. She looks at the ropes, and at him, and at you.'},
    {who:'tibby',text:'Is it morning?'}],
   choices:[
    {text:'I’m here to pick up one girl, please.',do:{pick:[T,'you']},to:'check.do.you'},
    {text:'(Give the ticket to Tibby.)',do:{pick:[T,'self']},to:'check.do.self'},
    {text:'(Give it back to him. He knows what it says.)',do:{pick:[T,'told']},to:'check.do.told'}]},
  {id:'check.do.you',lines:[
    {who:null,text:'He takes the ticket, and reads both sides. He has to. It’s the rule. “One girl,” he says. “Yes. That’s in order.” He unties her tag, and it takes him four tries.'},
    {who:'tibby',text:'You’re not her.'}],
   choices:[{text:'No.',to:'check.do.you.hat'},{text:'(Hold out the hat.)',to:'check.do.you.hat'}]},
  {id:'check.do.you.hat',lines:[
    {who:null,text:'She looks at the hat for a long time. She turns it around, and finds the place where it’s been darned. She puts it on. It comes down over her ears.'},
    {who:'tibby',text:'…Okay. You’re late.'}],
   choices:[{text:'(Go up the stairs, the two of you.)',to:'check.last'}]},
  {id:'check.do.self',lines:[
    {who:null,text:'She turns it over. Then she walks all the way around to the front of the counter, where she’s never been. She has to stand on a suitcase.'},
    {who:'tibby',text:'I’d like to pick up one girl, please.'},
    {who:null,text:'His mouth moves. He gets up, and gets the book, and opens it. He doesn’t have to look for the line. It’s the first one.'},
    {who:'latch',text:'…Do you have your ticket, miss?'}],
   choices:[{text:'(She does.)',to:'check.do.self.stamp'}]},
  {id:'check.do.self.stamp',lines:[
    {who:'tibby',text:'Right HERE.'},
    {who:null,text:'He stamps it. He unties the tag from her wrist, and it takes him four tries. Then he gives her the hat. “Thank you for your patience,” he says.'}],
   choices:[{text:'(Hold the door for her.)',to:'check.last'}]},
  {id:'check.do.told',lines:[
    {who:'latch',text:'Somebody handed it in. That same night. It was lying on the stairs, and the hat was, too. I wrote it down. I thought, I won’t wake her. I’ll tell her in the morning.'},
    {who:null,text:'Tibby doesn’t say anything. She comes over, and sits down on the floor next to him. She holds the hat in her lap. It’s a while before anybody moves.'},
    {who:'tibby',text:'You should’ve said.'},
    {who:'latch',text:'Yes.'}],
   choices:[{text:'(Give them a minute.)',to:'check.do.told.out'}]},
  {id:'check.do.told.out',lines:[{who:'tibby',text:'You can still look after me. You’re good at it. But I want to go OUTSIDE. And I want to be in charge of the bell.'}],
   choices:[{text:'(Hold the door for them.)',to:'check.last'}]},
  {id:'check.last',lines:[
    {who:'latch',text:'Just a second. Your wrist. …“One hero, slightly damp. Just for now.” Well. I suppose that this is now.'},
    {who:null,text:'He unties it. Behind him, a tortoise is coming around the corner. He must have started out quite some time ago.'}]}
];
export const CHOICES={[T]:{answers:['you','self','told'],at:'check.counter'}};
