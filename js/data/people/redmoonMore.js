// MORE PEOPLE OF THE REDMOON COAST: everyone who joined after the first quests. Same shapes as redmoon.js, which puts both lists together.
import {AT} from '../quests/redmoon/places.js';
const by=(p,x,z)=>[p[0]+x,p[1]+z];   // beside a spot, so people move along when it does
const pick=(id,a)=>({picked:[id,a]}),end=(id,out='done')=>({quest:[id,out]});
const LIGHTS='redmoon.lights',KNOT='redmoon.knot';
import {GUILDFOLK} from './redmoonGuilds.js';
export const MORE=[...GUILDFOLK,
  {id:'hazel',name:'Hazel Thrupp',job:'Thrupp’s: we sell what you need',at:AT.breakwater,face:.2,look:{model:'heroF',hair:'#4a2f24',dye:{main:'teal',trim:'snow',metal:'sunGold'},scale:1.14,prop:'lampBoat'},
    spots:[{when:end(LIGHTS,'shop'),at:by(AT.thrupps,2,.6)},{when:end(LIGHTS,'rope'),at:by(AT.thrupps,2,.6)},{when:end(LIGHTS,'answer'),at:by(AT.thrupps,2,.6)},{when:end(LIGHTS),at:by(AT.thrupps,2,.6)}],
    voice:{pitch:232,sway:.2,pace:8.6,size:.98,breath:.1,buzz:'round',bounce:.1},lines:[
      {id:'hazel.told',once:true,weight:2,when:pick('redmoon.lastParcel','told'),text:'I sent the next parcel, too. I can’t knit, so it’s socks. I wrote “sorry” on it. A stone came down, and it was a really big one.'},
      {id:'hazel.usual',once:true,weight:2,when:pick('redmoon.lastParcel','usual'),text:'First one’s finished. It’s got a hole in it. I didn’t put the hole there, it just moved in.'},
      {id:'hazel.asked',once:true,weight:2,when:pick('redmoon.lastParcel','asked'),text:'I’ve been putting a question on every parcel now. She doesn’t always answer. This week I asked if she likes the color. I think that was a yes.'},
      {id:'hazel.a',when:end(LIGHTS),text:'Soap, string, and one left boot, two coppers. Don’t ask me who wants one left boot. Someone will.'},
      {id:'hazel.b',when:{quest:[LIGHTS,'new']},text:'We’re closed. …I’m closed. I’m just out here.'}]},
  {id:'marl',name:'Marl Dunnock',job:'Stonecutter',at:AT.yard,face:.4,look:{model:'heroWarrior',hair:'#3d3530',dye:{main:'slate',trim:'bark',metal:'slate'},scale:1.32,prop:'hammer'},
    spots:[{when:end(KNOT,'holding'),at:[-5,60.6]},{when:end(KNOT,'tap'),at:by(AT.bell,3,1)},{when:end(KNOT,'shaft'),at:by(AT.shaft,2.4,-.6)},{when:end(KNOT,'foreman'),at:by(AT.shaft,2.4,-.6)},{when:end(KNOT,'tell'),at:by(AT.shaft,2.4,-.6)},{when:end(KNOT,'wedge'),at:by(AT.shaft,2.4,-.6)},{when:{quest:['redmoon.sayWhen','start']},at:by(AT.shaft,2.4,-.6)},{when:{quest:['redmoon.sayWhen','well']},at:by(AT.shaft,2.4,-.6)},{when:{quest:['redmoon.sayWhen','loop']},at:by(AT.courtRing,-2,1.4)},{when:{quest:['redmoon.sayWhen','ask']},at:by(AT.bell,-3,1)},{when:{quest:['redmoon.sayWhen','hold']},at:by(AT.bell,-3,1)},{when:end(KNOT),at:AT.marlStall}],
    voice:{pitch:128,sway:.06,pace:5.2,size:1.26,breath:.12,buzz:'reed',bounce:.02},lines:[
      {id:'marl.no',once:true,weight:2,when:{...end(KNOT),...pick('redmoon.letter','no')},text:'You told me the word wasn’t in there. You could have made it easy on yourself. I liked that. Don’t let it go to your head, it echoes.'},
      {id:'marl.yes',once:true,weight:2,when:{...end(KNOT),...pick('redmoon.letter','yes')},text:'I still have the letter. I wrote “sorry” in it myself, at the end. It reads better.'},
      {id:'marl.tried',once:true,weight:2,when:{...end(KNOT),...pick('redmoon.letter','tried')},text:'I held that letter up to the light. The word she crossed out was “sorry.” She’d spelled it right and everything.'},
      {id:'marl.a',when:end(KNOT),text:'Hear that? No, you wouldn’t. That gray one’s lying. Leave it where it is.'},
      {id:'marl.b',when:{quest:[KNOT,'new']},text:'I don’t do towers. I do troughs. Nobody laughs at a trough.'}]},
  {id:'josiah',name:'Josiah',job:'First shift',reach:3.1,at:by(AT.shaft,-1.4,-1.4),face:.6,when:{any:[end(KNOT,'foreman'),{quest:[KNOT,'hold']}]},look:{model:'sailor',scale:1.08,prop:'redSash'},
    voice:{pitch:120,sway:.12,pace:5.6,size:1.2,breath:.34,buzz:'soft',bounce:.04},lines:[
      {id:'josiah.a',when:{quest:[KNOT,'hold']},text:'Evening. Not yet, is it? No, no. I’m fine. I was only asking.'}]},
  // ---- the Evening Class ----
  {id:'dill',name:'Professor Dill',job:'The Evening Class',at:AT.lateRoom,face:.3,look:{model:'heroFRobe',hair:'#dcd8d2',dye:{main:'violet',trim:'ink',metal:'moonsilver'},scale:1.12,prop:'chalk'},
    voice:{pitch:206,sway:.08,pace:6.8,size:1,breath:.16,buzz:'reed',bounce:.02},lines:[
      {id:'dill.went',once:true,weight:2,when:pick('redmoon.merry','went'),text:'She writes to me. She’s lost eight games, two hats and a boot. The spelling’s much better.'},
      {id:'dill.sent',once:true,weight:2,when:pick('redmoon.merry','sent'),text:'I haven’t used the new chalk yet. I’m saving it. Don’t ask me for what, I’ll only make up something clever.'},
      {id:'dill.kept',once:true,weight:2,when:pick('redmoon.merry','kept'),text:'I can write quite small, you know. This will last me another year, if I leave out the vowels.'},
      {id:'dill.coat5',once:true,weight:4,when:pick('redmoon.dismissed','said'),text:'I went down to the harbor. There’s a man down there who shouts. I taught him for two years, and I’d never seen him outdoors. He gave me a squid. What does one DO with it?'},
      {id:'dill.each5',once:true,weight:4,when:pick('redmoon.dismissed','each'),text:'I’ve found out about the snail. Its name is Gerald. It’s been in the stove pipe since the spring. All of them knew. Every one.'},
      {id:'dill.open5',once:true,weight:4,when:pick('redmoon.dismissed','open'),text:'They’ve worked out a game, for the break. It’s got a ball. I asked them what the rules were, and there was a silence, and then they all looked so PLEASED.'},
      {id:'dill.home',when:{member:'mages'},text:'Sit up. You’re sitting? Then sit up more.'},
      {id:'dill.a',text:'Is that a question? It didn’t go up at the end.'}]},
  {id:'otto',name:'Otto',job:'Front bench',at:[-22.6,15.8],face:.4,look:{model:'heroMRobe',hair:'#c78f4a',dye:{main:'royal',trim:'sunflower',metal:'slate'},scale:.82,prop:'scarf'},
    voice:{pitch:334,sway:.2,pace:8.8,size:.78,breath:.08,buzz:'soft',bounce:.14},lines:[
      {id:'otto.coat',once:true,weight:2,when:pick('redmoon.merry','went'),text:'I won Merry’s coat. It’s got thirteen pockets. I’ve only found nine so far, and I can’t find the way out of one of them.'},
      {id:'otto.after5',once:true,weight:4,when:{quest:['redmoon.classDismissed','done']},text:'I went HOME. After class. I’d never done it before. My mom said, “You’re early.” I said, “Early for WHAT?” She didn’t know, either!'},
      {id:'otto.member',when:{member:'mages'},text:'My great-grandfather had this seat. And he left a note in it. It says, “Bring a cushion.”'},
      {id:'otto.a',text:'I know the answer to that. Ask me the question.'}]},
  {id:'merry',name:'Merry Copperluck',job:'Gambler',at:AT.dicePier,face:-.3,look:{model:'heroF',hair:'#d8582a',dye:{main:'violet',trim:'sunflower',metal:'sunGold'},scale:1.1,prop:'dice'},
    voice:{pitch:150,sway:.26,pace:7.8,size:1.08,breath:.14,buzz:'round',bounce:.12},lines:[
      {id:'merry.went',once:true,weight:2,when:end('redmoon.absent','went'),text:'I bet on rain, and it didn’t rain! I bet on heads, and it was tails! I had NO idea! How do you people stand it? It’s marvelous!'},
      {id:'merry.luck',once:true,weight:2,when:{...end('redmoon.absent'),not:pick('redmoon.merry','went')},text:'I rolled a twelve just now, and I thanked the Professor for it, out loud. A gull looked at me. I don’t care. You should always say thank you.'},
      {id:'merry.known',once:true,weight:1,when:{met:['gambler',1]},text:'It’s you! Don’t worry about my table in Applebell Green. I left a sign on it. It says, “Back soon.” That’s even money, at best.'},
      {id:'merry.a',text:'Three to one you walk away. Two to one you come back.'}]},
  // ---- the Ninth Count ----
  {id:'constance',name:'Big Constance',job:'The Ninth Count. Also cooks',at:AT.countHouse,face:.2,look:{model:'heroWarrior',hair:'#8a5a3a',dye:{main:'ember',trim:'snow',metal:'bark'},scale:1.42,prop:'ladle'},
    voice:{pitch:138,sway:.2,pace:6.2,size:1.34,breath:.14,buzz:'round',bounce:.1},lines:[
      {id:'constance.hand',once:true,weight:2,when:pick('redmoon.nine','hand'),text:'The boy from the second row held his hand up at supper yesterday. He only wanted the salt. Seven people passed it.'},
      {id:'constance.soup',once:true,weight:2,when:pick('redmoon.nine','soup'),text:'They all do it now. Everyone who gets knocked down asks about the soup. I’ve had to start making it better.'},
      {id:'constance.stay',once:true,weight:2,when:pick('redmoon.nine','stay'),text:'I lay down in there again last night, after everyone went home. I should fix the eyebrows. …No. I don’t think I will.'},
      {id:'constance.up',once:true,weight:2,when:pick('redmoon.nine','up'),text:'That boot you pulled yourself up on was mine. I’m not saying anything. I’m saying I stood still.'},
      {id:'constance.won',once:true,weight:2,when:pick('redmoon.nine','won'),text:'People keep asking me what it was like. I tell them the truth. It was lovely. I could see the whole ceiling.'},
      {id:'constance.up5',once:true,weight:4,when:pick('redmoon.eight','hand'),text:'Sunday again tomorrow! I’ve got a bruise in the shape of a FISH! Come and watch! Bring your ladle!'},
      {id:'constance.lie5',once:true,weight:4,when:pick('redmoon.eight','lie'),text:'Rufus Dale came. With all three kids. They lay down in there for an hour. The little one says the sun looks like me.'},
      {id:'constance.nine5',once:true,weight:4,when:pick('redmoon.eight','nine'),text:'I caught Davy saying it. “Ten.” I pretended I didn’t hear. You have to let them try things.'},
      {id:'constance.b',when:{member:'fighters'},text:'You’ve got the bad chair. Lean left. Your other left.'},
      {id:'constance.a',text:'Onions. They don’t chop themselves. I’ve asked them to.'}]},
  // ---- the Kindly Dark ----
  {id:'lull',name:'Lull',job:'',at:AT.darkBench,face:.5,spots:[{when:{quest:['redmoon.seventeenQuest','bench']},at:by(AT.mendery,2.6,-1.2)}],look:{model:'heroFRobe',hair:'#2a2630',dye:{main:'ink',trim:'ink',metal:'slate'},scale:1.18,prop:'candleSnuffer'},
    voice:{pitch:196,sway:.05,pace:4.6,size:1.02,breath:.5,buzz:'soft',bounce:0},lines:[
      {id:'lull.cake5',once:true,weight:4,when:pick('redmoon.space','cake'),text:'I opened the shop. I dusted all of it. Somebody came in, and asked me what I sell. And I said, before I could stop myself,'},
      {id:'lull.self5',once:true,weight:4,when:pick('redmoon.space','self'),text:'I did another one yesterday. I said, “It’s cold, I’ll close the window.” All of it. I had to go and tell someone.'},
      {id:'lull.open5',once:true,weight:4,when:pick('redmoon.space','open'),text:'I put lemon in it. He wrote that down, you know, and I never dared to. He was right. He’d have been so'},
      {id:'lull.finish',once:true,weight:2,when:{member:'dark'},text:'There’s a chair in there that’s started to look like you. I’d sit in it, before it gets'},
      {id:'lull.mend',once:true,weight:2,when:{member:'keepers'},text:'I’m not angry. I brought cake, you ate it, and he’s still here. I’ve had much worse evenings than'},
      {id:'lull.song',once:true,weight:2,when:{quest:['redmoon.loudestSong','done']},text:'The Song sent a thank-you note. It’s very short. It’s just the word “The” and then the word'},
      {id:'lull.a',text:'Don’t mind me. Hardly anyone ever'}]},
  {id:'basil',name:'Basil',job:'Keeps a geranium',at:AT.geranium,face:.6,look:{model:'heroM',hair:'#8f8a84',dye:{main:'moss',trim:'snow',metal:'bark'},scale:1.18},
    voice:{pitch:146,sway:.18,pace:6,size:1.06,breath:.26,buzz:'round',bounce:.06},lines:[
      {id:'basil.mina',once:true,weight:2,when:pick('redmoon.song','mina'),text:'She’s gotten worse! Nine years of no practice, and she’s gotten so much worse! I’ve asked her to dinner.'},
      {id:'basil.you',once:true,weight:2,when:pick('redmoon.song','you'),text:'She sang so quietly. She must be getting old. I leave her flowers now. She looks at them as if they’d fallen off a roof.'},
      {id:'basil.basil',once:true,weight:2,when:pick('redmoon.song','basil'),text:'We’ve got a sign for “soup’s ready” now, and one for “rain.” Last night she did a long one I didn’t know. I think it was a joke. I laughed with both arms.'},
      {id:'basil.a',text:'It’s not dead. It’s resting. …It’s dead.'}]},
  {id:'mina',name:'Mina',job:'Reads',at:AT.shutters,face:-.6,look:{model:'heroF',hair:'#d8d2c8',dye:{main:'crimson',trim:'snow',metal:'sunGold'},scale:1.1},
    voice:{pitch:240,sway:.3,pace:7.4,size:1.2,breath:.04,buzz:'reed',bounce:.2},lines:[
      {id:'mina.note5',once:true,weight:4,when:{quest:['redmoon.theWrongNote','done']},text:'A TIN MAN CAME BY! HE BOWED! HE PUT HIS HAND ON THE WALL WHILE I SANG! AT LAST, SOMEBODY WITH MANNERS!'},
      {id:'mina.mina',once:true,weight:2,when:pick('redmoon.song','mina'),text:'PEOPLE KEEP SHUTTING THEIR WINDOWS! I THINK IT’S THE WIND!'},
      {id:'mina.you',once:true,weight:2,when:pick('redmoon.song','you'),text:'THERE WERE FLOWERS HERE AGAIN! WHO’S LOSING ALL THESE FLOWERS?'},
      {id:'mina.basil',once:true,weight:2,when:pick('redmoon.song','basil'),text:'HE CAN’T SPELL! NINE YEARS I LOOKED AT THAT MAN, AND I NEVER KNEW HE COULDN’T SPELL! IT’S ADORABLE!'},
      {id:'mina.a',text:'WHAT? COME INTO THE LIGHT!'}]},
  // ---- Good as New ----
  {id:'pim',name:'Pim Tacker',job:'Good as New',at:by(AT.mendery,-1.6,.4),face:.2,look:{model:'heroRogue',hair:'#d29a5a',dye:{main:'bark',trim:'teal',metal:'sunGold'},scale:1.16,prop:'gluePot'},
    voice:{pitch:204,sway:.28,pace:9.8,size:.98,breath:.14,buzz:'soft',bounce:.18},lines:[
      {id:'pim.wrong5',once:true,weight:4,when:{quest:['redmoon.theWrongNote','done']},text:'Somebody came in and sat on the cushion! For the whole evening! Then they said, “Thanks,” and went home! I didn’t fix ANYTHING! It was my best one!'},
      {id:'pim.finish',once:true,weight:2,when:{member:'dark'},text:'Your boots need new heels. Leave them on the bench. …I’m not doing it for you. It’s for the boots.'},
      {id:'pim.mend',once:true,weight:2,when:{member:'keepers'},text:'Hold this? Great. Now it’s glued to you. It’s fine! It’s fine, it happens to everyone, there’s a bucket.'},
      {id:'pim.marit',once:true,weight:2,when:pick('redmoon.axe','marit'),text:'Those brothers came back! They want a new handle. One that fits their grandma’s hand. I said it won’t fit yours, and they said, “We know.”'},
      {id:'pim.a',text:'If it’s broken, put it on the left. If it’s on the right, it’s fixed. If it’s in the middle, please don’t breathe.'}]},
  {id:'seventeen',name:'Seventeen',job:'Good as New',at:by(AT.mendery,2,.2),face:-.2,look:{model:null,body:'brassMan',scale:1.2},
    voice:{pitch:172,sway:.1,pace:5.4,size:1.1,breath:.02,buzz:'reed',bounce:.06},lines:[
      {id:'seventeen.pim5',once:true,weight:4,when:pick('redmoon.wrongNote','pim'),text:'I’ve written it down for the next fellow. “It goes wrong near the end. Leave it.”'},
      {id:'seventeen.girl5',once:true,weight:4,when:pick('redmoon.wrongNote','girl'),text:'I dreamed somebody was winding me. She was very small, and she had to stop and rest. I waited for her.'},
      {id:'seventeen.both5',once:true,weight:4,when:pick('redmoon.wrongNote','both'),text:'The boy asked if I’d like the window open or closed. I told him. He laughed for quite some time.'},
      {id:'seventeen.still',weight:2,when:{member:'dark'},text:'…'},
      {id:'seventeen.new',once:true,weight:2,when:{member:'keepers'},text:'Pim tells me I don’t care for pears. I had one, to check. He’s quite right. Isn’t that wonderful? Somebody knew.'},
      {id:'seventeen.a',text:'Good mor… good evening. How’s your left knee? You’re walking around it.'}]},
  {id:'wat',name:'Wat',job:'Has an axe',at:AT.brothers,face:.3,when:{not:{quest:['redmoon.handleHead','done']}},look:{model:'heroM',hair:'#6d4a2e',dye:{main:'ember',trim:'bark',metal:'slate'},scale:1.3,prop:'axe'},
    voice:{pitch:110,sway:.12,pace:6.6,size:1.24,breath:.12,buzz:'round',bounce:.06},lines:[{id:'wat.a',text:'It’s the handle that counts. And the head.'}]},
  {id:'gil',name:'Gil',job:'Also has an axe',at:by(AT.brothers,1.5,-.2),face:-.3,when:{not:{quest:['redmoon.handleHead','done']}},look:{model:'heroM',hair:'#6d4a2e',dye:{main:'moss',trim:'bark',metal:'slate'},scale:1.3,prop:'axe'},
    voice:{pitch:116,sway:.14,pace:6.8,size:1.24,breath:.12,buzz:'round',bounce:.06},lines:[{id:'gil.a',text:'He’s been wrong since he was four.'}]},
  {id:'grandpa',name:'A heap of blankets',job:'Snoring',at:by(AT.brothers,-1.5,-1.6),face:.8,when:{not:{quest:['redmoon.handleHead','done']}},look:{model:'heroM',hair:'#f0ece4',dye:{main:'slate',trim:'bark',metal:'slate'},scale:1.2,prop:'wagonAndBlankets'},
    voice:{pitch:104,sway:.16,pace:5.2,size:1.2,breath:.36,buzz:'reed',bounce:.04},lines:[{id:'grandpa.a',text:'Zzz. …Zzz. …Are they looking?'}]},
  // ---- the big fountain ----
  {id:'nello',name:'Nello Bright',job:'Sweeps the fountain',at:AT.sweeper,face:.3,look:{model:'heroM',hair:'#3a2a20',dye:{main:'teal',trim:'bark',metal:'slate'},scale:1.14,prop:'broom'},
    voice:{pitch:164,sway:.22,pace:7.8,size:1.02,breath:.14,buzz:'round',bounce:.12},lines:[
      {id:'nello.true',once:true,weight:2,when:pick('redmoon.coin','true'),text:'Fourteen ducks. I’ve stopped sweeping. I just stand here with my feet in.'},
      {id:'nello.again',once:true,weight:2,when:pick('redmoon.coin','again'),text:'It wrote a new sign. “You may now wish for other people.” Nobody knows what to do. There’s a line. They’re all being so NICE.'},
      {id:'nello.back',once:true,weight:2,when:pick('redmoon.coin','back'),text:'The gulping stopped. It sent back a whole bucket of coins last night, all at once, like it was cleaning out a closet.'},
      {id:'nello.a',text:'“Not possible. She’s your cousin.” I had to give that one back in person.'}]},
  {id:'fountain',name:'The Fountain',job:'Wishes. Returns',at:AT.wishes,face:0,head:.9,look:{model:null},
    voice:{pitch:210,sway:.24,pace:7,size:1.3,breath:.44,buzz:'soft',bounce:.1},lines:[
      {id:'fountain.a',text:'Thank you for your wish. If it doesn’t come back, that’s good news.'}]},
  // ---- the terraces, the aqueduct, the moor ----
  {id:'filomena',name:'Filomena Strand',job:'Looks after the house',at:AT.villa,face:.3,look:{model:'heroF',hair:'#cfc8be',dye:{main:'slate',trim:'snow',metal:'slate'},scale:1.1,prop:'sheets'},
    voice:{pitch:218,sway:.18,pace:7.4,size:.96,breath:.18,buzz:'round',bounce:.08},lines:[
      {id:'filomena.read1',once:true,weight:2,when:pick('redmoon.lady','read'),text:'The lady slept right through breakfast! I’ve never been so shocked! I was lying right there when she did it!'},
      {id:'filomena.read2',when:pick('redmoon.lady','read'),text:'I’ve let the maid go. She was wonderful. I gave her a very good letter.'},
      {id:'filomena.chair1',once:true,weight:2,when:pick('redmoon.lady','chair'),text:'I’ve been keeping the big bed warm for her. It’s the least I can do. It’s a very good bed. She’ll like it.'},
      {id:'filomena.beds1',once:true,weight:2,when:pick('redmoon.lady','beds'),text:'I told them about you. When I was dusting. I said, “Somebody came, and did the corners.”'},
      {id:'filomena.a',text:'If you see a wagon with ten people in it, tell them the kettle’s on.'}]},
  {id:'ines',name:'Ines Calloway',job:'Keeps the toll house',at:AT.tollHouse,face:-.5,look:{model:'heroFRobe',hair:'#6a5444',dye:{main:'royal',trim:'bark',metal:'slate'},scale:1.14,prop:'book'},
    voice:{pitch:190,sway:.12,pace:6.4,size:1.02,breath:.2,buzz:'reed',bounce:.04},lines:[
      {id:'ines.read',once:true,weight:2,when:pick('redmoon.wind','read'),text:'I’ve got all the names now. I read them out in the evening, at the usual time. The girl corrects me. She’s very strict.'},
      {id:'ines.open',once:true,weight:2,when:pick('redmoon.wind','open'),text:'She comes by every day! I never knew the wind liked cards. I wonder why nobody in my family ever thought of opening it.'},
      {id:'ines.wind',once:true,weight:2,when:pick('redmoon.wind','wind'),text:'It knocked four times yesterday. FOUR. I didn’t know what to write. I wrote, “Hello.”'},
      {id:'ines.a',text:'“Wind.” “Wind.” “Light wind.” My father had a real gift for it.'}]},
  {id:'wren',name:'Wren',job:'Knocks',at:AT.eastFarm,face:.2,look:{model:'heroF',hair:'#a8683c',dye:{main:'sunflower',trim:'bark',metal:'slate'},scale:.9},
    voice:{pitch:310,sway:.28,pace:9,size:.84,breath:.1,buzz:'soft',bounce:.18},lines:[
      {id:'wren.wind',once:true,weight:2,when:pick('redmoon.wind','wind'),text:'IT KNOCKED BACK! Grandpa doesn’t believe me! I’m going to do FOUR tomorrow and see what it does!'},
      {id:'wren.a',text:'Three knocks. Not four. Grandpa says four’s just showing off.'}]},
  {id:'rowan',name:'Old Rowan',job:'Wren’s grandfather',at:by(AT.eastFarm,1.4,-.8),face:-.2,look:{model:'heroM',hair:'#f2eee6',dye:{main:'bark',trim:'moss',metal:'slate'},scale:1.12},
    voice:{pitch:112,sway:.12,pace:5,size:1.16,breath:.34,buzz:'soft',bounce:.03},lines:[
      {id:'rowan.read',once:true,weight:2,when:pick('redmoon.wind','read'),text:'I got to thirty-one of them. My mother had thirty-four. I lie awake, and the others come back, one at a time. It’s nice to have the company.'},
      {id:'rowan.a',text:'Beans. It’s always beans. I wouldn’t trust a day that didn’t end in beans.'}]},
  {id:'ida',name:'Ida Tobb',job:'Has a bad back',at:AT.moorHut,face:.3,look:{model:'heroF',hair:'#e9e4da',dye:{main:'moss',trim:'snow',metal:'bark'},scale:.92,prop:'bucket'},
    voice:{pitch:244,sway:.24,pace:7.8,size:.88,breath:.2,buzz:'reed',bounce:.1},lines:[
      {id:'ida.truth',once:true,weight:2,when:pick('redmoon.tobb','truth'),text:'I sleep outside now. Well, I sleep on his arm. It goes up and down. I’ve never been so warm.'},
      {id:'ida.send',once:true,weight:2,when:pick('redmoon.tobb','send'),text:'A tree came down by the door last night. On purpose, I think. It had a ribbon on it. That boy always did bring me sticks.'},
      {id:'ida.stay',once:true,weight:2,when:pick('redmoon.tobb','stay'),text:'It’s the knee today. Ow. …Is he looking? Ow!'},
      {id:'ida.a',text:'Oh, my back.'}]},
  {id:'tobb',name:'Tobb',job:'Ten years old',at:AT.moorWindow,face:.1,head:2.2,when:{not:{quest:['redmoon.smallForHisAge','send']}},look:{model:null,body:'giantAtWindow'},
    voice:{pitch:74,sway:.2,pace:5.4,size:1.9,breath:.24,buzz:'round',bounce:.08},lines:[
      {id:'tobb.truth',once:true,weight:2,when:pick('redmoon.tobb','truth'),text:'I can see your boat from here! There’s a man in it! He’s fishing! He hasn’t caught ANYTHING!'},
      {id:'tobb.a',text:'Shh. She’s doing the knee.'}]},
  {id:'ewan',name:'Ewan Marsh',job:'Six sheep. Six hats',at:AT.moorGate,face:.3,look:{model:'heroM',hair:'#d8d2c6',dye:{main:'bark',trim:'snow',metal:'slate'},scale:1.18,prop:'sheepInHats'},
    voice:{pitch:122,sway:.12,pace:5.6,size:1.14,breath:.26,buzz:'reed',bounce:.04},lines:[
      {id:'ewan.told',once:true,weight:2,when:{...pick('redmoon.ewan','told'),...end('redmoon.moor')},text:'I go up on Sundays. I stand at the end. He gets to me, and he says it, and he sleeps for a whole hour. He doesn’t know who I am. I’m only the right number.'},
      {id:'ewan.saw',once:true,weight:2,when:{...pick('redmoon.ewan','saw'),...end('redmoon.moor')},text:'I took the blanket back to him. He looked at it for the longest time. Then he took his coat off and put it on ME. I had to be dug out.'},
      {id:'ewan.kept',once:true,weight:2,when:{...pick('redmoon.ewan','kept'),...end('redmoon.moor')},text:'Did he say anything? Up there? Anything about… no. You’d have told me. You’ve got an honest sort of face.'},
      {id:'ewan.boss',when:{level:35},text:'If you’re going up there to fight him, I won’t stop you. But let him finish the count first. He gets so near.'},
      {id:'ewan.a',text:'That one’s Margaret. She’d like to eat your sleeve. It isn’t personal.'}]},
  {id:'shepherd',name:'The Shepherd of No Sheep',job:'Counting',at:[-70,-146],face:0,head:6,when:{quest:['redmoon.moor','pasture']},look:{model:null,body:'shepherdOfNoSheep'},
    voice:{pitch:58,sway:.1,pace:3.8,size:2.2,breath:.36,buzz:'round',bounce:0},lines:[{id:'shepherd.a',text:'One. Two.'}]},
  {id:'jo',name:'Jo Tarrow',job:'Blacksmith',at:AT.forge,face:-.4,spots:[{when:{quest:['redmoon.sayWhen','start']},at:by(AT.shaft,-2,1)},{when:{quest:['redmoon.sayWhen','well']},at:by(AT.shaft,-2,1)},{when:{quest:['redmoon.sayWhen','loop']},at:by(AT.courtRing,-4,-.6)},{when:end('redmoon.holdUntil'),at:AT.joStall}],look:{model:'heroWarrior',hair:'#a3401f',dye:{main:'ember',trim:'ink',metal:'slate'},scale:1.3,prop:'hammer'},
    voice:{pitch:178,sway:.3,pace:8.2,size:1.2,breath:.12,buzz:'round',bounce:.16},lines:[
      {id:'jo.done',once:true,weight:2,when:{quest:['redmoon.holdUntil','done']},text:'I’ve made four hundred hooks! I put one up at the tower for Ottavia Crane. She said, “I don’t take my coat off.” I said, “I know. That’s why.”'},
      {id:'jo.a',when:{quest:['redmoon.holdUntil','done']},text:'Winifred says hello. Little Paul doesn’t say anything, he’s shy, he’s an anvil.'},
      {id:'jo.b',text:'Watch the sparks! Sorry! No, I don’t mean you, I mean the tongs!'}]}
];
