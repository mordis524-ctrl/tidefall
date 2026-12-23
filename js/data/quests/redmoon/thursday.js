// THE NINTH COUNT, 3: THURSDAY. A woman of eighty-eight wants to be trained, fast. He's coming for her on Thursday.
// Shapes: js/quests/rules.js.
import {AT} from './places.js';
const T='redmoon.thursday',stay={picked:[T,'stay']},go={picked:[T,'go']},ring={picked:[T,'ring']};
export const QUEST={
  id:'redmoon.thursdayQuest',name:'Thursday',giver:'constance',land:'redmoon',kind:'guild',guild:'fighters',level:22,
  topic:'About the lady with the jam',
  tale:'“He’s tall. He’s always in a dark coat. He says that I can’t stay here.”',
  needs:{quest:['redmoon.bestLoser','done']},
  steps:{
    start:{note:'Somebody has paid the Count in jam.',at:'constance',talk:'thur.constance',next:'berta'},
    berta:{note:'Berta Lunn lives on Upper Row. She’s expecting trouble on Thursday.',at:'berta',talk:'thur.berta',next:'thursday'},
    thursday:{note:'It’s Thursday. Stand in the doorway with Berta Lunn.',at:AT.bertaDoor,talk:'thur.knock',next:'choose'},
    choose:{note:'Settle it.',at:'berta',talk:'thur.choose',next:[{when:go,to:'went'},{when:ring,to:'fought'},{to:'stayed'}]}
  },
  end:{
    stayed:{memory:'Berta Lunn stays where she is. Somebody from the Count comes by every evening. They fight over whose turn it is.',reward:{gold:120,xp:500}},
    went:{memory:'Berta Lunn moved up the hill to her son’s house. It has a dry room, and two doors she can slam.',reward:{gold:120,xp:500}},
    fought:{memory:'Berta Lunn knocked out her son with a jar of jam. He lives with her now. He wipes his feet.',reward:{gold:120,xp:500}}
  },
  trace:'stayed: a quilted jacket with a nine on the shoulder hangs beside Berta’s door every evening, a different size each time. went: a flour sack hangs from a balcony farther up the hill. fought: two pairs of boots outside one door, a very big one and a very small one.'
};
export const SCENES=[
  {id:'thur.constance',lines:[
    {who:'constance',text:'Berta Lunn, Upper Row. She’s eighty-eight. She wants somebody to teach her to fight, and it has to be done by Thursday. She’s paid up front. In jam.'}],
   choices:[
    {text:'Who does she want to fight?',to:'thur.constance.who'},
    {text:'Not this week.',do:{stay:true}}]},
  {id:'thur.constance.who',lines:[{who:'constance',text:'She wouldn’t say. She just said that he’s coming for her. …At that age, honey, there’s only one fellow I can think of. Be nice.'}]},
  {id:'thur.berta',lines:[
    {who:null,text:'A flour sack hangs in a doorway on Upper Row. A tiny old woman is punching it. She’s got nothing behind it at all, and she isn’t stopping.'},
    {who:'berta',text:'He was here last week. He stood right where you are. He looked at the stairs, and he looked at me, and he shook his head.'}],
   choices:[
    {text:'What does he look like?',to:'thur.berta.look'},
    {text:'Have you… made your peace?',to:'thur.berta.peace'}]},
  {id:'thur.berta.look',lines:[{who:'berta',text:'Tall. Dark coat. Very quiet. He says that I can’t stay here. He says it so GENTLY.'}],next:'thur.berta.train'},
  {id:'thur.berta.peace',lines:[{who:'berta',text:'I’ve made TRAPS. Don’t step on that rug.'}],next:'thur.berta.train'},
  {id:'thur.berta.train',lines:[
    {who:'berta',text:'I was born in that bed. I’ve buried two husbands and a horse out of this house. I’ll go when I say so. Hold the sack.'}],
   choices:[
    {text:'(Hold the sack.)',to:'thur.berta.sack'},
    {text:'Go for the knees. He won’t expect it.',to:'thur.berta.knees'}]},
  {id:'thur.berta.sack',lines:[{who:null,text:'You hold it for an hour. By the end she can nearly make it move. She sits down on the bottom step, and you notice that she doesn’t use the banister. She looks to see if you noticed.'}]},
  {id:'thur.berta.knees',lines:[{who:'berta',text:'I like you. …You go up and get my other stick, would you? It’s at the top of the stairs. I’d go myself.'},{who:null,text:'She doesn’t say why she doesn’t.'}]},

  {id:'thur.knock',lines:[
    {who:null,text:'Thursday. Slow, heavy steps come up the street. They stop outside. Something tall, in a dark coat, fills the whole doorway.'},
    {who:null,text:'Berta Lunn puts her fists up. So do you.'},
    {who:'edgar',text:'Hello, Mother.'}],
   choices:[{text:'…Mother?',to:'thur.edgar'}]},
  {id:'thur.edgar',lines:[
    {who:'edgar',text:'I’m Edgar. I’ve got a room for her, up at my house. It’s dry. It’s got a window. She fell on those stairs in the spring. I don’t suppose she mentioned that. She lay there all night.'},
    {who:'berta',text:'It was a very short night!'},
    {who:'edgar',text:'They’re all the same length, Mother.'}],
   choices:[{text:'Is that true, Berta?',to:'thur.count'}]},
  {id:'thur.count',lines:[
    {who:null,text:'She lowers her fists. She looks at the sack.'},
    {who:'berta',text:'I got up. It took me until breakfast, but I got up by myself. …There just wasn’t anybody there to count.'}]},

  {id:'thur.choose',lines:[
    {who:'edgar',text:'I don’t want to fight you, Mother. You bit me last time.'},
    {who:'berta',text:'I’ll do it AGAIN.'},
    {who:null,text:'They both look at you.'}],
   choices:[
    {text:'She stays. The Count will come by every evening.',do:{pick:[T,'stay']},to:'thur.stay'},
    {text:'Go with him, Berta. You’d win there, too.',do:{pick:[T,'go']},to:'thur.go'},
    {text:'Then settle it. In the ring. You two.',do:{pick:[T,'ring']},to:'thur.ring'}]},
  {id:'thur.stay',lines:[
    {who:'edgar',text:'Every evening? You’d really come?'},
    {who:null,text:'The boy from the second row goes first. She teaches him to punch, and takes nine coppers off him at cards. By the end of the week there’s a list on the wall at the Count House, and a fight about who’s on it.'},
    {who:'berta',text:'If I fall down, I want all nine. SLOWLY. I’m not a young woman.'}]},
  {id:'thur.go',lines:[
    {who:'berta',text:'…Has it got a door that I can slam?'},
    {who:'edgar',text:'Yes, Mother.'},
    {who:'berta',text:'TWO?'},
    {who:'edgar',text:'I’ll put in another one.'}],
   choices:[{text:'(Carry the sack up the hill for her.)',to:'thur.go.up'}]},
  {id:'thur.go.up',lines:[{who:null,text:'She does the hill on Edgar’s arm, and complains about every step of it. At the top, she stops, and looks at the bay, which she’s never seen from up here. Then she goes in, and tries out both doors.'}]},
  {id:'thur.ring',lines:[
    {who:null,text:'She comes up to his elbow. The whole hall is there. She kicks him in the shin. He picks her up, very carefully, and she hits him over the head with a jar of apricot jam.'},
    {who:null,text:'Edgar Lunn sits down. He’s got jam in his ears. He starts to laugh. You get the feeling that it’s been a few years.'},
    {who:'berta',text:'He’s DOWN! COUNT!'}],
   choices:[{text:'“One. Two. Three…”',to:'thur.ring.nine'}]},
  {id:'thur.ring.nine',lines:[
    {who:null,text:'You count very slowly. He holds up one hand at nine. She’s the one who takes it.'},
    {who:'edgar',text:'All right, Mother. You win. I’ll move in with YOU.'},
    {who:'berta',text:'…You’ll wipe your feet.'}]}
];
export const CHOICES={[T]:{answers:['stay','go','ring'],at:'thur.choose'}};
