// THE UNMISSED, 3: THE SEVENTH HOOK. Seven hooks, six coats. The seventh belongs to the quiet one. Nobody knows his name, and it'd be rude to ask now.
// Shapes: js/quests/rules.js. THE TURN: there is no quiet one. There never was. Each of the six has been doing small kind things in his name.
// The clue is in plain sight: every job he ever did is signed with a 7, and the sevens don't match.
import {AT} from './places.js';
const H='redmoon.seventh',tell={picked:[H,'tell']},abel={picked:[H,'abel']};
export const QUEST={
  id:'redmoon.seventhHook',name:'The Seventh Hook',giver:'tansy',land:'redmoon',kind:'guild',guild:'thieves',level:22,
  topic:'About the coat hooks',
  tale:'“Oh, that’s his, dear. The quiet one’s. You’ll have seen him.”',
  needs:{quest:['redmoon.sameMan','done']},
  steps:{
    start:{note:'There’s one coat hook too many in the back room.',at:'tansy',talk:'hook.tansy',next:'oddy'},
    oddy:{note:'Everybody says that somebody else knows the quiet one best. Tansy says it’s Mrs. Oddy.',at:'oddy',talk:'hook.oddy',next:'room'},
    room:{note:'Look around the back room, behind the door that no one notices.',at:AT.backRoom,talk:'hook.room',next:'secret'},
    secret:{note:'Ask Mrs. Oddy about the sevens.',at:'oddy',talk:'hook.secret',next:'end'},
    end:{note:'Go back to Tansy. She’ll ask you if you met him.',at:'tansy',talk:'hook.end',next:[{when:tell,to:'told'},{when:abel,to:'filled'},{to:'poured'}]}
  },
  end:{
    told:{memory:'You showed the Unmissed six different sevens. There never was a quiet one. It was all of them, being nice to each other in secret.',reward:{gold:120,xp:500}},
    filled:{memory:'You brought Abel Pinder, the baker, to the seventh chair. They told him that they’d been expecting him for twelve years.',reward:{gold:120,xp:500}},
    poured:{memory:'You didn’t say anything about the quiet one. You made him a cup of tea, and wrote a small seven in the book.',reward:{gold:120,xp:500}}
  },
  trace:'told: the polish book has names in it now, and the seventh hook is where visitors hang their coats. filled: a white baker’s coat on the seventh hook. poured: there are seven different sevens in the polish book, and one day the button that you were missing is back on your coat.'
};
export const SCENES=[
  {id:'hook.tansy',lines:[
    {who:'tansy',text:'Hang your coat up, dear. There’s always a hook.'},
    {who:null,text:'There always is. There are six of you, and there are seven hooks.'}],
   choices:[
    {text:'Whose is the last one?',to:'hook.tansy.his'},
    {text:'(Hang up your coat.)',do:{stay:true}}]},
  {id:'hook.tansy.his',lines:[
    {who:'tansy',text:'Oh, that’s his, dear. The quiet one’s. You’ll have seen him. He does all the polishing.'}],
   choices:[
    {text:'What’s his name?',to:'hook.tansy.name'},
    {text:'I’ve never seen him.',to:'hook.tansy.name'}]},
  {id:'hook.tansy.name',lines:[
    {who:'tansy',text:'Do you know, I never liked to ask. And now it’s been twelve years. It would only hurt his feelings. Mrs. Oddy’s the one who knows him best.'}]},

  {id:'hook.oddy',lines:[
    {who:'oddy',text:'Me? I hardly know the man! It’s the twins he talks to. I only know what the twins have told me.'}],
   choices:[
    {text:'What did they tell you?',to:'hook.oddy.nice'},
    {text:'(Ask the twins.)',to:'hook.oddy.twins'}]},
  {id:'hook.oddy.nice',lines:[
    {who:'oddy',text:'That he’s ever so nice. He put a blanket over Tansy when she fell asleep at the table. He left me an umbrella once. He never says a word about it.'}],next:'hook.oddy.twins'},
  {id:'hook.oddy.twins',lines:[
    {who:null,text:'You ask the twins. “Us?” says one. “It’s Tansy he talks to,” says the other. They both look a little jealous.'}]},

  {id:'hook.room',lines:[
    {who:null,text:'A table, seven chairs. The seventh one has a cushion on it. A calendar, a sink, a book for the polishing.'}],
   choices:[
    {text:'Look at the calendar.',to:'hook.look.calendar'},
    {text:'Look at the sink.',to:'hook.look.sink'},
    {text:'Look at the polish book.',to:'hook.look.book'}]},
  {id:'hook.look.calendar',lines:[{who:null,text:'There’s a circle around next Friday. HIS BIRTHDAY!! Around it, people have written notes: “He likes lemon.” “No nuts!” “I’ll get the candles.” Nobody’s signed them.'}],next:'hook.more'},
  {id:'hook.look.sink',lines:[{who:null,text:'Six dirty cups. The seventh one is on the table, in front of the chair with the cushion. It’s full, and it’s gone cold. Somebody makes it for him every day.'}],next:'hook.more'},
  {id:'hook.look.book',lines:[{who:null,text:'It says who polished what. It’s nearly always him. He never writes his name, he only writes a 7. There are twelve years of it. Seven, seven, seven, seven.'}],next:'hook.more'},
  {id:'hook.more',lines:[{who:null,text:'It’s a friendly sort of room. You could wait here for him all night.'}],
   choices:[
    {text:'Look at the calendar.',to:'hook.look.calendar'},
    {text:'Look at the sink.',to:'hook.look.sink'},
    {text:'(Look at the sevens. Really look.)',to:'hook.sevens'}]},
  {id:'hook.sevens',lines:[
    {who:null,text:'This one has a little line through it. That one has a curl. This one leans over, like somebody in a hurry.'},
    {who:null,text:'You go back through twelve years of them, with your finger on the page. There are six. There are six different sevens.'}],
   choices:[{text:'(Sit down for a minute.)',to:'hook.sevens.sit'}]},
  {id:'hook.sevens.sit',lines:[
    {who:null,text:'You sit down in his chair. It’s hardly been used. On the back of the seventh hook there’s still a price tag from Thrupp’s: HOOKS, SEVEN TO A PACK.'}]},

  {id:'hook.secret',lines:[
    {who:'oddy',text:'Shh! …All right. Yes. I do a few of his. At night, when they’ve all gone home. He works so hard. I put a seven, so that he gets the credit.'}],
   choices:[
    {text:'Does anyone else know?',to:'hook.secret.know'},
    {text:'And the umbrella?',to:'hook.secret.umbrella'}]},
  {id:'hook.secret.umbrella',lines:[{who:'oddy',text:'No, no, the umbrella was HIM. I found it on my chair. It was pouring.'}],next:'hook.secret.know'},
  {id:'hook.secret.know',lines:[
    {who:'oddy',text:'Nobody knows. It’s our little secret, his and mine. You won’t tell them?'},
    {who:null,text:'You’ve just heard the same thing from both of the twins. Separately. And from the man who does the locks.'}]},

  {id:'hook.end',lines:[
    {who:'tansy',text:'Well? Did you meet him? Isn’t he a dear?'}],
   choices:[
    {text:'(Put the polish book down. Show her the sevens.)',do:{pick:[H,'tell']},to:'hook.do.tell'},
    {text:'(Bring somebody for that chair. You know who.)',do:{pick:[H,'abel']},to:'hook.do.abel'},
    {text:'He is. (Go and make him his tea.)',do:{pick:[H,'tea']},to:'hook.do.tea'}]},
  {id:'hook.do.tell',lines:[
    {who:null,text:'They all come and look. It’s quiet for a long time. Everyone can find their own.'},
    {who:'tansy',text:'But I’d MISS him.'},
    {who:'tansy',text:'…No. No, wait. Somebody put a blanket over me. When I fell asleep. That was real. I’ve still got it.'},
    {who:null,text:'One of the twins has gone as red as a beet.'}],
   choices:[{text:'(Say nothing.)',to:'hook.do.tell.umbrella'}]},
  {id:'hook.do.tell.umbrella',lines:[
    {who:'oddy',text:'Then who left me the UMBRELLA?'},
    {who:null,text:'The man who does the locks starts to look for something in his bag. He looks for a very long time. Nobody says anything else. But they stay late that night, and Tansy counts the cups, and gets six, and smiles at it.'}]},
  {id:'hook.do.abel',lines:[
    {who:null,text:'You bring him in with his eyes shut, and sit him down on the cushion. He fits it. Six people look at him, and not one of them is surprised.'},
    {who:'tansy',text:'There you are, dear. We were just talking about you. It’s two sugars, isn’t it?'},
    {who:'abel',text:'It IS! How did you know that?'},
    {who:null,text:'Nobody can say. “You like lemon,” says a twin, slowly. “No nuts,” says the other. “It’s your birthday on Friday.” Abel Pinder looks from one to the next. “It could be,” he says. “It really could be.”'}]},
  {id:'hook.do.tea',lines:[
    {who:null,text:'You pour out the cold one, and make a new one, and put it down by the cushion. There’s a spoon that needs doing. You do it. It takes you an hour.'},
    {who:null,text:'Then you open the book, and write down a small seven. You try to make it look like his. It doesn’t. You can see right away that it’s yours.'}]}
];
export const CHOICES={[H]:{answers:['tell','abel','tea'],at:'hook.end'}};
