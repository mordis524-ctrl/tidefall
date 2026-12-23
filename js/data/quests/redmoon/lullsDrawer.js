// THE KINDLY DARK, 4: THE SPACE AT THE END. Lull has had one note in her drawer for nine years. It's about the way she talks.
// Shapes: js/quests/rules.js. You've been finishing her sentences since the first quest. This is why there was room for you to do it. And why there's always cake.
import {AT} from './places.js';
const L='redmoon.space',cake={picked:[L,'cake']},self={picked:[L,'self']};
export const QUEST={
  id:'redmoon.space',name:'The Space at the End',giver:'lull',land:'redmoon',kind:'guild',guild:'dark',level:24,
  topic:'(Look at the drawer on her lap.)',
  tale:'“People keep putting things in me. None of them is him.”',
  needs:{quest:['redmoon.rumor','done']},
  steps:{
    start:{note:'Lull has fallen asleep on her bench, with a drawer on her lap.',at:'lull',talk:'space.drawer',next:'edda'},
    edda:{note:'The note says, “Ask the candle maker’s neighbor.” That’s Edda, at the west end of Upper Row.',at:'edda',talk:'space.edda',next:'shop'},
    shop:{note:'Look at the candle maker’s old shop, across the street.',at:AT.candleShop,talk:'space.shop',next:'lull'},
    lull:{note:'Lull’s awake. She knows that you’ve read it.',at:'lull',talk:'space.lull',next:[{when:cake,to:'cake'},{when:self,to:'self'},{to:'open'}]}
  },
  end:{
    cake:{memory:'Lull said, “I miss him like,” and you said, “cake.” It was the right word. It was always the right word.',reward:{gold:130,xp:600}},
    self:{memory:'You didn’t say anything. Lull finished a sentence by herself. It was a short one.',reward:{gold:130,xp:600}},
    open:{memory:'You told Lull that the space was full, and that you liked it there. She says that she’ll keep it open.',reward:{gold:130,xp:600}}
  },
  trace:'The candle maker’s shop on Upper Row is lit. cake: in its window stands a cake with one candle, a new one every evening. self: in its window hangs a sign with a whole sentence on it, OPEN UNTIL I’M TIRED. open: two chairs by the window, close together. For whoever writes her lines later: after `self`, Lull finishes about one sentence in three.'
};
export const SCENES=[
  {id:'space.drawer',lines:[
    {who:null,text:'She’s asleep, sitting up. She’s got a small drawer on her lap, pulled all the way out of something. There’s one note in it. It’s been folded and unfolded so often that it’s gone soft.'},
    {who:null,text:'“Please come. You’ve been so busy with everybody else’s. I’ve been waiting for nine years. People keep putting things in me. None of them is him. Yours, the Space at the End of Your Sentences.”'}],
   choices:[
    {text:'(Read that again.)',to:'space.drawer.you'},
    {text:'(Leave it. It isn’t yours.)',do:{stay:true}}]},
  {id:'space.drawer.you',lines:[
    {who:null,text:'You think about all the words you’ve given her. Breakfast. Mercy. Umbrellas. True. You’d thought it was a game.'},
    {who:null,text:'On the back, in pencil, she’s written: “Ask the candle maker’s neighbor? No. Not yet. Next week.” It’s dated. There are a great many dates.'}]},
  {id:'space.edda',lines:[
    {who:'edda',text:'The candle maker? Bram! Oh, he was lovely. He and that quiet girl. She’d start a sentence, and he’d finish it. All day long, back and forth. You never heard where the one stopped.'}],
   choices:[
    {text:'What would he say?',to:'space.edda.cake'}]},
  {id:'space.edda.cake',lines:[
    {who:'edda',text:'“Cake!” It was always “cake”! She’d say, “It’s going to rain, we’d better bring in the,” “cake!” “Bram, I’m serious, I’m trying to,” “cake!” She used to laugh so hard that she couldn’t stand up.'},
    {who:'edda',text:'She used to be LOUD, you know. …He went in the winter. It was very quick. She was in the middle of saying something.'}]},
  {id:'space.shop',lines:[
    {who:null,text:'The shutters are closed. Through the crack you can see shelves full of candles, all of them new, with nine years of dust on them. There’s a small table, with two chairs.'},
    {who:null,text:'There’s a recipe pinned up by the stove. It’s for a cake. He’s written notes all over it. “Too dry.” “Better.” “She had two slices!!” The last one says, “Try lemon next.”'}],
   choices:[
    {text:'(You’ve been eating it for weeks.)',to:'space.shop.lemon'}]},
  {id:'space.shop.lemon',lines:[{who:null,text:'It’s always been the same one. It’s always been very good. It’s never had any lemon in it.'}]},
  {id:'space.lull',lines:[
    {who:'lull',text:'You’ve been in my'},
    {who:null,text:'You don’t say it. She nods.'},
    {who:'lull',text:'I put people’s things to rest. I’m very good at it. I know just how it goes. You find out how it was supposed to end, and then you let it. And I can’t. Because I was in the middle of'}],
   choices:[{text:'What were you saying to him?',to:'space.lull.what'}]},
  {id:'space.lull.what',lines:[
    {who:'lull',text:'It was nothing. It was about the shutters. I said, “Bram, would you please.” And there wasn’t any'},
    {who:null,text:'The gardens are very quiet. She’s looking at her plate.'},
    {who:'lull',text:'It’s nine years. I leave the door open for him at the end of everything I say. I know that he won’t. I just miss him like'}],
   choices:[
    {text:'“…cake.”',do:{pick:[L,'cake']},to:'space.do.cake'},
    {text:'(Say nothing. Let her get there.)',do:{pick:[L,'self']},to:'space.do.self'},
    {text:'I’ve liked it, in the space. I’d like to stay.',do:{pick:[L,'open']},to:'space.do.open'}]},
  {id:'space.do.cake',lines:[
    {who:null,text:'For a moment you think that you’ve done something terrible.'},
    {who:null,text:'Then there’s a noise. It’s enormous. It goes off over the gardens like a flock of birds. It takes you a while to understand that it’s her. She’s laughing. She can’t stand up. She has to hold on to your sleeve.'},
    {who:'lull',text:'It IS! It’s EXACTLY like cake!'}]},
  {id:'space.do.self',lines:[
    {who:null,text:'You wait. It’s the hardest space that you’ve ever kept your hands out of. A leaf comes down. She opens her mouth, and shuts it.'},
    {who:'lull',text:'…anything.'},
    {who:null,text:'She looks surprised. She says it over again, from the beginning, very quietly, to see if it holds. “I just miss him like anything.”'}]},
  {id:'space.do.open',lines:[
    {who:'lull',text:'It isn’t yours. It’s'},
    {who:null,text:'“…his,” you say. “I know. There’s room.”'},
    {who:null,text:'She thinks about that for a long time. Then she moves over on the bench. It isn’t far. It’s about as wide as one person, and there’s still some space on the other side.'},
    {who:'lull',text:'There is, isn’t'}]}
];
export const CHOICES={[L]:{answers:['cake','self','open'],at:'space.lull.what'}};
