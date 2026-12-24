// DEMO, SHORT STORY C, THE SAD ONE: INDOOR VOICE. He hasn't said a word in his own house for two years, because the bird might learn it.
// Shapes: js/quests/rules.js. The clue stands in the first scene: every night the bird tips her head and waits, "like it's my turn."
import {AT} from './spots.js';
const V='bellwake',Q='demo.quiet',J='demo.june',W='demo.hush',H='demo.harlan',B='demo.pickle';
const say={picked:[J,'say']},keep={picked:[J,'keep']},won={beat:'drownedKeep'},over={quest:[Q,'done']},step=s=>({quest:[Q,s]});
// It takes a while: if the Captain fell before this story ended (the endings called Late), Harlan talks about other things first
const later={any:[{quest:[Q,'say']},{quest:[Q,'keep']},{met:[H,2]}]};
const his={pitch:128,sway:.12,pace:5.8,size:1.16,breath:.44,buzz:'soft',bounce:.03},june={pitch:246,sway:.28,pace:8,size:.96,breath:.16,buzz:'round',bounce:.14};
const NIGHT='’Night, you old goat. Scoot over.';
export const PEOPLE=[
  {id:H,zone:V,name:'Harlan',job:'Whispers',at:AT.harlan,face:.3,color:'#5a6f8f',
    spots:[{when:{any:[step('both'),step('night')]},at:AT.harlanIn,face:.35},{when:step('after'),at:AT.harlanWindow,face:-.5},{when:{...say,...over},at:AT.harlanPorch,face:.35},{when:{...keep,...over},at:AT.gate,face:.2}],
    look:{model:'heroMRobe',hair:'#b8b4ac',dye:{main:'royal',trim:'cream',metal:'slate'},scale:1.02},wear:[['knitCap','#8a4a3a'],['beard','#cfcabf'],['scarf','#d98f4a']],build:[.98,1.06,1],idle:.6,voice:his,
    lines:[
      {id:'demo.harlan.sayAfter',once:true,weight:5,when:{...say,...won,...later},text:'She said “Good night” in MY voice last night. The rest was still June. So we’re about half and half now. That’s how it always was.'},
      {id:'demo.harlan.keepYou',once:true,weight:5,when:{...won,picked:[W,'you'],any:[{...keep,...later}]},text:'She learned “Good night.” In your whisper, {name}. She says your part, and then June’s. I just lie there and listen.'},
      {id:'demo.harlan.keepHim',once:true,weight:5,when:{...won,picked:[W,'him'],any:[{...keep,...later}]},text:'She learned “Good night,” from that one time. She does my part, and then June’s. Both of us. I just lie there and listen.'},
      {id:'demo.harlan.say1',once:true,weight:2,when:say,text:'I’ve been talking all morning. I’m hoarse! She told me to eat something. I couldn’t tell you which of them that was.'},
      {id:'demo.harlan.say2',when:say,text:'She does my cough now, in June’s voice. I laughed so hard that now she does that, too.'},
      {id:'demo.harlan.keep1',once:true,weight:2,when:keep,text:'I put a rug down, for the boots. It’s nice and quiet in there. The good kind. Like when somebody’s reading in the same room.'},
      {id:'demo.harlan.keep2',when:keep,text:'I scoot over every night. She watches me do it. I think she approves.'},
      {id:'demo.harlan.a',text:'Not so loud. She’s got ears like a cat. Don’t tell her I said cat.'}]},
  {id:B,zone:V,name:'Pickle',job:'A magpie',at:AT.pickle,face:-.25,spots:[{when:{...say,...over},at:AT.pickleOut,face:-.2}],body:'magpie',still:true,head:1.35,reach:2.9,color:'#33405f',voice:june,
    lines:[
      {id:'demo.pickle.sayAfter',once:true,weight:5,when:{...say,...won},voice:his,text:'Boots, Pickle!'},
      {id:'demo.pickle.a',text:'Boots, Harlan!'},{id:'demo.pickle.b',text:'Did you eat?'},{id:'demo.pickle.c',text:'Who left this open?'},{id:'demo.pickle.d',text:'That’s my GOOD spoon.'}]}
];
const SAY={memory:'Harlan says good night to June’s bird, and June says good night back. It won’t always be her voice.',reward:{gold:60,xp:180}},
  KEEP={memory:'Harlan knows what the bird is waiting for. He keeps it safe, and every night he scoots over.',reward:{gold:60,xp:180}};
