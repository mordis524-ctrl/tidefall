// GOOD AS NEW, 5: THE WRONG NOTE. The end of the guild's story. Pim hums it every night, and gets one note wrong. The new Seventeen has worked out the right one.
// Shapes: js/quests/rules.js. The turn: Mina knows how it really goes. It went wrong much earlier than Pim.
import {AT} from './places.js';
const W='redmoon.wrongNote',his={picked:[W,'pim']},girl={picked:[W,'girl']},both={picked:[W,'both']};
export const QUEST={
  id:'redmoon.theWrongNote',name:'The Wrong Note',giver:'seventeen',land:'redmoon',kind:'guild',guild:'keepers',level:25,
  topic:'“May I ask you something quietly?”',
  tale:'“I don’t want him to know that I know.”',
  needs:{quest:['redmoon.twelveMinutes','done']},
  steps:{
    start:{note:'Seventeen has closed the door of the Mendery, very softly. He wants to ask you something.',at:'seventeen',talk:'wrong.ask',next:'mina'},
    mina:{note:'Only one family ever sang that tune. Mina has a window on Upper Row. Bring your ears.',at:'mina',talk:'wrong.mina',next:'pim'},
    pim:{note:'Pim’s sitting outside the Mendery with an empty board.',at:'pim',talk:'wrong.pim',next:'night'},
    night:{note:'It’s late. It’s time for the tune.',at:'seventeen',talk:'wrong.night',next:[{when:his,to:'pims'},{when:girl,to:'girls'},{to:'both'}]}
  },
  end:{
    pims:{memory:'There never was a right note. Seventeen has kept Pim’s. He says that it’s got somebody in it.',reward:{gold:200,xp:900}},
    girls:{memory:'You gave Seventeen the note that a girl got wrong, long ago, with a wind-up key in her hand. He said, “Oh. That was LOUD.”',reward:{gold:200,xp:900}},
    both:{memory:'You played him the girl’s note and Pim’s, both at once. He said, “I’d like both, please.” Nobody had taught him that.',reward:{gold:200,xp:900}}
  },
  trace:'THE HALL. In every case, right inside the door of the Mendery, there’s a new shelf at eye level, with a painted board: LEAVE THESE AS THEY ARE. On it: a blue cup without a handle, one shoe, the wad of paper from the clock (or a red paint pot), a letter with one crossed-out word, and an empty place with a cushion. At night, somebody hums. pims: two voices, both off on the same note. girls: one deep voice, very loud at the end. both: two notes at once, near the end, and it’s the best part.'
};
export const SCENES=[
  {id:'wrong.ask',lines:[
    {who:'seventeen',text:'Every night the boy hums me a tune. He gets one note wrong, and it makes him sad. He thinks that I don’t notice.'},
    {who:'seventeen',text:'So I’ve been working on it. There’s a dent in me, where the old drum used to sit. I put a fingernail in it, and I turned. I believe that I’ve found out where the note should go.'}],
   choices:[
    {text:'That’s wonderful. Tell him!',to:'wrong.ask.afraid'},
    {text:'So what’s the question?',to:'wrong.ask.afraid'},
    {text:'Ask me tomorrow.',do:{stay:true}}]},
  {id:'wrong.ask.afraid',lines:[
    {who:'seventeen',text:'If I hum it right, he’ll look up. You know that look. For one moment he’ll think that the other fellow’s come back. And then he’ll see that it’s only me.'},
    {who:'seventeen',text:'I’d do it, if it’s the right one. I’d just like to be sure. Is there anybody left who’d know?'}]},
  {id:'wrong.mina',lines:[
    {who:'mina',text:'THE TUNE? OF COURSE I KNOW THE TUNE! IT’S OURS! My great-grandmother wound up a tin man with it!'}],
   choices:[
    {text:'(Hum the end of it, the way Pim does.)',to:'wrong.mina.face'},
    {text:'(Point at her, then at your ear.)',to:'wrong.mina.face'}]},
  {id:'wrong.mina.face',lines:[
    {who:null,text:'She puts two fingers on your throat, and closes her eyes. She makes you do it three times. She starts to shake. It takes you a moment to see that she’s laughing.'},
    {who:'mina',text:'NO, THAT’S WRONG! …BUT SO WAS HERS! She never got that note, not ONCE! It should go UP! She went down! She was SIX! She had to wind AND sing!'}],
   choices:[{text:'(So he learned it wrong.)',to:'wrong.mina.all'}]},
  {id:'wrong.mina.all',lines:[
    {who:'mina',text:'We ALL sing it wrong! My mother did, I do! If you got it right at our house, they’d ask who’d DIED!'},
    {who:null,text:'She sings you the end of it, the way a girl of six did it, with both hands on a key. A window closes. Then another one. You’ll never forget it. You’ve got no choice.'}]},
  {id:'wrong.pim',lines:[
    {who:'pim',text:'I still don’t know what to write on it. I’ve had “DON’T TOUCH.” I’ve had “ASK FIRST.” It’s a shelf, for the things that came in broken and shouldn’t be fixed. There are LOTS of them!'},
    {who:'pim',text:'…He hums it wrong, you know. Because of me. He had it right for a hundred and fifty years, and then I came along.'}],
   choices:[
    {text:'He never had it right.',to:'wrong.pim.six'},
    {text:'Come inside. It’s time.',to:'wrong.pim.in'}]},
  {id:'wrong.pim.six',lines:[
    {who:null,text:'You tell him about a girl of six, and a key as long as her arm. He’s got glue on his chin. He doesn’t say anything for about as long as he’s ever not said anything.'},
    {who:'pim',text:'So it was ALREADY broken? The whole TIME? And he LIKED it?'}],next:'wrong.pim.in'},
  {id:'wrong.pim.in',lines:[{who:null,text:'He picks up the board, and the brush. He stops, and looks at the board. Then he goes in very quickly, as if it might get away from him.'}]},
  {id:'wrong.night',lines:[
    {who:null,text:'The lamp’s low. Pim sits on the bench, and hums. It’s not a good voice. Seventeen listens with his whole head on one side. It’s coming up now. It’s the next one.'},
    {who:null,text:'Pim stops, right before it. He looks at you. There’s a tuning fork on the bench, and a tin whistle, and there’s you.'}],
   choices:[
    {text:'(Nod at Pim. His is the one.)',do:{pick:[W,'pim']},to:'wrong.do.pim'},
    {text:'(Give him the girl’s note.)',do:{pick:[W,'girl']},to:'wrong.do.girl'},
    {text:'(Play hers, while Pim hums his.)',do:{pick:[W,'both']},to:'wrong.do.both'}]},
  {id:'wrong.do.pim',lines:[
    {who:null,text:'Pim takes a breath, and gets it wrong. Seventeen gets it wrong along with him, half a beat later, very carefully.'},
    {who:'seventeen',text:'That’s the one. I tried some others. They’re quite nice. But this one’s got somebody in it.'}],
   choices:[{text:'(Let them get to the end.)',to:'wrong.last'}]},
  {id:'wrong.do.girl',lines:[
    {who:null,text:'You do it the way that you heard it. It’s flat, it’s much too loud, and you hold on to it for too long. Something falls off a shelf.'},
    {who:null,text:'The brass man has gone very still. His hand comes up to his own back, to the place where a key would go.'},
    {who:'seventeen',text:'Oh. …That was LOUD.'},
    {who:null,text:'Pim makes a sound. You never told either of them that. It’s what the other one said, the very first thing that he ever remembered.'}],
   choices:[{text:'(Let them get to the end.)',to:'wrong.last'}]},
  {id:'wrong.do.both',lines:[
    {who:null,text:'Hers goes down. His goes down, too, but not as far. By themselves, they’re both wrong. Together they lean on each other, and the whole room hums. The cups join in.'},
    {who:'seventeen',text:'I’d like both, please.'},
    {who:null,text:'Pim drops the brush. He used to say that. The other one. Whatever you asked him. Nobody ever wrote it down. It isn’t in the drawer.'},
    {who:'seventeen',text:'Did I say something?'}],
   choices:[{text:'(Let them get to the end.)',to:'wrong.last'}]},
  {id:'wrong.last',lines:[
    {who:null,text:'Later, there’s a new shelf by the door. The paint’s still wet: LEAVE THESE AS THEY ARE. There’s a cup on it, and a shoe, and a wad of paper with teeth marks. At the end he’s left some room.'},
    {who:'pim',text:'That’s not for a THING. That’s for if somebody comes in, and they only want to sit there for a while. I put a cushion.'}]}
];
export const CHOICES={[W]:{answers:['pim','girl','both'],at:'wrong.night'}};
