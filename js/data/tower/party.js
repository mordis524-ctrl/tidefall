// FLOOR 4: SOMEBODY'S BIRTHDAY. Everything that's said in the room. The rules, the clues and the solution are in floors.js.
const N='tower.nettle';
const ask=(to='tower.party.asked')=>({text:'Is it your birthday?',do:{signal:'asked'},to});
export const PARTY=[
  {id:'tower.party',lines:[
    {who:null,text:'Somebody small takes your coat at the door. Then it’s warm and loud. There are streamers, and forty monsters, all being very nice to one another. In the middle there’s a cake, and nobody’s touching it.'},
    {who:'brack',text:'Shhh! Come here! Come HERE! You’re not from here, so you can’t have forgotten. It’s somebody’s birthday. And I don’t know WHOSE.'}],
   choices:[
    {text:'You baked the cake.',to:'tower.party.wrote'},
    {text:'Just ask them.',to:'tower.party.why'}]},
  {id:'tower.party.wrote',lines:[
    {who:'brack',text:'I wrote it down! On the calendar! And I can’t read my own WRITING! So I invited everybody. I thought, whoever it is will look happy. But they’re ALL happy! It’s a PARTY!'}],next:'tower.party.why'},
  {id:'tower.party.why',lines:[
    {who:'brack',text:'You can’t ASK. Don’t ever ask. If you have to ask, then they’ll know we forgot. They’ve all been going around since six, being so careful. Everyone thinks that somebody else knows.'},
    {who:'brack',text:'Look around. Take your time. And when you’re sure, you take the cake, and you put it down in front of them. Just as if we’d always known.'}],
   choices:[
    {text:'I’ll find them.',to:'tower.party.go'},
    {text:'And if I get it wrong?',to:'tower.party.wrongone'}]},
  {id:'tower.party.wrongone',lines:[{who:'brack',text:'Then they’ll say, “Oh, that’s so nice, but it’s not mine.” And they’ll smile. You don’t want to see that smile. I’ve seen it six times.'}],next:'tower.party.go'},
  {id:'tower.party.go',lines:[{who:'brack',text:'When you’ve got the cake, WALK. There’s eight candles, and I’m out of breath just from looking at them.'}],
   choices:[
    {text:'(Look around first.)',do:{stay:true}},
    {text:'(Take the cake.)',do:{signal:'take'}}]},

  // ---- the four clues that are things ----
  {id:'tower.party.calendar',lines:[
    {who:null,text:'Today has a red circle around it. Inside there’s a name. It could be “Mabel,” or “Table,” or a drawing of a snail.'},
    {who:null,text:'The rest is in capitals. You can read that. “DON’T FORGET!!! NO NUTS. PUT THE TABLE LOW.”'}]},
  {id:'tower.party.presents',lines:[
    {who:null,text:'It’s a very big pile. Every present has a tag from whoever brought it, and every tag says the same thing: “For you!” You can feel how worried they were when they wrote it.'}]},
  {id:'tower.party.mittens',lines:[
    {who:null,text:'One parcel’s come open. It’s a pair of red mittens. They’re small enough for a doll, and each one has room for three fingers.'}]},
  {id:'tower.party.hooks',lines:[
    {who:null,text:'Every guest has a hook, with a name on it. There are capes and shawls, and something with a zipper that’s still breathing. On one hook, at the very end, there’s nothing.'}]},

  // ---- the guests ----
  {id:'tower.party.nettle',lines:[
    {who:'nettle',text:'I’ve hung yours by the stove. It was wet. …I’m not really at the party. I saw that there was a cake, and I thought, somebody should do the coats.'}],
   choices:[
    {text:'Don’t you want to take yours off?',to:'tower.party.nettle.coat'},
    {text:'Would you like some nuts?',to:'tower.party.nettle.nuts'},
    {text:'It’s a nice party.',to:'tower.party.nettle.day'},
    ask()]},
  {id:'tower.party.nettle.coat',lines:[{who:'nettle',text:'Oh, I’m not staying. I’ve only got my three fingers on each hand, and there’s forty coats. Well, thirty-nine. It keeps me busy.'}]},
  {id:'tower.party.nettle.nuts',lines:[{who:'nettle',text:'Better not. My ears swell up. You’re kind to ask. Nobody ever remembers that.'}]},
  {id:'tower.party.nettle.day',lines:[{who:'nettle',text:'Isn’t it? And it’s such a good day for it. I’ve always liked today. …I haven’t brought anything, I’m afraid. I didn’t think that it was for me. To come to, I mean.'}]},

  {id:'tower.party.crumb',lines:[
    {who:'crumb',text:'I’ve got a CROWN on! Everybody keeps bowing at me! Then they look at the cake, and then they look at me, and then they wink!'}],
   choices:[
    {text:'Where did you get the crown?',to:'tower.party.crumb.crown'},
    {text:'Did you bring something?',to:'tower.party.crumb.spoon'},
    {text:'(Point at the nuts.)',to:'tower.party.crumb.nuts'},
    ask()]},
  {id:'tower.party.crumb.crown',lines:[{who:'crumb',text:'It was on the FLOOR! Under a CHAIR! Finders keepers! Do you think it’s SOMEBODY’S?'}]},
  {id:'tower.party.crumb.spoon',lines:[{who:'crumb',text:'I brought a SPOON! It’s in the pile! I wrapped it, but you can tell! I held it with all three fingers the whole way here!'}]},
  {id:'tower.party.crumb.nuts',lines:[{who:'crumb',text:'BLECH! Tree eggs!'}]},

  {id:'tower.party.fidget',lines:[
    {who:'fidget',text:'I’m not eating. I’m checking them. Somebody should check them. This one’s fine. This one’s fine, too.'}],
   choices:[
    {text:'What are you eating?',to:'tower.party.fidget.nuts'},
    {text:'Which present is yours?',to:'tower.party.fidget.present'},
    ask()]},
  {id:'tower.party.fidget.nuts',lines:[{who:'fidget',text:'Nuts. Walnuts, hazelnuts, and one that I think was a button. I live on them. My mother was a squirrel, on one side.'}]},
  {id:'tower.party.fidget.present',lines:[{who:'fidget',text:'It was a bag of nuts. It’s a long way here. …Now it’s a bag.'}]},

  {id:'tower.party.flitter',lines:[
    {who:'flitter',text:'Up here, darling! You’re so tall from this side! I’d shake your hand, but I haven’t got any. It’s all wing, right down to the end.'}],
   choices:[
    {text:'Did you bring a present?',to:'tower.party.flitter.present'},
    {text:'Can I bring you something? Nuts?',to:'tower.party.flitter.nuts'},
    {text:'What do you see from up there?',to:'tower.party.flitter.see'},
    ask()]},
  {id:'tower.party.flitter.present',lines:[{who:'flitter',text:'I did! It was a vase! I carried it in my feet! And then I waved at somebody, over the sea, with my… Well. I waved.'}]},
  {id:'tower.party.flitter.nuts',lines:[{who:'flitter',text:'Upside down? Darling, they go straight up your nose.'}]},
  {id:'tower.party.flitter.see',lines:[{who:'flitter',text:'Hats, mostly. And one little person in a coat, who’s been looking at that cake all evening, and then at the floor. Isn’t it sweet? She must be guarding it.'}]},

  {id:'tower.party.harold',lines:[
    {who:null,text:'He’s about as big as a barn, and he’s trying to stand behind a floor lamp.'},
    {who:'harold',text:'Don’t look at me. Everybody brought something. I didn’t bring anything. I had it on the table. I had it right on the TABLE.'}],
   choices:[
    {text:'It’s all right, Harold.',to:'tower.party.harold.fine'},
    {text:'Have some nuts. You’ll feel better.',to:'tower.party.harold.nuts'},
    ask()]},
  {id:'tower.party.harold.fine',lines:[{who:'harold',text:'It isn’t. I counted on my fingers how long I’ve known about today. I ran out. I’ve only got the six. But it’s a LONG time.'}]},
  {id:'tower.party.harold.nuts',lines:[{who:'harold',text:'I can’t. They get in under the teeth, and then I need a ladder.'}]},

  {id:'tower.party.clack',lines:[
    {who:'clack',text:'Who are they for? Nobody’s told me, dear. He gave me a piece of paper. “Red. Small. Three fingers.” I said, “Which three?” and he started crying.'}],
   choices:[
    {text:'Who’s got three fingers here?',to:'tower.party.clack.who'},
    ask('tower.party.clack.asked')]},
  {id:'tower.party.clack.who',lines:[{who:'clack',text:'Oh, half of them! That’s what most people have, dear. It’s you with the five that’s showing off.'}]},
  {id:'tower.party.clack.asked',lines:[{who:'clack',text:'Mine’s in March. I told them so at the door. SHHH! You can’t go around ASKING people that!'}],next:'tower.party.asked'},

  {id:'tower.party.ledge',lines:[
    {who:'ledge',text:'Forty guests. Thirty-nine presents, or what’s left of them. I’ve been told what fell in the sea, and I’ve been told what’s on Harold’s table, and I’ve put them down as presents. It’s still one short.'}],
   choices:[
    {text:'So somebody never had one at all.',to:'tower.party.ledge.none'},
    {text:'What about the empty bag?',to:'tower.party.ledge.bag'},
    ask()]},
  {id:'tower.party.ledge.none',lines:[{who:'ledge',text:'Somebody never even thought of bringing one. I can’t imagine who’d come to a birthday like that. As if it had nothing to do with them.'}]},
  {id:'tower.party.ledge.bag',lines:[{who:'ledge',text:'It’s a very good bag. I’ve counted the bag.'}]},

  // ---- when it goes wrong ----
  {id:'tower.party.asked',lines:[
    {who:null,text:'The music stops. Somebody drops a plate. Forty monsters look at you as if you’d said a very bad word. On the cake, one of the candles goes out, all by itself.'},
    {who:'brack',text:'HA HA! What a FUNNY joke! Everybody knows whose birthday it is! Play something! PLAY something!'}]},
  {id:'tower.party.out',lines:[
    {who:null,text:'The last candle goes out. It’s dark, and it smells of smoke and sugar. Nobody says anything. In the dark, somebody small says, “It’s all right. It was a lovely cake.”'},
    {who:'brack',text:'I’ve got more candles. I’ve got a whole drawer. I buy them every year. …Come on. Again.'}]},
  {id:'tower.party.wrong.crumb',lines:[{who:'crumb',text:'For ME? Is it my BIRTHDAY? …No. It’s in the summer. I remember, because of the bees. But I’d like to be there when you find them!'}]},
  {id:'tower.party.wrong.fidget',lines:[{who:'fidget',text:'Has it got nuts in it? No? Then it isn’t for me. Anybody who knew me would’ve put nuts in it. …That’s all right. That’s all right! This one’s fine, too.'}]},
  {id:'tower.party.wrong.flitter',lines:[{who:'flitter',text:'Darling! No! I was hatched on a Leap Day, I’m only nine! And I couldn’t get into those little red mittens if I tried!'}]},
  {id:'tower.party.wrong.harold',lines:[{who:'harold',text:'I’d have to lie down on the floor to blow those out. That table’s for somebody little. …You looked at me, though. Nobody ever thinks that it might be me.'}]},
  {id:'tower.party.wrong.any',lines:[{who:null,text:'“Oh, that’s so nice,” they say, and there’s the smile. He was right. You don’t want to see it twice.'}]},

  // ---- when it goes right ----
  {id:'tower.party.right',lines:[
    {who:null,text:'You put the cake down on the little stool by the coats. It’s exactly the right height.'},
    {who:'nettle',text:'Oh, I’ll hold on to that for you. Who does it belong to?'},
    {who:null,text:'The music’s stopped. One after the other, forty monsters turn around.'}],
   choices:[
    {text:'(Don’t say anything. Just keep looking at her.)',to:'tower.party.right.nuts'},
    {text:'Happy birthday, Nettle.',to:'tower.party.right.nuts'}]},
  {id:'tower.party.right.nuts',lines:[
    {who:'nettle',text:'…It hasn’t got any nuts in it.'},
    {who:null,text:'She looks at the cake. She looks behind her, in case there’s somebody else. There are only coats.'},
    {who:'nettle',text:'I didn’t want to make a fuss.'}],
   choices:[{text:'(Take her coat.)',do:{pick:[N,'coat']},to:'tower.party.right.coat'},{text:'(Give her the mittens.)',do:{pick:[N,'mittens']},to:'tower.party.right.mittens'}]},
  {id:'tower.party.right.coat',lines:[
    {who:null,text:'You hold out your hands for it. It takes her a while to understand. Under the coat she’s got her good dress on. She’s had it on the whole time.'}],next:'tower.party.right.sing'},
  {id:'tower.party.right.mittens',lines:[
    {who:null,text:'She puts them on. She holds up both hands and looks at them, front and back. They fit. Somebody’s known, all along, exactly how big her hands are.'}],next:'tower.party.right.sing'},
  {id:'tower.party.right.sing',lines:[
    {who:'brack',text:'NETTLE! It says NETTLE! I can READ it now! It’s not a SNAIL!'},
    {who:null,text:'Then they sing. They’ve been holding it in since six o’clock. It’s forty monsters in five different keys, and a piece of the ceiling comes down. She blows out the candles. It takes her three tries, and nobody helps.'}],
   choices:[{text:'(Have some cake.)',to:'tower.party.right.slice'}]},
  {id:'tower.party.right.slice',lines:[
    {who:'nettle',text:'This piece is for you, for the stairs. It’s the one with my name on it. …It just says “NET.” I ate the rest.'}]},
  {id:'tower.party.again',lines:[{who:'nettle',when:{picked:[N,'mittens']},text:'Harold’s doing the coats! He can hold all of them at once! Come in, come in! Look, I’ve still got them on. I’ve been eating soup in them.'},
    {who:'nettle',when:{not:{picked:[N,'mittens']}},text:'Harold’s doing the coats! He can hold all of them at once! Come in, come in! You sit here. No, HERE. It’s got your name on it.'}]}
];

