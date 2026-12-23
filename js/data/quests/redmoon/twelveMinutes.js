// GOOD AS NEW, 4: TWELVE MINUTES. The market clock has been slow for sixty years. Pim fixes it overnight, as a surprise. Nothing else has ever broken so much.
// Shapes: js/quests/rules.js. The turn: it wasn't broken. Somebody from the Mendery did that on purpose.
import {AT} from './places.js';
const T='redmoon.twelve',slow={picked:[T,'slow']},told={picked:[T,'told']};
export const QUEST={
  id:'redmoon.twelveMinutes',name:'Twelve Minutes',giver:'pim',land:'redmoon',kind:'guild',guild:'keepers',level:24,
  topic:'About the market clock',
  tale:'It’s never been right before. Nothing has been right since.',
  needs:{quest:['redmoon.oneLetter','done']},
  steps:{
    start:{note:'Pim did something wonderful last night, and he’d like somebody to ask him about it.',at:'pim',talk:'twelve.pim',next:'market'},
    market:{note:'Ask Bet Lowe what’s going on at the market.',at:'bet',talk:'twelve.bet',next:'him'},
    him:{note:'An old man is walking around the market with a lemon.',at:'barnaby',talk:'twelve.him',next:'her'},
    her:{note:'There’s a woman behind the button stall. She looks as if she’s about to be surprised.',at:'rosalind',talk:'twelve.her',next:'clock'},
    clock:{note:'Pim’s ladder is still leaning on the market clock. Go up.',at:AT.marketClock,talk:'twelve.clock',next:'end'},
    end:{note:'Give Pim the piece of paper.',at:'pim',talk:'twelve.end',next:[{when:slow,to:'slow'},{when:told,to:'told'},{to:'hand'}]}
  },
  end:{
    slow:{memory:'You put the paper back. The market clock is twelve minutes slow again, and everybody’s on time.',reward:{gold:130,xp:600}},
    told:{memory:'You told two people that they’d both known all along. They still say, “Fancy that!” Now it’s a joke.',reward:{gold:130,xp:600}},
    hand:{memory:'The market clock has two minute hands now. The red one’s for whoever needs it.',reward:{gold:130,xp:600}}
  },
  trace:'The market needs a clock: a tall post, or a gable, with a big face and a ladder leaning on it while the quest is on. slow: it runs twelve minutes behind the game’s time. told: it’s right, and two people sit under it on one bench. hand: it’s right, and it has a second, red minute hand, twelve minutes behind the first.'
};
export const SCENES=[
  {id:'twelve.pim',lines:[
    {who:'pim',text:'You know the market clock? It’s been twelve minutes slow for SIXTY YEARS! Not anymore! I did it last night! With a ladder! Nobody knows that it was me!'},
    {who:null,text:'From down the hill comes some shouting, then a bell, then a crash, and then the sound of a great many lemons.'},
    {who:'pim',text:'…I think they’ve noticed.'}],
   choices:[
    {text:'I’ll go and look.',to:'twelve.pim.go'},
    {text:'I was never here.',do:{stay:true}}]},
  {id:'twelve.pim.go',lines:[{who:'pim',text:'Don’t tell them it was me! Unless they’re happy!'}]},
  {id:'twelve.bet',lines:[
    {who:'bet',text:'Some FOOL has fixed the clock! The onion cart goes by the harbor bell, and I go by THAT, and for thirty years I’ve had twelve minutes to get out of its way!'},
    {who:null,text:'The bread’s black. Two barbers have got hold of the same man. Up on its post, the clock says exactly what time it is.'},
    {who:'bet',text:'And never mind my lemons. Look at those TWO. I can’t bear it.'}],
   choices:[{text:'Which two?',to:'twelve.bet.two'}]},
  {id:'twelve.bet.two',lines:[
    {who:'bet',text:'They bump into each other here every evening. By accident. For thirty-one years. Tonight he went around the corner that way, and she came around it this way, and they’ve been at it for an hour.'}]},
  {id:'twelve.him',lines:[
    {who:'barnaby',text:'Evening! No, no, I’m only passing. I like to buy a lemon at about this time.'}],
   choices:[
    {text:'Every evening?',to:'twelve.him.lady'},
    {text:'Do you like lemons?',to:'twelve.him.no'}]},
  {id:'twelve.him.no',lines:[{who:'barnaby',text:'Can’t stand them.'}],next:'twelve.him.lady'},
  {id:'twelve.him.lady',lines:[
    {who:'barnaby',text:'There’s a lady who’s often here. Pure chance. She goes by that clock, you see. She’s never noticed that it’s slow, and I wouldn’t want to embarrass her. So I leave the house twelve minutes late.'},
    {who:'barnaby',text:'Then tonight I looked up, and it was right. So I ran. I haven’t run since I was fifty. I was here at seven sharp, and she wasn’t. …Well. Thirty-one years. It’s a good long time to be lucky.'}]},
  {id:'twelve.her',lines:[
    {who:null,text:'She’s standing behind the button stall, with her hat on very straight, watching the corner. When she sees you, she starts looking at buttons.'},
    {who:'rosalind',text:'I’m only passing.'}],
   choices:[
    {text:'So is he.',to:'twelve.her.wait'},
    {text:'Are you waiting for somebody?',to:'twelve.her.wait'}]},
  {id:'twelve.her.wait',lines:[
    {who:'rosalind',text:'He goes by that silly clock, poor man. He’s never noticed. So I’m here at seven, and I wait behind the buttons for twelve minutes, and then I come around the corner, and I’m surprised.'},
    {who:'rosalind',text:'I’m extremely good at it. I’ve been surprised in the snow.'},
    {who:'rosalind',text:'And tonight I came around the corner, and I said, “Fancy that!” And there was nobody there. I’d said it to a barrel.'}]},
  {id:'twelve.clock',lines:[
    {who:null,text:'It smells of oil and pigeons up here. The gears are clean, and they shine. He’s done lovely work. On the floor, where he must have swept it, there’s a wad of paper with the teeth of a gear in it.'}],
   choices:[{text:'(Unfold it.)',to:'twelve.clock.note'}]},
  {id:'twelve.clock.note',lines:[
    {who:null,text:'“Please leave this in. My Annie has a bad hip, and it takes her twelve minutes to get down the stairs. She thinks that she’s always been on time. H. Tacker, Good as New.”'},
    {who:null,text:'Down in the square, an old man goes around a corner to the left. An old woman comes out on the right.'}],
   choices:[
    {text:'(Put the paper back.)',do:{pick:[T,'slow']},to:'twelve.do.slow'},
    {text:'(Leave it right. Go down and tell those two.)',do:{pick:[T,'told']},to:'twelve.do.told'},
    {text:'(Put on a second hand, twelve minutes late.)',do:{pick:[T,'hand']},to:'twelve.do.hand'}]},
  {id:'twelve.do.slow',lines:[
    {who:null,text:'You push it in between the teeth, right where it was. The clock coughs. It thinks about it for twelve minutes, and then it goes on.'},
    {who:null,text:'By then it’s seven again, or close enough. Somebody comes around the corner. “Fancy THAT!” she says. She’s very good. You’d never know.'}]},
  {id:'twelve.do.told',lines:[
    {who:null,text:'You catch one of them by the sleeve, and wait for the other one. “She knows that it’s slow,” you tell him. “And he knows,” you tell her. “You’ve both always known.”'},
    {who:'rosalind',text:'Thirty-one YEARS? I stood behind those buttons for TWELVE MINUTES, every single…'},
    {who:'barnaby',text:'I was standing behind the bread.'},
    {who:null,text:'They look at the place behind the buttons, and the place behind the bread. They’re about ten feet apart.'}]},
  {id:'twelve.do.hand',lines:[
    {who:null,text:'There’s an old hand in Pim’s toolbox, and half a pot of red paint. When you climb down, there’s a small crowd looking up.'},
    {who:'bet',text:'The black one’s the time. The red one’s for whoever needs it. …What? It’s PERFECTLY clear.'},
    {who:null,text:'When the red one gets to seven, two people come around two corners. Both of them look up first. Then they’re surprised.'}]},
  {id:'twelve.end',lines:[
    {who:null,text:'Pim reads it. He reads it again, with his lips moving.'},
    {who:'pim',text:'That’s Grandpa’s writing. That’s GRANDMA. …I thought it was trash! I thought that it had just got STUCK in there!'}],
   choices:[
    {text:'Anybody would have.',to:'twelve.end.how'},
    {text:'She never knew?',to:'twelve.end.knew'}]},
  {id:'twelve.end.knew',lines:[{who:'pim',text:'She used to tell people that she’d never been late in her LIFE. She was so proud of it. And he’d always go and look out of the window.'}],next:'twelve.end.how'},
  {id:'twelve.end.how',lines:[
    {who:'pim',text:'But how do you KNOW? You look at a thing, and it’s broken. How do you know if it’s just broken, or if somebody did that because they loved somebody?'},
    {who:null,text:'You don’t know, either. He gets out a board, and a brush, and sits down in front of it. After an hour he hasn’t painted anything. He puts the board up on the shelf, for when he’s worked it out.'}]}
];
export const CHOICES={[T]:{answers:['slow','told','hand'],at:'twelve.clock.note'}};