export const QUESTS=[{
  id:Q,name:'Indoor Voice',giver:H,land:V,kind:'side',level:1,needs:{},topic:'About the bird',
  tale:'He hasn’t said a word in his own house for two years.',
  steps:{
    start:{note:'On the road south of Threewinds, a man is waving at you to be quiet.',at:H,talk:'quiet.meet',next:'house'},
    house:{note:'Go into Harlan’s house, east of the road, and find out what the bird is waiting for. Don’t say a word.',at:AT.door,near:1.8,talk:'quiet.house',
      meanwhile:{[H]:'It’s open. Wipe your feet, or you’ll hear about it.'}},
    fetch:{note:'The bird is looking for Harlan to say something. Get him. He’s by the road.',at:H,talk:'quiet.fetch',
      meanwhile:{[B]:'…'}},
    both:{note:'Harlan has gone in. Go with him.',at:AT.door,near:1.8,talk:'quiet.both',next:'after'},
    after:{note:'Harlan is standing out in the grass in his socks. Talk to him.',at:H,talk:'quiet.after',next:'night'},
    night:{note:'Harlan has gone in to bed. Wait outside his window for a minute.',at:AT.watch,near:1.6,talk:'quiet.night',next:[{when:{...say,...won},to:'sayLate'},{when:say,to:'say'},{when:won,to:'keepLate'},{to:'keep'}]}
  },
  end:{
    sayLate:SAY,keepLate:KEEP,say:SAY,keep:KEEP
  },
  trace:'say: the door stands open, Harlan and the perch are out on the step, with two cups between them. keep: a long rug lies on the grass from the road to the door, so that no boots can be heard, and the door knocker wears a sock.'
}];
const talk={text:'Say good night to her, Harlan.',do:{pick:[J,'say']},to:'quiet.say'},safe={text:'Keep it safe. Now you know it’s in there.',do:{pick:[J,'keep']},to:'quiet.keep'};
const boots={text:'(Take off your boots.)',to:'quiet.boots'},look={text:'(Look around.)',to:'quiet.look'},lamp={text:'(Blow out the lamp.)',to:'quiet.lamp'};
const whisper={text:'(Whisper.) “Good night.”',counts:true,do:{pick:[W,'you']},to:'quiet.said'},fetch={text:'(Go and get Harlan.)',counts:true,do:{pick:[W,'him'],step:'fetch'}};
const scoot={who:null,text:'And the magpie shuffles over on her perch, one foot at a time, until there’s room for somebody beside her.'};
export const SCENES=[
  {id:'quiet.meet',lines:[
    {who:null,text:'A man puts a finger to his lips. He looks back at his house. He takes three more steps away from it, and then he breathes out.'},
    {who:H,text:'Sorry. I can’t talk over there. She’ll hear me.'}],
   choices:[{text:'Is somebody sleeping?',to:'quiet.bird'},{text:'Who will?',to:'quiet.bird'}]},
  {id:'quiet.bird',lines:[
    {who:H,text:'The bird. Pickle. She was my wife’s. June’s. June died, two years ago this fall.'},
    {who:H,text:'Pickle does June. The whole voice. “Boots, Harlan!” “Did you eat?” It’s the only place I can still hear her.'},
    {who:H,text:'But there’s only so much room in a bird. If she learns a word from me, she might drop one of June’s. So I don’t say any.'}],
   choices:[{text:'Not one word? In two years?',to:'quiet.sneeze'},{text:'That must be a very quiet house.',to:'quiet.never'}]},
  {id:'quiet.sneeze',lines:[{who:H,text:'I sneezed once, last winter. She sneezed for a month. I lost “Good morning” to that sneeze.'}],next:'quiet.ask'},
  {id:'quiet.never',lines:[{who:H,text:'Oh, no. June was never quiet. It’s just me who is.'}],next:'quiet.ask'},
  {id:'quiet.ask',lines:[
    {who:H,text:'There’s one thing I can’t figure out. Every night, I blow out the lamp, and Pickle tips her head and looks at me. And she waits. Like it’s my turn.'},
    {who:H,text:'You look like you notice things. Would you go in and see what she wants? Only, please. Don’t say anything.'}],
   choices:[{text:'I won’t make a sound.'},{text:'Maybe later.',do:{stay:true}}]},

  {id:'quiet.house',lines:[
    {who:null,text:'One room, very clean. Two cups. One of them has dust in it. A magpie on a perch looks at your feet.'},
    {who:B,text:'Boots, Harlan!'}],
   choices:[boots,look,lamp]},
  {id:'quiet.boots',lines:[
    {who:B,text:'That’s better. Did you eat?'},
    {who:null,text:'It’s a warm voice, and a bossy one. You’ve shaken your head before you know it.'}],choices:[look,lamp]},
  {id:'quiet.look',lines:[{who:null,text:'One side of the blanket is worn thin. The other side is like new. He still sleeps on his own half.'}],choices:[boots,lamp]},
  {id:'quiet.lamp',lines:[{who:null,text:'It goes dark. The magpie tips her head. She looks right at your mouth, and she waits.'}],
   choices:[{text:'(Keep quiet. You promised.)',to:'quiet.wait'},whisper,fetch]},
  {id:'quiet.wait',lines:[{who:null,text:'You wait. She waits. She’s a lot better at it than you are.'}],choices:[whisper,fetch]},
  {id:'quiet.said',lines:[
    {who:B,text:NIGHT},scoot,
    {who:null,text:'Something falls over outside the window. It’s Harlan. He heard.'}],
   choices:[{text:'(Go outside.)',do:{step:'after'}}]},

  {id:'quiet.fetch',lines:[{who:H,text:'What does she want? Is it the seeds? I got her the good seeds.'}],
   choices:[{text:'What did you say to June at night, when the lamp went out?',to:'quiet.fetch.night'}]},
  {id:'quiet.fetch.night',lines:[{who:H,text:'Nothing. Just “Good night, June.” Everybody says good night. …Oh.'}],
   choices:[{text:'I think it’s your turn, Harlan.',do:{step:'both'}}]},
  {id:'quiet.both',lines:[
    {who:null,text:'He takes off his boots. He blows out the lamp. He opens his mouth, and nothing comes out. He tries again.'},
    {who:H,text:'Good night, June.'},
    {who:B,text:NIGHT},scoot]},

  {id:'quiet.after',lines:[
    {who:H,when:{picked:[W,'you']},text:'You said you wouldn’t say anything. …I’m glad you’re no good at it.'},
    {who:H,text:'Forty-one years. I’d say good night, and she’d say that. Every single night. And I forgot it. How do you forget that?'},
    {who:H,text:'I kept so quiet, so I wouldn’t lose any of her. And that one was only waiting for me to say my half.'}],
   choices:[{text:'What are you going to do now?',to:'quiet.do'}]},
  {id:'quiet.do',lines:[
    {who:H,text:'If I say it every night, I’ll hear it every night. But she’ll pick up my voice. A year from now, there won’t be much June left in it.'},
    {who:H,text:'Or I never say it again. Then it stays in there, exactly the way she said it. …What would you do?'}],
   choices:[talk,safe,{text:'What would June say?',to:'quiet.june'}]},
  {id:'quiet.june',lines:[{who:H,text:'“Boots, Harlan.” That’s what June would say. She was never much help with the big things.'}],choices:[talk,safe]},
  {id:'quiet.say',lines:[{who:H,text:'All right. …All right. Would you wait out here a minute? In case I can’t do it.'}]},
  {id:'quiet.keep',lines:[{who:H,text:'Yes. …Yes, I think so, too. Would you wait out here a minute? I don’t want to go in all by myself.'}]},

  // ---- night (js/demo/storyProps.js makes it dark while they talk) ----
  {id:'quiet.night',lines:[
    {who:null,when:say,text:'It gets late. Harlan blows out the lamp. You hear him clear his throat. It takes him three tries.'},
    {who:H,off:true,when:say,text:'Good night, June.'},
    {who:B,off:true,when:say,text:NIGHT},
    {who:null,when:say,text:'A bed creaks. He scoots over.'},
    {who:null,when:keep,text:'It gets late. Harlan blows out the lamp. The bird tips her head and looks at him. He looks at the bird. They wait.'},
    {who:null,when:keep,text:'Nobody says a word. After a while, he scoots over.'}]}
];
export const CHOICES={[J]:{answers:['say','keep'],at:'quiet.do'},[W]:{answers:['you','him'],at:'quiet.lamp'}};
export const LINES=[];
