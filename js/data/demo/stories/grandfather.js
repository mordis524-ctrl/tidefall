// DEMO, SHORT STORY B: SHE WON A GRANDFATHER. The chair was the prize. He came with it, and he won't go home.
// Shapes: js/quests/rules.js. The clues stand in the first scene: a red corner in his hatband, his hat on, and a packed bag.
// It brings Merry Copperluck and her weapon spin to Applebell Green.
import {AT} from './spots.js';
const T='applebellGreen',V='bellwake',Q='demo.grandfather',P='demo.grandpa',M='demo.merry',MT='demo.merryTown',O='demo.otis',OT='demo.otisTown',OH='demo.otisHome',N='demo.ned';
const road={picked:[P,'road']},home={picked:[P,'home']},moved={any:[{quest:[Q,'town']},{quest:[Q,'done']}]},won={beat:'drownedKeep'};
const merry={name:'Merry Copperluck',color:'#7a3fb0',look:{model:'heroF',hair:'#d8582a',dye:{main:'violet',trim:'sunflower',metal:'sunGold'},scale:1.02},wear:[['scarf','#e8b84a'],['sash','#d9a827']],build:[1,1,1],idle:1.3,voice:'gambler'};
const otis={name:'Otis Fenn',color:'#4f6a2c',look:{model:'heroM',hair:'#e4e0d6',dye:{main:'moss',trim:'cream',metal:'slate'},scale:.98},wear:[['strawHat','#b9a06a','#d2263a'],['moustache','#e4e0d6']],build:[1,1.02,1.02],idle:.55,
  poses:[{pose:'sit',y:.5}],still:true,voice:{pitch:112,sway:.08,pace:5,size:1.14,breath:.3,buzz:'reed',bounce:.02}};
