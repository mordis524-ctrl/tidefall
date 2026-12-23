// MAIN QUEST 8: THE WAY DOWN. No fight. Four hundred and twelve steps, and everyone whose story you touched happens to be standing around.
// Shapes: js/quests/rules.js. Every scene works for somebody who did nothing but the main story; the more he helped, the more is there.
// F / H = how main quest 7 ended. both(a, b) = two answers at once (`picked` can only stand once in a condition).
import {AT} from './places.js';
const p=(id,a)=>({picked:[id,a]}),q=(id,s='done')=>({quest:[id,s]}),both=(a,b)=>({...a,any:[b]}),no=(...w)=>({not:{any:w}});
const F=p('redmoon.moon','free'),H={not:F},DU='redmoon.dawnDuel',RO='redmoon.rooster',MI='redmoon.nobodyMissesIt',HA='redmoon.halfStep',SO='redmoon.loudestSong',OI='redmoon.ownLight',SE='redmoon.seventeen';
const next=(to,text='(Go on down.)')=>[{text,to}];
export const QUEST={
  id:'redmoon.wayDown',name:'The Way Down',giver:'crane',land:'redmoon',kind:'main',level:25,
  topic:'Goodbye',
  tale:'Four hundred and twelve steps. You know most of them by now.',
  needs:{quest:['redmoon.sayWhen','done']},
  steps:{
    start:{note:'Say goodbye to Ottavia Crane.',at:'crane',talk:'way.court',next:'gardens'},
    gardens:{note:'Walk down to the boat. Take your time.',at:AT.gardenWalk,talk:'way.gardens',next:'row'},
    row:{note:'Walk down to the boat. Take your time.',at:AT.rowWalk,talk:'way.row',next:'late'},
    late:{note:'The door of the Late Room is open.',at:'dill',talk:'way.late',next:'market'},
    market:{note:'Walk down to the boat. Somebody at the market is shouting your name.',at:AT.marketSquare,talk:'way.market',next:'line'},
    line:{note:'Linnet is standing on the brass line.',at:'linnet',talk:'way.line',next:'quay'},
    quay:{note:'The harbor. You’re nearly there.',at:AT.quayWalk,talk:'way.quay',next:'boat'},
    boat:{note:'Wendell is waiting.',at:'wendell',talk:'way.wendell',next:'home'}
  },
  end:{home:{memory:[
    {when:F,text:'You walked down four hundred and twelve steps, in the light. All the way up the hill, people were waving.'},
    {text:'You walked down four hundred and twelve steps, under the red moon. All the way up the hill, people were waving.'}],reward:{gold:300,xp:1200}}},
  trace:'Everybody stays where this walk left them. The red coat of the Bellwarden hangs on an iron hook beside the bell.'
};
export const SCENES=[
  {id:'way.court',lines:[
    {who:null,text:'Her hand is still a little bit curled, as if there were a rope in it.'},
    {who:'crane',text:'I don’t know what to do with it. It’s been fifty years. Do people just let them… hang there?'}],
   choices:[
    {text:'Try taking your coat off.',to:'way.coat'},
    {text:'Mostly, yes.',to:'way.coat'}]},
  {id:'way.coat',lines:[
    {who:null,text:'There’s an iron hook beside the door. She looks at it for some time. Then she unbuttons the red coat, and hangs it up.'},
    {who:'crane',text:'It’s COLD!'},
    {who:null,text:'She’s delighted.'},
    {who:'crane',text:'Go on. They’ll all be standing around down there, by accident. They’ll be so surprised to see you.'}]},

  // ---- the gardens ----
  {id:'way.gardens',lines:[
    {who:null,when:both(F,q(DU,'truth')),text:'It was dawn, so Hector Vane and Lucius Pym put on their best coats, and went out on the grass, and shook hands. It took four seconds. They’re already arguing about who won.'},
    {who:null,when:both(F,q(DU,'dreadful')),text:'Hector Vane and Lucius Pym stand face to face in their best coats. “It’s dawn,” says Hector. Pym looks at his sword for a while. “There’s something I should tell you,” he says, “about a gate.”'},
    {who:null,when:both(F,q(DU,'now')),text:'There’s nobody at the card table. There’s a note under the teapot: “Gone down to look at it from the harbor. BOTH of us. Your turn.”'},
    {who:null,when:both(H,q(DU)),text:'Two old men are playing cards. “No dawn today,” says Hector Vane. “What a shame,” says Lucius Pym, and deals.'},
    {who:null,when:no(q(DU)),text:'Two old men at a card table lift their hats to you. While one of them does it, the other one looks at his cards.'},
    {who:'ansel',when:both(F,q(RO,'stay')),text:'He won’t STOP! He’s been at it since it got light! I’ve told him we all saw it!'},
    {who:'ansel',when:both(F,q(RO,'island')),text:'Did you hear me? I lifted my chin! …Tell Prompt, would you? Tell him that I rushed it.'},
    {who:'ansel',when:both(H,q(RO)),text:'No sun, then. That’s all right. We’re not in a hurry. We’ve got a very good wall.'},
    {who:null,when:p('redmoon.coin','true'),text:'Fourteen ducks look up out of the warm fountain, and then they shut their eyes again.'},
    {who:null,when:no(p('redmoon.coin','true')),text:'There’s a piece of paper stuck to the edge of the big fountain. “Have a good trip,” it says. “Possible.”'}],
   choices:next('way.gardens2')},
  {id:'way.gardens2',lines:[
    {who:'constance',when:{member:'fighters'},text:'Look at you, on your feet! Sit down sometime. And if anybody helps you do it, you know what’s on the ceiling.'},
    {who:'seventeen',when:p(SE,'mend'),text:'Ah! It’s you! Wait. I wrote you down. “You’ve met. You liked them very much.” …So I do. How nice.'},
    {who:null,when:p(SE,'finish'),text:'In the window of the Mendery, a small brass drum turns over. It isn’t the hour. It plays anyway.'},
    {who:null,text:'All along the gardens, somebody has put out chairs. They’re facing the bay. You’ve never seen that here before, people sitting down, just to look at it.'}]},

  // ---- Upper Row ----
  {id:'way.row',lines:[
    {who:null,when:both(q(MI),p('redmoon.tansy','went')),text:'Corvin and Tansy wave from the green door, with a blue cup each. He’s telling her about the roof. You check your buttons. There’s one missing.'},
    {who:null,when:both(q(MI),p('redmoon.tansy','told')),text:'Corvin and Tansy are leaning on the green door. It’s stuck again. “I’ve forgiven you!” she shouts. “More or less! I’m keeping the button!” You check. There’s one missing.'},
    {who:null,when:both(q(MI),p('redmoon.tansy','quiet')),text:'Corvin Hale waves from his green door. Forty steps down the hill, the woman with the buttons waves, too. They’re each holding a blue cup. You’re the only one who can see them both.'},
    {who:null,when:no(q(MI)),text:'All along Upper Row, windows go up. People lean out on their elbows, and pretend they’re checking the weather.'},
    {who:'ambrose',when:q(HA,'thirteen'),text:'I’ve finished! Every plate! Four hundred and thirteen! To be exact, my thumb’s never going to be the same!'},
    {who:null,when:q(HA,'twelve'),text:'Ambrose Tally is on his chair, with his shoes off. He puts one bare foot down on a step. It’s warm. He looks at you, and it dawns on him, slowly. “Thirteen,” he says. “Oh, you rascal.”'},
    {who:'step',when:q(HA,'met'),text:'You can walk on me, if you like. For old times. You’ve gotten heavier. It’s the good kind.'},
    {who:null,when:p('redmoon.song','mina'),text:'“GOODBYE!” sings Mina, out of her window. Every other window on the street shuts.'},
    {who:null,when:p('redmoon.song','you'),text:'Basil is crossing the alley with flowers in his hand. He’s going to knock. It’s about nine steps. It’s taken him nine years.'},
    {who:null,when:p('redmoon.song','basil'),text:'In two windows, two lamps go up and down. Long, short, long. You have no idea what it means. It looks friendly.'},
    {who:'quill',text:'I finished it. The speech. It’s “What do you think?” That’s the whole thing. I’m going to go and give it to everybody.'}]},

  // ---- the Late Room ----
  {id:'way.late',lines:[
    {who:null,text:'The door of the Late Room is wide open. The bell has rung. Forty people are sitting on their benches, very straight, with their coats on.'},
    {who:'dill',text:'I’ve told them that they may go. I’ve told them twice. Nobody’s gone.'},
    {who:'dill',when:{member:'mages'},text:'YOU go. Show them how it’s done. Nine out of ten, by the way. I never give a ten. It makes people stop.'}],
   choices:[
    {text:'And what will you do, after?',to:'way.late.after'}]},
  {id:'way.late.after',lines:[
    {who:null,text:'She looks at the blackboard. “The one thing you must always remember is.” She picks up the chalk, and puts it down again.'},
    {who:'dill',text:'I’m still doing the homework.'}]},

  // ---- the market ----
  {id:'way.market',lines:[
    {who:'hazel',when:F,text:'HATS! I’ve sold all forty! I’ve sold the one I was WEARING! It’s so BRIGHT! What do you people DO about it?'},
    {who:'hazel',when:H,text:'There was something new in the drawer, in with the stones. It’s a button. A little white one. …Two coppers, and a button for luck. She’s been listening the whole time.'},
    {who:'fishman',when:F,text:'THERE’S A TIDE! IT CAME IN, AND THERE WERE FISH IN IT! BIG ONES! THEY GET DELIVERED!'},
    {who:'fishman',when:H,text:'TAKE A SQUID! IT’S FREE! …IT’S CHEAP! …No. It’s free. Come here.'},
    {who:null,when:p('redmoon.askedFish','yes'),text:'“HEY, NESTOR!” somebody yells across the square. He turns around with his whole face lit up. He does it every time.'}],
   choices:next('way.market2','(Bet Lowe is holding up a hand.)')},
  {id:'way.market2',lines:[
    {who:'bet',when:F,text:'I’ve put one out in the light. Only one. I’m going to sit here and watch it, and I don’t care if it takes all summer. …All SUMMER, {name}.'},
    {who:'bet',when:H,text:'She squeezed my hand, too. After everything I’ve said about her. …I was right about the rope, you know. I just wasn’t right about her.'},
    {who:null,text:'She looks through the whole crate, and gives you a lemon. It’s the best one. You can tell, because it takes her a moment to let go of it.'}]},

  // ---- the brass line ----
  {id:'way.line',lines:[
    {who:null,text:'Linnet is standing on the brass line. With both feet.'},
    {who:'linnet',text:'Look! LOOK! It’s just a LINE!'},
    {who:'linnet',when:F,text:'And it got light, and I didn’t DO it! All my lamps just looked silly! So I know now! What you do after! You go to BED!'},
    {who:'linnet',when:H,text:'And I got to the top, and the bottom ones were still lit! So I sat down. That’s IT! That’s what you do after! You sit DOWN!'}],
   choices:[
    {text:'(Stand on it with her.)',to:'way.line.stand'},
    {text:'(Scratch a mark on the wall, for this year.)',to:'way.line.scratch'}]},
  {id:'way.line.stand',lines:[
    {who:null,text:'It’s cold, and a little bit slippery. Nothing happens at all. You both stand there for a while, and enjoy it.'}],next:'way.line.bye'},
  {id:'way.line.scratch',lines:[
    {who:null,text:'There’s only room for one elbow. She holds your sleeve out of the way for you. It’s a good scratch.'}],next:'way.line.bye'},
  {id:'way.line.bye',lines:[
    {who:'linnet',text:'You still owe me three hundred and fifty-one steps with that ladder. So you’ll have to come back. I counted.'}]},

  // ---- the harbor ----
  {id:'way.quay',lines:[
    {who:'thole',when:F,text:'I’ve got a boat, and there’s a tide. My daughter thinks we should go and see where they all went. She says that she’s sitting in front.'},
    {who:'thole',when:H,text:'I rowed out this evening, and I said good evening to her, instead of good night. It turns out I had a lot to say.'},
    {who:null,when:q(OI,'truth'),text:'Two rowboats are tied up side by side. Bastian and Livia are in one of them, arguing about how much oil goes in a lamp.'},
    {who:null,when:both(F,q(OI,'miracle')),text:'“There goes my Tuesday,” says a woman in a yellow scarf. Her lamp went out to sea with the others. Bastian Reed is standing next to her. He isn’t looking at the bay.'},
    {who:null,when:both(H,q(OI,'miracle')),text:'One yellowish lamp has turned around with all the rest. A woman in a yellow scarf is leaning over it, and laughing, and trying to blow it out. Bastian Reed is holding the boat.'},
    {who:null,when:q(OI,'tired'),text:'Bastian Reed goes by with seven soup bowls to give back. He’s carrying them all at once. He’s whistling.'},
    {who:null,when:{member:'monsters'},text:'Forty-one monsters are standing in a row on the quay, with their hats in their hands, or on them. Nine tiny flags go up.'},
    {who:'oswin',when:{member:'monsters'},text:'Good evening. Or good morning! I’ve been practicing both.'}]},

  // ---- the boat ----
  {id:'way.wendell',lines:[
    {who:null,text:'The blue butterfly is sitting on the first lamp of the Steps. That’s as far as it’s coming.'},
    {who:'wendell',text:'There you are. Watch your step, it’s wet. …So. How did it go?'}],
   choices:[
    {text:'We let her go.',when:F,to:'way.wendell.free'},
    {text:'She’s staying. We asked her.',when:H,to:'way.wendell.hold'},
    {text:'Ask me tomorrow.',to:'way.wendell.later'}]},
  {id:'way.wendell.free',lines:[
    {who:'wendell',text:'Did you. …Well. Good for her.'},
    {who:null,text:'He looks up for a while. He seems to have forgotten about his line.'}],next:'way.home'},
  {id:'way.wendell.hold',lines:[
    {who:'wendell',text:'You asked her. …Huh. All that time, and nobody thought of that.'},
    {who:null,text:'He looks up for a while. He seems to have forgotten about his line.'}],next:'way.home'},
  {id:'way.wendell.later',lines:[
    {who:'wendell',text:'One of those, was it? All right. Sit down. I’ve got a blanket somewhere.'}],next:'way.home'},
  {id:'way.home',lines:[
    {who:null,text:'You look back once. All the way up the hill, people are waving. There are four hundred and twelve steps of them.'},
    {who:null,when:q(HA),text:'One of the steps is waving, too. It’s trying not to let anyone see.'}],
   choices:[
    {text:'(Wave back.)',to:'way.home.where'}]},
  {id:'way.home.where',lines:[{who:'wendell',text:'Where to?'}]}
];
export const CHOICES={};
