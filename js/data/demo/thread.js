// DEMO: the golden thread, "The Long Table". Shapes: js/quests/rules.js. A step may carry zone = the land where it happens (js/demo/index.js leads
// the player there from the other one). {key:Q} in a text becomes the key this player uses.
// Nobody here knows why the Captain sets a table. They may guess, and guess wrong. What really happened he tells after he is beaten (js/data/bossStories.js), not in the demo yet.
const T='applebellGreen',V='bellwake',K='drownedKeep',M='demo.table';
const H='demo.hattie',D='demo.dob',B='demo.marlow',N='demo.knocker',BO='demo.bosun',CO='demo.cook',LO='demo.lookout';
const card=n=>({quest:['demo.'+n]}),any={any:[card('bosun'),card('cook'),card('lookout')]};
const three={any:[card('bosun')],not:{any:[{not:card('cook')},{not:card('lookout')}]}};
export const QUESTS=[
  {id:M,name:'The Long Table',giver:H,land:T,kind:'main',level:1,needs:{},call:'Somebody by the lamps is waving a spoon at you.',
    tale:'Somebody carried off the supper table. With the supper on it.',
    steps:{
      start:{note:'Hattie Plum is waving a spoon at you.',at:H,talk:'table.ask',next:'gate'},
      gate:{note:'Follow the puddles to the gate. Dob was on guard last night.',at:D,talk:'table.gate',next:'road',
        meanwhile:{[H]:'The puddles go north, to the gate. Dob stands there. Be nice to him, he’s been apologizing to a lamp.'}},
      road:{note:'Go through the gate to Bellwake Vale. Somebody at the landing may have seen the table.',zone:V,at:B,talk:'table.marlow',next:'chairs',
        meanwhile:{[D]:'Right through there. It tickles a bit. Pick Bellwake Vale.',[H]:'Go on, {name}. Before somebody sits on the ground and gets used to it.'}},
      chairs:{note:'A few of them are up the road, sitting on Hattie’s chairs. Have a word with them.',zone:V,at:[-5,83],near:9,fight:{demo:'chairs'},next:'marks',
        meanwhile:{[B]:'Just up the road there. Follow the smell. It’s our stew. The rest of the supper, they split up. I saw a cheese go by. It needed four men.'}},
      marks:{note:'No table here. But something heavy was dragged off to the east, and it left marks in the grass.',zone:V,at:N,talk:'table.knock',next:'cards',
        meanwhile:{[B]:'Drag marks, huh? They go right across my road. East, toward the old Keep. I just did that stretch. And whoever’s camping out here has the good candlesticks.'}},
      cards:{note:[{when:three,text:'You have three place cards. The Knocker at the Drowned Keep is waiting.'},{when:any,text:'You have a place card. One is enough for the Knocker, but two more chairs stay empty.'},
          {text:'The Keep only opens for guests with a place card. The Bosun, the Cook and the Lookout each have one.'}],zone:V,at:N,talk:'table.count',topic:'About those cards'},
      keep:{note:[{when:{zone:K,done:'demo.captain'},text:'The Captain is down, and the table is safe. But somebody is still ringing a bell behind the great door.'},{when:{zone:K},text:'Hattie’s table is somewhere in here. So is the one who sent for it.'},{text:'The door is open. The table is somewhere in the Drowned Keep.'}],zone:K,lead:[19,74],when:{beat:K},next:'home',
        meanwhile:{[N]:'You’re on the list. Wipe your feet.',[H]:'The KEEP? Our table’s in the Keep? That thing’s going to need so much polish.'}},
      home:{note:'The Captain won’t be sending for any more tables. Tell Hattie, back in Applebell Green.',zone:T,at:H,talk:'table.home',next:'done'}
    },
    end:{done:{memory:'The long table is back in Applebell Green, with twenty-seven wet sailors on the benches. They wiped their feet.',reward:{gold:120,xp:260}}}},
  {id:'demo.bosun',name:'The Bosun Regrets',giver:BO,land:V,kind:'side',level:2,needs:{},tale:'He can’t come to supper. He’s having a party.',
    steps:{
      start:{note:'The Bosun is throwing a party of his own at Saffron Mill, in the east. You can hear it from the road.',zone:V,at:BO,talk:'bosun.hello',topic:'Your place card'},
      fight:{note:'He wants to see you earn it. Break up the party at Saffron Mill.',zone:V,at:[86,53],near:7,fight:{demo:'bosun'},next:'card'},
      card:{note:'The party is over. Talk to the Bosun.',zone:V,at:BO,talk:'bosun.card'}},
    end:{done:{memory:'The Bosun gave you his place card. His men in the Keep will look the other way when you come in.',reward:{gold:60,xp:220}}}},
  {id:'demo.cook',name:'The Cook Regrets',giver:CO,land:V,kind:'side',level:2,needs:{},tale:'He can’t come to supper. Somebody might ask him to make it.',
    steps:{start:{note:'The Cook is hiding behind the waterfall, where the brook comes into the Vale in the west. He’s cooking. You can smell it.',zone:V,at:CO,talk:'cook.hello',topic:'Your place card'}},
    end:{done:{memory:'Dabney gave you his place card. He’ll leave a hot cup for you in the Keep. Nobody can ruin hot water, he says.',reward:{gold:60,xp:200}}}},
  {id:'demo.lookout',name:'The Lookout Regrets',giver:LO,land:V,kind:'side',level:2,needs:{},tale:'She can’t come to supper. She’s counting who else is late.',
    steps:{start:{note:'The Lookout sits on the highest place at the south edge of the Vale, east of the landing, and counts.',zone:V,at:LO,talk:'lookout.hello',topic:'Your place card'}},
    end:{done:{memory:'Nettie gave you her place card. If you fall in the Keep, she’ll see it, and call you back up. Once.',reward:{gold:60,xp:200}}}}
];
export const SCENES=[
  // ---- Hattie ----
  {id:'table.ask',lines:[
    {who:H,text:'Oh good, hands! You’ve got two of them. I’ve been counting hands all morning.'},
    {who:H,text:'Somebody walked off with our supper table. The long one. Forty chairs, nine tablecloths, and a stew I’d been at since Tuesday.'}],
    choices:[{text:'Who steals a table?',to:'table.who'},{text:'Was it a good stew?',to:'table.stew'}]},
  {id:'table.who',lines:[{who:H,text:'Wet people. There are puddles all the way to the gate. And one of them wiped his feet first. I don’t know what to do with that.'}],next:'table.go'},
  {id:'table.stew',lines:[{who:H,text:'Best thing I ever made. And I’ll never know, because I always eat last.'}],next:'table.go'},
  {id:'table.go',lines:[
    {who:H,text:'This whole town eats at that table. No table, and folks stay home. Folks stay home, and pretty soon it’s just houses. You see?'},
    {who:H,text:'Follow the puddles, {name}. Bring it back. I’ll even take it empty.'}],
    choices:[{text:'I’ll find your table.'},{text:'Let me look around first.',do:{stay:true}}]},
  // ---- Dob ----
  {id:'table.gate',lines:[
    {who:D,text:'Halt! Sorry. I have to say that. It’s most of the job.'},
    {who:D,text:'They came right past me last night. Forty chairs. I held the gate for them. They said thank you.'}],
    choices:[{text:'You held the gate?',to:'table.held'},{text:'Where did they go?',to:'table.where'}]},
  {id:'table.held',lines:[{who:D,text:'They had their hands full! What was I supposed to do, let it hit them?'}],next:'table.where'},
  {id:'table.where',lines:[
    {who:D,text:'Bellwake Vale. It’s pretty. If something big swings at you, a circle lights up on the ground first. Don’t be in the circle.'},
    {who:D,text:'Here, take these. Mother packs me two every day, and I’ve never once been hurt. I just stand here.'}],
    choices:[{text:'Thanks, Dob. Open it up.',do:{give:{pots:2}}}]},
  // ---- Bram ----
  {id:'table.marlow',lines:[
    {who:B,text:'Mind that stone, I just put it back. They came through here with a table. Nine of them, walking sideways.'},
    {who:B,text:'See the bell behind you? It knows you now. Touch every bell you pass, and any of them will carry you back to the others.'},
    {who:B,text:'A few of them stayed up the road. They’re sitting on Hattie’s chairs, eating Hattie’s stew. They didn’t save me any.'}],
    choices:[{text:'I’ll have a word with them.'},{text:'I haven’t had a fight in a while. Remind me?',to:'table.how'},{text:'Anything else out here?',to:'table.else'}]},
  {id:'table.how',lines:[{who:B,text:'Click them. Keep clicking, or just hold it down. {key:Q} is that thing you’re good at. {key:S} gets you out of the way. {key:P} is for when you didn’t.'},{who:B,text:'You’ll remember the rest. People do, once somebody’s swinging a chair at them.'}],choices:[{text:'I’ll have a word with them.'}]},
  {id:'table.else',lines:[{who:B,text:'Plenty. If something in the grass looks odd, it is. I never go look. I’ve got a road to do. You don’t.'}]},
  // ---- the Knocker ----
  {id:'table.knock',lines:[
    {who:N,text:'Name?'},
    {who:'hero',text:'{name}. I’m here about a table.'},
    {who:N,text:'You’re not on the list. There’s a list. There are thirty names on it, and thirty chairs, and you’re none of them.'},
    {who:N,text:'Nobody sits down without a place card. Three of the guests still have theirs. They all sent excuses.'}],
    choices:[{text:'Who are they?',to:'table.three'},{text:'You’re a fish.',to:'table.fish'}]},
  {id:'table.fish',lines:[{who:N,text:'I’m a door. The fish is decorative.'}],next:'table.three'},
  {id:'table.three',lines:[
    {who:N,text:'The Bosun is at Saffron Mill, being loud. The Cook is behind the waterfall, being ashamed. The Lookout is up high, being the Lookout.'},
    {who:N,text:'One card gets you in. Bring all three, and three people know you’re in there. I’d want that, if I were you. I’m glad I’m a door.'},
    {who:N,when:any,text:'...Hold on. Is that a card in your pocket?'}],
    choices:[{text:'I’ll be back.',do:{step:'cards'}}]},
  {id:'table.count',lines:[
    {who:N,when:three,text:'Three cards. He’ll be so... Well. He won’t say anything. He’ll straighten a fork.'},
    {who:N,when:{any:[{...any,not:three}]},text:'That’s a card. That’ll do. It’s a big table for one, but that’ll do.'},
    {who:N,when:{not:any},text:'No card, no supper. I don’t make the rules. I just hang here.'}],
    choices:[{text:'Let me in.',when:any,hide:true,do:{step:'keep'}},{text:'Where were they again?',when:{not:three},hide:true,to:'table.again'},{text:'Not yet.',do:{stay:true}}]},
  {id:'table.again',lines:[{who:N,text:'Bosun, Saffron Mill, in the east. Cook, behind the waterfall, in the west. Lookout, the high place on the south edge. I have a very good memory. I have nothing else.'}],
    choices:[{text:'Right.',do:{stay:true}}]},
  // ---- the Bosun ----
  {id:'bosun.hello',lines:[
    {who:BO,text:'SUPPER? With HIM? He makes you use a NAPKIN!'},
    {who:BO,text:'I’ve got my boys here, and a fire, and NO NAPKINS. You want my card? Come and get it!'}],
    choices:[{text:'All right. Coming.',do:{step:'fight'}},{text:'What’s wrong with a napkin?',to:'bosun.lap'},{text:'Later, maybe.',do:{stay:true}}]},
  {id:'bosun.lap',lines:[{who:BO,text:'It goes in your LAP! Like a BABY! BOYS! This one likes NAPKINS!'}],choices:[{text:'Here we go.',do:{step:'fight'}}]},
  {id:'bosun.card',lines:[
    {who:BO,text:'All right! ALL RIGHT! Ow. Take it.'},
    {who:BO,text:'He keeps my chair, you know. Every night. I scratched my name in it once, and he never said a word. He just put me there again.'}],
    choices:[{text:'Then come with me.',counts:true,do:{pick:['demo.bosunWord','come']},to:'bosun.come'},{text:'Should I tell him something?',counts:true,do:{pick:['demo.bosunWord','word']},to:'bosun.word'}]},
  {id:'bosun.come',lines:[{who:BO,text:'...No. No, I’d only be loud. But my boys on the door will let you by. I’ll tell them you’re with me.'}],choices:[{text:'I’ll save you some.',do:{end:'done'}}]},
  {id:'bosun.word',lines:[{who:BO,text:'Tell him the men are fed. He always asks if the men are fed. And my boys on the door will let you by. I’ll see to it.'}],choices:[{text:'I’ll tell him.',do:{end:'done'}}]},
  // ---- the Cook ----
  {id:'cook.hello',lines:[
    {who:CO,text:'Don’t look at the pot.'},
    {who:CO,text:'Thirty years I cooked for that ship. And I can’t cook. Nobody ever told me. They just said “interesting,” and asked for bread.'}],
    choices:[{text:'Let me try it.',to:'cook.taste'},{text:'How do you know, then?',to:'cook.know'}]},
  {id:'cook.know',lines:[{who:CO,text:'A gull stole some. It brought it back.'}],choices:[{text:'Let me try it.',to:'cook.taste'}]},
  {id:'cook.taste',lines:[{who:null,text:'It tastes like a boot that somebody told about onions.'},{who:CO,text:'...Well?'}],
    choices:[{text:'It’s terrible, Dabney.',do:{pick:['demo.soup','honest']},to:'cook.honest'},{text:'It’s... interesting.',do:{pick:['demo.soup','kind']},to:'cook.kind'}]},
  {id:'cook.honest',lines:[{who:CO,text:'Thank you. THANK you. Thirty years I’ve been waiting for somebody to say that.'},{who:CO,text:'Then I can stop! I don’t have to go to supper and watch them chew! Here, take my card. Take my ladle.'}],next:'cook.cup'},
  {id:'cook.kind',lines:[{who:CO,text:'Interesting. That’s what they all say. You’re a nice person.'},{who:CO,text:'That’s the trouble with nice people. The soup never gets any better. But you finished the bowl. Take my card.'}],next:'cook.cup'},
  {id:'cook.cup',lines:[{who:CO,text:'I know a back way into the Keep. I’ll leave you a hot cup, right before the big yard. It’s only water with a leaf in it. Nobody can ruin that.'}],choices:[{text:'I’ll look for it.',do:{end:'done'}}]},
  // ---- the Lookout ----
  {id:'lookout.hello',lines:[
    {who:LO,text:'Shh. I’m counting. Twenty-five... twenty-six... twenty-seven.'},
    {who:LO,text:'It’s always twenty-seven. Thirty go to supper, and I count them in, and it’s always twenty-seven. I can’t find the other three.'}],
    choices:[{text:'The other three are the Bosun, the Cook and you.',to:'lookout.you'}]},
  {id:'lookout.you',lines:[
    {who:LO,text:'Me? I’m not late. I’m the one who looks out for who’s late.'},
    {who:LO,text:'If I go in and sit down, who’s looking? What if somebody comes, and it’s dark, and nobody’s looking?'}],
    choices:[{text:'Go in. I’ll sit here tonight.',counts:true,do:{pick:['demo.watch','sit']},to:'lookout.sit'},{text:'You’re right. Somebody should stay up here.',counts:true,do:{pick:['demo.watch','stay']},to:'lookout.stay'}]},
  {id:'lookout.sit',lines:[{who:LO,text:'You’d do that? In the wind? ...You would, wouldn’t you.'},{who:LO,text:'No. Take my card. I’d only stand at the window all through dessert.'}],next:'lookout.deal'},
  {id:'lookout.stay',lines:[{who:LO,text:'That’s what I always say! Nobody ever says it back.'},{who:LO,text:'Take my card. Sit in my chair. And then come and tell me if there was pudding.'}],next:'lookout.deal'},
  {id:'lookout.deal',lines:[{who:LO,text:'I can see the Keep from here. If you fall down in there, I’ll yell, and you get up. Deal?'}],choices:[{text:'Deal.',do:{end:'done'}}]},
  // ---- home ----
  {id:'table.home',lines:[
    {who:H,text:'It came back! This morning! There’s a dent in it that I made myself, with a turkey. I’d know it anywhere.'},
    {who:H,text:'Twenty-seven wet sailors carried it in. They wiped their feet. Then one of them asked me if there was a chair left.'},
    {who:H,text:'I said there’s always a chair. What else do you say?'}],
    choices:[{text:'And the stew?',to:'table.last'},{text:'Is there one for me?',to:'table.yours'}]},
  {id:'table.last',lines:[{who:H,text:'They washed the pot. There’s a new one on. I had a bowl first this time. {name}... it IS good.'}],choices:[{text:'Then let’s eat.',do:{end:'done'}}]},
  {id:'table.yours',lines:[{who:H,text:'It’s got your name on it. One of the wet ones made you a little card. His writing is terrible.'}],choices:[{text:'Then let’s eat.',do:{end:'done'}}]}
];