export const PEOPLE=[
  {id:M,zone:V,job:'Never loses',when:{not:moved},at:AT.merry,face:.2,...merry,lines:[{id:'demo.merry.a',text:'Heads I win, tails I win. I’m so tired of it.'}]},
  {id:MT,zone:T,job:'Spins for weapons',when:moved,at:AT.merryTown,face:.35,...merry,
    opens:'gambler',opensWhen:{quest:[Q,'done']},ask:'Spin me a weapon.',back:'Back to town',
    shopHello:['Three cards, all honest. I counted them twice.','I never cheat. I don’t have to.','You brought Sigils! I brought surprises.'],
    lines:[
      {id:'demo.merry.roadAfter',once:true,weight:4,when:{...road,...won},text:'Otis says you beat the Captain with your elbow too high. He wasn’t even there! …Was your elbow too high?'},
      {id:'demo.merry.homeAfter',once:true,weight:4,when:{...home,...won},text:'I lost AGAIN! At hopscotch, to a six-year-old! I haven’t slept. I’m so happy.'},
      {id:'demo.merry.road',when:road,text:'I count my cards twice now. Then I check his hat.'},
      {id:'demo.merry.home',when:home,text:'I never cheat. I don’t have to. I did lose once, though. Go on, ask me about it.'},
      {id:'demo.merry.b',text:'You’ve got a lucky face. Don’t bet it.'}]},
  {id:O,zone:V,job:'Was won this morning',when:{not:moved},at:AT.otis,face:-.3,spots:[{when:{any:[{quest:[Q,'ned']},{quest:[Q,'table']}]},at:AT.otis,face:-1.15}],...otis,lines:[
      {id:'demo.otis.a',text:'Go ahead, talk to her. I’m not in a hurry. I’ve got a bag with me.'}]},
  {id:OT,zone:T,job:'Goes with the chair',when:{...road,...moved},at:AT.otisTown,face:.15,...otis,lines:[
      {id:'demo.otis.townAfter',once:true,weight:4,when:won,text:'Ned came down for the dance on Saturday. He danced like a man falling off a ladder. He stayed till midnight. Don’t tell him I saw.'},
      {id:'demo.otis.town1',text:'See that woman with the spoon? She runs this whole town. Nobody’s told her.'},
      {id:'demo.otis.town2',text:'A stranger asked me the way today. ME! I sent him the long way around. It’s prettier.'},
      {id:'demo.otis.town3',text:'Good road, this one. It goes back, too. I checked.'}]},
  {id:OH,zone:V,job:'Has wheels now',when:{...home,...moved},at:AT.otisHome,face:.3,...otis,lines:[
      {id:'demo.otis.homeAfter',once:true,weight:4,when:won,text:'My bag’s still packed. It’s by the door. Ned walks around it. I walk around it. Nobody says anything.'},
      {id:'demo.otis.home1',text:'I’ve been down to the bridge and back, four times. It’s a good bridge.'},
      {id:'demo.otis.home2',text:'The boy’s soup is terrible. I had three bowls. You can’t tell him, he’ll want to talk about it.'}]},
  {id:N,zone:V,name:'Ned Fenn',job:'Says sorry',at:AT.ned,face:.35,spots:[{when:{quest:[Q,'table']},at:AT.nedAtTable,face:.7}],color:'#a8652a',
    look:{model:'heroM',hair:'#a8713f',dye:{main:'rose',trim:'cream',metal:'slate'},scale:.96},wear:['broom'],build:[1.02,.9,1],idle:1.2,voice:{pitch:164,sway:.26,pace:9.4,size:1,breath:.24,buzz:'soft',bounce:.08},
    lines:[
      {id:'demo.ned.roadAfter',once:true,weight:4,when:{...road,...won},text:'I went to a dance! I was awful! Somebody laughed at me, and I asked her name. Sorry. I had to tell someone.'},
      {id:'demo.ned.homeAfter',once:true,weight:4,when:{...home,...won},text:'Sorry, can I ask you something? You’ve been to town. Is it true there’s a dance on Saturdays? …No. No reason.'},
      {id:'demo.ned.say',once:true,weight:3,when:{picked:['demo.june','say']},text:'Harlan talked to me for an hour yesterday. I didn’t know he could. He asked me if I’d eaten. Sorry. Nobody’s asked me that in a while.'},
      {id:'demo.ned.keep',once:true,weight:3,when:{picked:['demo.june','keep']},text:'Harlan came by to borrow a rug. He’s putting it OUTSIDE, on the path. He was smiling. I didn’t ask. Sorry.'},
      {id:'demo.ned.road',when:{...road,...moved},text:'I put out two bowls last night. Sorry. I’m working on it.'},
      {id:'demo.ned.home',when:{...home,...moved},text:'He wants bigger wheels. He says these ones are for beginners.'},
      {id:'demo.ned.a',text:'Sorry, have you seen a chair? It’s brown. There’s a man in it.'}]}
];
export const QUESTS=[{
  id:Q,name:'She Won a Grandfather',giver:M,land:V,kind:'side',level:1,needs:{},topic:'About him',
  tale:'“I won a chair! Nobody told me there was a person in it.”',
  steps:{
    start:{note:'On the road to Twicewelcome, a woman has won something she’d like to lose again.',at:M,talk:'cards.meet'},
    ned:{note:'Otis has been losing himself on purpose. Talk to his grandson Ned, on the porch at Cider Hill.',at:N,talk:'cards.ned',next:'table',
      meanwhile:{[M]:'Are you back? No? He’s told me how to shuffle. ME!',[O]:'Up the hill, by the bell. If he offers you soup, you’ve already eaten.'}},
    table:{note:'Ned is on his way to Merry’s table, on the road to Twicewelcome. He’s bringing a ladder.',at:M,talk:'cards.last',meanwhile:{[N]:'Sorry. I just need a second.'}},
    town:{note:'Merry Copperluck has put up her table by the lamps in Applebell Green. Go and see her there.',zone:T,at:MT,talk:'cards.town',next:[{when:road,to:'road'},{to:'home'}]}
  },
  end:{
    road:{memory:'Otis Fenn wanted to see where the road goes. Ned lost him, fair and square, and looked right at the card in his hat.',reward:{gold:60,xp:180}},
    home:{memory:'Otis Fenn is back on his porch, with wheels. Merry Copperluck finally lost a game. She tells everybody.',reward:{gold:60,xp:180}}
  },
  trace:'road: Otis sits in his armchair beside Merry’s table in Applebell; on the porch at Cider Hill there is only the clean square and two bowls. home: he sits at Cider Hill in a chair with wheels, his bag beside it; over Merry’s table hangs the apple card on a post.'
}];
const say=[{text:'“He packed a bag, Ned. He wants to see where the road goes.”',do:{pick:[P,'road']},to:'cards.ned.road'},
  {text:'“He turned his chair around, so he can see your porch.”',do:{pick:[P,'home']},to:'cards.ned.home'}];
