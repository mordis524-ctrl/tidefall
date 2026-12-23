// THE KINDLY DARK, 5: THE UNOPENED NOTE. The end of the guild's story. The oldest note they have. Everyone was too afraid of what it might ask for.
// Shapes: js/quests/rules.js. Needs main quest 7. It works for both endings.
import {AT} from './places.js';
const U='redmoon.unopened',F={picked:['redmoon.moon','free']},H={not:F},crane={picked:[U,'crane']},moon={picked:[U,'moon']};
export const QUEST={
  id:'redmoon.unopened',name:'The Unopened Note',giver:'lull',land:'redmoon',kind:'guild',guild:'dark',level:25,
  topic:'About the oldest one',
  tale:'It’s ice cold, and it’s a little bit red along the fold.',
  needs:{quest:['redmoon.space','done'],any:[{quest:['redmoon.sayWhen','done']}]},
  steps:{
    start:{note:'Lull wants you to come inside. All of them are there.',at:'lull',talk:'note.lull',next:'open'},
    open:{note:'Put your light out, and open the note.',at:AT.darkBench,talk:'note.open',next:[{when:crane,to:'crane'},{to:'rest'}]},
    crane:{note:'Take the note to Ottavia Crane.',at:'crane',talk:'note.crane',next:'rest'},
    rest:{note:'Go back to Lull.',at:'lull',talk:'note.rest',next:[{when:crane,to:'read_out'},{when:moon,to:'answered'},{to:'all_of_them'}]}
  },
  end:{
    read_out:{memory:'“Please ask.” It had been lying in a tray for ninety-seven years. You took it to the Bellwarden. She put it up where everyone can see it.',reward:{gold:200,xp:900}},
    answered:{memory:'“Please ask.” You wrote back that you were sorry it took so long. The answer was in your left pocket.',reward:{gold:200,xp:900}},
    all_of_them:{memory:'“Please ask.” Then the Kindly Dark got out every note that they’d ever been too scared to open, and read them all, with cake.',reward:{gold:200,xp:900}}
  },
  trace:'THE HALL. In every case the Snug can be seen now: the door behind the bench stays when your light is on, and there’s a line of candlelight under it. read_out: it has a window, the first it’s ever had, and it looks at the bell tower. answered: beside the door hangs a mailbox, black, with a small white stone on top. all_of_them: the door’s wide open, the armchairs have been carried out under the trees, and there are paper notes hanging in the branches like leaves.'
};
export const SCENES=[
  {id:'note.lull',lines:[
    {who:'lull',text:'There’s a tray at the back, where we put the ones we don’t want to'},
    {who:null,text:'“…open,” you say.'},
    {who:'lull',text:'This one’s from the first year. It just came. It was so cold that it burned somebody’s fingers. We knew who it was from. So we thought that we knew what it said.'}],
   choices:[
    {text:'What did you think it said?',to:'note.lull.end'},
    {text:'Not tonight.',do:{stay:true}}]},
  {id:'note.lull.end',lines:[
    {who:'lull',text:'“Please end me.” That’s what we do. That’s what they all ask for. And she’s so big. We’re only seven people and a'},
    {who:null,text:'“…cake,” you say. She almost smiles.'},
    {who:'lull',text:'We were frightened. So we wrote “busy” on it. For ninety-seven years.'}]},
  {id:'note.open',lines:[
    {who:null,text:'You put out your lamp. The door’s there. Inside, they’re sitting in a circle, in their soft black coats, holding on to their plates. Nobody’s eating.'},
    {who:null,text:'The note lies in the middle, on a saucer. There’s frost on the saucer. Lull gives you a small knife. Her hand isn’t steady, and you’ve never seen that before.'}],
   choices:[{text:'(Open it.)',to:'note.open.please'}]},
  {id:'note.open.please',lines:[
    {who:null,text:'It’s a very big hand, trying to write small. The letters are round, and careful, and a little crooked. There are only two words.'},
    {who:null,text:'“Please ask.”'}],
   choices:[{text:'(Pass it around.)',to:'note.open.around'}]},
  {id:'note.open.around',lines:[
    {who:null,text:'It goes from hand to hand. Somebody makes a small sound. Somebody puts down her fork, very carefully, as if it might wake something.'},
    {who:'lull',text:'She didn’t want to be ended. She only wanted somebody to… We could have. Any day. It was right HERE.'},
    {who:null,when:F,text:'Outside, far off, there’s a pale gold moon over the sea. Somebody did ask, in the end. It took a hundred years.'},
    {who:null,when:H,text:'Outside, the red moon hangs over the gardens in her silly bow. Somebody did ask, in the end. It took a hundred years.'}],
   choices:[
    {text:'(Take it to Ottavia Crane.)',do:{pick:[U,'crane']},to:'note.do.crane'},
    {text:'(Write back.)',do:{pick:[U,'moon']},to:'note.do.moon'},
    {text:'What else is in that tray?',do:{pick:[U,'all']},to:'note.do.all'}]},
  {id:'note.do.crane',lines:[{who:'lull',text:'She should have it. She was the one who’d have… Tell her that it was us. Tell her that we’re'},{who:null,text:'Nobody finishes that one. You all know what it is.'}]},
  {id:'note.do.moon',lines:[
    {who:null,text:'You ask for a pencil. All of them lean in. It takes an hour, and seven sheets of paper, and in the end it only says: “We’re sorry that we didn’t open it. How are you?”'},
    {who:null,text:'You fold it, and hold it in the flame of the last candle, and it goes up through the roof like a moth.'}]},
  {id:'note.do.all',lines:[
    {who:null,text:'It’s a big tray. She brings all of it. There’s one that ticks. There’s one that’s been nailed shut. Someone cuts more cake.'},
    {who:null,text:'“Please come. I’m the last cookie, and nobody will take me.” “Please come. I’m the thing that he was going to say.” “Please come, I’m only a draft, could somebody close the door?” They’ve got work for a year.'}]},
  {id:'note.crane',lines:[
    {who:null,text:'She reads it. It isn’t long.'},
    {who:'crane',text:'“Please ask.” …Ninety-seven years? In a TRAY?'},
    {who:null,text:'You wait for it. It doesn’t come. She folds the note along its old red fold.'},
    {who:'crane',text:'I had my hand on her for fifty years. I felt her squeeze it when I was nine. I didn’t ask, either. I just told her that it was only a rope.'}],
   choices:[{text:'(Stay for a while.)',to:'note.crane.wall'}]},
  {id:'note.crane.wall',lines:[{who:'crane',text:'It’s going on the wall. Next to the laws. No, OVER them. In a frame. And tell your friends in the dark to come up here sometime. By the front. I’d like to see who’s been closing all those doors so nicely.'}]},
  {id:'note.rest',lines:[
    {who:'lull',when:crane,text:'She wants us to come UP there? By the front? In the light? …What does one WEAR?'},
    {who:'lull',when:moon,text:'There’s something in your left'},
    {who:null,when:moon,text:'“…pocket.” It’s a small white stone, cold, and a little bright. There’s a scrap of paper around it. The hand’s still crooked, but it’s much less careful. “Better,” it says. “You?”'},
    {who:'lull',when:{not:{any:[crane,moon]}},text:'I closed the draft’s door. It said thank you. That’s all it ever wanted. We’d had it down as a'},
    {who:null,when:{not:{any:[crane,moon]}},text:'“…ghost,” you say. She’s laughing. She does that now. It still scares the birds.'},
    {who:null,text:'Your lamp’s lit. It takes you a moment to notice. Your lamp is lit, and behind the bench, as plain as anything, there’s a door.'}],
   choices:[{text:'You can see it with the light on.',to:'note.rest.end'}]},
  {id:'note.rest.end',lines:[{who:'lull',text:'Yes. We talked about it. We thought that if somebody needs us, they shouldn’t have to sit in the dark first, and'},{who:null,text:'She leaves it open. She looks at you. And you leave it open, too, and the two of you sit there, and eat your cake. There’s lemon in it.'}]}
];
export const CHOICES={[U]:{answers:['crane','moon','all'],at:'note.open.around'}};
