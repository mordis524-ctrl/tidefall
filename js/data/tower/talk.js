// EVERYTHING THAT IS SAID IN THE TOWER, except on floor 4 (party.js). Shapes: js/quests/rules.js (A SCENE). One more word in `do`: signal:'name', which only the floor hears (floors.js).
const S='tower.stone',mine={picked:[S,'mine']},other={picked:[S,'other']},L='tower.landing',U='tower.study',W='tower.wall',D='tower.no';
export const TALK=[
  // ---- the foot ----
  {id:'tower.foot',lines:[
    {who:'sill',text:'Name? No, not yet, let me find a dry page. Tea’s in the pot. It’s terrible. You’re going up, are you?'}],
   choices:[
    {text:'What’s up there?',to:'tower.foot.what'},
    {text:'Who built this?',to:'tower.foot.who'},
    {text:'I’m only looking.',do:{stay:true}}]},
  {id:'tower.foot.what',lines:[{who:'sill',text:'I couldn’t tell you. I do the door. They come down and say, “Mrs. Sill, you wouldn’t believe it.” So I don’t.'}],next:'tower.foot.stone'},
  {id:'tower.foot.who',lines:[{who:'sill',text:'You did. Well, you’re about to. Everyone who goes up takes one stone. That’s all that it’s ever been. Whoever started it only started it.'}],next:'tower.foot.stone'},
  {id:'tower.foot.stone',lines:[
    {who:null,text:'She looks you up and down. She goes over to the pile, picks one up, puts it back, and takes another.'},
    {who:'sill',text:'This one. It’s heavier than it looks. They all say that. Now, what do I scratch on it?'}],
   choices:[
    {text:'My name.',do:{pick:[S,'mine'],signal:'stone'},to:'tower.foot.mine'},
    {text:'Somebody else’s.',do:{pick:[S,'other'],signal:'stone'},to:'tower.foot.other'},
    {text:'Leave it blank.',do:{pick:[S,'blank'],signal:'stone'},to:'tower.foot.blank'}]},
  {id:'tower.foot.mine',lines:[{who:'sill',text:'{name}. With a big first letter. There. If you drop it, shout. There’s a school at the bottom.'}],next:'tower.foot.pocket'},
  {id:'tower.foot.other',lines:[{who:null,text:'She holds out the nail to you. She turns around while you do it, and she looks at the sea for exactly as long as it takes.'},{who:'sill',text:'Good. Then there’s two of you going up. Mind the both of you on the stairs.'}],next:'tower.foot.pocket'},
  {id:'tower.foot.blank',lines:[{who:'sill',text:'Blank. That’s allowed. Some people don’t find out who it was for until they’re halfway.'}],next:'tower.foot.pocket'},
  {id:'tower.foot.pocket',lines:[{who:null,text:'She buttons your collar. You didn’t ask her to. When you’re on the first stair, there’s something in your pocket. It’s wrapped in a napkin, and it’s still warm.'}],choices:[{text:'(Go up.)',do:{signal:'cookie'}}]},
  {id:'tower.foot.again',lines:[{who:'sill',text:'Back again? I’ve kept your page open. It’s got a ring on it, from the cup. Go on up, your stone’s where you left it.'}]},
  {id:'tower.foot.down1',lines:[{who:'sill',text:'Clean boots. So you’ve met him. He writes to me about you people, you know. “Dear Mrs. Sill, the edges.” Four pages.'}]},
  {id:'tower.foot.down3',lines:[{who:'sill',text:'How was the judge? He asked me to marry him once. I said I’d think about it. It was the only lie anybody’s ever told him, and he wrote it DOWN.'}]},
  {id:'tower.foot.down4',lines:[
    {who:'sill',text:'You’ve got frosting on your chin. …Did they find out whose it was? This time?'}],
   choices:[{text:'It’s Nettle’s.',to:'tower.foot.nettle'}]},
  {id:'tower.foot.nettle',lines:[{who:null,text:'She writes it in the ledger, on the inside of the cover, where the important things are. She underlines it. Then she gets out her own calendar.'}]},
  {id:'tower.foot.down7',lines:[{who:'sill',text:'Is that gravy? I told Anatole to use the elevator. He says it isn’t the same. We don’t HAVE an elevator, but it’s nice that he’s thought about it.'}]},
  {id:'tower.foot.down9',lines:[
    {who:'sill',text:'Somebody came down half an hour ago, and I said, “That was quick.” It had your face on. It was wearing one glove. It asked me what people do on a Tuesday.'}],
   choices:[{text:'What did you tell it?',to:'tower.foot.tuesday'}]},
  {id:'tower.foot.tuesday',lines:[{who:'sill',text:'Laundry. It was THRILLED.'}]},
  {id:'tower.foot.down10',lines:[{who:'sill',text:'So it let you in? It’s never said a word to me. I went up there once, with soup. I asked if it wanted some. …Well, what do you think it said?'}]},
  {id:'tower.foot.letter',lines:[
    {who:null,text:'You give her the empty napkin. It’s folded into a boat. She turns it over. On the bottom it says, “Too much ginger. Send more.”'},
    {who:'sill',text:'Is he still tying that shoe?'}],
   choices:[
    {text:'He says he’s nearly done.',to:'tower.foot.shoe'},
    {text:'Don’t you miss him?',to:'tower.foot.miss'}]},
  {id:'tower.foot.shoe',lines:[{who:'sill',text:'Thirty years! One shoe! …I’d have gone up and done it for him. Then I’d have been up there. And who’d do the door?'}],next:'tower.foot.boats'},
  {id:'tower.foot.miss',lines:[{who:'sill',text:'We talk every day, dear. You’re the one doing the walking. When he lived in the house, I hardly got a word out of him.'}],next:'tower.foot.boats'},
  {id:'tower.foot.boats',lines:[{who:null,text:'She puts the boat in a drawer. You get a look inside, before she shuts it. It’s boats all the way to the back.'}]},
  {id:'tower.foot.top',lines:[
    {who:null,text:'She sees it before you say anything. She closes the ledger, and moves over. It’s a short bench, and there’s a cup there already.'},
    {who:'sill',text:'Don’t tell me what’s up there. Just tell me one thing. Is it finished?'}],
   choices:[
    {text:'No.',to:'tower.foot.no'},
    {text:'It got taller while I was standing on it.',to:'tower.foot.no'},
    {text:'You should come and see.',to:'tower.foot.see'}]},
  {id:'tower.foot.no',lines:[{who:'sill',text:'Oh, thank goodness. I’ve only just bought new tea.'}]},
  {id:'tower.foot.see',lines:[{who:'sill',text:'Me? With these knees? …I’ve got my stone picked out, you know. It’s the one the pot’s standing on. I’ll go when somebody else can do the kettle.'}]},

  // ---- 1: the doormat ----
  {id:'tower.mat',lines:[
    {who:null,text:'He comes up to about your knee. He’s got a broom that’s taller than he is, and he’s looking at your boots.'},
    {who:'bristle',text:'Good evening. Welcome to the first floor. I’m so glad you’re here. Would you wipe your feet, please?'}],
   choices:[
    {text:'Of course.',to:'tower.mat.please'},
    {text:'And if I don’t?',to:'tower.mat.if'},
    {text:'Get out of my way.',do:{signal:'fight'},to:'tower.mat.fight'}]},
  {id:'tower.mat.please',lines:[{who:'bristle',text:'Left, then right. Six times is best. I’ll count, so that you can think about something nice.'}]},
  {id:'tower.mat.if',lines:[{who:'bristle',text:'Then I’d have to stop you. I’d feel awful about it. The last gentleman went out by the window. It’s a very good window. I’ve since cleaned it.'}],next:'tower.mat.please'},
  {id:'tower.mat.rude',lines:[{who:'bristle',text:'Excuse me. I’m so sorry. I’m sure you just didn’t see it. It’s flat, and it says WELCOME.'}],
   choices:[{text:'(Go back to the mat.)',to:'tower.mat.please'},{text:'(Reach for the door.)',do:{signal:'fight'},to:'tower.mat.fight'}]},
  {id:'tower.mat.fight',lines:[{who:'bristle',text:'Oh, dear. All right. I’ll say “excuse me” before each one, so that nobody’s surprised.'}]},
  {id:'tower.mat.wiped',lines:[
    {who:'bristle',text:'…five. Six. THANK you. You did the edges! Hardly anybody does the edges!'},
    {who:'bristle',text:'Take it with you, please. I’ve got another one. There’s a lot of floor up there, and nobody looks after it.'}]},
  {id:'tower.mat.won',lines:[
    {who:null,text:'He sits down on the floor, and puts his cap back on, and gets his breath. The door hasn’t moved.'},
    {who:'bristle',text:'That was very good. You’re very strong. …You still have to wipe your feet.'}]},
  {id:'tower.mat.lost',lines:[
    {who:null,text:'You wake up on the stairs, with a blanket over you, and a cup of tea by your hand. Somebody’s cleaned your boots.'},
    {who:'bristle',text:'I did say “excuse me.” Is it too strong? The tea, I mean.'}]},
  {id:'tower.mat.again',lines:[{who:'bristle',text:'You came back! I’ve put up a hook for you. I guessed your size. I looked at your footprints before I wiped them up. I was sad about that, but they were on the FLOOR.'}]},

  // ---- 3: the honest room ----
  {id:'tower.honest',lines:[
    {who:'plumb',text:'All rise. In this room, everybody says what they’re about to do. Then they do it. It saves so much time.'},
    {who:'plumb',text:'One of them is lying. I’m bound to tell you that, because it’s true. I’m not bound to tell you who.'}],
   choices:[
    {text:'Is it you?',to:'tower.honest.you'},
    {text:'I’m going to win.',do:{signal:'begin'},to:'tower.honest.record'},
    {text:'(Say nothing.)',do:{signal:'begin'},to:'tower.honest.silent'}]},
  {id:'tower.honest.you',lines:[{who:'plumb',text:'If I were, I’d say no. No.'}],choices:[{text:'I’m going to win.',do:{signal:'begin'},to:'tower.honest.record'},{text:'I might lose.',do:{signal:'begin'},to:'tower.honest.record'}]},
  {id:'tower.honest.record',lines:[{who:'plumb',text:'Write that down. We’ll see.'}]},
  {id:'tower.honest.silent',lines:[{who:'plumb',text:'The visitor has nothing to say. That’s the only way I know of to be completely honest. Begin!'}]},
  {id:'tower.honest.won',lines:[
    {who:null,text:'The liar lies flat on his back. “That didn’t hurt at all,” he says. The other four put down their weapons, and clap.'},
    {who:'plumb',text:'You listened. Nearly everybody only hears. Take the sign off the wall. It says, IT’S TRUE. I’ve never been sure about that sign.'}]},
  {id:'tower.honest.lost',lines:[{who:'plumb',text:'Well, he TOLD you. Four of them told you. Get up, and listen to how they say it. I’m not allowed to help. That wasn’t help.'}]},

  // ---- 6: the landing ----
  {id:'tower.landing',lines:[
    {who:null,text:'There’s a wall missing here. There’s a bench where it used to be, and behind the bench there’s everything: the sea, the islands, and one very small light that must be yours.'},
    {who:'alden',text:'Careful of the beans. …Sit, if you like. Or don’t, the stairs are over there. Nobody’s going to stop you. How far are you going?'}],
   choices:[
    {text:'To the top.',to:'tower.landing.top'},
    {text:'I don’t know yet.',to:'tower.landing.dunno'},
    {text:'How far did you go?',to:'tower.landing.shoe'}]},
  {id:'tower.landing.top',lines:[{who:'alden',text:'Good for you! I was going there, too. Fastest anyone had ever seen. I passed people on the stairs without saying hello.'}],next:'tower.landing.shoe'},
  {id:'tower.landing.dunno',lines:[{who:'alden',text:'That’s the best number. I knew exactly, and look at me.'}],next:'tower.landing.shoe'},
  {id:'tower.landing.shoe',lines:[
    {who:'alden',text:'I sat down here to tie my shoe. And I looked up, and the sun was going down. I thought, I’ll just watch this one. That was thirty years ago, in the spring.'}],
   choices:[
    {text:'So you gave up.',to:'tower.landing.gave'},
    {text:'(Give him what’s in your pocket.)',when:{not:{picked:['tower.cookie','given']}},do:{pick:['tower.cookie','given'],signal:'letter'},to:'tower.landing.cookie'},
    {text:'(Sit down.)',do:{pick:[L,'sat'],signal:'sit'},to:'tower.landing.sit'}]},
  {id:'tower.landing.gave',lines:[{who:'alden',text:'I did! I’m extremely good at it! …It’s a funny thing. They all say it as if I’d dropped something. I’ve looked everywhere. I can’t find what it was.'}],
   choices:[
    {text:'(Give him what’s in your pocket.)',when:{not:{picked:['tower.cookie','given']}},do:{pick:['tower.cookie','given'],signal:'letter'},to:'tower.landing.cookie'},
    {text:'(Sit down.)',do:{pick:[L,'sat'],signal:'sit'},to:'tower.landing.sit'},
    {text:'I should get going.',do:{pick:[L,'went']},to:'tower.landing.plank'}]},
  {id:'tower.landing.cookie',lines:[
    {who:null,text:'It’s a ginger cookie, about as big as a saucer. There’s a bite out of it.'},
    {who:'alden',text:'She always tries them first. She says it’s so that I don’t get poisoned. She just likes cookies.'},
    {who:null,text:'He eats it, very slowly. Then he folds the napkin into a boat, and writes something on the bottom. “For the lady at the door,” he says. “Whenever you’re going down. There’s no rush.”'}],
   choices:[
    {text:'She’s your WIFE?',to:'tower.landing.wife'},
    {text:'(Sit down.)',do:{pick:[L,'sat'],signal:'sit'},to:'tower.landing.sit'},
    {text:'I should get going.',do:{pick:[L,'went']},to:'tower.landing.plank'}]},
  {id:'tower.landing.wife',lines:[{who:'alden',text:'Fifty-one years. She does the door, and I do the view. She says, “Come down.” I say, “Come up.” We’re both thinking about it.'}],
   choices:[
    {text:'(Sit down.)',do:{pick:[L,'sat'],signal:'sit'},to:'tower.landing.sit'},
    {text:'I should get going.',do:{pick:[L,'went']},to:'tower.landing.plank'}]},
  {id:'tower.landing.sit',lines:[{who:null,text:'He moves over. He doesn’t say anything else. He’s pointing at something with his cup, but you can see it for yourself.'}]},
  {id:'tower.landing.sat',lines:[
    {who:null,text:'It’s dark. You couldn’t say when that happened. All the way down there, one after the other, people are lighting their lamps.'},
    {who:'alden',text:'And that’s only a regular one.'}],next:'tower.landing.plank'},
  {id:'tower.landing.plank',lines:[{who:'alden',text:'Take a board. That one, it’s loose. Then I’ll have to fix it, and I’ve been wondering what to do on Friday.'}]},
  {id:'tower.landing.again',lines:[{who:'alden',when:{picked:[W]},text:'You’ve been all the way? And you came back down HERE? …Well, sit! No, don’t tell me. Well, tell me a little. Is it windy?'},
    {who:'alden',when:{not:{picked:[W]}},text:'I kept it warm. That’s a lie, it’s stone. But I put a cushion.'}]},

  // ---- 7: downhill ----
  {id:'tower.tray',lines:[
    {who:null,text:'The floor’s made of silver, and it’s moving. There’s a teapot as big as a shed. At the edge of the room, four enormous fingertips are holding on to the rim.'},
    {who:'anatole',text:'EVENING! Table nine, is it? Hold on! It’s only four flights! Whatever you do, don’t all stand on ONE SIDE!'}],
   choices:[
    {text:'Who ARE you?',to:'tower.tray.who'},
    {text:'(Get to the middle.)',do:{signal:'begin'}}]},
  {id:'tower.tray.who',lines:[{who:'anatole',text:'Anatole! It’s my first night! It’s been my first night for sixty years! I haven’t made it to a table yet!'}],
   choices:[{text:'(Get to the middle.)',do:{signal:'begin'}}]},
  {id:'tower.tray.one',lines:[{who:'anatole',text:'That’s one! …Whoo. Did you order the dumplings? You’re getting the dumplings.'}]},
  {id:'tower.tray.two',lines:[{who:'anatole',text:'Halfway! I’ve never BEEN halfway! It’s got a CARPET!'}]},
  {id:'tower.tray.three',lines:[{who:'anatole',text:'Last one. It turns a little. Don’t talk to me. …No, do talk to me. How’s your evening?'}]},
  {id:'tower.tray.spilled',lines:[
    {who:null,text:'You’re lying in a napkin about the size of a sail. A very big eye looks in from the side.'},
    {who:'anatole',text:'Nobody saw that! Nobody SAW that! I’ll get you a clean one!'}]},
  {id:'tower.tray.won',lines:[
    {who:null,text:'The room goes down very slowly, and stops with a small “clink.” It’s perfectly level. Outside, nobody says anything for a while.'},
    {who:'anatole',text:'…I did it. I DID it! Table NINE! Careful, the plate’s hot. I’m supposed to say that. I’ve practiced it.'}],
   choices:[
    {text:'It was very good. Thank you.',to:'tower.tray.bill'},
    {text:'There’s a leftover on my foot.',to:'tower.tray.bill'}]},
  {id:'tower.tray.bill',lines:[{who:null,text:'Two fingertips push a piece of paper over the rim. “1 ADVENTURER, MEDIUM. 6 STAIRS TOO MANY. NO CHARGE.” Somebody’s drawn a small star on it. He’s kept the pencil out, in case you’d like to write something, too.'}]},
  {id:'tower.tray.again',lines:[{who:'anatole',text:'My REGULAR! Sit down, I’ve put in a chair! No dumplings today! I’ve hidden them!'}]},

  // ---- 9: the understudy ----
  {id:'tower.study',lines:[
    {who:null,text:'It’s a stage. There are rows and rows of empty seats. Somebody walks out of the wings, and it’s you. Your hair, your weapon, your walk. Only it’s been ironed.'},
    {who:'understudy',text:'“Who are you?”'}],
   choices:[
    {text:'Who are you?',to:'tower.study.lines'},
    {text:'That’s MY face.',to:'tower.study.lines'},
    {text:'(Say nothing.)',to:'tower.study.quiet'}]},
  {id:'tower.study.lines',lines:[{who:'understudy',text:'I had that already. I know all of your lines. I know how you stand, and what you do first, and what you do when you’re scared. I’ve been watching you for eight floors. I’m better.'}],choices:[{text:'Show me.',do:{signal:'begin'}},{text:'Better at what?',do:{signal:'begin'},to:'tower.study.what'}]},
  {id:'tower.study.quiet',lines:[{who:null,text:'It says nothing, either. It says it half a second before you do.'}],choices:[{text:'(Draw your weapon.)',do:{signal:'begin'}}]},
  {id:'tower.study.what',lines:[{who:'understudy',text:'At being you. You only do it on and off.'}]},
  {id:'tower.study.half',lines:[
    {who:null,text:'It stops, with its arm in the air. It looks at the arm. It looks out at the seats, as if somebody there might say the next word.'},
    {who:'understudy',text:'You didn’t do that before. You’ve never done that before. …What do I do now?'}]},
  {id:'tower.study.won',lines:[
    {who:null,text:'It sits down on the edge of the stage, and lets its legs hang. It doesn’t look so much like you from the side.'},
    {who:'understudy',text:'I learned everything. I know the whole part. Nobody ever told me it goes on after that.'}],
   choices:[
    {text:'How would YOU do it?',do:{pick:[U,'asked'],signal:'dance'},to:'tower.study.dance'},
    {text:'You were better than me.',do:{pick:[U,'better']},to:'tower.study.better'},
    {text:'I make it up, you know.',do:{pick:[U,'madeup']},to:'tower.study.madeup'}]},
  {id:'tower.study.dance',lines:[
    {who:'understudy',text:'Me? …Is anybody watching?'},
    {who:null,text:'Then it does something. It’s got a hop in it, and an elbow. It isn’t like you at all. It isn’t like anybody. It gets to the end of it, all out of breath, and bows to the wrong side.'}],next:'tower.study.glove'},
  {id:'tower.study.better',lines:[{who:'understudy',text:'Yes. For four minutes. …I had a good four minutes, didn’t I? I’m going to go over them again, from the start.'}],next:'tower.study.glove'},
  {id:'tower.study.madeup',lines:[{who:'understudy',text:'ALL of it? The whole time? …That’s TERRIFYING. How do you ever leave the house?'}],next:'tower.study.glove'},
  {id:'tower.study.glove',lines:[{who:null,text:'It pulls off one glove, and gives it to you. It’s your size, of course. Its own hand looks a bit different without it. It keeps turning it over.'}]},
  {id:'tower.study.lost',lines:[{who:'understudy',text:'You did just what I thought you’d do. Twice! It was like singing together. Shall we take it from the top?'}]},

  // ---- 10: no ----
  {id:'tower.no',lines:[
    {who:null,text:'It’s a door. It’s black, and it’s very big, and in the middle there’s a brass sign with one word on it.'},
    {who:'no',text:'No.'}],
   choices:[
    {text:'I haven’t said anything yet.',to:'tower.no.yet'},
    {text:'Open up!',to:'tower.no.open'},
    {text:'Please?',to:'tower.no.open'},
    {text:'(Leave it alone for now.)',do:{stay:true}}]},
  {id:'tower.no.yet',lines:[{who:'no',text:'No.'}],next:'tower.no.ask'},
  {id:'tower.no.open',lines:[{who:'no',text:'NO.'}],next:'tower.no.ask'},
  {id:'tower.no.ask',lines:[{who:null,text:'It isn’t going anywhere. Neither are you.'}],
   choices:[
    {text:'Are you locked?',to:'tower.no.locked'},
    {text:'Would you mind if I came in?',do:{pick:[D,'minded'],signal:'minded'},to:'tower.no.minded'},
    {text:'Can you say anything else?',to:'tower.no.else'},
    {text:'Are you all right?',to:'tower.no.right'},
    {text:'(Pick the lock.)',when:{any:[{cls:'rogue'},{member:'thieves'}]},do:{pick:[D,'picked'],signal:'picked'},to:'tower.no.picked'},
    {text:'(Step back, and think.)',do:{stay:true}}]},
  {id:'tower.no.else',lines:[{who:'no',text:'…No.'}],next:'tower.no.ask'},
  {id:'tower.no.locked',lines:[{who:'no',text:'No.'}],
   choices:[
    {text:'(Push.)',do:{pick:[D,'pushed'],signal:'pushed'},to:'tower.no.pushed'},
    {text:'I don’t believe you.',to:'tower.no.ask'}]},
  {id:'tower.no.right',lines:[{who:null,text:'It takes a very long time.'},{who:'no',text:'…No.'}],
   choices:[
    {text:'Do you want to talk about it?',to:'tower.no.about'},
    {text:'Do you want me to go?',to:'tower.no.go'}]},
  {id:'tower.no.about',lines:[{who:'no',text:'No.'}],choices:[{text:'Do you want me to go?',to:'tower.no.go'}]},
  {id:'tower.no.go',lines:[{who:'no',text:'…'},{who:'no',text:'No.'}],choices:[{text:'(Sit down, with your back against it.)',do:{pick:[D,'stayed'],signal:'stayed'},to:'tower.no.stayed'}]},
  {id:'tower.no.stayed',lines:[{who:null,text:'You sit there. It’s cold at first, and then it isn’t. After a while something clicks behind you, very softly, and you nearly fall in backward. It’s opened. It holds on to you until you’ve got your feet under you.'}],next:'tower.no.board'},
  {id:'tower.no.pushed',lines:[{who:null,text:'It swings open. It doesn’t even creak. “No” was the answer, and it was true. It looks a little embarrassed, for a door.'}],next:'tower.no.board'},
  {id:'tower.no.minded',lines:[{who:'no',text:'No.'},{who:null,text:'There’s a pause, while both of you go over that again. Then it opens. You could swear it’s trying not to laugh.'}],next:'tower.no.board'},
  {id:'tower.no.picked',lines:[{who:null,text:'You’ve got three picks in before you notice there’s no lock. There’s a keyhole. Somebody’s painted it on. You use the handle.'}],next:'tower.no.board'},
  {id:'tower.no.waited',lines:[{who:null,text:'You don’t do anything. You don’t say anything. It gets quieter and quieter. In the end, it’s the door that can’t stand it.'},{who:'no',text:'…No?'}],next:'tower.no.board'},
  {id:'tower.no.broke',lines:[{who:null,text:'It takes you a good while. At the end, it says it so quietly that you have to stop hitting to hear it. Then it falls over. There wasn’t any bolt on it. There wasn’t any lock.'}],next:'tower.no.board'},
  {id:'tower.no.board',lines:[
    {who:null,text:'Behind it is a tiny room with one chair, and a chalkboard. BROKE IT: 212. PICKED IT: 60. PUSHED: 17. ASKED NICELY: 9. WAITED: 4. STAYED: 3. You find the chalk, and make your mark.'}]},

  // ---- 12: the last stair ----
  {id:'tower.stair',lines:[
    {who:null,text:'The stairs stop. It’s not a wall, and it’s not a door. There’s just air, and a great deal of wind. The top’s right there, seven steps up. There aren’t any steps.'},
    {who:null,text:'You put down everything you’ve carried. A doormat. A sign. A piece of cake. A board, a glove, and a small brass “No.” The wind gets hold of the mat. It lifts it up, and it stays there.'}]},
  {id:'tower.stair.stone',lines:[{who:null,text:'It’d hold. It’s the best step of them all. You’d get to the top, and you’d stand there with empty hands.'}],
   choices:[{text:'(Pick it up again.)'}]},
  {id:'tower.stair.short',lines:[
    {who:null,text:'It’s one short. You count them again, and it’s still one short. Then you hear something, far below. It’s a broom, going tick, tick, tick, up eleven floors of stairs.'},
    {who:'bristle',text:'Excuse me. I’m so sorry I’m late. I’ve only got little legs.'},
    {who:null,text:'He looks at the gap. He looks at you. He takes off his cap, folds it, and lies down in the air, quite flat.'}],
   choices:[{text:'I can’t step on you.',to:'tower.stair.job'},{text:'(Wipe your feet.)',do:{signal:'wiped'},to:'tower.stair.wiped'}]},
  {id:'tower.stair.job',lines:[{who:'bristle',text:'It’s what I’m FOR. And nobody’s ever asked me up here before. It’s a lovely view. …Only, if you wouldn’t mind?'},{who:null,text:'He’s looking at your boots.'}],choices:[{text:'(Wipe your feet.)',do:{signal:'wiped'},to:'tower.stair.wiped'}]},
  {id:'tower.stair.wiped',lines:[{who:'bristle',text:'…five. Six. And the edges. Thank you. Up you go.'}]},

  // ---- the top ----
  {id:'tower.top',lines:[
    {who:null,text:'There’s nobody here. There’s no throne, and no treasure. There’s a wall that comes up to your knees. There’s a trowel and a bucket, and the mortar’s still wet, as if somebody had only just gone to get lunch.'},
    {who:null,text:'And all around the edge there are names. There must be thousands of them. The last one in the row isn’t dry yet.'}],
   choices:[{text:'(Take out your stone.)',to:'tower.top.name'}]},
  {id:'tower.top.name',lines:[
    {who:null,when:mine,text:'{name}, it says, with a big first letter. You’ve carried it so far that your hands have the shape of it.'},
    {who:null,when:other,text:'You read the name. You haven’t said it out loud for a while. It’s windy up here, and nobody can hear you, so you do.'},
    {who:null,when:{not:{any:[mine,other]}},text:'It’s still blank. There’s a nail on the wall. You thought you’d know by now. And then, with the nail in your hand, you do.'}],
   choices:[
    {text:'(Set it straight.)',do:{pick:[W,'straight'],signal:'lay'},to:'tower.top.straight'},
    {text:'(Set it a little crooked. They all are.)',do:{pick:[W,'crooked'],signal:'lay'},to:'tower.top.crooked'}]},
  {id:'tower.top.straight',lines:[{who:null,text:'You use the trowel, and then your sleeve. It’s the only straight one in the row. The next person’s going to look at it, and wonder who you thought you were.'}],next:'tower.top.up'},
  {id:'tower.top.crooked',lines:[{who:null,text:'It leans on the one beside it. You wiggle it. It’s in there for good.'}],next:'tower.top.up'},
  {id:'tower.top.up',lines:[
    {who:null,text:'You stand there for a while. You can see everything you’ve ever done from here. It’s all quite small, and most of it has its lights on.'},
    {who:null,text:'When you turn around to go, there’s a step in the wall that wasn’t there before. It goes up.'}]}
];