const deal={text:'All right. Deal me in.',to:'cards.deal'},hat={text:'(Look at the old man.)',to:'cards.look'},under={text:'(Look under the table.)',to:'cards.under'},sleeve={text:'(Look up Merry’s sleeve.)',to:'cards.sleeve'};
const card=(id,what)=>({id:'cards.'+id,lines:[{who:null,text:what},{who:M,text:'Not the apple. I’m so sorry. I really am! Want to try again?'}],choices:[{text:'(Turn over the other two.)',to:'cards.none'},{text:'Again.',to:'cards.deal'}]});
export const SCENES=[
  {id:'cards.meet',lines:[
    {who:null,text:'An old man sits in an armchair beside the road. He has his hat on, with a bit of red in the hatband, and a packed bag at his feet.'},
    {who:M,text:'Don’t sit down! Whatever’s in your pockets, I’ll win it. I can’t help it. I won HIM this morning.'},
    {who:O,text:'I’m the grandfather.'}],
   choices:[{text:'You won somebody’s grandfather?',to:'cards.won'},{text:'Sir, do you need help?',to:'cards.sir'}]},
  {id:'cards.won',lines:[{who:M,text:'I won a CHAIR! His grandson bet a chair! Nobody told me there was a person in it!'}],next:'cards.lose'},
  {id:'cards.sir',lines:[{who:O,text:'No, thank you. I’ve never been won before. It’s a nice change.'}],next:'cards.lose'},
  {id:'cards.lose',lines:[
    {who:M,text:'I never cheat. I don’t have to. I’ve never lost a game in my life. And today I’ve tried to lose him FOUR TIMES!'},
    {who:M,text:'Would you win him off me? Please? He’s started giving me advice.'}],
   choices:[deal,{text:'Can’t you just give him back?',to:'cards.give'}]},
  {id:'cards.give',lines:[{who:M,text:'You can’t give back a win! Then it wasn’t a game. Then I’m just a woman with a table who takes people’s grandfathers.'}],
   choices:[deal,{text:'Let me think about it.',do:{stay:true}}]},
  {id:'cards.deal',lines:[{who:null,text:'Three cards, face down. One of them is the apple. Pick it, and he’s yours. The old man leans over and cuts the deck. He’s very helpful.'}],
   choices:[{text:'The left one.',to:'cards.left'},{text:'The middle one.',to:'cards.middle'},{text:'The right one.',to:'cards.right'}]},
  card('left','It’s a turnip.'),card('middle','It’s a duck.'),card('right','It’s a boot.'),
  {id:'cards.none',lines:[
    {who:null,text:'A turnip, a duck and a boot. There is no apple.'},
    {who:M,text:'But there’s ALWAYS an apple! I never cheat! Somebody took my apple!'},
    {who:O,text:'That’s terrible.'}],
   choices:[under,sleeve,hat]},
  {id:'cards.under',lines:[{who:null,text:'There’s one shoe. Merry says she was wondering about that.'}],choices:[sleeve,hat]},
  {id:'cards.sleeve',lines:[{who:null,text:'There’s nothing up there but an arm. She’s so hurt that she shows you the other one, too.'}],choices:[under,hat]},
  {id:'cards.look',lines:[{who:null,text:'Hat on. Bag packed. Who packs a bag to watch a card game? And that bit of red in his hatband has a corner.'}],
   choices:[{text:'(Pull it out.)',to:'cards.hat'}]},
  {id:'cards.hat',lines:[
    {who:null,text:'It’s the apple.'},
    {who:O,text:'Well, now. How did that get in there?'},
    {who:M,text:'You’ve been losing YOURSELF? All DAY?'}],
   choices:[{text:'Why would you do that?',to:'cards.why'}]},
  {id:'cards.why',lines:[
    {who:O,text:'I’ve sat on that porch for nineteen years and watched the road. I know everybody who ever went down it. I’d like to go down it.'},
    {who:O,text:'And Ned’s twenty-six. He’s home by five every day to cut up my apples. The boy’s never been to a dance.'}],
   choices:[{text:'Did you ever tell him that?',to:'cards.tell'},{text:'What if you don’t like it out there?',to:'cards.like'}]},
  {id:'cards.tell',lines:[{who:O,text:'I told him to pick the middle card. …I know. It’s not the same thing.'}],next:'cards.hill'},
  {id:'cards.like',lines:[{who:O,text:'Then I’ll complain about it. I’ve run out of things to complain about at home.'}],next:'cards.hill'},
  {id:'cards.hill',lines:[
    {who:null,text:'While you talk, he scoots his chair around, a little at a time. Now it’s facing Cider Hill.'},
    {who:M,text:'His boy’s up there on the porch, crying into a broom. Somebody has to go and talk to him. I can’t. I’d win the porch.'}],
   choices:[{text:'I’ll go.',do:{step:'ned'}}]},

  {id:'cards.ned',lines:[
    {who:null,text:'A young man is sweeping a porch. There’s a clean square on the boards, where a chair used to be. He sweeps around it.'},
    {who:N,text:'Sorry! Are you with the card lady? I’ve got eleven coppers and a really good ladder. Would she take a ladder?'}],
   choices:[{text:'Why did you bet his chair?',to:'cards.ned.why'},{text:'He’s fine. He’s giving her advice.',to:'cards.ned.fine'}]},
  {id:'cards.ned.fine',lines:[{who:N,text:'Oh, thank goodness. …Is she all right?'}],next:'cards.ned.why'},
  {id:'cards.ned.why',lines:[
    {who:N,text:'She had a chair with WHEELS. I thought, if I won that, I could take him places. He’d never ask. He just looks at that road.'},
    {who:N,text:'But when she won him, he didn’t even look mad. You talked to him. Does he want to come home?'}],
   choices:[...say,{text:'What do YOU want, Ned?',to:'cards.ned.want'}]},
  {id:'cards.ned.want',lines:[
    {who:N,text:'I want him to be here when I get home. And some days I want to not have to BE home. …That’s awful. Sorry.'}],
   choices:say},
  {id:'cards.ned.road',lines:[
    {who:N,text:'He packed it himself? He can’t even find his socks. He must’ve been at it for days. …Sorry. It’s just dust.'},
    {who:N,text:'Let’s go. I’ll bring the ladder anyway.'}]},
  {id:'cards.ned.home',lines:[
    {who:N,text:'He did? He hates the sun in his eyes. Then he’s… he’s looking for me. Sorry. Where’s my other shoe?'},
    {who:N,text:'Let’s go. I’ll bring the ladder anyway.'}]},

  // ---- the last game ----
  {id:'cards.last',lines:[
    {who:null,when:road,text:'Ned looks at his grandfather. He looks at the hat, and at the red corner sticking out of it. He looks at it for a long time.'},
    {who:null,when:home,text:'Otis sees Ned coming. He takes the red card out of his hat and slides it back into the deck. He thinks nobody saw.'},
    {who:N,text:'One more game, ma’am? For him. I brought a ladder.'}],
   choices:[
    {text:'(Point at the hat.)',when:road,hide:true,to:'cards.point'},{text:'(Don’t say a word.)',when:road,hide:true,to:'cards.lost'},
    {text:'(Pick for Ned.) The left one.',when:home,hide:true,to:'cards.win'},{text:'(Pick for Ned.) The middle one.',when:home,hide:true,to:'cards.win'},{text:'(Pick for Ned.) The right one.',when:home,hide:true,to:'cards.win'}]},
  {id:'cards.point',lines:[{who:null,text:'Ned shakes his head at you, just a little. He knows.'}],next:'cards.lost'},
  {id:'cards.lost',lines:[
    {who:N,text:'The middle one, please.'},
    {who:null,text:'It’s the duck.'},
    {who:N,text:'Oh, no. I lost him. Fair and square.'}],
   choices:[{text:'(Look at Otis.)',to:'cards.lost.otis'}]},
  {id:'cards.lost.otis',lines:[
    {who:O,text:'That boy never could play cards. …Your good shirt’s behind the door, Ned. It’s ironed. For Saturday.'},
    {who:M,text:'So now I’ve got a grandfather. I guess I need a town. He says Applebell. He says by the lamps. He’s already picked the SPOT!'}],
   choices:[{text:'See you there.',do:{step:'town'}}]},
  {id:'cards.win',lines:[
    {who:null,text:'Otis cuts the deck. He’s very helpful. You turn the card over. It’s the apple.'},
    {who:M,text:'I LOST! Did you see that? I’ve never… What do people DO now? Do we shake hands? I’m going to shake everybody’s hand!'}],
   choices:[{text:'(Shake her hand.)',to:'cards.win.home'}]},
  {id:'cards.win.home',lines:[
    {who:M,text:'Take the chair with the wheels, too! Take everything! They’ll finally let me play in a town! Applebell, by the lamps! Come and beat me!'},
    {who:O,text:'What’s for supper?'},
    {who:N,text:'Soup. Sorry.'},
    {who:null,text:'Otis nods. He carries his own bag up the hill. He doesn’t let Ned take it.'}],
   choices:[{text:'(Wave.)',do:{step:'town'}}]},

  // ---- Applebell ----
  {id:'cards.town',lines:[
    {who:OT,when:road,text:'Fifty-three people since breakfast, and I didn’t know one of them. Then you had to come along.'},
    {who:MT,when:home,text:'See the apple on the post? That’s the card I lost with! I nailed it up, so people know they’ve got a chance.'},
    {who:MT,text:'When something big goes down, it leaves a Sigil. Bring me five, and I’ll spin you a weapon. I don’t get to pick which. That’s the fun part.'}],
   choices:[{text:'I’ll bring you Sigils.'},{text:'And if I don’t like it?',to:'cards.like.not'}]},
  {id:'cards.like.not',lines:[
    {who:MT,when:road,text:'Then show it to Otis. He’ll tell you what’s wrong with it. He’ll tell you what’s wrong with you, too. It’s free.'},
    {who:MT,when:home,text:'Then you lost! It’s not so bad. I’ve done it. You get to go home and eat soup.'}]}
];
export const CHOICES={[P]:{answers:['road','home'],at:'cards.ned.why'}};
export const LINES=[
  {who:'master',id:'master.demo.otis',once:true,when:{...road,...won},text:'The old man by the card table has been correcting my posture. I am the teacher here. …It does feel better, though.'},
  {who:'master',id:'master.demo.lost',once:true,when:{...home,...won},text:'I hear somebody beat Merry Copperluck at cards. She told me. She told the well, too.'}
];
