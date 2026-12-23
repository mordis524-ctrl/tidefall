// THE KINDLY DARK, 2: GOODBYE, THEN. Two people have been saying goodbye on a doorstep for three years. It wasn't supposed to take that long.
// Shapes: js/quests/rules.js.
import {AT} from './places.js';
const G='redmoon.goodbye';
export const QUEST={
  id:'redmoon.goodbyeThen',name:'Goodbye, Then',giver:'lull',land:'redmoon',kind:'guild',guild:'dark',level:22,
  topic:'About the doorstep',
  tale:'“I was only supposed to take a minute. Yours, the Goodbye.”',
  needs:{quest:['redmoon.seventeenQuest','finish']},
  steps:{
    start:{note:'There’s a new note in your left pocket. Lull is on her bench.',at:'lull',talk:'bye.lull',next:'step'},
    step:{note:'Two people are standing on a doorstep at the west end of Upper Row.',at:'edda',talk:'bye.step',next:'who'},
    who:{note:'Talk to the other one, over by the railing, while she’s finding her umbrella.',at:'joss',talk:'bye.joss',next:'both'},
    both:{note:'Get them both to stand still, and listen.',at:'edda',talk:'bye.both',next:'end'},
    end:{note:'Go back to Lull.',at:'lull',talk:'bye.end',next:[{when:{picked:[G,'hello']},to:'hello'},{to:'knock'}]}
  },
  end:{
    hello:{memory:'Neither of them was leaving. You told them to say hello. It took them the rest of the evening.',reward:{gold:120,xp:500}},
    knock:{memory:'Neither of them was leaving. You sent them both home, and nine minutes later, somebody knocked.',reward:{gold:120,xp:500}}
  },
  trace:'The doorstep at the west end of Upper Row is empty, and two smooth places are worn into the stone. hello: two chairs on it. knock: the door has a very loud new knocker.'
};
export const SCENES=[
  {id:'bye.lull',lines:[
    {who:null,text:'“Please come. I was only supposed to take a minute. They’re very nice, but my feet hurt. Yours, the Goodbye.”'},
    {who:'lull',text:'Three years. Upper Row, the west end. People have started to walk around them. Somebody’s been bringing them'}],
   choices:[
    {text:'“…umbrellas?”',to:'bye.lull.go'},
    {text:'“…soup?”',to:'bye.lull.go'},
    {text:'(Put it back in your pocket.)',do:{stay:true}}]},
  {id:'bye.lull.go',lines:[{who:'lull',text:'Both. Be kind. A goodbye is only two people who don’t want to be'},{who:null,text:'“…first,” you say.'}]},
  {id:'bye.step',lines:[
    {who:'edda',text:'Well! Goodbye, then!'},
    {who:'joss',text:'Yes! Goodbye! Take care of yourself!'},
    {who:'edda',text:'And you! Don’t let me keep you!'},
    {who:null,text:'Nobody moves. The stone under their feet has gone smooth. There’s moss on one of his boots.'}],
   choices:[{text:'(Take her aside.)',to:'bye.step.aside'}]},
  {id:'bye.step.aside',lines:[
    {who:'edda',text:'I can’t just GO IN. He’d be standing there. You can’t shut a door on somebody who’s leaving. It’s such a sad thing, isn’t it, him moving away.'}],
   choices:[
    {text:'Where’s he moving to?',to:'bye.step.where'}]},
  {id:'bye.step.where',lines:[{who:'edda',text:'I never liked to ask. He came out that evening with a big bag, and he had such a face on. So I said goodbye. …You talk to him. I’ll find my umbrella.'}]},
  {id:'bye.joss',lines:[
    {who:'joss',text:'It’s awfully hard for her. Leaving, after all these years. She came out that evening with her coat on, and she looked at me, and she said “goodbye,” and what can you say to that?'}],
   choices:[
    {text:'What was in your bag?',to:'bye.joss.bag'},
    {text:'You’re not going anywhere?',to:'bye.joss.bag'}]},
  {id:'bye.joss.bag',lines:[
    {who:'joss',text:'What bag? Oh! That was the garbage. I was taking out the garbage.'},
    {who:null,text:'You look back at her door. Beside it, on a nail, there’s a rug beater. She’d put on a coat because it was cold, and she’d come outside to beat a rug.'}]},
  {id:'bye.both',lines:[
    {who:null,text:'You stand between them, and you ask them, one at a time, slowly, where it is they’re going.'},
    {who:'edda',text:'Me? I’m not going anywhere. I live here.'},
    {who:'joss',text:'I live HERE. Upstairs.'},
    {who:null,text:'It’s very quiet. A pigeon that’s been living on his shoulder decides that it’s time to move on.'}],
   choices:[{text:'(Give them a moment.)',to:'bye.both.three'}]},
  {id:'bye.both.three',lines:[
    {who:'edda',text:'Three YEARS? You mean that I’ve been standing out here for…'},
    {who:'joss',text:'I thought you were so brave about it.'},
    {who:'edda',text:'I thought you’d miss me.'},
    {who:'joss',text:'I DID.'}],
   choices:[
    {text:'Then say hello.',do:{pick:[G,'hello']},to:'bye.do.hello'},
    {text:'Go home, both of you. See who knocks first.',do:{pick:[G,'knock']},to:'bye.do.knock'}]},
  {id:'bye.do.hello',lines:[
    {who:'joss',text:'…Hello.'},
    {who:'edda',text:'Hello! I’m Edda.'},
    {who:null,text:'He says his name. It turns out they’d never got that far. Then she says, “Well, don’t let me keep you,” out of habit, and claps both hands over her mouth, and they laugh until they have to sit down on the step.'}]},
  {id:'bye.do.knock',lines:[
    {who:null,text:'She goes in. He goes up. Two doors shut. The street looks very bare. You wait.'},
    {who:null,text:'Nine minutes. Then there are feet on the stairs, coming down much too fast, and a knock. The door’s open before he’s finished it. She was standing right behind it, with her coat on.'}]},
  {id:'bye.end',lines:[
    {who:'lull',text:'It wrote to me. It says thank you. It’s gone somewhere warm, to rest its feet. After that, it would like to try a short one. On a'},
    {who:null,text:'“…boat,” you say. She looks down at the harbor, and at you, and she cuts you a slice of cake that’s a little bigger than usual.'}]}
];
export const CHOICES={[G]:{answers:['hello','knock'],at:'bye.both.three'}};
