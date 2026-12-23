// SHORT STORY: WIND. Every evening, three knocks on a door nobody opens. It has been written down for a hundred years.
// Shapes: js/quests/rules.js. Neither side of the door remembers why.
import {AT} from './places.js';
const W='redmoon.wind',read={picked:[W,'read']},open={picked:[W,'open']};
export const QUEST={
  id:'redmoon.wind',name:'Wind',giver:'ines',land:'redmoon',kind:'side',level:21,
  topic:'About the knocking',
  tale:'“Wind.” Every evening, for a hundred years.',
  needs:{},
  steps:{
    start:{note:'There’s an old toll house at the far end of the aqueduct. Someone inside says “Shh.”',at:'ines',talk:'wind.ines',next:'farm'},
    farm:{note:'Find out what knocks on the toll house door. Follow the farm road along the east rim.',at:'wren',talk:'wind.wren',next:'book'},
    book:{note:'Ines Calloway is making tea. Her book is open on the table.',at:AT.tollTable,talk:'wind.book',next:'tell'},
    tell:{note:'Ines wants to know how strong the wind was.',at:'ines',talk:'wind.tell',next:[{when:read,to:'read'},{when:open,to:'open'},{to:'wind'}]}
  },
  end:{
    read:{memory:'You had Ines Calloway read the first page of the book. The next time they knocked, she opened the door. She was a hundred years late.',reward:{gold:90,xp:350}},
    open:{memory:'You got Ines Calloway to open the door. Nobody on either side knows why it was ever shut. You do.',reward:{gold:90,xp:350}},
    wind:{memory:'You told Ines Calloway it was wind. That evening she knocked back.',reward:{gold:90,xp:350}}
  },
  trace:'read: the door of the toll house has no lock, and there’s a new book on the table, full of names. open: two chairs, one on each side of an open door. wind: the door is shut. If you stand there long enough, you hear three knocks, and then three more, from the inside.'
};
export const SCENES=[
  {id:'wind.ines',lines:[
    {who:null,text:'A woman sits in the old toll house with a pencil and a very thick book. She’s watching a small, shut door.'},
    {who:'ines',text:'Shh. It’s nearly time.'},
    {who:null,text:'Three knocks. They’re not loud. They come from the other side of the door.'},
    {who:null,text:'The woman licks her pencil, and writes: “Wind.”'}],
   choices:[
    {text:'That was somebody knocking.',to:'wind.somebody'},
    {text:'Does wind knock three times?',to:'wind.three'}]},
  {id:'wind.somebody',lines:[{who:'ines',text:'It’s the wind. It says so right here. It says so about thirty-six thousand times.'}],next:'wind.proud'},
  {id:'wind.three',lines:[{who:'ines',text:'This one does. It’s very regular.'}],next:'wind.proud'},
  {id:'wind.proud',lines:[
    {who:'ines',text:'Every evening. I write it down, and my father wrote it down, and his father. It’s the longest wind there is. We’re quite proud of it.'}],
   choices:[
    {text:'Has anyone ever opened the door?',to:'wind.opened'},
    {text:'I’ll leave you to your wind.',do:{stay:true}}]},
  {id:'wind.opened',lines:[
    {who:'ines',text:'…What for?'},
    {who:null,text:'She isn’t hiding anything. She’s simply never thought of it. You can watch her not like it.'},
    {who:'ines',text:'You could go out through the yard and around, if it bothers you. There’s a farm road. You could tell me how strong it is.'}]},

  {id:'wind.wren',lines:[
    {who:null,text:'A girl sits on a farm wall next to a very old man. They’re eating beans out of one pot. The girl’s knuckles are red.'},
    {who:'wren',text:'If it’s about the knocking, we only do it once. Nobody’s ever complained before.'}],
   choices:[
    {text:'It’s you? Why do you do it?',to:'wind.why'},
    {text:'Does anybody ever answer?',to:'wind.answer'}]},
  {id:'wind.answer',lines:[{who:'wren',text:'No! That’d be so weird.'}],next:'wind.why'},
  {id:'wind.why',lines:[
    {who:'wren',text:'It’s just what you do before supper. You walk up there, and knock three times, and walk home, and then it’s beans. Grandpa did it, and his mom. It’s for luck. I think. Is it for luck?'},
    {who:null,text:'The old man has put his spoon down.'},
    {who:'rowan',text:'My mother used to say names, on the way home. The same ones, every time, all the way down the road. I thought it was a rhyme.'}],
   choices:[
    {text:'Whose names?',to:'wind.names'}]},
  {id:'wind.names',lines:[
    {who:'rowan',text:'She didn’t say. I remember a few. There was a Rowan in it. That’s who I’m called after.'}]},

  {id:'wind.book',lines:[
    {who:null,text:'Ines is in the back, looking for the good cups. The book is open on the table. Wind. Wind. Wind. Wind.'}],
   choices:[
    {text:'(Turn back to the first page.)',to:'wind.first'}]},
  {id:'wind.first',lines:[
    {who:null,text:'The first page is in another hand. In some places, the pencil has gone right through.'},
    {who:null,text:'“The night of the flood. The bridge is shut, by order. There’s no more room in the city. They’re on the other side of the door, and I have the key.”'},
    {who:null,text:'“They’re knocking.” And under that: “They’re still knocking.” And under that, very small: “Wind.”'}],
   choices:[
    {text:'(Turn the pages back.)',to:'wind.back'}]},
  {id:'wind.back',lines:[{who:null,text:'There’s a key on a hook beside the door. It’s a hundred years old, and it’s been oiled. Somebody in this family always oils it. You’d bet that nobody ever says why.'}]},

  {id:'wind.tell',lines:[
    {who:'ines',text:'Sugar? …Well? How strong was it?'}],
   choices:[
    {text:'Read the first page, Ines.',do:{pick:[W,'read']},to:'wind.read'},
    {text:'Next time it knocks, just open the door.',do:{pick:[W,'open']},to:'wind.open'},
    {text:'It was only wind.',do:{pick:[W,'wind']},to:'wind.wind'}]},
  {id:'wind.read',lines:[
    {who:null,text:'She reads it standing up. She reads it to the end, and it’s only four lines. She takes the key off the hook.'},
    {who:null,text:'You wait with her. Neither of you drinks the tea. Three knocks.'}],
   choices:[{text:'(Let her do it.)',to:'wind.read.door'}]},
  {id:'wind.read.door',lines:[
    {who:null,text:'The girl’s standing there with her fist in the air. She screams. Ines screams. Behind the girl, holding his hat, is the old man. He’s walked up with her tonight.'},
    {who:'ines',text:'I’m so late. I’m a hundred years late, and I don’t know what to say.'},
    {who:'rowan',text:'You could say “come in.”'},
    {who:null,text:'She does. He tells her the names. She gets a new book, and she writes them down.'}]},
  {id:'wind.open',lines:[
    {who:'ines',text:'But what if there’s somebody there?'},
    {who:null,text:'Three knocks. Ines looks at you. She takes the key off its hook, holds her breath, and opens the door on a girl with her fist in the air.'}],
   choices:[{text:'(Say nothing.)',to:'wind.open.shop'}]},
  {id:'wind.open.shop',lines:[
    {who:'wren',text:'…Hi. Is this a shop?'},
    {who:'ines',text:'No. I… no. It’s a door.'},
    {who:null,text:'They look at each other. A hundred years of knocking, and nobody ever planned this part.'},
    {who:'wren',text:'I’ve got to get home, there’s beans. Same time tomorrow?'}]},
  {id:'wind.wind',lines:[
    {who:'ines',text:'I thought so.'},
    {who:null,text:'She writes it down. But she doesn’t shut the book. When the three knocks come, she gets up, and stands very close to the door. Then, as softly as she can, she knocks back.'},
    {who:null,text:'On the other side, somebody drops something, and runs, and doesn’t stop running all the way down the road.'},
    {who:'ines',text:'…That was a strong one.'}]}
];
export const CHOICES={[W]:{answers:['read','open','wind'],at:'wind.tell'}};