// The other thirty-two: one line each, over their heads, when you brush past. Nobody here knows anything. They're all trying so hard.
export const MURMURS=[
  'Of COURSE I know whose it is. Do you?','Just smile, and look at the cake.','I’ve said “congratulations” to nine people. To be safe.','Is it Harold? It’d be so much cake.',
  'I hugged somebody. She said, “What’s that for?”','We should sing. You start.','You start.','Who’s the one in the crown?',
  'I brought socks. Everybody has feet. …Nearly everybody.','Nobody’s invited me anywhere since the thing with the well.','If it’s mine, nobody’s told me.','I ate a candle. Don’t say anything.',
  'He bakes it every year. He cries every year.','Last year we gave it to Mr. Ledge. It went right through.','Do I look like I know? Good.','I like the coat girl. What’s her name again?',
  'Someone took my cape, and said I’ve got nice shoulders.','I can’t tell the time. Is it still today?','I’m a hundred and six. Nobody’s guessed.','Stop looking at the calendar. They’ll see.',
  'It’s a snail. It’s definitely a snail.','I’d know if it was mine. Would I know?','That stool’s too low for anybody I know.','This is my party face. Is it on straight?',
  'I only came for the music.','I AM the music.','My present’s a surprise. It’s a surprise to me, too.','I hid under a bed for forty years. This is much louder.',
  'Nobody’s eating the cake. So I’m not eating the cake.','I had a birthday once. It rained.','Say something about the weather.','Isn’t this nice? I don’t dare to sit down.'
];
