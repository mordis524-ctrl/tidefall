// THE PEOPLE OF THE REDMOON COAST, for everything written so far. How they talk is described in docs/design/redmoon-stories.md.
// at = where they stand. spots = [{when, at, face}], the first that fits wins, else `at` (they get around). face = radians, 0 looks at the camera.
// look = a body from js/models.js with dyes (js/data/dyes.js), or a creature. voice = numbers as in js/data/voices.js.
// lines = what they say when no quest needs them. Picked by js/story/facts.js: once = one time only, weight = goes first.
import {AT} from '../quests/redmoon/places.js';
const by=(p,x,z)=>[p[0]+x,p[1]+z];   // beside a spot, so people move along when it does
import {MORE} from './redmoonMore.js';
import {PASSERSBY} from './redmoonPassersby.js';
const pick=(id,a)=>({picked:[id,a]}),end=(id,out='done')=>({quest:[id,out]});
const STEPS='redmoon.steps',THIRD='redmoon.thirdFromTheLeft',MISS='redmoon.nobodyMissesIt',COCK='redmoon.rooster',HALF='redmoon.halfStep',OIL='redmoon.ownLight',DUEL='redmoon.dawnDuel';
const FIRST=[
  // ---- Harbor Row ----
  {id:'wendell',name:'Wendell',job:'Has a boat',at:AT.boat,face:.4,look:{model:'heroMRobe',hair:'#cfd3d6',dye:{main:'slate',trim:'bark',metal:'slate'},scale:1.18,prop:'fishingRod'},
    voice:{pitch:108,sway:.14,pace:5.8,size:1.2,breath:.2,buzz:'round',bounce:.04},lines:[
      {id:'wendell.free1',once:true,weight:6,when:pick('redmoon.moon','free'),text:'Quiet, isn’t it? With all of them gone. I got used to those lights.'},
      {id:'wendell.free2',weight:1,when:pick('redmoon.moon','free'),text:'I still look up there for the rope. Funny what you miss.'},
      {id:'wendell.hold1',once:true,weight:6,when:pick('redmoon.moon','hold'),text:'A bow. They tied up the moon in a bow. I’ve been around knots all my life, and I never saw one that was only there to be polite.'},
      {id:'wendell.hold2',weight:1,when:pick('redmoon.moon','hold'),text:'Nothing biting. She’s watching, though. Makes you want to sit up straighter.'},
      {id:'wendell.told',once:true,weight:3,when:pick('redmoon.rope','told'),text:'Squeezed your hand, did it? And you went and told somebody. Good for you. Most folks keep a thing like that until it goes bad.'},
      {id:'wendell.kept',once:true,weight:3,when:pick('redmoon.rope','kept'),text:'You came down those stairs like somebody carrying a full cup. None of my business. I’ve got the time, if it ever is.'},
      {id:'wendell.asked',once:true,weight:3,when:pick('redmoon.rope','asked'),text:'You got Ottavia Crane to talk about herself? I’ve known that family since the bell had a rope. You’ve got a way with people, {name}.'},
      {id:'wendell.cock',once:true,weight:2,when:pick('redmoon.rooster','island'),text:'That rooster was sick on my good rope, and then he looked at me like I’d done it. We’ll get along.'},
      {id:'wendell.oswin',once:true,weight:2,when:end(THIRD),text:'I heard cheering out of the water. I’ve heard plenty of things out of the water. Never that.'},
      {id:'wendell.a',text:'Nothing biting. That’s all right. It’s mostly the sitting I come for.'},
      {id:'wendell.b',when:end(STEPS),text:'Knees all right? Everybody warns you about the up. Nobody ever warns you about the down.'},
      {id:'wendell.c',when:end(STEPS),text:'Pretty, all those little lamps. You’d think somebody would’ve come to collect them by now.'}]},
  {id:'fishman',name:'The Fish Man',job:'Sells fish',at:AT.fish,spots:[{when:{quest:[STEPS,'haul']},at:[-9.5,64.6]}],face:-.3,look:{model:'heroM',hair:'#2b211c',dye:{main:'teal',trim:'snow',metal:'slate'},scale:1.24},
    voice:{pitch:122,sway:.26,pace:7.6,size:1.2,breath:.12,buzz:'round',bounce:.14},lines:[
      {id:'fishman.free1',once:true,weight:6,when:pick('redmoon.moon','free'),text:'TWICE A DAY! It goes out, and it comes back, and it’s got FISH in it! I don’t know who’s PAYING for this!'},
      {id:'fishman.hold1',once:true,weight:6,when:pick('redmoon.moon','hold'),text:'I tied a bit of net into that rope! That’s MY bit! The third one from the bow! I bring my kids up on Sundays, and I say, THAT’S MY BIT!'},
      {id:'fishman.pulled',once:true,weight:3,when:pick('redmoon.haul','pulled'),text:'It’s you! Gap Two! My wife stood in that spot for twenty years. She’s got a bad shoulder now. She says you may keep it warm.'},
      {id:'fishman.watched',once:true,weight:3,when:pick('redmoon.haul','watched'),text:'No hard feelings about the haul. My brother doesn’t pull either. We still eat together. We just eat faster.'},
      {id:'fishman.oil',once:true,weight:2,when:pick('redmoon.livia','tired'),text:'Bastian told us. The whole street, all at once, with soup going cold. Somebody laughed, and then everybody did. Him too, in the end.'},
      {id:'fishman.sorry',once:true,weight:2,when:{quest:['redmoon.knot','done']},text:'Did you see it? The BELLWARDEN! By the fountain! Saying SORRY! I had a melon with me, I didn’t know where to look!'},
      {id:'fishman.name',once:true,weight:2,when:pick('redmoon.askedFish','yes'),text:'NESTOR! Somebody shouted NESTOR at me! From all the way up there! I dropped a whole tray! Best day of my LIFE!'},
      {id:'fishman.a',text:'Squid! As fresh as it gets! It doesn’t get very fresh! Squid!'},
      {id:'fishman.b',text:'It’s all bay fish now, and there’s less of it every year. The big ones used to come in with the tide, my grandfather said. Imagine. Delivered!'}]},
  {id:'bastian',name:'Bastian Reed',job:'Mends nets',at:AT.berth,face:0,look:{model:'heroM',hair:'#8c7a68',dye:{main:'ink',trim:'slate',metal:'slate'},scale:1.23},
    voice:{pitch:112,sway:.08,pace:5.4,size:1.16,breath:.22,buzz:'reed',bounce:.02},lines:[
      {id:'bastian.truth1',once:true,weight:2,when:end(OIL,'truth'),text:'We talked until the oil ran out. That’s the first time that lamp was ever any use.'},
      {id:'bastian.truth2',when:end(OIL,'truth'),text:'She still comes Tuesdays. She brings a lemon. I bring a fish. Her fellow eats it with us. He laughs at her jokes. I’d forgotten she had jokes.'},
      {id:'bastian.mir1',once:true,weight:2,when:end(OIL,'miracle'),text:'Two families came to see the lamp today. A little boy asked if it ever gets tired. I told him to go buy a cookie.'},
      {id:'bastian.mir2',when:end(OIL,'miracle'),text:'It’s Tuesday tomorrow. I thought I might sit facing the other way for a while.'},
      {id:'bastian.tir1',once:true,weight:2,when:end(OIL,'tired'),text:'You never know how many bowls you own until people start bringing them back empty.'},
      {id:'bastian.tir2',when:end(OIL,'tired'),text:'It’s darker out there without it. I can see the other ones better, though.'},
      {id:'bastian.a',text:'Evening.'}]},
  {id:'livia',name:'Livia',job:'',at:[60.5,109],face:-.8,when:{any:[{quest:[OIL,'boat']},{quest:[OIL,'back']},{quest:[OIL,'truth']}]},spots:[{when:end(OIL,'truth'),at:by(AT.berth,2,.4),face:-1.4}],
    look:{model:'heroF',hair:'#5a3a2c',dye:{main:'moss',trim:'sunflower',metal:'sunGold'},scale:1.2},
    voice:{pitch:214,sway:.2,pace:7.2,size:1.02,breath:.14,buzz:'round',bounce:.06},lines:[
      {id:'livia.truth1',once:true,weight:2,when:end(OIL,'truth'),text:'Eleven years, and the first thing he says to me is, “You’ve been overfilling it.” I nearly pushed him in.'},
      {id:'livia.truth2',when:end(OIL,'truth'),text:'I walked past my old street today. A woman screamed and dropped a pie. I should have thought this through.'},
      {id:'livia.a',text:'You’re on my rope again.'}]},
  // Local 13
  {id:'doris',name:'Doris',job:'Front desk, Local 13',at:AT.bumpDoor,face:.3,look:{model:'skeleton',scale:1.05,prop:'cardigan'},
    voice:{pitch:248,sway:.3,pace:7,size:.94,breath:.18,buzz:'reed',bounce:.14},lines:[
      {id:'doris.sign5',once:true,weight:4,when:pick('redmoon.chair','sign'),text:'A salesman came to the door today, dear. A real one! He tried to sell me a brush! I bought four!'},
      {id:'doris.torn5',once:true,weight:4,when:pick('redmoon.chair','torn'),text:'Children come down and press their noses on the new window. We wave. One of them drew us a picture. We’ve all got the wrong number of legs, and it’s perfect.'},
      {id:'doris.own5',once:true,weight:4,when:pick('redmoon.chair','own'),text:'People from the STREET have started to write in it, dear. Someone put, “Baker. Lonely on Mondays.” So Grub’s gone up there with a chair.'},
      {id:'doris.up',once:true,weight:2,when:pick('redmoon.oswin','up'),text:'He’s told everyone about the hand, dear. He’s told me four times. He does your voice.'},
      {id:'doris.fair',once:true,weight:2,when:pick('redmoon.oswin','fair'),text:'We found the foot! It was in the cake. Nobody’s mad.'},
      {id:'doris.fell',once:true,weight:2,when:pick('redmoon.oswin','fell'),text:'That was the worst falling over I’ve ever seen, and I work with people who do it for a living. Bless you.'},
      {id:'doris.member',when:{member:'monsters'},text:'Good evening, dear. Go right in. There’s cake, and there’s a thing in the bathtub, so use the other bathroom.'},
      {id:'doris.a',text:'Good evening. Are you here to hit anybody?'}]},
  {id:'agnes',name:'Agnes Pinch',job:'Shop steward, Local 13',at:AT.bumpHall,face:.6,look:{model:'crimsonCrab',scale:1,prop:'glasses'},
    voice:{pitch:96,sway:.12,pace:6.6,size:1.4,breath:.1,buzz:'reed',bounce:.05},lines:[
      {id:'agnes.member1',once:true,weight:2,when:{member:'monsters'},text:'Point one, welcome. Point two, there’s a form. Point three, the form got wet. It’s been wet since we moved in.'},
      {id:'agnes.captain',once:true,weight:2,when:{beat:'drownedKeep',member:'monsters'},text:'The Captain never joined, you know. I asked him twice. He said he didn’t need anyone. Point one, everyone says that. Point two, look at him now.'},
      {id:'agnes.a',when:{member:'monsters'},text:'If one of ours jumps out at you on the road, you say “Local 13” in a loud voice. It won’t help. But it’s good for him to hear it.'},
      {id:'agnes.b',text:'We’re in the middle of a meeting. We’re always in the middle of a meeting. That’s how you know it’s working.'}]},
  {id:'oswin',name:'Oswin Pell',job:'Drowned Sailor',at:by(AT.bumpHall,-2,1.4),when:{any:[{quest:[THIRD,'on']},{quest:[THIRD,'done']},{quest:['redmoon.theChair','oswin']}]},spots:[{when:{quest:['redmoon.wayDown','quay']},at:[36.6,91]},{when:end(THIRD),at:AT.posters,face:.2}],face:.2,look:{model:'sailor',scale:1},
    voice:{pitch:166,sway:.16,pace:6.6,size:1.06,breath:.34,buzz:'soft',bounce:.08},lines:[
      {id:'oswin.chair5',once:true,weight:4,when:{quest:['redmoon.theChair','done']},text:'There was a plate. It had “Oswin Pell” on it, with a little ship. I didn’t eat off it. I’ve got it here. Would you like to hold it?'},
      {id:'oswin.up1',once:true,weight:2,when:{...end(THIRD),...pick('redmoon.oswin','up')},text:'I’ve been practicing with my hand out. So far I’ve helped up two crabs and a coat rack.'},
      {id:'oswin.fair1',once:true,weight:2,when:pick('redmoon.oswin','fair'),text:'You didn’t hold back on the last one. Everybody noticed. I’ve had three people ask what it was like.'},
      {id:'oswin.fell1',once:true,weight:2,when:pick('redmoon.oswin','fell'),text:'I haven’t told anyone. Somebody asked how I did it, and I said, “Good evening,” and walked off. I walked into a door. But still.'},
      {id:'oswin.terror',when:{...end(THIRD),...pick('redmoon.oswinTitle','terror')},text:'A child looked at my poster and then at me and said, “Him?” I said, “No, it’s fine, I thought so too.”'},
      {id:'oswin.evening',when:{...end(THIRD),...pick('redmoon.oswinTitle','evening')},text:'Good evening! …People say it back now. All of them. I may have to sit down.'},
      {id:'oswin.third',when:{...end(THIRD),...pick('redmoon.oswinTitle','third')},text:'I stood second from the left yesterday, just to see. It’s not for me.'}]},

  // ---- the Lantern Steps ----
  {id:'linnet',name:'Linnet',job:'Lights the lamps',at:[4,34.6],face:.2,look:{model:'heroF',hair:'#c06a34',dye:{main:'ember',trim:'snow',metal:'sunGold'},scale:.98,prop:'ladder'},
    spots:[
      {when:{quest:[STEPS,'new']},at:AT.firstLamp},{when:{quest:[STEPS,'lamp']},at:AT.firstLamp},{when:{quest:[STEPS,'line']},at:by(AT.tideLine,-3,-.6)},{when:{quest:[STEPS,'haul']},at:[-3.4,63]},
      {when:{quest:[STEPS,'lemons']},at:[4.5,60]},{when:{quest:[STEPS,'knife']},at:[-1.4,35.4]},{when:{quest:[STEPS,'gate']},at:by(AT.gate,1.6,-.6)},{when:{quest:['redmoon.wayDown','line']},at:by(AT.tideLine,0,-1.6)},{when:{quest:['redmoon.sayWhen','bell']},at:by(AT.bell,4.4,2)},{when:pick('redmoon.halfStep','twelve'),at:[14.5,15.5]}],
    voice:{pitch:292,sway:.32,pace:9.4,size:.86,breath:.08,buzz:'soft',bounce:.18},lines:[
      {id:'linnet.free1',once:true,weight:6,when:pick('redmoon.moon','free'),text:'It goes dark, and I light them, and it gets light, and I put them OUT! And then I’m DONE! Every DAY! I’ve got a hobby now! It’s whistling! I’m terrible!'},
      {id:'linnet.free2',weight:1,when:pick('redmoon.moon','free'),text:'You can see all the way to your island in the daytime. It’s so small! You live on a CRUMB!'},
      {id:'linnet.hold1',once:true,weight:6,when:pick('redmoon.moon','hold'),text:'She pulled a face at me! The MOON! I was up on the ladder, and I looked up, and I swear she did! I pulled one back! I think we’re friends!'},
      {id:'linnet.hold2',weight:1,when:pick('redmoon.moon','hold'),text:'Lamp forty works! It’s been fine ever since! It was the rope! It was the ROPE the whole TIME!'},
      {id:'linnet.girl',once:true,weight:3,when:pick('redmoon.knife','girl'),text:'Quill’s banned from the library for a week. She’s reading the street signs. Out loud. With notes.'},
      {id:'linnet.thole',once:true,weight:3,when:pick('redmoon.knife','thole'),text:'You told the sergeant it was HIS? To his FACE? He said “good evening” to me today. I think he’s scared of all of us now.'},
      {id:'linnet.mine',once:true,weight:3,when:pick('redmoon.knife','mine'),text:'That wasn’t your knife. You put your things in the left pocket. I’ve carried a conversation up a hill with you, I notice stuff.'},
      {id:'linnet.count',once:true,weight:2,when:pick('redmoon.halfStep','twelve'),text:'I’ve got two jobs now. Light it, count it, light it, count it. Mr. Tally says I’m a natural. He says it like it hurts.'},
      {id:'linnet.half',once:true,weight:2,when:pick('redmoon.halfStep','met'),text:'There’s a cushion on the stairs. There’s a cushion, and Mr. Tally sits next to it and LAUGHS. I’m not asking. I’m never asking.'},
      {id:'linnet.cock',once:true,weight:2,when:end(COCK),text:'Did you hear it? That awful noise? My grandma sat up in bed and said, “It’s time to get up,” and she doesn’t know why.'},
      {id:'linnet.after',once:true,weight:2,when:{quest:['redmoon.aQuestion','done']},text:'They’re ALL asking each other my question now. An old man stopped me and said, “Fishing. I think I’d go fishing.” I said good for you! Then he cried!'},
      {id:'linnet.song',once:true,weight:2,when:{quest:['redmoon.loudestSong','mina_sang']},text:'I was under that window when she did the end. I fell off the LADDER. It’s so BAD! I waited NINE YEARS for that!'},
      {id:'linnet.a',text:'Lamp forty’s out again. Lamp forty hates me.'},
      {id:'linnet.b',when:end(STEPS),text:'Your blue friend was on the rail this morning. Evening. You know what I mean. I said please, and it let me past.'}]},
  {id:'bet',name:'Bet Lowe',job:'Grows lemons',at:AT.lemonCart,face:-.5,spots:[{when:{quest:['redmoon.supper','table']},at:by(AT.tideLine,2.4,2)},{when:{quest:['redmoon.supper','back']},at:by(AT.tideLine,2.4,2)},{when:{quest:['redmoon.sayWhen','ask']},at:by(AT.bell,3,1.4)},{when:{quest:['redmoon.sayWhen','free']},at:by(AT.bell,3,1.4)},{when:{quest:['redmoon.sayWhen','hold']},at:by(AT.bell,3,1.4)}],look:{model:'heroWarrior',hair:'#6b625c',dye:{main:'moss',trim:'sunflower',metal:'bark'},scale:1.24},
    voice:{pitch:148,sway:.14,pace:6.4,size:1.16,breath:.14,buzz:'reed',bounce:.05},lines:[
      {id:'bet.free1',once:true,weight:6,when:pick('redmoon.moon','free'),text:'It turned yellow! It was three weeks! THREE WEEKS! I’ve been standing in the dark for thirty years with a lantern, like an idiot, and it only wanted three weeks!'},
      {id:'bet.free2',weight:1,when:pick('redmoon.moon','free'),text:'I’ve got half the lower city in my barns. They snore. I’ve waited thirty years to complain about that.'},
      {id:'bet.hold1',once:true,weight:6,when:pick('redmoon.moon','hold'),text:'Ottavia comes up here on Sundays. She doesn’t say much. She sits under a tree with her coat off. She asked me today if the trees like me. I said it’s complicated.'},
      {id:'bet.hold2',weight:1,when:pick('redmoon.moon','hold'),text:'Four years, still. But I caught her leaning over the terrace last night. The moon. I swear she was holding still, so they’d get more light.'},
      {id:'bet.told',once:true,weight:3,when:pick('redmoon.rope','told'),text:'Ottavia’s been polishing that bell all night, and it doesn’t even ring. What did you say to her up there? No. Don’t tell me. Have a lemon.'},
      {id:'bet.girl',once:true,weight:3,when:pick('redmoon.knife','girl'),text:'I hear you gave Quill up to the sergeant. She’s twenty, and she thinks a book is a weapon. Have a lemon. It’s a sour one.'},
      {id:'bet.duel',once:true,weight:2,when:end(DUEL,'dreadful'),text:'Hector Vane came by and asked me to please not free the moon until he’s practiced. I’ve had better reasons. Not many.'},
      {id:'bet.livia',once:true,weight:2,when:end(OIL,'truth'),text:'Livia from the next farm’s been singing in the trees. I’ve told her it scares the lemons. I haven’t told her to stop.'},
      {id:'bet.pulling',once:true,weight:3,when:pick('redmoon.whoKnows','bet'),text:'So I was right. I’ve been right all along, and I did it to her for thirty years, with these. Have a lemon. Have the whole crate, would you? I don’t want to look at them.'},
      {id:'bet.note',once:true,weight:3,when:{quest:['redmoon.holdUntil','done']},text:'Thirty years I’ve been shouting “let go” at people who were only waiting for the coffee. Have a… no. Do you want a cup of coffee?'},
      {id:'bet.a',text:'They call us the Slack. “Slackers.” We liked it, so we had badges made. Do you want a badge? They’re shaped like lemons. They’re mostly just lemons.'},
      {id:'bet.b',when:end(STEPS),text:'My mother’s one of those lights out there. I row out and tell her about the trees. I still say let them go. You can want two things. It’s just tiring.'}]},
  {id:'tansy',name:'Tansy',job:'Sells buttons',at:AT.buttonStall,face:.4,look:{model:'heroFRobe',hair:'#b9b2a8',dye:{main:'rose',trim:'bark',metal:'sunGold'},scale:1.04},
    spots:[{when:{quest:[MISS,'stall']},at:[-16.6,31]}],
    voice:{pitch:226,sway:.18,pace:6.8,size:.94,breath:.2,buzz:'round',bounce:.08},lines:[
      {id:'tansy.went1',once:true,weight:2,when:{...end(MISS),...pick('redmoon.tansy','went')},text:'He’s told me about the roof, dear. All of it. Thirty-one years of roof. I wouldn’t have missed it.'},
      {id:'tansy.quiet1',once:true,weight:2,when:pick('redmoon.tansy','quiet'),text:'He came by for a button today. For the green coat. I said, “You want to eat something, sir.” He said, “I’ve got soup on.” So that’s us caught up.'},
      {id:'tansy.told1',once:true,weight:2,when:pick('redmoon.tansy','told'),text:'I haven’t forgiven you. I’m going to, I can feel it coming on. But not today.'},
      {id:'tansy.tower5',once:true,weight:4,when:pick('redmoon.otherHalf','tower'),text:'We gave a woman back her umbrella today. She’d been looking for it for nine years. She HIT me with it, dear, and then she kissed me.'},
      {id:'tansy.quiet5',once:true,weight:4,when:pick('redmoon.otherHalf','quiet'),text:'I’ve put her button on my good coat. It doesn’t match. I’ve never had one that anybody gave me.'},
      {id:'tansy.keep5',once:true,weight:4,when:pick('redmoon.otherHalf','keep'),text:'“May I?” It’s two words, and I’ve gotten a hat, a chair, and half a pie with it. All those years on tiptoe! I could cry!'},
      {id:'tansy.member',when:{member:'thieves'},text:'Notice anything missing? No? Good. …Good. Never mind, dear.'},
      {id:'tansy.a',text:'Horn, brass, bone and glass. And one that’s laughing, but you have to buy the whole coat.'}]},

  // ---- Upper Row ----
  {id:'thole',name:'Sergeant Thole',job:'Guards the rope',at:AT.guard,face:0,spots:[{when:{quest:[STEPS,'knife']},at:[3.6,33]},{when:{quest:['redmoon.lights','boat']},at:by(AT.landing,1,1)},{when:{quest:['redmoon.supper','cut']},at:by(AT.landing,1,1)},{when:{quest:['redmoon.supper','boat']},at:by(AT.landing,1,1)},{when:{quest:['redmoon.sayWhen','boats']},at:by(AT.courtView,2.4,-.2)},{when:{quest:['redmoon.sayWhen','turned']},at:by(AT.courtView,2.4,-.2)},{when:{quest:['redmoon.wayDown','quay']},at:[43.4,93]}],look:{model:'heroMKnight',hair:'#5b4a3c',dye:{main:'crimson',trim:'ink',metal:'moonsilver'},scale:1.27},
    voice:{pitch:102,sway:.07,pace:5.8,size:1.24,breath:.1,buzz:'reed',bounce:.02},lines:[
      {id:'thole.thole',once:true,weight:3,when:pick('redmoon.knife','thole'),text:'I’ve thrown it away. The knife. There won’t be any more apples. …I’m told the girl’s name is Quill. I’ve told her mine. It’s Amos.'},
      {id:'thole.mine',once:true,weight:3,when:pick('redmoon.knife','mine'),text:'You’ve still got it? In your bag? Good. Keep it down there. I’d take it as a kindness if you never told me where you found it.'},
      {id:'thole.girl',once:true,weight:3,when:pick('redmoon.knife','girl'),text:'You did your duty, I suppose. I did mine. I’ve been feeling unwell since.'},
      {id:'thole.step',once:true,weight:2,when:pick('redmoon.halfStep','thirteen'),text:'Four hundred and thirteen, now. I’ve had to have the law reprinted. It said twelve in the poem.'},
      {id:'thole.lights',once:true,weight:2,when:{quest:['redmoon.lights','told']},text:'She stopped pulling. A whole hour. I rowed out to Ada, and for once I didn’t say good night. I just sat. She didn’t mind. I’d have been told.'},
      {id:'thole.joke',once:true,weight:2,when:pick('redmoon.askedThole','yes'),text:'I went to see the Professor. She told me the end of the joke. It was about my hat. I’ve been laughing on duty. I’m told that’s allowed.'},
      {id:'thole.free1',once:true,weight:6,when:pick('redmoon.moon','free'),text:'We rowed for two days. She sat in front. We didn’t find them. We found a beach, and an enormous amount of sky. I’m going to take her again.'},
      {id:'thole.free2',weight:1,when:pick('redmoon.moon','free'),text:'I don’t guard anything now. I just stand here. People come up and ask me the time. I LIKE it.'},
      {id:'thole.hold1',once:true,weight:6,when:pick('redmoon.moon','hold'),text:'I haven’t turned her around since. Some nights she’s looking at us, and some nights she’s looking out. I think that’s fair.'},
      {id:'thole.hold2',weight:1,when:pick('redmoon.moon','hold'),text:'I’m told I should… no. I think I’ll have a sandwich.'},
      {id:'thole.stood',once:true,weight:4,when:{quest:['redmoon.supper','stood']},text:'I said it. I. Did you notice? I’ve been trying it out. I’d like an egg. I don’t care for this hat. I think that I’m going to rain. …That one didn’t work.'},
      {id:'thole.cover',once:true,weight:4,when:{quest:['redmoon.supper','covered']},text:'Somebody left supper on my boat. There wasn’t a note. There was a hook, though, screwed into the seat, for my coat. I’ve never had a hook.'},
      {id:'thole.named',once:true,weight:4,when:{quest:['redmoon.supper','named']},text:'The girl brought me bread. She sat in the boat for an hour, and asked me things. I didn’t know I had so many answers. You did right. I’m not told so. I think so.'},
      {id:'thole.a',text:'They call us the Grip. It’s meant to be rude. I’ve got a daughter asleep on step fifty-eight. Somebody ought to have a grip.'},
      {id:'thole.b',when:end(STEPS),text:'My wife’s light is the third one out from the harbor wall. I have the late watch, so I can say good night to it. I say it at every bell. It adds up.'}]},
  {id:'quill',name:'Quill',job:'Student, usually',at:[-7,32.4],face:.7,spots:[{when:{quest:[STEPS,'knife']},at:[.4,33]},{when:{quest:['redmoon.aQuestion','on']},at:AT.classStep,face:.5},{when:{quest:['redmoon.supper','table']},at:by(AT.tideLine,-2.2,.8)},{when:{quest:['redmoon.supper','cut']},at:[4.6,34.6]},{when:{quest:['redmoon.supper','back']},at:by(AT.tideLine,-2.2,.8)}],look:{model:'heroRogue',hair:'#1f1a26',dye:{main:'violet',trim:'ink',metal:'moonsilver'},scale:1.12},
    voice:{pitch:258,sway:.26,pace:9,size:.96,breath:.1,buzz:'reed',bounce:.12},lines:[
      {id:'quill.girl1',once:true,weight:3,when:pick('redmoon.knife','girl'),text:'Oh, look. It’s Hers. That’s what I’m calling you. “Hers.” It’s the only word I’ve ever heard you say.'},
      {id:'quill.girl2',when:pick('redmoon.knife','girl'),text:'Can’t talk. I’m not allowed near books, so I’m memorizing you.'},
      {id:'quill.thole',once:true,weight:3,when:pick('redmoon.knife','thole'),text:'He came back and said sorry. The sergeant. He’d written it down first. I corrected his spelling, and we both felt a lot better.'},
      {id:'quill.mine',once:true,weight:3,when:pick('redmoon.knife','mine'),text:'You took the blame for a guard. I’ve been thinking about that all night, and I hate it, because I can’t tell which side it’s on.'},
      {id:'quill.class',once:true,weight:2,when:{quest:['redmoon.aQuestion','done']},text:'You took nine minutes to do what took me two years. I’m not upset. I’ve written a short speech about how I’m not upset.'},
      {id:'quill.supper',once:true,weight:4,when:{quest:['redmoon.supper','done']},text:'I’ve torn up the speech. I’m writing a new one. It’s only got one sentence, and I can’t get it right. It starts with “What do you.”'},
      {id:'quill.a',text:'Bet wants to let the rope out slowly. Slowly! It’s been a hundred years! How much slower does she want it?'}]},
  {id:'corvin',name:'Corvin Hale',job:'Keeps things',at:AT.greenDoor,face:.5,look:{model:'heroMRobe',hair:'#a9a29a',dye:{main:'moss',trim:'bark',metal:'sunGold'},scale:1.2},
    voice:{pitch:142,sway:.22,pace:7.4,size:1.08,breath:.18,buzz:'round',bounce:.09},lines:[
      {id:'corvin.went1',once:true,weight:2,when:{...end(MISS),...pick('redmoon.tansy','went')},text:'She said the soup was cold. Thirty-one years, and she complains about the soup! I haven’t been this happy since I found that bucket.'},
      {id:'corvin.told1',once:true,weight:2,when:{...end(MISS),...pick('redmoon.tansy','told')},text:'She was mad at me for bringing the pot. Then she ate the whole pot. I told everyone at the market. I told a horse.'},
      {id:'corvin.quiet1',once:true,weight:2,when:{...end(MISS),...pick('redmoon.tansy','quiet')},text:'I bought a button today, and the woman gave me two. “In case,” she said. In case of what, I wonder. Very nice woman.'},
      {id:'corvin.song',once:true,weight:2,when:{quest:['redmoon.loudestSong','done']},text:'I’ve lost something, and I can’t think what it is. It’s very quiet without it. I’ve looked under everything.'},
      {id:'corvin.a',text:'Come in, come in! Don’t mind the bathtub. That’s where the lamps live now.'},
      {id:'corvin.b',text:'That? That’s the leg of a chair. The rest of it’s around here. Still good! You’d only need the rest of it.'}]},
  {id:'ambrose',name:'Ambrose Tally',job:'Counts the steps',at:AT.countStep,face:.1,look:{model:'heroMRobe',hair:'#e7e2d8',dye:{main:'royal',trim:'snow',metal:'sunGold'},scale:1.12},
    spots:[{when:pick('redmoon.halfStep','met'),at:by(AT.warmStep,2,1),face:-.8}],
    voice:{pitch:176,sway:.12,pace:7.2,size:.98,breath:.16,buzz:'reed',bounce:.04},lines:[
      {id:'ambrose.met1',once:true,weight:2,when:end(HALF,'met'),text:'Two hundred and six and a half used to be a chest, did you know? Terrible childhood. Very good listener.'},
      {id:'ambrose.met2',when:end(HALF,'met'),text:'I haven’t made it to the top since you came. I get as far as here and somebody says good evening. To be exact, two people.'},
      {id:'ambrose.thir1',once:true,weight:2,when:end(HALF,'thirteen'),text:'I’m on plate two hundred and ninety. My thumb is blue. I’ve never had a better month.'},
      {id:'ambrose.thir2',when:end(HALF,'thirteen'),text:'I still wonder which one it is, you know. I say good evening a little louder in this part, just in case it’s new here.'},
      {id:'ambrose.twel1',once:true,weight:2,when:end(HALF,'twelve'),text:'The girl’s very good. She counts out loud. I sit here and move my lips.'},
      {id:'ambrose.twel2',when:end(HALF,'twelve'),text:'I dreamed about it. Thirteen. It was warm. …Never mind. Careful with that one, please.'},
      {id:'ambrose.a',text:'Careful with that one, please. And that one. To be exact, careful with all of them.'}]},
  {id:'step',name:'A Step',job:'Two hundred and six and a half',at:AT.warmStep,when:{any:[{quest:[HALF,'warm']},{quest:[HALF,'tell']},{quest:[HALF,'done']}]},head:.3,look:{model:null},
    voice:{pitch:84,sway:.1,pace:5,size:1.5,breath:.3,buzz:'round',bounce:.02},lines:[
      {id:'step.met1',once:true,weight:2,when:end(HALF,'met'),text:'He brought me a cushion. It’s for him. But he puts it on me when he goes home.'},
      {id:'step.thir1',once:true,weight:2,when:end(HALF,'thirteen'),text:'I’ve got a NUMBER. It’s on a little plate. He hammered it in himself. It tickled, and I didn’t move at all.'},
      {id:'step.twel1',once:true,weight:2,when:end(HALF,'twelve'),text:'He doesn’t come by now. He used to say good evening. …You could say it, if you want. You don’t have to.'},
      {id:'step.a',text:'Oh! It’s you. Careful, it’s steep here. That’s why I’m here.'}]},

  // ---- the Hanging Gardens ----
  {id:'ansel',name:'Ansel Coop',job:'Keeps the rooster',at:AT.eastWall,face:1.2,look:{model:'heroRanger',hair:'#7c6a58',dye:{main:'bark',trim:'sunflower',metal:'bark'},scale:1.16},
    voice:{pitch:156,sway:.18,pace:6.6,size:1.04,breath:.28,buzz:'soft',bounce:.06},lines:[
      {id:'ansel.isl1',once:true,weight:2,when:end(COCK,'island'),text:'Well? How was it? Did he do it? Did he lift his chin? …And what came up?'},
      {id:'ansel.isl2',when:end(COCK,'island'),text:'I still sit here. It’s a good wall. I’ve started looking the other way sometimes, down at the boats.'},
      {id:'ansel.stay1',once:true,weight:2,when:end(COCK,'stay'),text:'He went off again an hour ago, and I ran out in my nightshirt, looking up. It was only you. No offense.'},
      {id:'ansel.stay2',when:end(COCK,'stay'),text:'Go on, stand there a minute. He’s smelling your hat.'},
      {id:'ansel.a',text:'Shh. He nearly did something.'}]},
  {id:'hector',name:'Hector Vane',job:'About to fight to the death',at:AT.dawnTable,face:.9,look:{model:'heroM',hair:'#efece4',dye:{main:'crimson',trim:'snow',metal:'sunGold'},scale:1.22},
    voice:{pitch:118,sway:.24,pace:6,size:1.2,breath:.24,buzz:'round',bounce:.08},lines:[
      {id:'hector.truth1',once:true,weight:2,when:end(DUEL,'truth'),text:'I was late on Tuesday. Couldn’t find my hat. He’d put his coat on and got as far as the gate. We’ve agreed I’ll buy a second hat.'},
      {id:'hector.dread1',once:true,weight:2,when:end(DUEL,'dreadful'),text:'I’ve been trying to guess what I said. Lucius goes pink. It must have been about his mother.'},
      {id:'hector.now1',once:true,weight:2,when:end(DUEL,'now'),text:'I died on Monday, he died on Wednesday. We’re taking the weekend off.'},
      {id:'hector.a',text:'I’m told dawn is around the corner. I’ve been told that since I had teeth.'}]},
  {id:'pym',name:'Lucius Pym',job:'Also about to fight to the death',at:[-6.6,-11.4],face:-.9,spots:[{when:{quest:[DUEL,'pym']},at:AT.fountain,face:.2}],look:{model:'heroMRobe',hair:'#d9d3c6',dye:{main:'royal',trim:'bark',metal:'moonsilver'},scale:1.14},
    voice:{pitch:170,sway:.12,pace:6.2,size:1.02,breath:.2,buzz:'reed',bounce:.03},lines:[
      {id:'pym.truth1',once:true,weight:2,when:end(DUEL,'truth'),text:'He was late on Tuesday. First time in fifty-four years. I didn’t care for it at all.'},
      {id:'pym.dread1',once:true,weight:2,when:end(DUEL,'dreadful'),text:'Thank you for that. Have some tea. …No? You had some last time.'},
      {id:'pym.now1',once:true,weight:2,when:end(DUEL,'now'),text:'I thought I’d feel different, having won. I feel like a man who has to find his own way home.'},
      {id:'pym.a',text:'Is it cold enough for you? The tea, I mean.'}]},

  // ---- the Bell Court ----
  {id:'crane',name:'Ottavia Crane',job:'The Bellwarden',at:AT.bell,face:0,spots:[{when:{quest:['redmoon.knot','holding']},at:[-3,60]},{when:{quest:['redmoon.supper','table']},at:by(AT.tideLine,2.4,-1.6)},{when:{quest:['redmoon.supper','back']},at:by(AT.tideLine,2.4,-1.6)},{when:{quest:['redmoon.sayWhen','loop']},at:by(AT.courtRing,1.6,.6)}],look:{model:'heroSummoner',hair:'#f3f0ea',dye:{main:'crimson',trim:'sunGold',metal:'sunGold'},scale:1.18},
    voice:{pitch:186,sway:.1,pace:5.6,size:1.04,breath:.12,buzz:'round',bounce:.02},lines:[
      {id:'crane.free1',once:true,weight:6,when:pick('redmoon.moon','free'),text:'I walked down to the harbor today, all four hundred and twelve. And then I had to walk back UP. Did you know about that part? Why does nobody say?'},
      {id:'crane.free2',weight:1,when:pick('redmoon.moon','free'),text:'I keep reaching for it. And then I scratch my nose, instead. I’ve got fifty years of nose to catch up on.'},
      {id:'crane.hold1',once:true,weight:6,when:pick('redmoon.moon','hold'),text:'She squeezes every evening, at about the same time. I think it’s how she says it. So I say it back.'},
      {id:'crane.hold2',weight:1,when:pick('redmoon.moon','hold'),text:'I go home at night now. I leave it hanging there, all by itself, in its bow. It’s always there when I come back. That’s the part I can’t get over.'},
      {id:'crane.told',once:true,weight:3,when:end(STEPS,'told'),text:'I’ve kept my hand on it since you left, in case it did that again. My arm is asleep. I’d be grateful if you told nobody that, either.'},
      {id:'crane.kept',once:true,weight:3,when:end(STEPS,'kept'),text:'You’re sure it was only a rope. Quite sure. Good. …You’d say, though.'},
      {id:'crane.asked',once:true,weight:3,when:end(STEPS,'asked'),text:'I’ve told you one thing in fifty years, and now I keep thinking of others. It’s very inconvenient. Sit down.'},
      {id:'crane.cock',once:true,weight:2,when:end(COCK),text:'Something screamed over my city, and for a moment four hundred people looked east. I haven’t slept. What WAS that?'},
      {id:'crane.pulling',once:true,weight:3,when:pick('redmoon.whoKnows','crane'),text:'I heard what you told me. I’ve heard it four thousand times since, in my own head. At the last haul I stamped twice. Then I stamped the third one. I always do stamp the third one.'},
      {id:'crane.note',once:true,weight:3,when:{quest:['redmoon.holdUntil','done']},text:'I’ve been practicing. I stand here when there’s nobody around, and I try to say it. “Wh.” That’s as far as I get. “Wh.”'},
      {id:'crane.pulled',when:{...pick('redmoon.haul','pulled'),not:{quest:[STEPS,'new']}},text:'I can tell every hand on this line. The baker pulls when he’s angry. You pull like you’ve got somewhere to be.'},
      {id:'crane.morning',once:true,weight:3,when:pick('redmoon.josiah','morning'),text:'I took a whole hour off. I went and looked at a tree. I kept my hand out the entire time, like an idiot, and nobody said a word.'},
      {id:'crane.hold',once:true,weight:3,when:pick('redmoon.josiah','hold'),text:'I’ve been going down to the well at night. I don’t say anything. I just breathe when he does.'},
      {id:'crane.truth',once:true,weight:3,when:pick('redmoon.josiah','truth'),text:'I looked up his sash. There’s a spot on it that’s been mended by a child. My father always said he couldn’t sew.'},
      {id:'crane.coin',once:true,weight:2,when:{quest:['redmoon.refunds','returned']},text:'I’ve written to the fountain. I said, “Thank you for your letter.” I’ve been trying to think what else to put since Tuesday.'},
      {id:'crane.twice',once:true,weight:2,when:{quest:['redmoon.refunds','twice']},text:'I’ve been very short with everyone today. It’s so that they don’t notice I’m smiling. Go away.'},
      {id:'crane.note5',once:true,weight:4,when:pick('redmoon.unopened','crane'),text:'They came up, your friends in the dark. By the front. They all sat down on the edges of their chairs. Then one of them noticed that my door sticks, and they closed it for me so softly that I cried.'},
      {id:'crane.lights',once:true,weight:2,when:{quest:['redmoon.lights','done']},text:'I’ve taken the law off the wall. “Nothing may be tied to the rope.” I’ve written a new one. “Nothing heavy.”'},
      {id:'crane.a',text:'Your shoes are wet. Everyone’s are. I haven’t seen a dry shoe in my life.'}]}
];
// The rest live in redmoonMore.js, so no file gets too long.
export const PEOPLE=[...FIRST,...MORE,...PASSERSBY];
