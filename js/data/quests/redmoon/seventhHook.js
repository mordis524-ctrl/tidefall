// THE UNMISSED, 3: THE SEVENTH HOOK. Seven hooks, six coats, and nobody has ever wondered about it.
// Shapes: js/quests/rules.js. Everything points at him, and all of it is said out loud by people who don't hear themselves say it.
import {AT} from './places.js';
const H='redmoon.seventh',back={picked:[H,'back']},bit={picked:[H,'bit']};
export const QUEST={
  id:'redmoon.seventhHook',name:'The Seventh Hook',giver:'tansy',land:'redmoon',kind:'guild',guild:'thieves',level:22,
  topic:'About the coat hooks',
  tale:'Who polishes the things that go back?',
  needs:{quest:['redmoon.sameMan','done']},
  steps:{
    start:{note:'There’s something odd about the coat hooks in the back room.',at:'tansy',talk:'hook.tansy',next:'room'},
    room:{note:'Have a good look around the back room, behind the door that no one notices.',at:AT.backRoom,talk:'hook.room',next:'him'},
    him:{note:'Say something to the empty chair.',at:'seventh',talk:'hook.him',next:'end'},
    end:{note:'Talk to Tansy.',at:'tansy',talk:'hook.end',next:[{when:back,to:'found'},{when:bit,to:'a_little'},{to:'hung'}]}
  },
  end:{
    found:{memory:'You missed him. Rules are rules, so the Unmissed had to give him back. His name is Philip. He takes two sugars.',reward:{gold:120,xp:500}},
    a_little:{memory:'There’s somebody in the empty chair. He asked if he could be found just a little. You say good evening to him.',reward:{gold:120,xp:500}},
    hung:{memory:'You hung a coat on the seventh hook, and said nothing. Somebody has been wearing it.',reward:{gold:120,xp:500}}
  },
  trace:'found: seven coats on seven hooks, and a thin man in the seventh chair, who’s a little too loud now. a_little: a cup of tea is always waiting for you, at the right temperature. hung: the seventh coat is never on the same button twice.'
};
export const SCENES=[
  {id:'hook.tansy',lines:[
    {who:'tansy',text:'Hang your coat up, dear. There’s always a hook.'},
    {who:null,text:'There always is. There are seven hooks. You’ve had the sixth one since you joined.'}],
   choices:[
    {text:'Who’s the seventh one for?',to:'hook.tansy.six'},
    {text:'(Hang up your coat.)',do:{stay:true}}]},
  {id:'hook.tansy.six',lines:[
    {who:'tansy',text:'What seventh one? There’s six of us. There’s me, and you, and the twins, and Mrs. Oddy, and… and that’s five. There’s six. I’m sure there’s six.'},
    {who:null,text:'She counts on her fingers again. She gets six. She looks at the sixth finger for a moment, and then she starts talking about buttons.'}],
   choices:[{text:'Can I look around in the back?',to:'hook.tansy.go'}]},
  {id:'hook.tansy.go',lines:[{who:'tansy',text:'Of course. Watch out for the chair. …I don’t know why I said that. Everyone says it.'}]},

  {id:'hook.room',lines:[
    {who:null,text:'Shelves of things that no one asked for. A table, seven chairs. A calendar, a sink, a tin of polish.'}],
   choices:[
    {text:'Look at the seventh hook.',to:'hook.look.hook'},
    {text:'Look at the calendar.',to:'hook.look.calendar'},
    {text:'Look at the sink.',to:'hook.look.sink'},
    {text:'Look at the polish.',to:'hook.look.polish'}]},
  {id:'hook.look.hook',lines:[{who:null,text:'It’s worn just as smooth as all the others. Somebody hangs something there every day.'}],next:'hook.more'},
  {id:'hook.look.calendar',lines:[{who:null,text:'There’s a circle around today, and a small drawing of a cake. There’s no name. Next to it, in Tansy’s writing: “Don’t forget!!” And below that: “Forget what?”'}],next:'hook.more'},
  {id:'hook.look.sink',lines:[{who:null,text:'Seven cups. Six of them are dirty. The seventh is clean, and it’s still warm.'}],next:'hook.more'},
  {id:'hook.look.polish',lines:[{who:null,text:'It’s nearly empty. Each of them has told you that one of the others does the polishing. You’ve now asked all of them.'}],next:'hook.more'},
  {id:'hook.more',lines:[{who:null,text:'Mrs. Oddy comes through with a box. She walks around the seventh chair, the long way, and she says “excuse me.”'}],
   choices:[
    {text:'Look at the calendar.',to:'hook.look.calendar'},
    {text:'Look at the sink.',to:'hook.look.sink'},
    {text:'Look at the polish.',to:'hook.look.polish'},
    {text:'(Walk up to the empty chair.)',to:'hook.chair'}]},
  {id:'hook.chair',lines:[{who:null,text:'There’s nobody in it. You’re quite sure. You go on being sure for about as long as it takes to hold your breath.'}]},

  {id:'hook.him',lines:[
    {who:null,text:'“Good evening,” you say, to the chair.'},
    {who:'seventh',text:'…Me?'},
    {who:null,text:'He’s been there the whole time. He’s a thin man with a rag in his hand, and a very clean spoon. You can see him perfectly well. You just hadn’t.'}],
   choices:[{text:'How long have you been sitting there?',to:'hook.him.long'}]},
  {id:'hook.him.long',lines:[
    {who:'seventh',text:'Twelve years. I was the best we ever had. I could take the hat off your head, and you’d thank me. And I got to thinking, what’s the hardest thing there is? So I took me.'},
    {who:'seventh',text:'It was only for a week. That’s the rule. If they miss it inside a week, it goes back. I sat right here. I waited for seven days, and I was so sure that…'}],
   choices:[{text:'(He doesn’t finish it.)',to:'hook.him.rule'}]},
  {id:'hook.him.rule',lines:[
    {who:'seventh',text:'Well. Rules are rules. So I thought, I’ll do the polishing. Somebody has to.'},
    {who:'seventh',text:'It isn’t bad. It’s very restful. They’re nice people. I know all of their birthdays.'}],
   choices:[
    {text:'I miss you. As of right now. You have to go back.',do:{pick:[H,'back']},to:'hook.him.back'},
    {text:'Would you like to be found?',to:'hook.him.like'},
    {text:'(Hang your own coat on his hook. Say nothing.)',do:{pick:[H,'hung']},to:'hook.him.hung'}]},
  {id:'hook.him.like',lines:[
    {who:'seventh',text:'…I don’t know. It’s been a long time. I’m not sure I’d know what to do with my face. Could I be found just a little?'}],
   choices:[
    {text:'Just by me, then. Good evening, sir.',do:{pick:[H,'bit']},to:'hook.him.bit'},
    {text:'No. All the way. I miss you, as of now.',do:{pick:[H,'back']},to:'hook.him.back'}]},
  {id:'hook.him.back',lines:[
    {who:'seventh',text:'You can’t miss me. You’ve only just met me.'},
    {who:null,text:'You tell him that nobody ever said the owner had to do it. He opens his mouth. He was the best they ever had, and he can’t find the hole in that.'},
    {who:'seventh',text:'I’d… I’d have to be polished.'}]},
  {id:'hook.him.bit',lines:[
    {who:'seventh',text:'Good evening. …Oh, that’s very nice. That’s about the right amount.'}]},
  {id:'hook.him.hung',lines:[
    {who:null,text:'You hang it up. It’s a good coat. You walk away without looking around. Behind you there’s a very small sound, like a man putting his hand into a sleeve.'}]},

  {id:'hook.end',lines:[
    {who:null,when:back,text:'You take him by the elbow, and stand him in front of Tansy. She looks at you. She looks beside you. It takes a while, like eyes getting used to the dark.'},
    {who:'tansy',when:back,text:'Oh, PHILIP.'},
    {who:null,when:back,text:'She drops every button she has.'},
    {who:'tansy',when:back,text:'It’s your birthday. I knew there was something. I’ve been writing it down for twelve years. Two sugars. You take two sugars.'},
    {who:'tansy',when:bit,text:'You were in there for a long time, dear. Were you talking to somebody?'},
    {who:null,when:bit,text:'On the stall, next to your hand, there’s a cup of tea. It wasn’t there before. It’s just how you like it. She doesn’t seem to notice.'},
    {who:'tansy',when:{not:{any:[back,bit]}},text:'You’ve lost your coat, dear.'},
    {who:null,when:{not:{any:[back,bit]}},text:'She frowns. She looks at the door behind the stall, the one no one ever notices. “I put a cake in the oven today,” she says, slowly. “I don’t know who for. Isn’t that funny? I made seven slices.”'}]}
];
export const CHOICES={[H]:{answers:['back','bit','hung'],at:'hook.him.rule'}};
