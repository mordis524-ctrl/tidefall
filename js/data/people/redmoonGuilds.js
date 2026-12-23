// THE PEOPLE OF THE GUILDS' SECOND AND THIRD QUESTS. Same shapes as redmoon.js; redmoonMore.js puts them into the one list.
import {AT} from '../quests/redmoon/places.js';
const by=(p,x,z)=>[p[0]+x,p[1]+z];
const pick=(id,a)=>({picked:[id,a]});
export const GUILDFOLK=[
  {id:'timo',name:'Timo Ferrant',job:'Loses for a living',at:by(AT.countRing,2,1.4),face:0.3,look:{model:'heroRogue',hair:'#5c4632',dye:{main:'teal',trim:'bark',metal:'slate'},scale:1.2},
    voice:{pitch:168,sway:0.2,pace:7.4,size:1.06,breath:0.16,buzz:'reed',bounce:0.1},lines:[
      {id:'timo.win',once:true,weight:2,when:pick('redmoon.loser','win'),text:'I’m teaching a class now. “How to Win Without Showing Off.” Nobody comes. They all want to learn how to fall over.'},
      {id:'timo.lose',once:true,weight:2,when:pick('redmoon.loser','lose'),text:'Three hundred and thirteen. She keeps the count now. She’s made a little chart. There’s a column for “Style.”'},
      {id:'timo.tell',once:true,weight:2,when:pick('redmoon.loser','tell'),text:'We’ve worked on the left foot. It doesn’t know a thing anymore. It’s the best foot I’ve got.'},
      {id:'timo.a',text:'Do you mind if I… whoops. No, I’m fine. That was number four.'}]},
  {id:'bea',name:'Bea',job:'Eight',at:by(AT.countRing,4,.4),face:-0.4,when:{any:[{quest:['redmoon.bestLoser','friday']},{quest:['redmoon.bestLoser','after']},{quest:['redmoon.bestLoser','done']}]},look:{model:'heroF',hair:'#5c4632',dye:{main:'sunflower',trim:'teal',metal:'slate'},scale:0.8},
    voice:{pitch:326,sway:0.3,pace:8.8,size:0.8,breath:0.1,buzz:'soft',bounce:0.2},lines:[
      {id:'bea.a',text:'I can do six of them. Watch. …That one doesn’t count, I slipped.'}]},
  {id:'berta',name:'Berta Lunn',job:'Eighty-eight',at:AT.bertaDoor,face:0.2,look:{model:'heroF',hair:'#f4f1ea',dye:{main:'crimson',trim:'snow',metal:'slate'},scale:0.94,prop:'flourSack'},
    voice:{pitch:238,sway:0.22,pace:7,size:0.9,breath:0.24,buzz:'reed',bounce:0.1},lines:[
      {id:'berta.stay',once:true,weight:2,when:pick('redmoon.thursday','stay'),text:'Thursday was the big fellow. He cries at the sad part of the story. I’ve told him it’s only soup, but it’s the soup that does it.'},
      {id:'berta.go',once:true,weight:2,when:pick('redmoon.thursday','go'),text:'He’s put in a THIRD door. It doesn’t go anywhere. He said, “It’s for the bad days, Mother.” That’s the nicest thing anybody’s ever built me.'},
      {id:'berta.ring',once:true,weight:2,when:pick('redmoon.thursday','ring'),text:'He snores. He puts things on the high shelf. He got up in the night, and asked if I was all right. I threw a shoe at him. I slept like a baby.'},
      {id:'berta.a',text:'Don’t step on that rug.'}]},
  {id:'edgar',name:'Edgar Lunn',job:'Berta’s son',at:by(AT.bertaDoor,1.8,1),face:-0.5,when:{any:[{quest:['redmoon.thursdayQuest','choose']},{quest:['redmoon.thursdayQuest','done']}]},look:{model:'heroM',hair:'#9a948c',dye:{main:'ink',trim:'ink',metal:'slate'},scale:1.36},
    voice:{pitch:94,sway:0.1,pace:5.4,size:1.3,breath:0.16,buzz:'round',bounce:0.03},lines:[
      {id:'edgar.ring',once:true,weight:2,when:pick('redmoon.thursday','ring'),text:'I still have apricot behind my ears. She won’t let me wash it. She says that I should remember.'},
      {id:'edgar.a',text:'She’s a remarkable woman. Watch her left.'}]},
  {id:'abel',name:'Abel Pinder',job:'Baker',at:AT.bakery,face:0.1,look:{model:'heroM',hair:'#d8b98a',dye:{main:'snow',trim:'snow',metal:'slate'},scale:1.24,prop:'rollingPin'},
    voice:{pitch:152,sway:0.2,pace:6.8,size:1.14,breath:0.2,buzz:'round',bounce:0.08},lines:[
      {id:'abel.bun',once:true,weight:2,when:pick('redmoon.baker','bun'),text:'There was a NOTE under the plate! It said, “More cinnamon.” I’ve framed it!'},
      {id:'abel.him',once:true,weight:2,when:pick('redmoon.baker','him'),text:'I can’t tell you where I go on Thursdays. I don’t actually know. They make me shut my eyes. Six very nice people. Seven! No. Six.'},
      {id:'abel.chalk',once:true,weight:2,when:pick('redmoon.baker','chalk'),text:'I’ve lost a ladle! I’ve no idea where it is! It could be ANYWHERE! Would you like a roll? The lady next door’s coming over at two.'},
      {id:'abel.a',text:'Good evening! …Oh, don’t go. Do you want to see the spoons?'}]},
  // one man, two names: nobody knows his until Tansy says it
  {id:'seventh',name:'Somebody',job:'In the chair',at:by(AT.backRoom,1.6,.8),face:-.4,when:{any:[{quest:['redmoon.seventhHook','him']},{quest:['redmoon.seventhHook','a_little']}]},look:{model:'heroMRobe',hair:'#8a8078',dye:{main:'slate',trim:'slate',metal:'slate'},scale:1.16},
    voice:{pitch:160,sway:0.06,pace:5.6,size:1,breath:0.36,buzz:'soft',bounce:0.01},lines:[
      {id:'seventh.bit',text:'Good evening. You’ve got jam on your sleeve. …No, no. It’s gone now.'}]},
  {id:'philip',name:'Philip',job:'Polishes',at:by(AT.backRoom,1.6,.8),face:-.4,when:{any:[{quest:['redmoon.seventhHook','end']},{quest:['redmoon.seventhHook','found']}],not:{any:[pick('redmoon.seventh','bit'),pick('redmoon.seventh','hung')]}},look:{model:'heroMRobe',hair:'#8a8078',dye:{main:'slate',trim:'slate',metal:'slate'},scale:1.16},
    voice:{pitch:160,sway:0.06,pace:5.6,size:1,breath:0.36,buzz:'soft',bounce:0.01},lines:[
      {id:'philip.back',once:true,weight:2,text:'They all talk to me! ALL the time! I’d forgotten how much there is! Somebody asked me what I THINK! I had to go and lie down!'},
      {id:'philip.a',text:'Two sugars. Everybody gets it right, every time. I still say thank you as if they hadn’t.'}]},
  {id:'clementine',name:'Clementine',job:'Right about everything',at:by(AT.lateRoom,3,.4),face:0.2,look:{model:'heroFRobe',hair:'#33241c',dye:{main:'teal',trim:'snow',metal:'slate'},scale:0.96},
    voice:{pitch:286,sway:0.2,pace:9.2,size:0.88,breath:0.08,buzz:'reed',bounce:0.1},lines:[
      {id:'clementine.wrong',once:true,weight:2,when:pick('redmoon.rook','wrong'),text:'I found nine other mistakes in here. I’m not touching them. I don’t know what they’re HOLDING.'},
      {id:'clementine.right',once:true,weight:2,when:pick('redmoon.rook','right'),text:'My arms have muscles now. Otto’s don’t. I’ve measured.'},
      {id:'clementine.asked',once:true,weight:2,when:pick('redmoon.rook','asked'),text:'It’s nice, on Wednesdays. You can’t write when you’re holding up a roof. You have to TALK to people. I’m getting better at it.'},
      {id:'clementine.a',text:'Your slate’s upside down.'}]},
  {id:'rook',name:'A Very Old Rook',job:'Holds up the roof',at:AT.beam,face:0,head:3.2,when:{any:[{quest:['redmoon.copied','beam']},{quest:['redmoon.copied','wrong']},{quest:['redmoon.copied','asked']}]},look:{model:null,body:'oldRook',scale:.5},
    voice:{pitch:132,sway:0.24,pace:8,size:0.7,breath:0.3,buzz:'reed',bounce:0.14},lines:[
      {id:'rook.wrong',once:true,weight:2,when:pick('redmoon.rook','wrong'),text:'Go away. I’m working.'},
      {id:'rook.asked',once:true,weight:2,when:pick('redmoon.rook','asked'),text:'It’s a GOOD cushion. Don’t tell them. I told them that it’s adequate.'}]},
  {id:'grub',name:'Grub',job:'Under the bed',at:by(AT.bumpDoor,3.4,2),face:0.3,when:{not:{quest:['redmoon.nightOff','new']}},look:{model:null,body:'grub',scale:1.5,prop:'strawHat'},
    voice:{pitch:72,sway:0.14,pace:5,size:1.7,breath:0.3,buzz:'round',bounce:0.04},lines:[
      {id:'grub.meet',once:true,weight:2,when:pick('redmoon.grub','meet'),text:'That’s a CLOUD. He told me. They just let it go around loose.'},
      {id:'grub.cover',once:true,weight:2,when:pick('redmoon.grub','cover'),text:'Hhhem. He’s knitted me a scarf now. If this goes on I’ll have to die.'},
      {id:'grub.told',once:true,weight:2,when:pick('redmoon.grub','told'),text:'Thursday tomorrow. I’m bringing him a rock. It’s a really good one.'},
      {id:'grub.a',text:'Four seconds. In. Four seconds. Out. …Sorry. Habit.'}]},
  {id:'hugo',name:'Hugo Penn',job:'Sleeps badly when it’s quiet',at:AT.hugoBed,face:0.1,when:{quest:['redmoon.nightOff','done']},look:{model:'heroM',hair:'#f0ece2',dye:{main:'royal',trim:'snow',metal:'slate'},scale:1.16,prop:'nightshirt'},
    voice:{pitch:140,sway:0.16,pace:5.8,size:1.08,breath:0.26,buzz:'soft',bounce:0.04},lines:[
      {id:'hugo.meet',once:true,weight:2,when:pick('redmoon.grub','meet'),text:'He’s afraid of the dark! HIM! I’ve put a candle under the bed.'},
      {id:'hugo.cover',once:true,weight:2,when:pick('redmoon.grub','cover'),text:'That cough of his isn’t getting any better. I’m thinking of moving the stove.'},
      {id:'hugo.told',once:true,weight:2,when:pick('redmoon.grub','told'),text:'I had a growl ready for him when he came in on Thursday. I’ve been working on it. He said it was very good. A little bored.'},
      {id:'hugo.a',text:'Shh. Listen. …No? You don’t hear it? That’s all right. It isn’t for you.'}]},
  {id:'moll',name:'Moll Fennimore',job:'A ghoul, at the moment',at:AT.marketGate,face:0.5,when:{not:{quest:['redmoon.everybodyOut','new']}},look:{model:'heroFRobe',hair:'#7a2f2a',dye:{main:'snow',trim:'snow',metal:'slate'},scale:1.2,prop:'bedsheet'},
    voice:{pitch:212,sway:0.36,pace:7.4,size:1.06,breath:0.16,buzz:'round',bounce:0.14},lines:[
      {id:'moll.done',once:true,weight:2,when:{quest:['redmoon.everybodyOut','done']},text:'Doris says that I have to think with my knees! I jumped out at a man yesterday, and he said “Good evening” and then “Oh, very good!” TWO good things! I’ve never had a review like it!'},
      {id:'moll.a',text:'RAAAH! …Was that your foot? I’m so sorry.'}]},
  {id:'edda',name:'Edda',job:'Lives downstairs',at:AT.doorstep,face:0.7,look:{model:'heroF',hair:'#b08a5a',dye:{main:'violet',trim:'snow',metal:'sunGold'},scale:1.14,prop:'umbrella'},
    voice:{pitch:222,sway:0.2,pace:7,size:0.98,breath:0.18,buzz:'round',bounce:0.08},lines:[
      {id:'edda.hello',once:true,weight:2,when:pick('redmoon.goodbye','hello'),text:'We say hello all the time now. When he goes to get the milk, and when he comes back. We’re making up for it.'},
      {id:'edda.knock',once:true,weight:2,when:pick('redmoon.goodbye','knock'),text:'He knocks every evening. I’ve told him that he can just come in. He says that he likes the part where I open it.'},
      {id:'edda.a',text:'Oh, don’t mind us. We’re just saying goodbye.'}]},
  {id:'joss',name:'Joss',job:'Lives upstairs',at:by(AT.doorstep,1.8,.9),face:-0.8,look:{model:'heroM',hair:'#6a5a4a',dye:{main:'moss',trim:'bark',metal:'slate'},scale:1.24},
    voice:{pitch:126,sway:0.14,pace:6.2,size:1.14,breath:0.2,buzz:'round',bounce:0.05},lines:[
      {id:'joss.done',once:true,weight:2,when:{quest:['redmoon.goodbyeThen','done']},text:'I finally took out the garbage. It had been three years. It had started a family.'},
      {id:'joss.a',text:'Well! I shouldn’t keep you!'}]},
  {id:'rumor',name:'A Rumor',job:'HAVE YOU HEARD?',at:AT.alley,face:0,head:2.6,when:{quest:['redmoon.rumor','on']},look:{model:null,body:'rumor',scale:3},
    voice:{pitch:190,sway:0.4,pace:10,size:1.5,breath:0.4,buzz:'soft',bounce:0.2},lines:[
      {id:'rumor.a',text:'I HEARD THAT YOU WERE COMING!'}]},
  {id:'dora',name:'Dora Lusk',job:'Has a plate',at:by(AT.mendery,-4,1.6),face:0.4,look:{model:'heroF',hair:'#8a4a32',dye:{main:'royal',trim:'snow',metal:'slate'},scale:1.12,prop:'bluePlate'},
    voice:{pitch:206,sway:0.12,pace:6.4,size:1,breath:0.16,buzz:'reed',bounce:0.04},lines:[
      {id:'dora.crack',once:true,weight:2,when:pick('redmoon.plate','crack'),text:'Twelve pieces! It’s never been twelve before! We counted them together.'},
      {id:'dora.two',once:true,weight:2,when:pick('redmoon.plate','two'),text:'He hit the WALL yesterday! On purpose! I clapped!'},
      {id:'dora.said',once:true,weight:2,when:pick('redmoon.plate','said'),text:'He hummed last night. I said, “I’m sad about my sister.” He said, “I know. That’s what the song’s about.” Thirty years, and I never asked what the song was about.'},
      {id:'dora.a',text:'It bounced.'}]},
  {id:'sim',name:'Sim Lusk',job:'Has a broom',at:AT.luskDoor,face:0.1,look:{model:'heroM',hair:'#a09080',dye:{main:'slate',trim:'bark',metal:'slate'},scale:1.16,prop:'broom'},
    voice:{pitch:134,sway:0.1,pace:6,size:1.08,breath:0.22,buzz:'round',bounce:0.03},lines:[
      {id:'sim.two',once:true,weight:2,when:pick('redmoon.plate','two'),text:'I threw one about the WEATHER on Friday! I just wanted to!'},
      {id:'sim.a',text:'I’ve swept.'}]},
  {id:'nan',name:'Nan Brody',job:'Tomatoes',at:[15,58.4],face:0.2,look:{model:'heroF',hair:'#dcd6cc',dye:{main:'ember',trim:'snow',metal:'slate'},scale:1.06,prop:'tomatoes'},
    voice:{pitch:218,sway:0.18,pace:7,size:0.96,breath:0.18,buzz:'reed',bounce:0.07},lines:[
      {id:'nan.stroke',once:true,weight:2,when:pick('redmoon.oneLetterEnd','stroke'),text:'He says that I wrote NOW. I’d have sworn that I… well. I must have been nicer than I remember.'},
      {id:'nan.her',once:true,weight:2,when:pick('redmoon.oneLetterEnd','her'),text:'I told him all about the wedding. It took me four Thursdays. He asked what kind of cake. TWELVE YEARS, and he asks what kind of cake.'},
      {id:'nan.truth',once:true,weight:2,when:pick('redmoon.oneLetterEnd','truth'),text:'He turned up with a fish kettle. With a RIBBON on it. My husband laughed so hard that he had to be helped to a chair.'},
      {id:'nan.a',text:'These ones are for looking at. Those are for eating.'}]},
  {id:'oskar',name:'Oskar Vell',job:'Isn’t sure what day it is',at:by(AT.mendery,-5.6,.2),face:0.6,look:{model:'heroMRobe',hair:'#c4bcb0',dye:{main:'bark',trim:'snow',metal:'slate'},scale:1.18,prop:'letterBox'},
    voice:{pitch:136,sway:0.16,pace:6,size:1.1,breath:0.22,buzz:'round',bounce:0.05},lines:[
      {id:'oskar.done',once:true,weight:2,when:{quest:['redmoon.oneLetter','done']},text:'Is it Thursday? It isn’t? …Are you SURE? I’ll go anyway. She likes it when I’m early.'},
      {id:'oskar.a',text:'I’ve got an appointment. I think it’s today.'}]}
];
