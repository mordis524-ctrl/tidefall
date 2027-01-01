// DEMO, SHORT STORY A: GOOD ENOUGH. A stonecutter has been getting ready for twenty-two years to cut one stone. It was open the whole time.
// Shapes: js/quests/rules.js. The clue stands in the first scene: Gert said "open", never "cut", and she ate lunch at the milestone.
// It brings the Stonecutter to Applebell Green (`opens`, `opensWhen`: read by js/demo/index.js like js/data/stalls.js).
import {AT} from './spots.js';
import { NEW } from '../../newLooks.js';   // noStones
const T='applebellGreen',V='bellwake',Q='demo.goodEnough',S='demo.stone',R='demo.roz',RT='demo.rozTown';
const told={picked:[S,'told']},hint={picked:[S,'hint']},moved={any:[{quest:[Q,'town']},{quest:[Q,'done']}]},won={beat:'drownedKeep'};
const over={any:[told,won]};
const voice={pitch:196,sway:.14,pace:7.4,size:1.02,breath:.1,buzz:'reed',bounce:.05};
const look={model:'heroF',hair:'#3a2a24',dye:{main:'teal',trim:'cream',metal:'slate'},scale:1},wear=[['headscarf','#e8b84a'],['apron','#fff4e0'],'hammer'],build=[.98,1.06,1];
export const PEOPLE=[
  {id:R,zone:V,name:'Roz Tiller',job:'Cuts stones',when:{not:moved},at:AT.roz,face:.25,color:'#1f7f86',look,wear,build,idle:.8,voice,
    lines:[{id:'demo.roz.a',text:'Shh. I’m getting ready.'}]},
  {id:RT,zone:T,name:'Roz Tiller',job:'Stonecutter',when:moved,at:AT.rozTown,face:.2,color:'#1f7f86',look,wear,build,idle:.95,voice,
    opens:NEW.noStones?null:'stones',opensWhen:{quest:[Q,'done']},ask:'Can you look at my stones?',back:'Back to town',
    shopHello:['Put them down here. Gently. The bench is level, and I’d like to keep it that way.','Three alike makes a better one. Two alike makes a sad face.','Let’s see what the grass gave you today.'],
    lines:[
      {id:'demo.roz.toldAfter',once:true,weight:4,when:{...told,...won},text:'Gert walked here. Eleven miles, at her age. She looked at the stone, and she looked at me, and she said, “Who told you?”'},
      {id:'demo.roz.hintAfter',once:true,weight:4,when:{quest:[Q,'hint'],...won},text:'You KNEW! You stood there with a face like a shut door, and you KNEW! …I found it at four in the morning. All by myself. Thank you.'},
      {id:'demo.roz.told',when:told,text:'Some nights I lie there and wonder if I’d have seen it by myself. I’d have seen it. …I’d have seen it.'},
      {id:'demo.roz.hint',weight:1,when:{...hint,not:won},text:'I turned my stone around today. I think I like it better from this side. Did you just cough?'},
      {id:'demo.roz.found',weight:1,when:{...hint,...won},text:'If you’d told me, I’d have been so mad at you. …I’m a little mad that you didn’t. Pass me that sandwich.'},
      {id:'demo.roz.b',text:'People ask me how I know where to hit it. I don’t. I ask the stone, and then I wait until it stops lying.'}]},
  {id:'demo.gert',zone:T,name:'Gert',job:'Taught Roz',when:{...won,quest:[Q,'done']},at:AT.gert,face:-.35,color:'#7a4a68',look:{model:'heroFRobe',hair:'#e9e4dc',dye:{main:'slate',trim:'cream',metal:'slate'},scale:.8},
    wear:[['bun','#e9e4dc'],['shawl','#7a4a68'],['glasses','#3a2a20']],build:[.94,1.04,1.1],idle:.5,voice:{pitch:228,sway:.08,pace:5.2,size:.92,breath:.3,buzz:'reed',bounce:0},
    lines:[
      {id:'demo.gert.well',once:true,weight:5,text:'Well?'},
      {id:'demo.gert.told',once:true,weight:3,when:told,text:'You told her. I’m not mad. I had money on thirty years, that’s all.'},
      {id:'demo.gert.hint',once:true,weight:3,when:hint,text:'She woke up the whole street! I heard it from my sister’s, and my sister lives in the next valley. …Good girl.'},
      {id:'demo.gert.a',text:'I’m having my lunch. No, you can’t see where I keep it.'}]}
];
export const QUESTS=[{
  id:Q,name:'Good Enough',giver:R,land:V,kind:'side',level:1,needs:{},topic:'About that stone',
  tale:'Twenty-two years, and not one scratch on it.',
  steps:{
    start:{note:'A woman by the road north of Petal Landing is about to cut a stone. She’s been about to for a while.',at:R,talk:'lunch.meet',next:'mile'},
    mile:{note:'Look at Gert’s old milestone, by the bell at Threewinds. Roz says there’s a crack in it.',at:AT.mileSide,near:1.3,talk:'lunch.mile',next:'back',
      meanwhile:{[R]:'Is it a big crack? No, don’t tell me. Go and look first. Then don’t tell me.'}},
    back:{note:'Gert’s milestone has a lid. Tell Roz, on the road north of Petal Landing.',at:R,talk:'lunch.back',next:'town'},   // `next` and not `step` in the answer: a talk that goes on would otherwise finish the step after it, too
    town:{note:'Roz has gone to cut stones by the forge in Applebell Green. Go and see her there.',zone:T,at:RT,talk:'lunch.town',next:[{when:told,to:'told'},{when:won,to:'hintLate'},{to:'hint'}]}   // hintLate: he only comes back after the Captain, and she tells him right away
  },
  end:{
    told:{memory:'You showed Roz the line around her stone. She’d been practicing for twenty-two years to break into a lunch box.',reward:{gold:60,xp:180}},
    hintLate:{memory:'You saw the line around Roz’s stone, and you didn’t say a word. She found it by herself, at four in the morning.',reward:{gold:60,xp:180}},
    hint:{memory:'You saw the line around Roz’s stone, and you didn’t say a word. She’ll find it. Probably.',reward:{gold:60,xp:180}}
  },
  trace:'Vale: the lid of the milestone at Threewinds stays turned, with a loaf and an apple in it. Town: a workbench beside the forge. told: the stone stands open on it, with a sandwich inside. hint: it stands shut on a cushion, until the Captain has fallen; then it is open.'
}];
const show={text:'(Show her the line.) “Roz. Look at your stone.”',do:{pick:[S,'told']},to:'lunch.told'};
const hush={text:'(Say nothing about the line.) “You’re good enough, Roz.”',do:{pick:[S,'hint']},to:'lunch.hint'};
const go={text:'I’ll go and look at it.'};
export const SCENES=[
  {id:'lunch.meet',lines:[
    {who:null,text:'A woman is looking at a stone the size of a loaf of bread. She picks up her hammer. She puts it down again.'},
    {who:R,text:'Don’t breathe on it, please. I’ve had it for twenty-two years, and there’s not one scratch on it.'}],
   choices:[{text:'What are you waiting for?',to:'lunch.wait'},{text:'It’s a nice rock.',to:'lunch.rock'}]},
  {id:'lunch.rock',lines:[{who:R,text:'It’s not a rock. It’s a test. And you’re four inches too close to it.'}],next:'lunch.wait'},
  {id:'lunch.wait',lines:[
    {who:R,text:'My teacher gave it to me on my last day. “Open it when you’re good enough, Roz.” So I practice. I’ve cut nine thousand stones. Not that one.'},
    {who:R,text:'She sends me a card every winter. It says “Well?” That’s the whole card.'}],
   choices:[{text:'So? Are you good enough?',to:'lunch.crack'},{text:'Nine thousand sounds like plenty.',to:'lunch.plenty'}]},
  {id:'lunch.plenty',lines:[{who:R,text:'Nine thousand and eleven. The last eleven weren’t my best.'}],next:'lunch.crack'},
  {id:'lunch.crack',lines:[
    {who:R,text:'I was going to do it today. I put on a clean apron! Then I walked by Gert’s old milestone at Threewinds, where she always had her lunch. It’s cracked.'},
    {who:R,text:'Gert’s stones don’t crack. If hers can, what am I doing with a hammer? Would you go look at it? I can’t.'}],
   choices:[go,{text:'What was Gert like?',to:'lunch.gert'}]},
  {id:'lunch.gert',lines:[{who:R,text:'Small. Never wrong. She sat down at that milestone every day for thirty years. No basket, no bag. She just sat down, and there was lunch.'}],
   choices:[{text:'Where did it come from?',to:'lunch.where'},go]},
  {id:'lunch.where',lines:[{who:R,text:'I was nineteen. I figured it was something you learn later.'}],choices:[go]},

  {id:'lunch.mile',lines:[{who:null,text:'It’s an old milestone, as high as your waist. A thin line runs around it, near the top.'}],
   choices:[{text:'(Look at the line.)',to:'lunch.line'},{text:'(Push the top.)',to:'lunch.push'},{text:'(Turn the top.)',to:'lunch.turn'}]},
  {id:'lunch.line',lines:[{who:null,text:'Cracks wander. This one goes all the way around and meets itself. There are bread crumbs in it.'}],
   choices:[{text:'(Push the top.)',to:'lunch.push'},{text:'(Turn the top.)',to:'lunch.turn'}]},
  {id:'lunch.push',lines:[{who:null,text:'You push it. You pull it. You try to lift it. It’s a very heavy hat.'}],
   choices:[{text:'(Look at the line.)',to:'lunch.line'},{text:'(Turn the top.)',to:'lunch.turn'}]},
  {id:'lunch.turn',lines:[{who:null,text:'It turns like the lid on a jar. Inside, it’s cool and dry. There’s a salt shaker, a spoon, and a napkin with a G on it.'}],
   choices:[{text:'(It’s a lunch box.)',to:'lunch.box'},{text:'(Take the spoon.)',to:'lunch.spoon'}]},
  {id:'lunch.spoon',lines:[{who:null,text:'You put the spoon back. It’s her spoon.'}],next:'lunch.box'},
  {id:'lunch.box',lines:[{who:null,text:'For thirty years, the whole Vale walked past a stone lunch box. Gert must have had a wonderful time.'}]},

  {id:'lunch.back',lines:[{who:R,text:'How bad is it? Wait. Let me hold on to something. …All right. How bad?'}],
   choices:[{text:'It’s not a crack. It’s a lid.',to:'lunch.lid'},{text:'There’s a spoon in it.',to:'lunch.lid'}]},
  {id:'lunch.lid',lines:[
    {who:R,text:'Gert’s milestone has a LID? Then that’s… THAT’S where she kept her LUNCH!'},
    {who:null,text:'She laughs so hard that she has to lean on the bench. The bench shakes. The stone on it goes click.'},
    {who:null,text:'You look at it. There’s a line around that one, too, thinner than a hair. Roz is wiping her eyes. She hasn’t seen it.'}],
   choices:[show,hush,{text:'If you missed something, would you want to be told?',to:'lunch.ask'}]},
  {id:'lunch.ask',lines:[
    {who:R,text:'If it’s on my face, yes. If it’s in a stone, I’d want to find it myself. Even if it took me till I was ninety.'},
    {who:R,text:'…Then again, I’m forty-one, and my feet hurt. Why? What did I miss?'}],
   choices:[show,{...hush,text:'(Say nothing about the line.) “Not a thing. You’re good enough, Roz.”'}]},
  {id:'lunch.told',lines:[
    {who:null,text:'She puts her thumb on the line. The top turns. It was never locked. Inside there’s a coin, and a note: “Well! Lunch is on me. Gert.”'},
    {who:R,text:'“Open it.” She said OPEN it. She never said cut! Twenty-two years, I’ve been practicing how to break into a lunch box.'}],
   choices:[{text:'So you were good enough.',to:'lunch.told.good'},{text:'Are you mad at her?',to:'lunch.told.mad'}]},
  {id:'lunch.told.good',lines:[{who:R,text:'Good enough to see it. Only you saw it first. …No, that’s fine. It’s fine! Give me a second.'}],next:'lunch.told.go'},
  {id:'lunch.told.mad',lines:[{who:R,text:'I’m going to send HER a card. One word. It won’t be a nice one. …Oh, I miss that woman.'}],next:'lunch.told.go'},
  {id:'lunch.told.go',lines:[{who:R,text:'Well, I’m all done practicing. There’s good light by the forge in Applebell Green. I’m going to cut stones for people. Come by!'}]},
  {id:'lunch.hint',lines:[{who:R,text:'Says who? You’ve looked at maybe four stones in your life.'}],
   choices:[{text:'Says me. Go cut stones for people.',to:'lunch.hint.go'},{text:'Says Gert. She gave it to you, didn’t she?',to:'lunch.hint.go'}]},
  {id:'lunch.hint.go',lines:[
    {who:R,text:'…Huh. All right. There’s good light by the forge in Applebell Green. I’ll cut stones for people. But this one stays shut until I’m sure.'},
    {who:null,text:'She wraps it in her clean apron and picks it up like a baby. The line is facing you the whole time. You don’t say a word. It hurts a little.'}]},

  {id:'lunch.town',lines:[
    {who:R+'Town',when:told,text:'There you are! I ate my lunch out of a stone today. Best sandwich of my life.'},
    {who:R+'Town',when:{...hint,...won},text:'You KNEW! You stood there with a face like a shut door, and you KNEW! I found it at four in the morning! All by MYSELF!'},
    {who:R+'Town',when:{...hint,not:won},text:'There you are! I put my stone up where I can see it. I look at it every morning. It looks back.'},
    {who:R+'Town',text:'Set a Tidestone in your weapon, and whatever the stone does, your weapon does, too. Bring me three alike, and I’ll cut them into one better one.'}],
   choices:[{text:'I’ll bring you some.'},{text:'Where do I find them?',to:'lunch.find'}]},
  {id:'lunch.find',lines:[{who:R+'Town',text:'Big things drop them. So does anybody who thinks he’s big. The rest are just lying around in silly places. Stones have a lot of time.'}]}
];
export const CHOICES={[S]:{answers:['told','hint'],at:'lunch.lid'}};
// What other people in the game say about it (js/data/lines/index.js).
export const LINES=[
  {who:'master',id:'master.demo.stoneTold',once:true,when:{...told,...won},text:'The new stonecutter eats her lunch out of a rock. I’ve lived a long time. I’ve decided not to ask.'},
  {who:'master',id:'master.demo.stoneHint',once:true,when:{...hint,...won},text:'The stonecutter ran down this street at four in the morning, shouting about lunch. You wouldn’t know anything about that?'}
];
export const opened=over;                 // when the stone on her bench stands open (js/demo/storyProps.js)
