// LOCAL 13, 5: THE CHAIR. The end of the guild's story. The city offers them a door above the water, in exchange for a list of names.
// Shapes: js/quests/rules.js. The human seat breaks the tie. The turn: what Ottavia Crane wanted the list for. The choice stays hard anyway.
import {AT} from './places.js';
const C='redmoon.chair',sign={picked:[C,'sign']},own={picked:[C,'own']};
export const QUEST={
  id:'redmoon.theChair',name:'The Chair',giver:'agnes',land:'redmoon',kind:'guild',guild:'monsters',level:24,
  topic:'About the vote',
  tale:'Twenty for, twenty-one against, and Agnes hasn’t voted. No, wait. Twenty-one for.',
  needs:{quest:['redmoon.dues','done'],any:[{quest:['redmoon.supper','done']}]},
  steps:{
    start:{note:'There’s a letter from the city on Local 13’s table. Nobody’s eating the cake.',at:'agnes',talk:'chair.agnes',next:'crane'},
    crane:{note:'Ask Ottavia Crane what she wants a list of monsters for.',at:'crane',talk:'chair.crane',next:'oswin'},
    oswin:{note:'Oswin Pell is standing by himself outside the red door.',at:'oswin',talk:'chair.oswin',next:'vote'},
    vote:{note:'It’s twenty to twenty. The human seat has a vote.',at:'agnes',talk:'chair.vote',next:'end'},
    end:{note:'The meeting is over. Doris is putting on her good cardigan.',at:'doris',talk:'chair.end',next:[{when:sign,to:'signed'},{when:own,to:'own'},{to:'torn'}]}
  },
  end:{
    signed:{memory:'You voted yes. Local 13 has a door on the quay, with a doorbell. Some of the members use the back way.',reward:{gold:200,xp:900}},
    torn:{memory:'You voted no. The red door stays under the water. They’ve put a second window in, and a sign that faces out.',reward:{gold:200,xp:900}},
    own:{memory:'You voted for a different list. Everyone writes themselves down, whatever they like, or nothing at all. It’s the strangest book in the city.',reward:{gold:200,xp:900}}
  },
  trace:'THE HALL. signed: the red door stands on the quay, dry, with a step, a bell and a brass plate, THINGS THAT GO BUMP, LOCAL 13, PLEASE RING. Beside it, low down in the harbor wall, there’s an old hatch that’s always a little wet. torn: the door is where it was, under three steps of water, with a second lit window next to it, and a hand-painted sign facing the street: GOOD EVENING. own: the door stands half in the water, exactly on the line, and beside it is a desk with a big book and a pen on a string, where anybody can write.'
};
export const SCENES=[
  {id:'chair.agnes',lines:[
    {who:'agnes',text:'Point one. “A door above the water, on Harbor Row, with a sign. In order to account for all parties, the city requests a list of all members, by name.” Signed, Crane.'},
    {who:'agnes',text:'Point two. I’ve wanted a door for thirty years. I’m tired of drying the forms. …Point three. I’ve been on lists before.'}],
   choices:[
    {text:'What happened with the other lists?',to:'chair.agnes.lists'},
    {text:'What do the members say?',to:'chair.agnes.tie'}]},
  {id:'chair.agnes.lists',lines:[
    {who:'agnes',text:'They get used. Not by the one who asks for it. That one’s always nice. It’s whoever gets the desk after.'}],next:'chair.agnes.tie'},
  {id:'chair.agnes.tie',lines:[{who:'agnes',text:'Twenty want it. Twenty don’t. I can’t, I’m in the chair, and I’d only cry. That leaves the human. …Go and ask her what it’s for. Nobody’s asked. We’ve just been sitting here, shaking.'}]},
  {id:'chair.crane',lines:[
    {who:'crane',text:'The list? For supper.'}],
   choices:[{text:'…To EAT them?',to:'chair.crane.chairs'},{text:'Supper?',to:'chair.crane.chairs'}]},
  {id:'chair.crane.chairs',lines:[
    {who:'crane',text:'To INVITE them! We’re having another one, at the long table. I need to know how many chairs. And I thought that it would be nice to have their names on the plates. “All parties.” I thought I’d put it rather well.'},
    {who:null,text:'She sees your face. It takes her a moment. She reads her own letter through again, slowly, the way somebody would who lives under the water.'},
    {who:'crane',text:'…Oh, dear.'}],
   choices:[{text:'And what would happen to it, afterward?',to:'chair.crane.after'}]},
  {id:'chair.crane.after',lines:[
    {who:'crane',text:'It’d go in the drawer. …I’m seventy-four. Someone else will have that drawer. I don’t know who. I can tell you what I’d do with a list like that. I can’t tell you what they would.'},
    {who:'crane',text:'I still want them to come. I don’t know how to ask, without asking.'}]},
  {id:'chair.oswin',lines:[
    {who:'oswin',text:'No, it’s fine. I’m only getting some water. …Is it true about the plates? That they’d have names on them?'}],
   choices:[
    {text:'It’s true.',to:'chair.oswin.plate'},
    {text:'How did you vote, Oswin?',to:'chair.oswin.plate'}]},
  {id:'chair.oswin.plate',lines:[
    {who:'oswin',text:'I voted yes. I want my name on a plate more than I’ve ever wanted anything. And I don’t want anyone to have it who I haven’t said good evening to.'},
    {who:'oswin',text:'I didn’t know you could want two things that hard. It’s making my jaw loose.'}]},
  {id:'chair.vote',lines:[
    {who:null,text:'Forty-one of them, on crates. The human chair stands at the end. It’s got a back, and the back’s at the back. You sit down in it.'},
    {who:'agnes',text:'Point one, twenty for. Point two, twenty against. Point three.'},
    {who:null,text:'She doesn’t have a point three. She only looks at you.'}],
   choices:[
    {text:'Yes. Take the door.',do:{pick:[C,'sign']},to:'chair.do.sign'},
    {text:'No. Not with the names.',do:{pick:[C,'torn']},to:'chair.do.torn'},
    {text:'Let everybody write their own line.',do:{pick:[C,'own']},to:'chair.do.own'}]},
  {id:'chair.do.sign',lines:[
    {who:null,text:'Somebody breathes out. Agnes takes off her glasses, and signs. Then she passes the pen along. Some of them write very fast. One holds the pen for a long time, and puts down another name, and nobody says a word.'},
    {who:'agnes',text:'A DOOR. A dry one. …If it goes wrong, it’s on me. Write that down, Doris. Put it at the top.'}]},
  {id:'chair.do.torn',lines:[
    {who:null,text:'Agnes nods. She tears the letter in half, and in half again. Her claws aren’t made for it. It takes her a while, and nobody laughs.'},
    {who:'agnes',text:'Point one, we’ve got a door. It’s only wet. Point two, we’re going to that supper. All of us. Without a list. She can COUNT us.'}]},
  {id:'chair.do.own',lines:[
    {who:null,text:'Doris gets out a new book. It goes from hand to claw to something with a sucker on it. “Oswin Pell. Good evening.” “Doris. Front desk.” “None of your business.” “A fish.” “I was here first.” “Mom.”'},
    {who:'agnes',text:'This isn’t a list. You couldn’t find ANYBODY with this. You couldn’t do a thing with it except read it.'},
    {who:null,text:'She reads it again. She writes something at the bottom, and she puts her claw over it.'}]},
  {id:'chair.end',lines:[
    {who:'doris',when:sign,text:'There’s a DOORBELL, dear. I’ve rung it nine times. I went outside, and I rang it, and I came back in and said, “Coming!”'},
    {who:'doris',when:own,text:'She read it out at supper, dear, the Bellwarden did. All forty-one, just as they’d put them down. She got to “None of your business,” and she said, “Good evening.” And he STOOD UP.'},
    {who:'doris',when:{not:{any:[sign,own]}},text:'We just went, dear. All of us, up those steps, dripping. She stood there, and counted us, out loud. She got to forty-one, and she said, “I’ve set forty-two.” That one’s for you.'},
    {who:null,text:'Behind her, on the wall, there’s a new brass plate, under a chair with a back. It doesn’t say HERO, and it doesn’t say OTHER. It’s got your name on it.'}]}
];
export const CHOICES={[C]:{answers:['sign','torn','own'],at:'chair.vote'}};
