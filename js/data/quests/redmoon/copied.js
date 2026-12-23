// THE EVENING CLASS: COPIED FROM THE BOARD. A spell with a spelling mistake has been holding something up for a hundred years.
// Shapes: js/quests/rules.js.
import {AT} from './places.js';
const R='redmoon.rook',wrong={picked:[R,'wrong']},right={picked:[R,'right']};
export const QUEST={
  id:'redmoon.copied',name:'Copied from the Board',giver:'dill',land:'redmoon',kind:'guild',guild:'mages',level:21,
  topic:'About the ceiling',
  tale:'HOLD UP THE ROOK.',
  needs:{member:'mages'},
  steps:{
    start:{note:'Plaster is falling on the Evening Class. Nobody’s allowed to look up.',at:'dill',talk:'rook.dill',next:'clem'},
    clem:{note:'Clementine has corrected something, and wishes that she hadn’t.',at:'clementine',talk:'rook.clem',next:'beam'},
    beam:{note:'Look up at the main beam.',at:'rook',talk:'rook.beam',next:'end'},
    end:{note:'Tell Professor Dill.',at:'dill',talk:'rook.end',next:[{when:wrong,to:'wrong'},{when:right,to:'right'},{to:'asked'}]}
  },
  end:{
    wrong:{memory:'You put the mistake back. The Late Room is held up by one very old bird again, and by four generations of bad spelling.',reward:{gold:120,xp:500}},
    right:{memory:'You let the rook go. The Evening Class held up the roof with their hands until the right spell had learned how.',reward:{gold:120,xp:500}},
    asked:{memory:'You asked the rook. He kept the job, but he has Wednesdays off now, and a cushion.',reward:{gold:120,xp:500}}
  },
  trace:'wrong: the beam says ROOK, in fresh gold paint, and a bird sits under the roof with his eyes shut. right: the beam says ROOF, and a black feather is pinned beside the blackboard. asked: a cushion on the beam, and a sign for Wednesdays: PLEASE HELP HOLD.'
};
export const SCENES=[
  {id:'rook.dill',lines:[
    {who:null,text:'A piece of plaster comes down on the second bench. Forty people pretend that it didn’t.'},
    {who:'dill',text:'Nobody is to look up. If you look up, it’ll know that we know. …It’s been doing this since Clementine improved something.'}],
   choices:[
    {text:'Improved what?',to:'rook.dill.what'},
    {text:'(Take your slate and stand in the doorway.)',do:{stay:true}}]},
  {id:'rook.dill.what',lines:[{who:'dill',text:'Ask her. She’s thirteen, and she’s right about everything. It’s a terrible thing to be. I had it myself.'}]},
  {id:'rook.clem',lines:[
    {who:'clementine',text:'It’s not my fault! It was spelled WRONG! Everybody just copied it from the ones before, and THEY copied it, and nobody ever READ it!'},
    {who:null,text:'She points up at the big beam. There’s a spell carved into it, very old, traced over in gold by a lot of different hands. HOLD UP THE ROO. After that there’s fresh paint, and a nice, neat F.'}],
   choices:[
    {text:'What did it say before?',to:'rook.clem.k'}]},
  {id:'rook.clem.k',lines:[
    {who:'clementine',text:'It said ROOK! “Hold up the ROOK!” It’s been like that for a hundred years! That doesn’t even mean anything!'},
    {who:null,text:'The room creaks. High up, on the end of the beam, something black opens one eye.'}]},

  {id:'rook.beam',lines:[
    {who:null,text:'It’s a bird. It’s about as old as a bird can get. It’s jammed in between the beam and the ceiling, with its feet on the one and its head against the other, and it’s shaking all over.'},
    {who:'rook',text:'Who took it OFF? I had it! I had it just RIGHT! And all of a sudden, there’s nothing holding me up, and I’m holding up THIS!'}],
   choices:[
    {text:'You’ve been holding up the roof?',to:'rook.beam.roof'}]},
  {id:'rook.beam.roof',lines:[
    {who:'rook',text:'The spell holds ME up. The roof’s on my head. That’s how it WORKS. I flew in out of the rain, the night of the flood, and some little fellow with bad handwriting put me to work.'},
    {who:'rook',text:'And now it says ROOF. Well, that spell’s about a week old! It couldn’t hold up a HAT!'}],
   choices:[
    {text:'(Paint the K back.)',do:{pick:[R,'wrong']},to:'rook.do.wrong'},
    {text:'(Leave the F. Tell him he can go.)',do:{pick:[R,'right']},to:'rook.do.right'},
    {text:'What would you like?',do:{pick:[R,'asked']},to:'rook.do.asked'}]},
  {id:'rook.do.wrong',lines:[
    {who:null,text:'You turn the F into a K. It takes two strokes. The old bird goes “Ahh,” and settles, and the whole room settles with him.'},
    {who:'rook',text:'THERE. Leave it ALONE. You think it’s wrong, because you can read. It’s not wrong. It’s MINE.'}]},
  {id:'rook.do.right',lines:[
    {who:'rook',text:'Go? Go WHERE? …Is it still raining?'},
    {who:null,text:'You tell him no. He takes his head away from the ceiling. The roof comes down by a hand. Forty people get up on the benches without being told, and put their arms up, and hold it.'},
    {who:null,text:'They stand like that all through the evening, with the new spell glowing over them, fainter, and brighter, and fainter, like something learning to walk.'}]},
  {id:'rook.do.asked',lines:[
    {who:'rook',text:'What would I LIKE?'},
    {who:null,text:'Nobody’s asked him that since he was an ordinary bird. It takes him a moment.'},
    {who:'rook',text:'I like the job. I’m GOOD at it. I’d like a cushion. And I’d like Wednesdays.'}]},
  {id:'rook.end',lines:[
    {who:'dill',when:wrong,text:'So it was a mistake, and the mistake works. I’ve been teaching for a hundred years, and I’ve never been so annoyed.'},
    {who:'clementine',when:wrong,text:'I’m going to write “ROOK” on everything I own.'},
    {who:'dill',when:right,text:'My arms hurt. Everybody’s arms hurt. No one’s sat like that, next to each other, talking, since… well. We never have. Ten minutes ago the oldest boy told a joke.'},
    {who:null,when:right,text:'There’s a black feather on her desk. She doesn’t say where it came from. Outside, somebody old and rusty is flying in circles and shouting about how BIG it all is.'},
    {who:'dill',when:{not:{any:[wrong,right]}},text:'Wednesdays. On Wednesdays, we’ll hold it up ourselves. In shifts. Otto’s made a list, and he’s left himself off it.'},
    {who:'clementine',when:{not:{any:[wrong,right]}},text:'I could have just ASKED him. It never crossed my mind. I was so busy being right.'}]}
];
export const CHOICES={[R]:{answers:['wrong','right','asked'],at:'rook.beam.roof'}};
