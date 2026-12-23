// THE EVENING CLASS, THE JOINING TEST: A QUESTION, PLEASE. A lesson that began the night of the flood. It ends when the bell rings.
// Shapes: js/quests/rules.js. Three people can lend you a question, in any order. Two of them have answers.
import {AT} from './places.js';
const Q='redmoon.question';
export const QUEST={
  id:'redmoon.aQuestion',name:'A Question, Please',giver:'dill',land:'redmoon',kind:'guild',guild:'mages',level:20,
  topic:'About the class',
  tale:'They’ve been in class for a hundred years. They know everything in the room.',
  needs:{quest:['redmoon.steps','done']},
  steps:{
    start:{note:'There’s a lit window on Upper Row, and a voice that says “Sit up.”',at:'dill',talk:'class.door',next:'who'},
    who:{note:'Find a question that nobody in the Evening Class can answer. Quill is sitting on the step outside.',at:'quill',talk:'class.who',
      next:[{when:{picked:[Q,'fish']},to:'fish'},{when:{picked:[Q,'thole']},to:'thole'},{to:'linnet'}]},
    fish:{note:'Ask the Fish Man for a question.',at:'fishman',talk:'class.fish',next:'fishback'},
    fishback:{note:'Take the Fish Man’s question to Professor Dill.',at:'dill',talk:'class.fishback',next:'who'},
    thole:{note:'Ask Sergeant Thole for a question.',at:'thole',talk:'class.thole',next:'tholeback'},
    tholeback:{note:'Take the sergeant’s question to Professor Dill.',at:'dill',talk:'class.tholeback',next:'who'},
    linnet:{note:'Ask Linnet for a question. She’s somewhere on the Steps.',at:'linnet',talk:'class.linnet',next:'after'},
    after:{note:'Take Linnet’s question to Professor Dill.',at:'dill',talk:'class.after',next:'joined'}
  },
  end:{
    joined:{memory:[
      {when:{picked:['redmoon.after','home']},text:'“What do you do after?” Nobody in the Evening Class knew. You said you’d go home. You have a seat now, on the second bench.'},
      {when:{picked:['redmoon.after','none']},text:'“What do you do after?” Nobody in the Evening Class knew, and you don’t either. It’s your homework. You have a seat now, on the second bench.'},
      {text:'“What do you do after?” Nobody in the Evening Class knew. You got seven out of ten. You have a seat now, on the second bench.'}],
      join:'mages',reward:{gold:150,xp:500}}
  },
  trace:'On the blackboard, under the sentence that stops in the middle, somebody has written AFTER WHAT? in small letters. It isn’t wiped off. If the Fish Man lent you his question, people at the harbor now call him Nestor.'
};
export const SCENES=[
  {id:'class.door',lines:[
    {who:null,text:'A room full of people sits on benches, facing a blackboard. The oldest must be ninety. The youngest is eating his scarf. Nobody turns around.'},
    {who:'dill',text:'You’re late.'}],
   choices:[
    {text:'By how much?',to:'class.late'},
    {text:'What is this place?',to:'class.place'},
    {text:'(Close the door very quietly.)',do:{stay:true}}]},
  {id:'class.late',lines:[{who:'dill',text:'A hundred years and four months. Wipe your feet.'}],next:'class.board'},
  {id:'class.place',lines:[
    {who:'dill',text:'Evening class. It ends when the bell rings.'},
    {who:null,text:'Everybody looks out the window at the bell tower. Then they look back at the board.'}],next:'class.board'},
  {id:'class.board',lines:[
    {who:null,text:'The board says: “The one thing you must always remember is.” The chalk stops there.'},
    {who:'dill',text:'You may sit down when you’ve asked something that nobody here can answer. Go ahead. Sit up. Stand up. Whichever it is.'}],
   choices:[
    {text:'What’s the moon made of?',to:'class.try.moon'},
    {text:'What am I thinking right now?',to:'class.try.me'},
    {text:'Why is it always night?',to:'class.try.night'}]},
  {id:'class.try.moon',lines:[
    {who:'otto',text:'Stone and salt. And some wool, but that’s new.'}],next:'class.out'},
  {id:'class.try.me',lines:[
    {who:'otto',text:'That it’s a trick question. And that I’ve got ink on my nose.'}],next:'class.out'},
  {id:'class.try.night',lines:[
    {who:null,text:'Forty hands go up.'},
    {who:'dill',text:'Put those down. It’s not nice to do that to a guest.'}],next:'class.out'},
  {id:'class.out',lines:[
    {who:'dill',text:'We’ve been in here a long time. We’ve asked one another everything. Go out and borrow a question. Get it from someone who’s never been asked for one.'}],
   choices:[
    {text:'All right.',to:'class.out.go'}]},
  {id:'class.out.go',lines:[{who:'dill',text:'And close the door. Someone always thinks they hear a bell.'}]},

  // ---- Quill, on the step ----
  {id:'class.who',lines:[
    {who:'quill',when:{picked:['redmoon.knife','girl']},text:'Oh, good. It’s Hers. She sent you out for a question, didn’t she? I hope it takes you as long as it took me.'},
    {who:'quill',when:{not:{picked:['redmoon.knife','girl']}},text:'She sent you out for a question, didn’t she? It took me two years. I asked why my dad laughs when he’s sad. She let me sit down for that.'},
    {who:'quill',text:'Don’t bother with clever people. They’ve asked theirs already. Who do you know that nobody ever asks anything?'}],
   choices:[
    {text:'The Fish Man.',when:{not:{picked:['redmoon.askedFish']}},do:{pick:[Q,'fish']},to:'class.who.fish'},
    {text:'Sergeant Thole.',when:{not:{picked:['redmoon.askedThole']}},do:{pick:[Q,'thole']},to:'class.who.thole'},
    {text:'Linnet, who lights the lamps.',do:{pick:[Q,'linnet']},to:'class.who.linnet'}]},
  {id:'class.who.fish',lines:[{who:'quill',text:'I’ve bought fish from him my whole life, and I’ve never asked him one thing except “Is that all of it?”'}]},
  {id:'class.who.thole',lines:[{who:'quill',text:'He’s told what to do all day long. I bet nobody’s ever asked him anything that didn’t end in “sir.”'}]},
  {id:'class.who.linnet',lines:[{who:'quill',text:'Linnet? She never stops talking. …Huh. That isn’t the same as being asked, is it?'}]},

  // ---- the Fish Man ----
  {id:'class.fish',lines:[
    {who:'fishman',text:'A QUESTION? From ME? What does it COST?'},
    {who:null,text:'He puts down his squid. When he goes on, he isn’t shouting. You didn’t know he could do that.'},
    {who:'fishman',text:'What’s my name? …I know it. I’d just like to know if anybody else does.'}],
   choices:[{text:'I’ll ask them.',do:{pick:['redmoon.askedFish','yes']},to:'class.fish.go'}]},
  {id:'class.fish.go',lines:[{who:'fishman',text:'If they don’t know, don’t come back and tell me. Just buy a fish.'}]},
  {id:'class.fishback',lines:[
    {who:null,text:'You ask them. Forty people look at one another. Otto opens his mouth, and shuts it. It’s completely quiet. You think you’ve won.'},
    {who:'dill',text:'Nestor Squill. Third bench, by the stove. He left to help his father with the nets. He chewed his pencils.'},
    {who:'dill',text:'There. That’s an answer. And shame on the rest of you. He sells you your supper. …Another one, please.'}]},

  // ---- the sergeant ----
  {id:'class.thole',lines:[
    {who:'thole',text:'A question. I’m told that’s not my department.'}],
   choices:[{text:'If you could ask anything at all?',to:'class.thole.ask'}]},
  {id:'class.thole.ask',lines:[
    {who:null,text:'He looks at the bay for so long that you think he’s forgotten you.'},
    {who:'thole',text:'Did it hurt? …That’s all. It’s not a very good one.'}],
   choices:[{text:'I’ll ask them.',do:{pick:['redmoon.askedThole','yes']},to:'class.thole.go'}]},
  {id:'class.thole.go',lines:[{who:'thole',text:'You don’t have to say it was me.'}]},
  {id:'class.tholeback',lines:[
    {who:null,text:'You ask them. Nobody’s hand goes up. They all know who’s asking.'},
    {who:'dill',text:'No. Tell him no. I sat with her. She was in the middle of a joke about him. It was a good one. I’ve been waiting eight years for him to come and get the end of it.'},
    {who:'dill',text:'That was a real question. But it had an answer. Another one, please.'}]},

  // ---- Linnet ----
  {id:'class.linnet',lines:[
    {who:'linnet',text:'A question? I’ve got TONS. Do fish know when it’s raining? Who invented sleeves? Why is lamp forty like that?'}],
   choices:[{text:'One that nobody can answer.',to:'class.linnet.after'}]},
  {id:'class.linnet.after',lines:[
    {who:'linnet',text:'Oh. Yeah. There’s one. It’s not a funny one, though.'},
    {who:'linnet',text:'I light the Steps, and then I start over. Those people have been in one lesson since my grandma’s grandma. Everyone here is always in the middle of something. So. What do you do after?'}],
   choices:[{text:'After what?',to:'class.linnet.what'}]},
  {id:'class.linnet.what',lines:[{who:'linnet',text:'See? I don’t know either! I’ve never had one!'}]},

  // ---- the question ----
  {id:'class.after',lines:[
    {who:null,text:'“What do you do after?”'},
    {who:null,text:'Not one hand. The oldest pupil stops knitting. Otto says, “After what?” and then he hears it, and looks at the window.'},
    {who:null,text:'Professor Dill’s chalk snaps in half.'}],
   choices:[{text:'(Wait.)',to:'class.after.sit'}]},
  {id:'class.after.sit',lines:[
    {who:'dill',text:'Sit up, all of you.'},
    {who:'dill',text:'There’s a place on the second bench. It’s been empty for nineteen years. No. Not that one. The one next to it.'},
    {who:'dill',text:'And since you brought it in here: what will you do? After?'}],
   choices:[
    {text:'Go home.',do:{pick:['redmoon.after','home']},to:'class.after.home'},
    {text:'I don’t have an after yet.',do:{pick:['redmoon.after','none']},to:'class.after.none'},
    {text:'Whatever comes next.',do:{pick:['redmoon.after','next']},to:'class.after.next'}]},
  {id:'class.after.home',lines:[
    {who:'dill',text:'Good. Know where that is. You’d be surprised how many people have to look it up.'}],next:'class.seat'},
  {id:'class.after.none',lines:[
    {who:'dill',text:'Then that’s your homework. It’s mine, too, as it turns out.'}],next:'class.seat'},
  {id:'class.after.next',lines:[
    {who:'dill',text:'That’s only more. I asked about after. Seven out of ten.'}],next:'class.seat'},
  {id:'class.seat',lines:[
    {who:null,text:'The bench has been worn into the shape of somebody who isn’t you. Otto slides you half of his scarf, and points at the dry half.'}]}
];
export const CHOICES={
  [Q]:{answers:['fish','thole','linnet'],at:'class.who'},
  'redmoon.askedFish':{answers:['yes'],at:'class.fish'},
  'redmoon.askedThole':{answers:['yes'],at:'class.thole'},
  'redmoon.after':{answers:['home','none','next'],at:'class.after.sit'}
};
