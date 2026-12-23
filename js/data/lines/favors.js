// WHAT THE TEN FAVORS SAY. The favors themselves: js/data/favors.js. Same ids, and the same ids for the answers (what you chose decides what they say).
//   offer   what they say the first time, when the story is over and the favor is yours. The first one that fits wins, the last has no `when`.
//   arrive  what they say in a fight, two or three per answer: take turns, never the same one twice in a row. Under 60 characters, so it can be read while running.
//   by      in a fight: the person who says it, if it isn't the first one of the favor. by:null = nobody says it, it's written
//   lost    what they say instead of an offer, while your choice has cost you the favor
// Words of `when`: js/story/facts.js, and quest:[id,state]. Check: node tools/quests/spoken.mjs
const pick=(id,a)=>({picked:[id,a]});

export const FAVOR_LINES={
  goodEvening:{
    offer:[
      {who:'oswin',when:pick('redmoon.oswin','up'),text:'If you’re ever in trouble, I could come and stand behind somebody. I’d bring Doris. She’s very good, she did stairs for forty years.'},
      {who:'oswin',when:pick('redmoon.oswin','fair'),text:'You’re the only one who’s ever hit me properly. So if somebody hits YOU, I’d like to be there. I’ve told the others. They’re getting their coats.'},
      {who:'oswin',text:'You fell over for me. I know you did. I never said thank you, because then it wouldn’t count. So just call. We’ll come up behind them.'}],
    arrive:{
      up:['I had my hand out and everything!','They ran! I was going to help them up!','Good evening! …Oh. They’ve left.'],
      fair:['A proper one! Did you see? A PROPER one!','That’s for hitting my friend. Good evening.','No holding back! Doris, no holding back!'],
      fell:['And nobody even had to pretend.','Your turn to stand up. We’ve got this one.','He really fell over. He REALLY did. …Right?']}},

  lightsOn:{
    offer:[
      {who:'linnet',when:pick('redmoon.knife','thole'),text:'You said it to his FACE. So if it’s ever dark where you are, and somebody’s in it, shout. I’ve got a ladder, and I’m quicker than I look.'},
      {who:'linnet',when:pick('redmoon.knife','mine'),text:'I know that it wasn’t your knife. I’m not going to say anything. But I do lamps, and I do them anywhere. Shout, and I’ll do yours.'},
      {who:'linnet',text:'You said it was me, and it wasn’t. I was mad for two whole days. …I’ll still come. People do stupid things in the dark. That’s what lamps are FOR.'}],
    arrive:{
      thole:['There! Now nobody can say it wasn’t them!','I can see you! You, with the teeth!','Six lamps! New record! Did anybody count?'],
      mine:['There! So you don’t drop any more knives!','Stand in the light. You look terrible.','I brought the good oil. Don’t tell anyone.'],
      girl:['There. Now look at who you’re pointing at.','See? It helps if you look first.','I came. I’m still a little bit mad.']}},

  ninthPrompt:{
    offer:[
      {who:'ansel',when:pick('redmoon.rooster','island'),text:'He’s yours, but he still listens for you. Wherever you are, if it gets dark enough, he’ll think that it’s his turn. I’m sorry in advance.'},
      {who:'ansel',text:'Nine generations, and not one of them had anybody to wake up. If you ever need it to be morning, just for a second, you tell him. He’d be so proud.'}],
    arrive:{
      island:[{by:null,text:'He’s been practicing. It hasn’t helped.'},{by:null,text:'It’s morning. He’s decided.'},{by:null,text:'He looks at you to see if it was all right.'}],
      stay:['That’s it! That’s it! Oh, that was TERRIBLE!','Up! Everybody up! He’s been waiting all night!','Did you HEAR him? His father would’ve cried!']}},

  nobodyMissesIt:{
    offer:[
      {who:'tansy',when:pick('redmoon.tansy','went'),text:'You watched my stall, and nothing was gone when I got back. I counted. So I owe you one, dear. You won’t see me. You’ll just notice that they’re missing something.'},
      {who:'tansy',when:pick('redmoon.tansy','quiet'),text:'You can keep your mouth shut, dear, and that’s rarer than silver. If somebody big is bothering you, touch your button. I’ll have a look at what he’s carrying.'},
      {who:'tansy',text:'Oh, all right, dear. Today. You told him, and he put the kettle on, and that’s that. Keep that button on you. I’ll be around.'}],
    lost:{who:'tansy',text:'I haven’t forgiven you. I’m going to, I can feel it coming on. But not today.'},
    arrive:{
      went:['Can’t stop, dear. There’s soup on.','He’ll get it back. I’ve only gone to polish it.','Goodness, that was heavy. What’s he need it for?'],
      quiet:['You never saw me, dear. …No. You really didn’t.','Somebody’s dropped this. Well, he will have.','Shh.'],
      told:['I’m still cross with you, dear. Duck.','This is for you. The next one’s for me.','Don’t you tell anybody about THIS one.']}},

  mindTheStep:{
    offer:[
      {who:'step',when:pick('redmoon.halfStep','met'),text:'He says that I’m allowed out! As long as I’m back by the time he counts! So if you need something to stand on, or somebody to fall over me…'},
      {who:'step',when:pick('redmoon.halfStep','thirteen'),text:'I’m official! I’ve got a number! It means that I can be on DUTY! Would you like me to be on duty? I can come to wherever you are! I’m very flat!'},
      {who:'step',text:'I can hold still for a hundred years. I can also not. If somebody’s chasing you, I could be where he didn’t think there was a step. I won’t mind if you don’t say anything.'}],
    arrive:{
      met:['He lent me the cushion!','Ambrose says hello! Sorry! Sorry! Ambrose says…','I have to be back at ten! Stand on me! Quick!'],
      thirteen:['I’ve got a NUMBER now. Did you see my number?','Four hundred and THIRTEEN, coming through!','Mind the step! That’s me! I’m the step!'],
      twelve:['You could say good evening. You don’t have to.','Sorry. Was that one yours? Sorry.','They never look down. It’s all right. I’m used to it.']}},

  asFresh:{
    offer:[
      {who:'fishman',when:pick('redmoon.askedFish','yes'),text:'EVERYBODY calls me the Fish Man! YOU asked! You want fish? You get fish! ANYWHERE! You just yell, and I’ll throw it! I’ve got a very good arm!'},
      {who:'fishman',text:'You took Gap Two! That was HER gap! So you’re family, and family eats for FREE! Wherever you are! You yell SQUID, and you get your head down!'}],
    arrive:{
      name:['It’s NESTOR! And it’s STILL GOOD!','DELIVERY! Who ordered the… EVERYTHING?','Tell them NESTOR sent it!'],
      pulled:['GAP TWO! Catch! …It’s still good!','SQUID! Watch your feet! WATCH YOUR FEET!','That was Tuesday’s! THIS is Wednesday’s!']}},

  nine:{
    offer:[
      {who:'constance',when:pick('redmoon.nine','won'),text:'You put me on my own floor, honey. It’s nice down there. So if anybody ever puts YOU down, I’ll be the one who’s counting. And I count slow.'},
      {who:'constance',when:pick('redmoon.nine','hand'),text:'Most people would rather break something than hold up that hand. You did it. So from now on, when you go down, I’m there, and nobody touches you till nine.'},
      {who:'constance',text:'Here’s how it works, honey. When it’s bad, I count. And till I’m done, you’re not beaten. That’s the rule. I don’t care who’s hitting you, that’s the RULE.'}],
    arrive:{
      hand:['NINE! …Here. Take mine.','NINE! And no shame in it, honey!','NINE! I’ve got you. Now go.'],
      soup:['NINE! …Soup’s ready!','NINE! It’s getting cold, honey!','NINE! There’s seconds, if you win!'],
      stay:['NINE! …Take your time.','NINE! How’s the ceiling?','NINE! No hurry. Well. Some hurry.'],
      won:['NINE! …Look up, honey!','NINE! That’s MY champion!','NINE! You did it to me, do it to him!'],
      up:['NINE! …Up you get!','NINE! That’s the only number that counts!','NINE! On your feet, honey! Both of them!']}},

  handleHead:{
    offer:[
      {who:'seventeen',when:pick('redmoon.seventeen','mend'),text:'I’m told that you were kind to someone I used to be. I’d like to go on with that. If anything of yours breaks, I’ll come. Even if you’re still swinging it.'},
      {who:'pim',text:'He doesn’t get up anymore. But every hour he plays it, right to the end, and I left the window open. So if it’s ever too much, wherever you are… just listen for it, okay?'}],
    arrive:{
      mend:['There. How’s your left knee?','Handle, then head. Off you go.','It isn’t new. It’s better. It’s yours.'],
      finish:[{by:'pim',text:'It gets to the end! Listen! It gets to the END!'},{by:null,text:'You know this one. You know how it ends.'},{by:null,text:'Somewhere far off, somebody left a window open.'}]}},

  notTonight:{
    offer:[
      {who:'livia',when:pick('redmoon.livia','truth'),text:'He rows me home now. So I’ve got a full can of oil, and nobody left to be dead for. I lit one for you. It’s out there, with your name on it. Try not to need it.'},
      {who:'bastian',when:pick('redmoon.livia','miracle'),text:'I know who filled that lamp. I’m old, I’m not stupid. You were being nice. So there’s one out there for you now, too. Call it whatever you like.'},
      {who:'bastian',text:'I put mine out. It was time. Then I stood there with all that oil, and nobody to… Well. I’ve lit one for you. Don’t say anything. It’s only oil.'}],
    arrive:{
      truth:[{by:'livia',text:'Not tonight. And get off my rope.'},{by:'livia',text:'Up. I’m not filling this thing twice.'},{by:'bastian',text:'Not tonight, she says. I’d listen to her.'}],
      miracle:[{by:'bastian',text:'Not tonight. …Call it a miracle. People like that.'},{by:'bastian',text:'Would you look at that. Another miracle.'},{by:'bastian',text:'Wrong lamp. Yours is still on.'}],
      tired:[{by:'bastian',text:'She isn’t dead. Neither are you.'},{by:'bastian',text:'I’ve put out one lamp this year. That’s enough.'},{by:'bastian',text:'Not tonight. I’ve only just lit it.'}]}},

  theHaul:{
    offer:[
      {who:'fishman',when:pick('redmoon.haul','pulled'),text:'You’ve been in Gap Two since the first day! So we talked about it, the whole street! You need something pulled, you stamp! Three times! We’ll HEAR you!'},
      {who:'linnet',text:'We had a meeting. Everybody came. It was about you. If you’re ever stuck, stamp three times. I don’t care where you are. We’ve got a LOT of rope.'}],
    arrive:{
      pulled:[{by:'fishman',text:'GAP TWO! And… LEAN!'},{by:'linnet',text:'We heard you! And… LEAN!'},{by:'crane',text:'All together. You know how. And… LEAN.'}],
      watched:[{by:'linnet',text:'There’s always been room! And… LEAN!'},{by:'fishman',text:'HANDS OUT OF YOUR POCKETS! And… LEAN!'},{by:'crane',text:'We saved you a gap. And… LEAN.'}]}}
};
