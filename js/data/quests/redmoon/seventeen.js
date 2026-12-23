// SEVENTEEN: the quest where you choose between the Kindly Dark and Good as New. Both want the same old brass man.
// Shapes: js/quests/rules.js. It counts for the guild you end up in. (Wish for the engine: an ending may name its own `guild`; until then the
// Kindly Dark misses one finished quest in its count.) No third way: people ask, and the game answers them kindly.
import {AT} from './places.js';
const S='redmoon.seventeen',mend={picked:[S,'mend']},finish={picked:[S,'finish']},N='redmoon.note17';
export const QUEST={
  id:'redmoon.seventeenQuest',name:'Seventeen',giver:'pim',land:'redmoon',kind:'guild',guild:'keepers',level:22,
  topic:'About Seventeen',
  tale:'One old piece left in him, and two notes about it.',
  needs:{quest:['redmoon.loudestSong','done'],any:[{quest:['redmoon.handleHead','done']}]},
  steps:{
    start:{note:'Pim Tacker is holding a box the way you’d hold an egg.',at:'pim',talk:'svt.pim',next:'lull'},
    lull:{note:'There’s a second note, in your left pocket. Lull is on her bench.',at:'lull',talk:'svt.lull',next:'ask'},
    ask:{note:'Talk to Seventeen himself.',at:'seventeen',talk:'svt.ask',next:'bench'},
    bench:{note:'Pim has lit the lamp in the Mendery. They’re all waiting for you.',at:AT.mendery,talk:'svt.bench',next:[{when:mend,to:'pimlast'},{to:'lulllast'}]},
    pimlast:{note:'Go and see how they’re doing. Talk to Pim.',at:'pim',talk:'svt.pimlast',next:'mend'},
    lulllast:{note:'There’s one more slice of cake. Find Lull.',at:'lull',talk:'svt.lulllast',next:'finish'}
  },
  end:{
    mend:{memory:[
      {when:{picked:[N,'pim']},text:'You changed the last old piece in Seventeen. He’s well, and he’s new. The note says to ask Pim to hum it.'},
      {when:{picked:[N,'kind']},text:'You changed the last old piece in Seventeen. He’s well, and he’s new. The note says that he was kind.'},
      {text:'You changed the last old piece in Seventeen. He’s well, and he’s new. The note says he had a tune, and that he liked it.'}],join:'keepers',reward:{gold:170,xp:650}},
    finish:{memory:'You let the tune finish. Seventeen sits in the window of the Mendery, and every hour he plays it, all the way to the end.',join:'dark',reward:{gold:170,xp:650}}
  },
  trace:'mend: Seventeen walks around the Mendery with two hands that match, and hums a tune with one wrong note. The dark door behind the bench never shows, but once a year there’s cake under your pillow. finish: he sits in the window, one hand raised as if somebody has just come in, and plays on the hour. When your own light is out, there’s a door behind Lull’s bench.'
};
export const SCENES=[
  {id:'svt.pim',lines:[
    {who:'pim',text:'He’s slowed down. He does everything, and then he does it a bit later. He said good evening to me this morning. This evening! You know what I mean!'},
    {who:null,text:'Pim’s sleeves are clean. He isn’t glued to anything. It’s the most worrying thing you’ve ever seen.'}],
   choices:[
    {text:'What’s in the box?',to:'svt.pim.box'},
    {text:'I can’t help right now.',do:{stay:true}}]},
  {id:'svt.pim.box',lines:[
    {who:'pim',text:'A music drum. The old one’s worn flat, and everything in him turns on it. It’s the last piece he was built with. I can change it tonight. He’d be good for another hundred years!'}],
   choices:[
    {text:'So what’s wrong with that?',to:'svt.pim.wrong'}]},
  {id:'svt.pim.wrong',lines:[
    {who:'pim',text:'He won’t know the tune. Or whoever taught it to him. Or… I don’t know what else is in there. Nobody does. I need somebody with steady hands.'},
    {who:null,text:'Something crackles in your left pocket.'}],
   choices:[
    {text:'(Read it.)',to:'svt.note'}]},
  {id:'svt.note',lines:[
    {who:null,text:'“They want to change the last old piece in him. Please come before they do. I’m nearly at the end, and I would so like to get there. Yours, the Tune.”'}]},

  {id:'svt.lull',lines:[
    {who:'lull',text:'He has until the end of the winter, the way he is. He’ll go a little slower, and a little slower, humming, and then he’ll'}],
   choices:[
    {text:'“…stop.”',to:'svt.lull.stop'},
    {text:'(Don’t say it.)',to:'svt.lull.dont'}]},
  {id:'svt.lull.stop',lines:[{who:'lull',text:'Get to the end, I was going to say. But yes. That, too.'}],next:'svt.lull.hands'},
  {id:'svt.lull.dont',lines:[{who:'lull',text:'No. I don’t like to say that one, either.'}],next:'svt.lull.hands'},
  {id:'svt.lull.hands',lines:[
    {who:'lull',text:'The boy will tell you he’d live. He’s right. I won’t tell you anything. Only, ask to see his drawer, before you make up your'}],
   choices:[
    {text:'“…mind.”',to:'svt.lull.cake'},
    {text:'What drawer?',to:'svt.lull.cake'}]},
  {id:'svt.lull.cake',lines:[{who:null,text:'She’s cutting a cake into slices. You count four plates.'}]},

  // ---- the drawer ----
  {id:'svt.ask',lines:[
    {who:null,text:'He’s winding himself, by the window. His head turns to you. A little later, so do his eyes.'},
    {who:'seventeen',text:'Ah. They’ve each sent you one, haven’t they? I’d like both, please.'}],
   choices:[
    {text:'What do YOU want, Seventeen?',to:'svt.ask.want'},
    {text:'Can I see your drawer?',to:'svt.drawer'}]},
  {id:'svt.ask.want',lines:[
    {who:'seventeen',text:'To keep my tune. And to be here on the day that boy finds out how little glue you really need. It looks like it’s one or the other. I’ve never been good at those.'}],
   choices:[
    {text:'Can I see your drawer?',to:'svt.drawer'}]},
  {id:'svt.drawer',lines:[
    {who:null,text:'It’s full of little folded papers. The handwriting is different on every one. They’re all signed the same way: “Yours, me.”'},
    {who:'seventeen',text:'Whenever they change a piece, something goes along with it. So the night before, I write it down for the next fellow.'}],
   choices:[
    {text:'(Read one.)',to:'svt.dog'}]},
  {id:'svt.dog',lines:[
    {who:null,text:'“You had a dog. You liked it.”'},
    {who:null,text:'“You don’t care for pears. Trust me on this.”'}],
   choices:[
    {text:'(Read one more.)',to:'svt.ruth'},
    {text:'(Close the drawer.)',to:'svt.next'}]},
  {id:'svt.ruth',lines:[
    {who:null,text:'“The woman at the bakery is called Ruth. You’ve been in love with her for years. She’s married, and very happy, so don’t mention it.”'},
    {who:'seventeen',text:'I went on buying my bread there for the rest of her life. Lovely woman. I could never think why I walked so far for it.'}],
   next:'svt.next'},
  {id:'svt.next',lines:[
    {who:'seventeen',text:'I’ve been trying to write the next one for a week. “You had a tune.” And then what? You can’t write down a tune. It just says that you had one.'}],
   choices:[
    {text:'Who taught it to you?',to:'svt.girl'}]},
  {id:'svt.girl',lines:[
    {who:'seventeen',text:'A girl with a wind-up key. It’s the first thing I ever heard. It was VERY loud.'},
    {who:'seventeen',when:{picked:['redmoon.song','mina']},text:'Her great-granddaughter sang the end of it out of a window the other night. The same voice! I had to sit down. I thought somebody was winding me.'},
    {who:'seventeen',text:'Go in and see the boy, now. Don’t let him hold the lamp by himself.'}]},

  // ---- the bench ----
  {id:'svt.bench',lines:[
    {who:null,text:'Pim’s holding the lamp. He’s shaking, so the light is, too. Lull sits in the corner, with a cake on her knees. Nobody has asked her to leave.'},
    {who:null,text:'Seventeen opens a little door in his own chest, politely, like somebody letting a guest go in first. The drum is turning. Half of the pins are gone. It’s still playing.'},
    {who:'seventeen',text:'Whichever you like. I mean it. I only wanted it to be somebody who’d read the drawer.'}],
   choices:[
    {text:'Change the drum.',do:{pick:[S,'mend']},to:'svt.write'},
    {text:'Let the tune finish.',do:{pick:[S,'finish']},to:'svt.finish'},
    {text:'There must be a way to do both.',to:'svt.both'}]},
  {id:'svt.both',lines:[
    {who:'pim',text:'I tried. I’ve been trying for three weeks. I copied every pin that’s still in there. But I can’t copy the ones that are gone.'},
    {who:'seventeen',text:'It was a very good thing to ask for. I always think so.'}],
   choices:[
    {text:'Change the drum.',do:{pick:[S,'mend']},to:'svt.write'},
    {text:'Let the tune finish.',do:{pick:[S,'finish']},to:'svt.finish'}]},

  // ---- change it ----
  {id:'svt.write',lines:[
    {who:'seventeen',text:'Then I need a pencil. …You write it. You’ve met me. What should he know?'}],
   choices:[
    {text:'“You had a tune. You liked it.”',do:{pick:[N,'tune']},to:'svt.change'},
    {text:'“Ask Pim to hum it for you.”',do:{pick:[N,'pim']},to:'svt.change'},
    {text:'“You were kind. Keep doing that.”',do:{pick:[N,'kind']},to:'svt.change'}]},
  {id:'svt.change',lines:[
    {who:null,text:'He folds it, and signs it. You lift out the old drum, and the humming stops in the middle. You’d never noticed how much of the room it was.'},
    {who:null,text:'The new one goes in with a click. For a while, nothing. Then he opens his eyes. Both at the same time.'},
    {who:'seventeen',text:'Good evening! I don’t think we’ve met.'}],
   choices:[
    {text:'(Give him the note.)',to:'svt.change.note'}]},
  {id:'svt.change.note',lines:[
    {who:null,text:'Pim has put down the lamp, and he’s hugging as much of him as he can reach. The brass man pats him on the back with the copper hand. He’s a little puzzled, and very gentle about it.'},
    {who:'seventeen',when:{picked:[N,'tune']},text:'“You had a tune. You liked it.” Did I? How nice for me. …Is this young man all right?'},
    {who:'seventeen',when:{picked:[N,'pim']},text:'“Ask Pim to hum it for you.” Which one of you is Pim? …Ah. I see. Whenever you’re ready, then. There’s no hurry.'},
    {who:'seventeen',when:{picked:[N,'kind']},text:'“You were kind. Keep doing that.” Well, that doesn’t sound hard. There, there. Is this young man all right?'}]},
  {id:'svt.pimlast',lines:[
    {who:'pim',text:'He asked me what my name was. He said, “That’s a good one, I’ll hang on to that.” He put it in the drawer.'},
    {who:'pim',text:'I hum it to him every night. I always get one note wrong, right near the end. I can hear that it’s wrong, and I can’t find the right one.'},
    {who:null,text:'Inside, somebody is humming. He gets to the end, and he gets the same note wrong.'}],
   choices:[
    {text:'(Listen for a while.)',to:'svt.pimlast.thimble'}]},
  {id:'svt.pimlast.thimble',lines:[
    {who:'pim',text:'Here. It’s a thimble. It means you’re one of us, and it means you’ve got nine fingers left to hold things with. Mornings, we do cups. I mean evenings. He’s got ME saying it now.'},
    {who:null,text:'On the windowsill, there’s a slice of cake, on a plate. There isn’t any note.'}]},

  // ---- let it finish ----
  {id:'svt.finish',lines:[
    {who:null,text:'You close the little door. That’s all you do. It turns out to be about the hardest thing your hands have ever done.'},
    {who:'seventeen',text:'Thank you. …Pim. Less glue.'},
    {who:'pim',text:'There’s no such thing as…'},
    {who:null,text:'He can’t get to the end of it. Lull gets up, and hands him a plate.'}],
   choices:[
    {text:'(Stay for cake.)',to:'svt.winter'}]},
  {id:'svt.winter',lines:[
    {who:null,text:'It takes the rest of the winter. You’re there for a lot of it. He mends eleven kites. He tells Pim the same joke four times, a little slower each time, and it gets better.'},
    {who:null,text:'One evening he hums it all the way through, and he doesn’t start again. He’s sitting in the window, with one hand up, as if somebody he likes has just walked in.'}]},
  {id:'svt.lulllast',lines:[
    {who:null,text:'The lamp in your hand goes out by itself. In the dark behind the bench, there’s a door. It’s been there the whole time.'},
    {who:'lull',text:'You can only see it when you’ve put your own light'}],
   choices:[
    {text:'“…out.”',to:'svt.lulllast.in'}]},
  {id:'svt.lulllast.in',lines:[
    {who:'lull',text:'There are armchairs. Nobody in there will ask you if you’re all right. The boy’s been coming on Thursdays. He doesn’t say much. He’s fixed the'},
    {who:null,text:'“…chairs,” you say. From inside, very faintly, there’s a smell of vanilla, and glue.'},
    {who:'lull',text:'Come'}],
   choices:[
    {text:'“…in.”',to:'svt.lulllast.end'}]},
  {id:'svt.lulllast.end',lines:[{who:null,text:'Behind you, across the gardens, a small brass drum turns over once, and plays the hour.'}]}
];
export const CHOICES={[S]:{answers:['mend','finish'],at:'svt.bench'},[N]:{answers:['tune','pim','kind'],at:'svt.write'}};
