// DEMO: the people of the golden thread. Fields as in js/quests/rules.js (A PERSON), plus zone = the land they live in, wear and build as in
// js/data/people/redmoonDress.js, body = a body made in code (js/demo/props.js). The people of the short stories: js/data/demo/stories/.
import {HIGH_SPOT} from './high.js';
import {COOK_SPOT} from './cave.js';
const T='applebellGreen',V='bellwake',done={quest:['demo.table','done']},card=n=>({quest:['demo.'+n]}),after={beat:'drownedKeep'};
export const PEOPLE=[
  // ---- Applebell Green ----
  {id:'demo.hattie',zone:T,name:'Hattie Plum',job:'Cooks for everybody',at:[1.75,8.6],face:-.5,color:'#d6426b',
    look:{model:'heroF',hair:'#a8502c',dye:{main:'wine',trim:'cream',metal:'sunGold'},scale:.9},wear:[['apron','#fff4e0'],['bun','#a8502c']],build:[.97,1.14,1.06],
    voice:{pitch:214,sway:.26,pace:8.8,size:1.02,breath:.12,buzz:'round',bounce:.12},
    lines:[
      {id:'demo.hattie.home',when:done,text:'Sit anywhere. Not there, that’s a puddle. There’s a wet fellow coming back to it.'},
      {id:'demo.hattie.wait',text:'I’ve got forty people and no table. I had them eat standing up. It’s just not supper. It’s a line.'}]},
  {id:'demo.dob',zone:T,name:'Dob',job:'Guards the gate',at:[2.5,-14.4],face:-.6,color:'#2f7fc0',
    look:{model:'heroM',hair:'#d9b35c',dye:{main:'teal',trim:'cream',metal:'slate'},scale:.86},wear:[['cap','#2b6f86'],['scarf','#e8b84a']],build:[.96,.95,1.06],idle:1.3,
    voice:{pitch:176,sway:.3,pace:8.2,size:.98,breath:.2,buzz:'soft',bounce:.1},
    lines:[
      {id:'demo.dob.after',once:true,weight:3,when:after,text:'They came back through this morning, with the table. I held the gate again. This time I meant to.'},
      {id:'demo.dob.a',text:'Halt! Oh, it’s you. Go on through. That was a good halt, though, wasn’t it?'},
      {id:'demo.dob.b',text:'If it gets bad out there, drink something. Then get out of the circle. Mother says it’s the other way around.'}]},
  // ---- Bellwake Vale ----
  {id:'demo.marlow',zone:V,name:'Marlow Pike',job:'Mends the road',at:[4.4,100.6],face:-.7,color:'#7d5a2c',
    look:{model:'heroM',hair:'#9a9088',dye:{main:'bark',trim:'cream',metal:'slate'},scale:1.06},wear:[['strawHat','#d9b35c','#3f7d8f'],['moustache','#b9b0a6']],build:[1,1.1,1],idle:.7,
    voice:{pitch:116,sway:.14,pace:6.2,size:1.16,breath:.16,buzz:'reed',bounce:.04},
    lines:[
      {id:'demo.marlow.captain',once:true,weight:3,when:after,text:'Heard the bell out at the Keep last night. It rang for supper, same as always. Only it sounded less like it was asking.'},
      {id:'demo.marlow.a',text:'I mend the road, and then folks walk next to it. There’s something shiny in the grass, and off they go. Can’t say I blame them.'},
      {id:'demo.marlow.b',text:'The road’s the boring part out here. I say that as the man who makes the road.'},
      {id:'demo.marlow.c',text:'If you see something big enough to have its own weather, go around it. That’s not a road tip. That’s just a tip.'}]},
  {id:'demo.knocker',zone:V,name:'The Knocker',job:'Lets people in, or doesn’t',at:[15.1,76.2],face:0,body:'knocker',still:true,color:'#8a6a1c',reach:2.9,head:1.75,
    voice:{pitch:132,sway:.06,pace:6.6,size:1.34,breath:.04,buzz:'reed',bounce:0},
    lines:[
      {id:'demo.knocker.over',once:true,weight:3,when:after,text:'It’s very quiet in there now. Somebody folded all the napkins. I didn’t see who. I’m a door.'},
      {id:'demo.knocker.in',when:{any:[{quest:['demo.table','keep']},{quest:['demo.table','home']},done]},text:'You’re on the list. Wipe your feet.'},
      {id:'demo.knocker.a',text:'Knock, knock. No, that’s your line. We’ll work on it.'}]},
  {id:'demo.bosun',zone:V,name:'The Bosun',job:'Is having a party',at:[86,46.9],face:0,color:'#b0204f',
    look:{model:'drownedSailor',scale:1.62},build:[1,1.14,1],
    voice:{pitch:88,sway:.24,pace:7.4,size:1.4,breath:.2,buzz:'reed',bounce:.16},
    lines:[
      {id:'demo.bosun.over',once:true,weight:3,when:{...after,...card('bosun')},text:'So he finally stopped ringing. Good. GOOD. ...I set my watch by that bell, you know.'},
      {id:'demo.bosun.a',when:card('bosun'),text:'Party’s over. You broke it. It was a good one, though. You were the best part.'},
      {id:'demo.bosun.b',text:'NO NAPKINS! That’s the only rule! We don’t have any OTHER rules!'}]},
  // his guests, until the party turns into a fight
  ...[['drownedGunner',[82.4,51.4],1.2,'Shh. He’s about to do the speech. There’s always a speech.'],['rattlingSkeleton',[90.8,49.6],-1.4,'I don’t know anybody here. I heard music.'],['drownedSailor',[87.7,53.6],2.6,'You can wipe your hands on ANYTHING! It’s wonderful! Then there’s nowhere left to wipe them.'],['drownedSailor',[80.6,47.4],.9,'I came for ten minutes. That was Tuesday.']]
    .map(([model,at,face,text],i)=>({id:'demo.guest'+i,zone:V,name:'Party guest',job:'Supposed to be at supper',at,face,color:'#2c7f86',guest:true,when:{not:{quest:['demo.bosun']}},look:{model,scale:1},voice:{pitch:130+i*34,sway:.24,pace:7+i*.4,size:1.2-i*.06,breath:.2,buzz:'reed',bounce:.12},lines:[{id:'demo.guest'+i+'.a',text}]})),
  {id:'demo.cook',zone:V,name:'Dabney',job:'Ship’s cook, he says',at:COOK_SPOT.at,face:COOK_SPOT.face,color:'#2c7f86',
    look:{model:'drownedSailor',scale:1.02},wear:[['apron','#e9e2d2']],
    voice:{pitch:158,sway:.2,pace:6.8,size:1.08,breath:.34,buzz:'soft',bounce:.06},
    lines:[
      {id:'demo.cook.kind',once:true,weight:2,when:{picked:['demo.soup','kind']},text:'I made another pot. For you. You said it was interesting.'},
      {id:'demo.cook.honest',once:true,weight:2,when:{picked:['demo.soup','honest']},text:'I’ve started on toast. Just toast. It’s going very well. I’ve only lost two.'},
      {id:'demo.cook.a',text:'Mind the pot. It’s not hot. It’s just mean.'}]},
  {id:'demo.lookout',zone:V,name:'Nettie',job:'Lookout',at:HIGH_SPOT.at,face:HIGH_SPOT.face,color:'#6a5ac0',still:true,
    look:{model:'rattlingSkeleton',scale:.72},wear:[['knitCap','#e2574c']],
    voice:{pitch:318,sway:.18,pace:7.4,size:.82,breath:.2,buzz:'soft',bounce:.12},
    lines:[
      {id:'demo.lookout.over',once:true,weight:3,when:after,text:'I counted twenty-eight last night. Twenty-eight! You’re the twenty-eighth. I wrote it down.'},
      {id:'demo.lookout.a',when:card('lookout'),text:'I can see you from here, you know. Wherever you go. I’m not being creepy. It’s my job.'},
      {id:'demo.lookout.b',text:'Twenty-four, twenty-five... Don’t talk. Twenty-six...'}]}
];
