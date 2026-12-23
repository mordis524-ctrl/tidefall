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
      {id:'abel.him',once:true,weight:2,when:pick('redmoon.baker','him'),text:'I can’t tell you where I go on Sundays. I don’t actually know. They make me shut my eyes. Six very nice people. And there’s a seventh one they keep telling me about.'},
      {id:'abel.chalk',once:true,weight:2,when:pick('redmoon.baker','chalk'),text:'I’ve lost a ladle! I’ve no idea where it is! It could be ANYWHERE! Would you like a roll? The lady next door’s coming over later.'},
      {id:'abel.a',text:'Good evening! …Oh, don’t go. Do you want to see the spoons?'}]},
  {id:'oddy',name:'Mrs. Oddy',job:'Never here',at:by(AT.backRoom,1.6,.8),face:-.4,when:{any:[{member:'thieves'},{quest:['redmoon.sameMan','done']}]},look:{model:'heroF',hair:'#8f8378',dye:{main:'slate',trim:'bark',metal:'slate'},scale:1.04},
    voice:{pitch:216,sway:.16,pace:7.8,size:.96,breath:.3,buzz:'soft',bounce:.06},lines:[
      {id:'oddy.tell',once:true,weight:2,when:pick('redmoon.seventh','tell'),text:'I did the locks man’s boots last night. I signed it. ODDY. It felt very forward. He’s left me a pear.'},
      {id:'oddy.abel',once:true,weight:2,when:pick('redmoon.seventh','abel'),text:'He’s much louder than I remembered. But it’s him. I’d know those hands anywhere.'},
      {id:'oddy.tea',once:true,weight:2,when:pick('redmoon.seventh','tea'),text:'He’s been doing more lately, have you noticed? The quiet one. I think he’s happier. I think that somebody’s being nice to him.'},
      {id:'oddy.a',text:'You didn’t see me. …Nobody ever does, dear, I’m not complaining.'}]},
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
      {id:'grub.told',once:true,weight:2,when:pick('redmoon.grub','told'),text:'Monday tomorrow. I’m bringing him a rock. It’s a really good one.'},
      {id:'grub.a',text:'Four seconds. In. Four seconds. Out. …Sorry. Habit.'}]},
  {id:'hugo',name:'Hugo Penn',job:'Sleeps badly when it’s quiet',at:AT.hugoBed,face:0.1,when:{quest:['redmoon.nightOff','done']},look:{model:'heroM',hair:'#f0ece2',dye:{main:'royal',trim:'snow',metal:'slate'},scale:1.16,prop:'nightshirt'},
    voice:{pitch:140,sway:0.16,pace:5.8,size:1.08,breath:0.26,buzz:'soft',bounce:0.04},lines:[
      {id:'hugo.meet',once:true,weight:2,when:pick('redmoon.grub','meet'),text:'He’s afraid of the dark! HIM! I’ve put a candle under the bed.'},
      {id:'hugo.cover',once:true,weight:2,when:pick('redmoon.grub','cover'),text:'That cough of his isn’t getting any better. I’m thinking of moving the stove.'},
      {id:'hugo.told',once:true,weight:2,when:pick('redmoon.grub','told'),text:'I had a growl ready for him when he came in on Monday. I’ve been working on it. He said it was very good. A little bored.'},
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
      {id:'nan.truth',once:true,weight:2,when:pick('redmoon.oneLetterEnd','truth'),text:'He turned up with a gravy boat. With a RIBBON on it. My husband laughed so hard that he had to be helped to a chair.'},
      {id:'nan.a',text:'These ones are for looking at. Those are for eating.'}]},
  {id:'oskar',name:'Oskar Vell',job:'Isn’t sure what day it is',at:by(AT.mendery,-5.6,.2),face:0.6,look:{model:'heroMRobe',hair:'#c4bcb0',dye:{main:'bark',trim:'snow',metal:'slate'},scale:1.18,prop:'letterBox'},
    voice:{pitch:136,sway:0.16,pace:6,size:1.1,breath:0.22,buzz:'round',bounce:0.05},lines:[
      {id:'oskar.done',once:true,weight:2,when:{quest:['redmoon.oneLetter','done']},text:'Is it Thursday? It isn’t? …Are you SURE? I’ll go anyway. She likes it when I’m early.'},
      {id:'oskar.a',text:'I’ve got an appointment. I think it’s today.'}]},
  {id:'davy',name:'Davy',job:'Second row',at:by(AT.countHouse,3,1.4),face:0.3,look:{model:'heroM',hair:'#a0663a',dye:{main:'ember',trim:'snow',metal:'slate'},scale:1.04},
    voice:{pitch:214,sway:0.18,pace:7.8,size:0.98,breath:0.14,buzz:'soft',bounce:0.1},lines:[
      {id:'davy.hand',once:true,weight:2,when:pick('redmoon.eight','hand'),text:'She let me stir. ME. She said, “Don’t stop, and don’t taste it, and if anyone gets knocked out, ring the bell.”'},
      {id:'davy.lie',once:true,weight:2,when:pick('redmoon.eight','lie'),text:'I fell asleep in there yesterday. I woke up, and someone had put a towel under my head. I hadn’t even been hit.'},
      {id:'davy.nine',once:true,weight:2,when:pick('redmoon.eight','nine'),text:'I said it. At home. Under the blanket. “Ten.” Nothing happened. Don’t tell her.'},
      {id:'davy.a',text:'You’ve got the bad chair, right? I had it before you. It gets better in the spring.'}]},
  {id:'cosima',name:'Cosima Vale',job:'Keeps a guesthouse',at:by(AT.guesthouse,-2,1.4),face:0.3,look:{model:'heroFRobe',hair:'#e2dace',dye:{main:'crimson',trim:'snow',metal:'sunGold'},scale:1.14},
    voice:{pitch:224,sway:0.24,pace:7.2,size:1,breath:0.18,buzz:'round',bounce:0.1},lines:[
      {id:'cosima.own',once:true,weight:2,when:pick('redmoon.mustStay','own'),text:'I tell all of them about you! You’ve got the worst manners with a harp, and a very nice way of closing a door. When are you coming back for that button?'},
      {id:'cosima.told',once:true,weight:2,when:pick('redmoon.mustStay','told'),text:'I’ve written to all of them. “Dear Mr. Bell, I know what you did.” Nineteen have answered. They want to come and visit their THINGS.'},
      {id:'cosima.took',once:true,weight:2,when:pick('redmoon.mustStay','took'),text:'Somebody took the label off Mr. Bell’s shoe! Can you imagine? As if I’d need it! I made him a new one. It’s got a ribbon.'},
      {id:'cosima.a',text:'Room four’s free, if you move the harp.'}]},
  {id:'moss',name:'The Substitute',job:'In a robe that’s too small',at:by(AT.lateRoom,-1.6,1.6),face:0.2,head:3,when:{any:[{quest:['redmoon.substitute','lesson']},{quest:['redmoon.substitute','window']},{quest:['redmoon.substitute','seat']},{quest:['redmoon.substitute','told']}]},look:{model:null,body:'moss',scale:2.2,prop:'robe'},
    voice:{pitch:68,sway:0.12,pace:4.8,size:1.9,breath:0.3,buzz:'round',bounce:0.04},lines:[
      {id:'moss.seat',once:true,weight:2,when:pick('redmoon.substitute','seat'),text:'That’s an A. It’s got a roof, and somebody’s sitting on the beam. I know twenty-six people now.'},
      {id:'moss.told',once:true,weight:2,when:pick('redmoon.substitute','told'),text:'She gave my notes back. They were only drawings. She put, “See me.” So I went to see her! We had tea!'},
      {id:'moss.a',text:'Does anybody know? No? Good. I like it when nobody knows.'}]},
  {id:'larch',name:'L. Arch',job:'Member number two',at:AT.larchFoot,face:0,head:7,when:{any:[{quest:['redmoon.dues','arch']},{quest:['redmoon.dues','done']}]},look:{model:null,body:'longlegsArch'},
    voice:{pitch:62,sway:0.16,pace:4.2,size:2.1,breath:0.4,buzz:'soft',bounce:0.06},lines:[
      {id:'larch.meeting',once:true,weight:2,when:pick('redmoon.dues','meeting'),text:'I seconded a motion! I don’t know what it was! I just said “seconded,” and they wrote it DOWN!'},
      {id:'larch.told',once:true,weight:2,when:pick('redmoon.dues','told'),text:'They’ve painted a little door on my foot. It doesn’t open. It’s so that I’ve got one.'},
      {id:'larch.secret',once:true,weight:2,when:pick('redmoon.dues','secret'),text:'Shhh. She’s doing her crossword. She’s stuck on seven down. It’s “bridge.” I can’t TELL her.'},
      {id:'larch.a',text:'…'}]},
  {id:'barnaby',name:'Barnaby Gill',job:'Only passing',at:AT.barrelCorner,face:-0.6,when:{any:[{quest:['redmoon.twelveMinutes','on']},{quest:['redmoon.twelveMinutes','done']}]},look:{model:'heroM',hair:'#e6e2da',dye:{main:'moss',trim:'bark',metal:'slate'},scale:1.12,prop:'lemon'},
    voice:{pitch:140,sway:0.14,pace:6.4,size:1.06,breath:0.24,buzz:'round',bounce:0.08},lines:[
      {id:'barnaby.told',once:true,weight:2,when:pick('redmoon.twelve','told'),text:'She’s asked me what I’d like instead of a lemon. I said, a pear. I’ve been wanting to tell somebody that since I was forty-four.'},
      {id:'barnaby.hand',once:true,weight:2,when:pick('redmoon.twelve','hand'),text:'I go by the red one. So does she. Don’t tell her that I know. …Do you think that she knows?'},
      {id:'barnaby.slow',once:true,weight:2,when:pick('redmoon.twelve','slow'),text:'That clock’s slow again. Isn’t that a stroke of luck?'},
      {id:'barnaby.a',text:'Evening! Only passing.'}]},
  {id:'rosalind',name:'Rosalind Quade',job:'Only passing',at:AT.behindButtons,face:0.6,spots:[{when:pick('redmoon.twelve','told'),at:by(AT.barrelCorner,1.2,.2),face:-.6}],when:{any:[{quest:['redmoon.twelveMinutes','on']},{quest:['redmoon.twelveMinutes','done']}]},look:{model:'heroF',hair:'#d8d2c8',dye:{main:'royal',trim:'snow',metal:'moonsilver'},scale:1.1,prop:'hat'},
    voice:{pitch:206,sway:0.16,pace:6.8,size:1.02,breath:0.14,buzz:'reed',bounce:0.1},lines:[
      {id:'rosalind.told',once:true,weight:2,when:pick('redmoon.twelve','told'),text:'I showed him the place behind the buttons. He brought me a chair for it. We both fit, if I take off my hat.'},
      {id:'rosalind.hand',once:true,weight:2,when:pick('redmoon.twelve','hand'),text:'I still wait back here. It isn’t the same if you just arrive.'},
      {id:'rosalind.slow',once:true,weight:2,when:pick('redmoon.twelve','slow'),text:'Shh. It’s eleven minutes past. Go away, dear, you’ll spoil it.'},
      {id:'rosalind.a',text:'I’m only looking at the buttons.'}]},
  {id:'latch',name:'Mr. Latch',job:'Checkroom',at:AT.checkroom,face:0.1,spots:[{when:pick('redmoon.ticket','self'),at:AT.checkBench},{when:pick('redmoon.ticket','told'),at:AT.checkBench}],look:{model:'heroMRobe',hair:'#f4f1ea',dye:{main:'slate',trim:'crimson',metal:'sunGold'},scale:1.06,prop:'ticketBook'},
    voice:{pitch:150,sway:0.1,pace:6,size:1,breath:0.26,buzz:'reed',bounce:0.04},lines:[
      {id:'latch.self',once:true,weight:2,when:pick('redmoon.ticket','self'),text:'She’s got her own system. It’s by color. A lady came in for her umbrella, and Tibby gave her a red one. The lady said it was much nicer than hers.'},
      {id:'latch.told',once:true,weight:2,when:pick('redmoon.ticket','told'),text:'We go up one step every evening, to get used to it. Tonight we did two. She held my hand. I think she thought that I was holding hers.'},
      {id:'latch.you',once:true,weight:2,when:pick('redmoon.ticket','you'),text:'She came by today, to visit. She rang the bell. She said, “Just looking.” I said, “Take your time, miss.” I had to go in back for a minute.'},
      {id:'latch.done',once:true,weight:2,when:{quest:['redmoon.justForNow','done']},text:'Six thousand and twelve to go. A man picked up a chair this morning. He sat down on it right here, and he didn’t get up for an hour.'},
      {id:'latch.a',text:'Checking in, or picking up? There’s no hurry. There’s really no hurry at all.'}]},
  {id:'tibby',name:'Tibby',job:'Number one',at:by(AT.checkroom,1.6,.8),face:0.4,when:{any:[{quest:['redmoon.justForNow','animals']},{quest:['redmoon.justForNow','counter']},{quest:['redmoon.justForNow','done']}]},spots:[{when:pick('redmoon.ticket','you'),at:by(AT.lemonCart,-2.6,1.2)},{when:pick('redmoon.ticket','self'),at:AT.checkroom},{when:pick('redmoon.ticket','told'),at:by(AT.checkBench,-1.4,0)}],look:{model:'heroF',hair:'#c98a4a',dye:{main:'sunflower',trim:'crimson',metal:'slate'},scale:0.74,prop:'wateringCan'},
    voice:{pitch:318,sway:0.28,pace:8.2,size:0.8,breath:0.1,buzz:'reed',bounce:0.2},lines:[
      {id:'tibby.tooth',once:true,weight:2,when:{quest:['redmoon.justForNow','done'],picked:['redmoon.moon','free']},text:'LOOK! It’s LOOSE! My TOOTH! It’s never done that before! Express, LOOK!'},
      {id:'tibby.hold',once:true,weight:2,when:{quest:['redmoon.justForNow','done'],picked:['redmoon.moon','hold']},text:'I made a mark on the wall, to see if I’m growing. Express is winning.'},
      {id:'tibby.you',once:true,weight:2,when:pick('redmoon.ticket','you'),text:'Bet says that I can stay for a minute. I told her how long mine are. She said, “I know, sweetheart.”'},
      {id:'tibby.self',once:true,weight:2,when:pick('redmoon.ticket','self'),text:'Checking in or picking up? …You don’t have a ticket? That’s okay. What color was it?'},
      {id:'tibby.told',once:true,weight:2,when:pick('redmoon.ticket','told'),text:'That seat’s taken. It’s just for now. …You can have it till she comes.'},
      {id:'tibby.a',text:'You can pet him. He likes it on the edge. He won’t notice till tomorrow.'}]}
];
