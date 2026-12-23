// THE EVENING CLASS, 5: CLASS DISMISSED. The end of the guild's story: the other half of the sentence on the board.
// Shapes: js/quests/rules.js. Needs main quest 7, because the bell has to have rung. The clue has hung beside the door since the first scene: the coats.
import {AT} from './places.js';
const D='redmoon.dismissed',said={picked:[D,'said']},each={picked:[D,'each']};
export const QUEST={
  id:'redmoon.classDismissed',name:'Class Dismissed',giver:'dill',land:'redmoon',kind:'guild',guild:'mages',level:25,
  topic:'About the board',
  tale:'“The one thing you must always remember is”',
  needs:{quest:['redmoon.substitute','done'],any:[{quest:['redmoon.sayWhen','done']}]},
  steps:{
    start:{note:'The bell has rung, and nobody has left. Professor Dill wants to see you after class. There’s never been an after class.',at:'dill',talk:'bell.dill',next:'coats'},
    coats:{note:'Look around the Late Room for the end of a sentence.',at:AT.lateRoom,talk:'bell.coats',next:'board'},
    board:{note:'Go to the blackboard. She’s waiting.',at:'dill',talk:'bell.board',next:'end'},
    end:{note:'Class is over. Say goodbye to Professor Dill.',at:'dill',talk:'bell.end',next:[{when:said,to:'coat'},{when:each,to:'forty'},{to:'open'}]}
  },
  end:{
    coat:{memory:'“The one thing you must always remember is your coat. It’s raining.” That was all it ever was. They laughed until they cried, and then they went out in it.',reward:{gold:200,xp:900}},
    forty:{memory:'You had every one of them finish the sentence. There are forty endings on that wall now, and yours.',reward:{gold:200,xp:900}},
    open:{memory:'You left the sentence open, and wiped off the period that somebody had added. Class starts again on Monday. There’s a break.',reward:{gold:200,xp:900}}
  },
  trace:'THE HALL. coat: the benches stand out in the street, the door is off its hinges, the room is a library, and forty very small old coats still hang by the door with a sign, TAKE ONE. forty: all four walls are covered in chalk, as high as a child on a bench can reach, and higher up in one place where Moss can. open: the room is fuller than ever, the board is clean except for the half sentence, and a big clock over the door has the word BREAK painted at the top.'
};
export const SCENES=[
  {id:'bell.dill',lines:[
    {who:'dill',text:'Shut the door. Is Otto listening?'},
    {who:null,text:'There’s a small thump outside, and feet running off.'},
    {who:'dill',text:'I’m going to tell you something, and you’re not to write it down. They’re waiting for me to finish that sentence. They’ve been waiting for a hundred years. They think it’s a test.'}],
   choices:[
    {text:'Isn’t it?',to:'bell.dill.forgot'},
    {text:'I’ll come back later.',do:{stay:true}}]},
  {id:'bell.dill.forgot',lines:[
    {who:'dill',text:'I forgot it.'},
    {who:'dill',text:'The door flew open. The water was in the street. I had the chalk in my hand. And when I turned around again, it was gone. I’ve been so strict with them, so that nobody would ask.'}],
   choices:[{text:'(Give her a moment.)',to:'bell.dill.ask'}]},
  {id:'bell.dill.ask',lines:[{who:'dill',text:'A hundred years of “sit up.” …The bell’s rung. I can’t let them go without it. You’re good with things that have been lying around. Would you look?'}]},
  {id:'bell.coats',lines:[
    {who:null,text:'Forty benches, forty slates. A stove, a map with no edges. Beside the door is a row of low hooks, and on the hooks there are coats.'}],
   choices:[
    {text:'Look at the map.',to:'bell.look.map'},
    {text:'Look under Otto’s seat.',to:'bell.look.seat'},
    {text:'Look at the coats.',to:'bell.look.coats'}]},
  {id:'bell.look.map',lines:[{who:null,text:'It shows the land as it was before the flood. Somebody has added the brass line later on. They were crying, or it was raining.'}],next:'bell.coats2'},
  {id:'bell.look.seat',lines:[{who:null,text:'“BRING A CUSHION,” says the carving. Under it there’s another one, much older, in a child’s letters. “SHE WAS LOOKING OUT THE WINDOW WHEN SHE SAID IT.”'}],next:'bell.coats2'},
  {id:'bell.coats2',lines:[{who:null,text:'You look out the window yourself. There’s the street. It’s wet. It was coming down hard, that night. Everybody says so.'}],
   choices:[
    {text:'Look at the map.',to:'bell.look.map'},
    {text:'Look at the coats.',to:'bell.look.coats'}]},
  {id:'bell.look.coats',lines:[
    {who:null,text:'They’re tiny. They’re a hundred years old. The class that was in here that night ran for its life, and not one of them took a coat. Nobody’s ever moved them. Everyone thought they were part of the room.'},
    {who:null,text:'You look at the board. You look at the coats. You look out at the wet street.'}],
   choices:[{text:'(Oh.)',to:'bell.look.oh'}]},
  {id:'bell.look.oh',lines:[{who:null,text:'“The one thing you must always remember is.”'}]},
  {id:'bell.board',lines:[
    {who:'dill',text:'Did you find anything?'},
    {who:null,text:'All forty of them are sitting there, with their hands folded. It’s so quiet that you can hear the chalk dust come down. You’ve got a very small coat over your arm.'}],
   choices:[
    {text:'(Give her the coat.)',do:{pick:[D,'said']},to:'bell.do.coat'},
    {text:'(Give the chalk to Otto. “You finish it.”)',do:{pick:[D,'each']},to:'bell.do.each'},
    {text:'(Whisper it to her. Leave the board as it is.)',do:{pick:[D,'open']},to:'bell.do.open'}]},
  {id:'bell.do.coat',lines:[
    {who:null,text:'She looks at it. Her lips move. Then Professor Dill puts back her head, and makes a sound that no one in that room has ever heard before. She’s howling with laughter.'},
    {who:'dill',text:'“…your COAT! It’s RAINING!”'},
    {who:null,text:'Nobody moves. A hundred years. Four generations. And then the oldest pupil, who’s ninety, starts to shake, and it goes along the benches like a dropped tray.'}],
   choices:[{text:'(Hold the door open for them.)',to:'bell.do.coat.out'}]},
  {id:'bell.do.coat.out',lines:[{who:null,text:'They go out past her, one by one, still wiping their eyes. She says it to every one of them. “Have you got your coat? Have you got your coat? It’s chilly out. Go on. Go home.”'}]},
  {id:'bell.do.each',lines:[
    {who:'otto',text:'Me? But I don’t KNOW it! …Oh. Nobody does. Do they?'},
    {who:null,text:'He climbs up on the bench. He thinks. He writes: “…that she’s nice really.” Then he gives the chalk to the next one.'},
    {who:null,text:'“…where you left your glasses.” “…her name.” “…that it’s only a roof.” When it gets to Professor Dill, there’s only one corner left. She writes one word, and stands in front of it, so that you can’t see.'}]},
  {id:'bell.do.open',lines:[
    {who:null,text:'You tell her. You feel her shoulders start to shake. She keeps her face to the board until it’s over.'},
    {who:'dill',text:'I see. Thank you. I believe that I’ll leave it. It’s a much better sentence without it.'},
    {who:'dill',text:'Class is dismissed! …Until Monday. I’ve been thinking about it. We’re going to need a BREAK in the middle.'}]},
  {id:'bell.end',lines:[
    {who:null,when:said,text:'She’s standing in the empty room. It’s just a room. She’s got her own coat on, and she doesn’t seem to know which way the door opens.'},
    {who:'dill',when:said,text:'I thought I’d be finished, when it was. I’m still here. How very odd. Do you know, I’m HUNGRY.'},
    {who:null,when:each,text:'She’s reading the walls. She’s only gotten as far as the stove.'},
    {who:'dill',when:each,text:'This one says “…to feed the snail.” Whose is that? What snail? I’ve taught them for a hundred years, and I don’t know a thing about them. Thank heavens.'},
    {who:null,when:{not:{any:[said,each]}},text:'She’s cleaning the board, all but the one line. Outside, they’re trying out their break. They don’t really know how. Somebody’s fallen in the fountain.'},
    {who:'dill',when:{not:{any:[said,each]}},text:'I’ll tell them someday. When they’ve all guessed. Otto thinks it’s “cake.” I’d like to see what else they come up with.'}],
   choices:[{text:'What will you do, after?',to:'bell.end.after'}]},
  {id:'bell.end.after',lines:[
    {who:'dill',text:'I’ve finished my homework on that. I’m going to go and see what’s at the bottom of the stairs. I’ve lived here for a hundred and thirty years, and I’ve only ever looked at it.'},
    {who:null,text:'She holds out her hand. She’s written on it in chalk, so that she won’t forget. It says: “Ten.”'}]}
];
export const CHOICES={[D]:{answers:['said','each','open'],at:'bell.board'}};
