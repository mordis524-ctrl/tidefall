// MAIN QUEST 7: SAY WHEN. The knot wakes up. After it, two hands, one question, and the word nobody ever said.
// Shapes: js/quests/rules.js. THE HITCH: his fight is written out in docs/design/redmoon-stories.md ("The Hitch"). Until he has a body and a brain of
// his own, a stand-in foe carries his name. Neither ending is the good one, and nothing in the game may say so.
// FOR THE WORLD: picked redmoon.moon 'free' or 'hold' changes the moon, the bay, the street and the bell (table in the same document).
import {AT} from './places.js';
const M='redmoon.moon',free={picked:[M,'free']},down={picked:['redmoon.josiah','hold']},R='redmoon.rooster';
export const QUEST={
  id:'redmoon.sayWhen',name:'Say When',giver:'crane',land:'redmoon',kind:'main',level:25,
  topic:'I’m ready',
  tale:'Four thousand people on one street, and nobody’s pulling.',
  needs:{quest:['redmoon.supper','done']},
  steps:{
    start:{note:'Everybody is on the Steps. Ottavia Crane is waiting for you under the bell.',at:'crane',talk:'when.crane',next:'well'},
    well:{note:'Marl and Jo can’t get the knot undone. Go to the old well.',at:AT.shaft,talk:'when.well',next:'hitch'},
    hitch:{note:'The Hitch has come up out of the well.',at:AT.courtRing,
      fight:{foe:'basaltBrute',n:1,at:AT.courtRing,name:'The Hitch',boss:true,hp:8,until:'knee',body:'hitch'},next:'loop'},
    loop:{note:'There’s one loop left.',at:AT.courtRing,talk:'when.loop',next:'ask'},
    ask:{note:'You and Ottavia Crane are holding the end of the rope. Ask her.',at:'crane',talk:'when.ask',next:[{when:free,to:'free'},{to:'hold'}]},
    free:{note:'Somebody has to say it.',at:'crane',talk:'when.free',next:'boats'},
    boats:{note:'Look at the bay.',at:AT.courtView,talk:'when.boats',next:'bell'},
    hold:{note:'Everybody has brought something.',at:'crane',talk:'when.hold',next:'turned'},
    turned:{note:'Look at the bay.',at:AT.courtView,talk:'when.turned',next:'bell'},
    bell:{note:'There’s one more rope.',at:'crane',talk:'when.bell',next:[{when:free,to:'let_go'},{to:'held_on'}]}
  },
  end:{
    let_go:{memory:'Ottavia Crane said when. Four thousand people opened their hands, and the moon went home, and the lamps went with her.',reward:{gold:400,xp:1500}},
    held_on:{memory:'Four thousand people made a new rope, and Ottavia Crane tied it in a bow. Then she asked. The moon is staying. She can leave whenever she likes.',reward:{gold:400,xp:1500}}
  },
  trace:'let_go: a pale gold moon, no rope, a dark clear bay with a new lamp or two that leaves on each tide, dry steps above the brass line, Harbor Row ankle deep twice an hour. held_on: the red moon, a rope of every color in a big loose bow, the lamps all turned to face the city, wet steps. Both: the bell has its own rope back, and it rings.'
};
export const SCENES=[
  {id:'when.crane',lines:[
    {who:null,text:'The whole city is out on the Steps. It’s four thousand people, from the gate to the harbor, and nobody’s selling anything.'},
    {who:'crane',text:'It’s down to a few threads. Marl and Jo have been at that knot since the last bell. It won’t come undone. They say it moves when they aren’t looking.'},
    {who:'crane',text:'I’m not ready. I thought that one of us ought to say so.'}],
   choices:[
    {text:'Neither am I.',to:'when.crane.go'},
    {text:'Show me the knot.',to:'when.crane.go'},
    {text:'I have a few things to do first.',do:{stay:true}}]},
  {id:'when.crane.go',lines:[{who:'crane',text:'Good. Then let’s not be ready, and do it anyway. I’m told that’s how it’s usually done.'}]},

  // ---- the well ----
  {id:'when.well',lines:[
    {who:'marl',text:'I got one loop loose. And it looked at me.'},
    {who:'jo',text:'It doesn’t have eyes! It LOOKED at her!'},
    {who:'josiah',off:true,when:down,text:'Evening! Don’t be too hard on it! It’s only been doing what it was told, same as me!'},
    {who:null,text:'Something heaves in the well. A loop as thick as a tree comes up over the edge, and pats around on the stones, like somebody looking for their glasses.'}],
   choices:[
    {text:'(Draw your weapon.)',to:'when.well.up'},
    {text:'“You can let go now.”',to:'when.well.word'}]},
  {id:'when.well.word',lines:[
    {who:null,text:'It stops. It really does seem to think about that. But it was only ever taught one thing.'}],next:'when.well.up'},
  {id:'when.well.up',lines:[
    {who:null,text:'It pulls itself up out of the dark, loop after loop after loop. It’s been told to hold for a hundred years. It’s been practicing. And now it takes hold of the tower, and the ground, and Marl’s left boot, and you.'}]},

  {id:'when.loop',lines:[
    {who:null,text:'It lies across the whole court with all its ends out, breathing, if a knot can breathe. It’s let go of everything but one last loop. That one’s pulled so tight that it shines.'},
    {who:'marl',text:'That’s where it starts. …Oh, I’m an idiot. I told you it was tied with one hand. We’ve all been picking at it with two, and getting in our own way.'}],
   choices:[
    {text:'(Put one hand on the loop.)',to:'when.loop.two'}]},
  {id:'when.loop.two',lines:[
    {who:null,text:'It needs one more hand. Just one, from the other side. There’s a small silence, and then somebody kneels down across from you.'},
    {who:null,text:'Ottavia Crane still has her right hand on the rope. She puts her left hand on the loop. It’s the one that hasn’t held anything in fifty years.'}],
   choices:[
    {text:'(Together.)',to:'when.loop.open'}]},
  {id:'when.loop.open',lines:[
    {who:null,text:'It comes undone like a shoelace. It’s almost embarrassing.'},
    {who:null,text:'The big thing sighs. It goes out of all its loops at once, and then it’s only rope, a hundred years of it, lying there on the stones in the red light. Jo Tarrow gives it a pat. “You did fine,” she tells it.'}]},

  // ---- the question ----
  {id:'when.ask',lines:[
    {who:null,text:'Nothing is tied to anything now. You’re holding the end of the rope, and so is Ottavia Crane. Behind you, down every one of the steps, four thousand people have it in their hands. No one’s pulling.'},
    {who:null,text:'And it isn’t slipping. It just hangs there. She just hangs there.'},
    {who:'crane',text:'Ask her.'}],
   choices:[
    {text:'“What would you like?”',to:'when.ask.quiet'},
    {text:'“Does it hurt?”',to:'when.ask.quiet'},
    {text:'“I’m sorry it took so long.”',to:'when.ask.quiet'}]},
  {id:'when.ask.quiet',lines:[
    {who:null,text:'It doesn’t pull. It doesn’t squeeze. It lies in your hand the way another hand does, when somebody has put it there and left it.'},
    {who:null,text:'It takes you a while to understand. In a hundred years, nobody has ever asked. She doesn’t have an answer ready. She’d like to know what you think.'}],
   choices:[
    {text:'She’s leaving it up to us.',to:'when.ask.us'}]},
  {id:'when.ask.us',lines:[
    {who:'bet',text:'Then you say it. Whichever it is. We’ll do it right this time. All of us will.'},
    {who:'crane',text:'I’d like to say I agree with Bet Lowe. I’ve never said it before. It’s not as bad as I thought.'}],
   choices:[
    {text:'Let her go.',do:{pick:[M,'free']},to:'when.ask.free'},
    {text:'Hold on. But this time, do it right.',do:{pick:[M,'hold']},to:'when.ask.hold'}]},
  {id:'when.ask.free',lines:[{who:null,text:'Nobody cheers. All the way down the street, people move their feet a little farther apart, the way you do when something heavy is coming.'}]},
  {id:'when.ask.hold',lines:[{who:null,text:'Nobody cheers. One after another, they lay the rope down on the steps, gently, and they go home. You think that’s the end of it. And then they start to come back.'}]},

  // ---- let her go ----
  {id:'when.free',lines:[
    {who:'crane',text:'Slowly. The width of a hand. All together, when I say…'},
    {who:null,text:'She stops.'},
    {who:'crane',text:'Wh…'}],
   choices:[
    {text:'(Wait for her.)',to:'when.free.said'},
    {text:'(Take her other hand.)',to:'when.free.said'}]},
  {id:'when.free.said',lines:[
    {who:null,text:'It takes a long time. Nobody helps her with it. Four thousand people stand in the wet street, and let an old woman find a word.'},
    {who:'crane',text:'When.'}],
   choices:[
    {text:'(Open your hand.)',to:'when.free.open'}]},
  {id:'when.free.open',lines:[
    {who:null,text:'It goes from mouth to mouth, down the hill. “When.” “When.” “When.” You hear it get to the market. You hear it get to the harbor. And four thousand pairs of hands open, by the width of a hand.'},
    {who:null,when:down,text:'Down in the well, somebody who’s been holding his breath for a hundred years lets it out.'},
    {who:null,text:'The rope slides up through all those fingers, warm and red, a little and then a little more. The very end goes through Ottavia Crane’s. She keeps it one second longer than she has to. Only you see it.'}],
   choices:[
    {text:'(Look up.)',to:'when.free.moon'}]},
  {id:'when.free.moon',lines:[
    {who:null,text:'She doesn’t hurry. She goes up a little way, and stops, like somebody turning around in a doorway.'},
    {who:null,text:'And then she does turn around, all the way, and for the first time in a hundred years you can see the other side of her. It’s white. It’s white as milk.'}]},
  {id:'when.boats',lines:[
    {who:null,text:'Nobody’s looking at the water, so nobody sees it start. It’s a little girl who says it. “The boats are going.”'},
    {who:null,text:'Every lamp on the bay is moving. They don’t have to turn around. They’ve been pointing the right way for a hundred years.'},
    {who:'thole',text:'Good night, Ada.'},
    {who:null,text:'He’s got his daughter up on his shoulders, so that she can see. “She’s in FRONT!” says the girl.'}],
   choices:[
    {text:'(Watch them go.)',to:'when.boats.dawn'}]},
  {id:'when.boats.dawn',lines:[
    {who:null,text:'They go out past the breakwater in one long line. For a while you can’t tell anymore which ones are lamps and which ones are stars. And then, low down, at the edge of the sea, there’s a light that nobody lit.'},
    {who:null,text:'It isn’t gold. It’s pink. In all those books, nobody ever put that in.'},
    {who:null,text:'Four thousand people have never seen a sunrise. They don’t know what to do with their faces. Bet Lowe holds a lemon up to it, very carefully, as if she’s introducing them.'}],
   choices:[
    {text:'(Listen.)',to:'when.boats.crow'}]},
  {id:'when.boats.crow',lines:[
    {who:null,when:{picked:[R,'stay']},text:'On the garden wall, a rooster lifts his chin. He doesn’t rush it. It’s terrible. It cracks in the middle and falls down the stairs. It’s nine roosters’ worth, and all of it is his.'},
    {who:null,when:{picked:[R,'island']},text:'There’s no rooster on the garden wall. There’s only a man. He looks to the left, and he looks to the right. Then Ansel Coop lifts his chin, and shuts his eyes, and crows.'},
    {who:null,when:{not:{picked:[R]}},text:'Up in the gardens, a rooster clears his throat. He’s never done this before. You can tell.'},
    {who:null,text:'It lasts about a minute. Then the clouds come in, and it’s a gray, wet, ordinary morning. Everybody agrees that it’s the most beautiful thing they’ve ever seen.'}]},

  // ---- hold on ----
  {id:'when.hold',lines:[
    {who:null,text:'They’ve all brought something. Red yarn from Thrupp’s. Apron strings. A piece of net. Half a sash. Somebody’s good shoelace. They sit down on the steps, and start twisting it together.'},
    {who:null,when:{member:'monsters'},text:'Local 13 has brought something long and green. Nobody asks. It goes in.'},
    {who:null,text:'It takes them all night. It’s always all night.'},
    {who:'marl',text:'That’s not a strong rope.'}],
   choices:[
    {text:'(Look at Crane.)',to:'when.hold.bow'}]},
  {id:'when.hold.bow',lines:[
    {who:'crane',text:'No. It isn’t supposed to be.'},
    {who:null,text:'She ties it herself, with both hands. She ties it in a bow.'},
    {who:'marl',text:'Any child could undo that. SHE could undo that. She’d only have to pull.'},
    {who:'crane',text:'Yes.'}],
   choices:[
    {text:'You have to ask her.',to:'when.hold.ask'}]},
  {id:'when.hold.ask',lines:[
    {who:'crane',text:'You don’t have to stay. I want to say that first. …We’d like it if you did. If you’d like to.'},
    {who:null,text:'She says it out loud, in front of everybody she’s ever known. Her voice goes up at the end, like a girl’s.'},
    {who:null,text:'Nothing. The rope hangs there in its silly bow. The moon could go. All of you can see she could go.'}],
   choices:[
    {text:'(Wait.)',to:'when.hold.squeeze'}]},
  {id:'when.hold.squeeze',lines:[
    {who:null,text:'And then it squeezes. And it isn’t only your hand. All the way down the street, one after another, four thousand people say “Oh.”'},
    {who:null,text:'Ottavia Crane looks at her fingers. She’s nine years old. Nobody can tell her not to say it.'},
    {who:'crane',text:'There you are.'}],
   choices:[
    {text:'(Don’t say anything.)',to:'when.hold.when'}]},
  {id:'when.hold.when',lines:[
    {who:'crane',text:'And if you’ve ever had enough of us, then you say when.'},
    {who:null,when:down,text:'She goes over to the well by herself, with a cup in her hands. It’s the one marked J. CRANE. You hear a voice down there ask her if it’s morning. “No,” she says. “But the coffee’s ready.”'}]},
  {id:'when.turned',lines:[
    {who:null,text:'It’s a little girl who sees it first. “Papa,” she says. “They’re turning around.”'},
    {who:null,text:'Out on the bay, the lamps are moving. Nobody’s touching them. One boat turns, and the one beside it, and then hundreds, all in their own time, until every single light is facing the city.'},
    {who:'thole',text:'I didn’t… that wasn’t me. I didn’t turn her.'},
    {who:null,text:'“No,” says the girl. “She wanted to look.”'}],
   choices:[
    {text:'(Look back at them.)',to:'when.turned.wave'}]},
  {id:'when.turned.wave',lines:[
    {who:null,text:'Nobody knows who starts it. Somebody puts a hand up. Then the whole hill is waving, four thousand people, without a sound, at their mothers and their husbands and one parrot.'}]},

  // ---- the bell ----
  {id:'when.bell',lines:[
    {who:'crane',text:'There’s one more thing. We used the bell’s own rope, that night. The first piece of it was hers. She ought to have it back.'},
    {who:null,text:'Jo has put it up already. It hangs down from that enormous bell, a little short, a little faded, swinging.'}],
   choices:[
    {text:'You do it, Ottavia.',do:{pick:['redmoon.bell','crane']},to:'when.bell.ring'},
    {text:'Linnet should. She’s waited the longest.',do:{pick:['redmoon.bell','linnet']},to:'when.bell.ring'},
    {text:'(Pull it yourself.)',do:{pick:['redmoon.bell','you']},to:'when.bell.ring'}]},
  {id:'when.bell.ring',lines:[
    {who:null,when:{picked:['redmoon.bell','crane']},text:'She takes hold of it with both hands. She laughs. “It goes BOTH ways,” she says.'},
    {who:null,when:{picked:['redmoon.bell','linnet']},text:'Linnet comes in through the gate, one foot at a time, the way you’d walk into somebody’s bedroom. She spits in her hands, and jumps.'},
    {who:null,when:{picked:['redmoon.bell','you']},text:'You take hold of it. It’s the only rope in this city that’s ever wanted to be pulled.'},
    {who:null,text:'No one alive has ever heard it. It’s so LOUD. It goes through the floor, and the hill, and your teeth. Cats fall off things. Down at the harbor, a crab bangs a mug on a crate and calls for order.'},
    {who:null,text:'And in a room on Upper Row, forty people stop writing, and look up.'}]}
];
export const CHOICES={[M]:{answers:['free','hold'],at:'when.ask.us'},'redmoon.bell':{answers:['crane','linnet','you'],at:'when.bell'}};
