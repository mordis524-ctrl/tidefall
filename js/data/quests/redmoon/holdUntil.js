// MAIN QUEST 5: HOLD UNTIL MORNING. A chain that is one link short, and a house that has been lying on its side for a hundred years.
// Shapes: js/quests/rules.js. The turn of the whole land: what the first Bellwarden really ordered, and why nobody ever said "when".
import {AT} from './places.js';
const K='redmoon.whoKnows',N='redmoon.note';
export const QUEST={
  id:'redmoon.holdUntil',name:'Hold Until Morning',giver:'crane',land:'redmoon',kind:'main',level:23,
  topic:'About the chain',
  tale:'Forty cups on a tray, tied down with string.',
  needs:{quest:['redmoon.moor','done']},
  steps:{
    start:{note:'Ottavia Crane has something to tell you about iron.',at:'crane',talk:'until.crane',next:'jo'},
    jo:{note:'Ask Jo Tarrow, the blacksmith, why the chain isn’t finished. Her forge is in the dry riverbed, east of the harbor.',at:'jo',talk:'until.jo',next:'house'},
    house:{note:'Jo has found something in the gravel behind her forge.',at:AT.sidewaysHouse,talk:'until.house',
      next:[{when:{picked:[N,'crane']},to:'crane'},{when:{picked:[N,'bet']},to:'bet'},{to:'market'}]},
    crane:{note:'Take the page to Ottavia Crane.',at:'crane',talk:'until.read.crane',next:'iron'},
    bet:{note:'Take the page to Bet Lowe.',at:'bet',talk:'until.read.bet',next:'iron'},
    market:{note:'Take the page to the market, and give it to the loudest person you know.',at:AT.marketSquare,talk:'until.read.market',next:'iron'},
    iron:{note:'Go back down to Jo Tarrow.',at:'jo',talk:'until.iron',
      next:[{when:{picked:[N,'crane']},to:'told_crane'},{when:{picked:[N,'bet']},to:'told_bet'},{to:'told_all'}]}
  },
  end:{
    told_crane:{memory:'“Hold until morning. I’m going home to make coffee.” Ottavia Crane read it first. She knows how to hold on. She says nobody ever taught her the other thing.',rep:{holdon:4},reward:{gold:220,xp:900}},
    told_bet:{memory:'“Hold until morning. I’m going home to make coffee.” Bet Lowe read it first. Then she climbed four hundred and twelve steps, and didn’t say “I told you so.”',rep:{letgo:4},reward:{gold:220,xp:900}},
    told_all:{memory:'“Hold until morning. I’m going home to make coffee.” The Fish Man read it out to the whole market. Then somebody put a kettle on.',reward:{gold:220,xp:900}}
  },
  trace:'Jo has a forge on your island and a stall in the market. In the riverbed, the chain is gone. The page hangs on the wall at step sixty-one, among the scratches. On the market, forty cups stand on a shelf, and people have started to use them.'
};
export const SCENES=[
  {id:'until.crane',lines:[
    {who:'crane',when:{picked:[K,'crane']},text:'You told me that we’re the ones who pull. I’ve thought about it at every haul since. I’d like it to stop.'},
    {who:'crane',when:{picked:[K,'bet']},text:'Bet Lowe was up here. She’d been crying. We’re the ones who pull, she said, and she said you’d told her first. …That’s fair.'},
    {who:'crane',when:{not:{any:[{picked:[K,'crane']},{picked:[K,'bet']}]}},text:'You’ve been up on Bald Tor, and you haven’t said a word about it to anyone. I know that face. I’ve been wearing it since I was nine. It’s us, isn’t it? We’re the ones who pull.'},
    {who:'crane',text:'So I’ve ordered a chain. Iron doesn’t slip. Nobody would ever have to haul again. It would only hold.'}],
   choices:[
    {text:'And what about her?',to:'until.crane.her'},
    {text:'Is it finished?',to:'until.crane.short'},
    {text:'I need some time to think.',do:{stay:true}}]},
  {id:'until.crane.her',lines:[
    {who:'crane',text:'It wouldn’t pull at her. It wouldn’t do anything to her, ever again. It’s the kindest thing I could think of.'},
    {who:null,text:'She says it to the wall.'}],next:'until.crane.short'},
  {id:'until.crane.short',lines:[
    {who:'crane',text:'It’s one link short. It’s been one link short for a month. Go down and ask Jo Tarrow why. She won’t come up here and tell me, and I’m afraid that’s an answer.'}]},

  // ---- Jo ----
  {id:'until.jo',lines:[
    {who:null,text:'A forge stands out in the open, in the dry riverbed. A big woman with burned sleeves is arguing with a hammer.'},
    {who:'jo',text:'Don’t look at me like that, Winifred. …Oh! Hello! This is Winifred. That’s Little Paul, and those two are the Twins. The tongs are called Sorry, because of what I say when I use them!'},
    {who:null,text:'Behind her lies a chain, back and forth across the gravel, like something asleep. You couldn’t lift one link of it.'}],
   choices:[
    {text:'And what’s that called?',to:'until.jo.name'},
    {text:'I hear it’s one link short.',to:'until.jo.short'}]},
  {id:'until.jo.name',lines:[
    {who:null,text:'She stops laughing. She has a big laugh, and it leaves a big hole.'},
    {who:'jo',text:'That one doesn’t have a name.'}],next:'until.jo.short'},
  {id:'until.jo.short',lines:[
    {who:'jo',text:'Every day I make the last link. I look at it. And then I melt it down again.'},
    {who:'jo',text:'You can untie a rope. It might take you a week, but it’s only fingers. I kept thinking, who’s ever going to open this? And I’m the one who made it. So I know who. Nobody.'}],
   choices:[
    {text:'Why did you take the job?',to:'until.jo.job'},
    {text:'Then don’t finish it.',to:'until.jo.tell'}]},
  {id:'until.jo.job',lines:[{who:'jo',text:'I thought that it was for a boat! A really big one!'}],next:'until.jo.come'},
  {id:'until.jo.tell',lines:[{who:'jo',text:'And tell HER that? Have you met her? She’d say “I see,” and I’d finish it out of pure shame.'}],next:'until.jo.come'},
  {id:'until.jo.come',lines:[
    {who:'jo',text:'Come and look at something. I found it when I was digging for coal. I’ve been hanging my coat in it. I don’t think I should have been.'}]},

  // ---- the house ----
  {id:'until.house',lines:[
    {who:null,text:'It’s a whole house, lying on its side in the gravel, the way the flood put it down. You climb in through a window, and walk on the wall.'},
    {who:null,text:'Nothing’s fallen over. It all fell over at once, a hundred years ago, and it’s been tidy ever since. There’s a brass plate on the door: THEA MORROW, BELLWARDEN.'}],
   choices:[
    {text:'Look at the bed.',to:'until.house.bed'},
    {text:'Look at the kitchen table.',to:'until.house.cups'}]},
  {id:'until.house.bed',lines:[
    {who:null,text:'It’s standing up like a door. There’s a bag tied to the post, packed for one night: a nightgown, an apple, half a candle.'},
    {who:'jo',text:'First Bellwarden there ever was. The one who caught the moon. I always thought she went up in the tower and never came down.'}],
   choices:[
    {text:'Look at the kitchen table.',to:'until.house.cups'}]},
  {id:'until.house.cups',lines:[
    {who:null,text:'There’s a tray on it, tied down with string, so that nothing would slide. On the tray are cups. Each one has a bit of paper on it, with a name.'},
    {who:null,text:'You count forty names. One of them is J. CRANE. There’s one more cup, at the end, and that one only says: “The gentleman at the back.”'},
    {who:null,text:'The kettle’s on the stove.'}],
   choices:[
    {text:'(Look for something written down.)',to:'until.house.page'}]},
  {id:'until.house.page',lines:[
    {who:null,text:'It’s pinned inside the door, where she’d have seen it on her way out. It’s only a copy. She must have sent the other one up to the tower.'},
    {who:null,text:'“To everyone on the rope: Hold until morning. I’m going home to make coffee for all of you. When I get back, we’ll let her go together, nice and slowly, when I say when.”'}],
   choices:[
    {text:'(Read it again.)',to:'until.house.sit'}]},
  {id:'until.house.sit',lines:[
    {who:null,text:'Jo sits down on the wall.'},
    {who:'jo',text:'She went home to put the kettle on.'},
    {who:'jo',text:'And the river came down, and there wasn’t any morning. And they’re still up there. They’ve been holding on for a hundred years, because nobody ever came back to say when.'}],
   choices:[
    {text:'(Take the page off the door.)',to:'until.house.who'}]},
  {id:'until.house.who',lines:[
    {who:'jo',text:'Here. Take the cup, too. The Crane one. She should have that, whatever happens. …Who’s going to read this first?'}],
   choices:[
    {text:'Ottavia Crane.',do:{pick:[N,'crane']},to:'until.house.go'},
    {text:'Bet Lowe.',do:{pick:[N,'bet']},to:'until.house.go'},
    {text:'Everybody.',do:{pick:[N,'market']},to:'until.house.go'}]},
  {id:'until.house.go',lines:[{who:'jo',text:'I’ll stay here and look at the chain. I think that one of us is going to lose.'}]},

  // ---- three first readers ----
  {id:'until.read.crane',lines:[
    {who:null,text:'She reads it. Then she reads it again, with a finger under the words, the way children do.'},
    {who:'crane',text:'“When I say when.” …She was coming back. She was coming back with COFFEE.'},
    {who:null,text:'She puts her free hand over her mouth. You need a moment to see that she’s laughing, and another one to see that she isn’t.'},
    {who:'crane',text:'We’ve been so careful. We taught it to the children. “Hold until morning.” We put it on the coins!'}],
   choices:[
    {text:'Somebody could still say it.',to:'until.read.crane.when'}]},
  {id:'until.read.crane.when',lines:[
    {who:'crane',text:'Yes. I know.'},
    {who:'crane',text:'I’m very good at holding on. It’s all I was ever taught. I don’t know how a person does the other thing.'},
    {who:null,text:'You give her the cup. J. CRANE. She holds it as if it were full.'}]},
  {id:'until.read.bet',lines:[
    {who:null,text:'Bet reads it standing up, next to her cart. Then she reads it sitting down, on the ground, next to her cart.'},
    {who:'bet',text:'A coffee break. My mother and my uncle didn’t speak for thirty years over that rope. I’ve called Ottavia Crane things I couldn’t say in front of the lemons. And it was a COFFEE BREAK.'}],
   choices:[
    {text:'So what will you do?',to:'until.read.bet.stairs'}]},
  {id:'until.read.bet.stairs',lines:[
    {who:'bet',text:'I’m going to climb every one of those stairs, and show her this. And I’m not going to say “I told you so.”'},
    {who:'bet',text:'I’ll think it. She’ll hear me think it.'},
    {who:null,text:'She takes the cup, and wraps it in her apron. Then she goes through the whole crate until she finds the best lemon she has.'}]},
  {id:'until.read.market',lines:[
    {who:'fishman',text:'WHAT’S THIS? “TO EVERYONE ON THE ROPE! HOLD UNTIL MORNING! I’M GOING HOME TO MAKE…”'},
    {who:null,text:'He stops shouting. He reads the rest of it in the voice that he must use at home.'},
    {who:null,text:'No one says a word. An old man looks at the insides of his hands. Then, somewhere at the back, somebody puts a kettle on.'}],
   choices:[
    {text:'(Stay.)',to:'until.read.market.coffee'}]},
  {id:'until.read.market.coffee',lines:[
    {who:null,text:'They drink it standing up, Grip and Slack together, out of whatever there is. Hazel hands around the cup marked J. CRANE. Everybody holds it for a second. Nobody drinks out of it.'},
    {who:null,text:'Then there are three stamps, from up the hill. People put down their cups. It takes them just a little longer than it always has.'}]},

  // ---- iron ----
  {id:'until.iron',lines:[
    {who:null,text:'The chain isn’t there. There’s a great big heap of loose links, and Jo, on top of it, black to the elbows.'},
    {who:'jo',text:'I melted the last one. And then I thought, well, and the one next to it. Do you know, it comes apart like anything, once you start!'},
    {who:'jo',text:'So now I’ve got two tons of iron, and I don’t want to make anything that shuts. What do people need?'}],
   choices:[
    {text:'Hinges.',to:'until.iron.hinges'},
    {text:'Hooks, for their coats.',to:'until.iron.hooks'},
    {text:'Better swords.',to:'until.iron.swords'}]},
  {id:'until.iron.hinges',lines:[{who:'jo',text:'Hinges! Oh, that’s good. A thing whose whole job is that a door can change its mind.'}],next:'until.iron.boat'},
  {id:'until.iron.hooks',lines:[{who:'jo',text:'Hooks! Yes! So that when you come in, there’s a place for you! One for everybody! I’ll start with hers.'}],next:'until.iron.boat'},
  {id:'until.iron.swords',lines:[{who:'jo',text:'HA! There it is! All right. You get swords. But I’m making them with a nice curve, so they’re no good for holding anyone in.'}],next:'until.iron.boat'},
  {id:'until.iron.boat',lines:[
    {who:'jo',text:'That boat of yours. How much does it… never mind. I’ll ask Marl. We’ll push.'},
    {who:null,text:'She packs up her family. Winifred, Little Paul, the Twins. Sorry goes on top.'}]}
];
export const CHOICES={[N]:{answers:['crane','bet','market'],at:'until.house.who'}};
