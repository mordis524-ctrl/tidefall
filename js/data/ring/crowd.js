// WHO SITS ON THE BENCHES OF THE BIG RING. The crowd is made of people this hero has helped. Every one of them cheers for whoever is losing.
//   GUESTS  [person, the story after which they come (js/data/quests/redmoon, without 'redmoon.'), what they call to whoever is behind, what they
//            say when a good blow lands]     {name} = the one they're calling to
//   LOCALS  who is always there: the Ninth Count and people from the street. Looks only
//   BACKS   the same, seen from behind (the south benches)
// Everybody is painted once into assets/art/ring/crowd.webp (tools/ring/crowd-bake.html): in the order below, three poses each: sits, cheers, leans in.
export const GUESTS=[
  ['constance','stayDown','Up! There’s soup!','That’s how we do it in the kitchen!'],
  ['davy','stayDown','Take your time! That’s what they told me!','I felt that one from here.'],
  ['timo','bestLoser','Use the wrong foot, {name}! It’s the honest one!','Beautiful fall. Nine out of ten.'],
  ['bea','bestLoser','My dad’s lost three hundred of these! You’re doing fine!','I can do that. Watch. …Ow.'],
  ['berta','thursdayQuest','The shin, dear! Go for the shin!','That’s one thing I showed them.'],
  ['edgar','thursdayQuest','Watch the left! I never do!','Mother! Sit down, Mother!'],
  ['linnet','steps','Go on, {name}! It’s only twelve more seconds!','Oof! Did you see that light up?'],
  ['thole','lights','Hold your ground, {name}! It holds you back!','Good evening! …That’s all I’ve got.'],
  ['hazel','lights','We’ve got a bandage for that! Twelve coppers!','That’ll be extra.'],
  ['marl','knot','You’re standing wrong! Stand like a trough!','Solid work, that.'],
  ['ewan','moor','Margaret believes in you!','The sheep didn’t like that one.'],
  ['quill','supper','LET GO AND HIT SOMETHING, {name}!','YES! I mean. For both of you.'],
  ['bet','supper','Breathe, {name}. Then a lemon. Then again.','Now that had some juice in it.'],
  ['jo','holdUntil','Hit it while it’s hot!','That’s a weld!'],
  ['oswin','thirdFromTheLeft','Get up, {name}! I’ll hold out a hand!','I used to be on that end.'],
  ['doris','thirdFromTheLeft','You’re doing very well, dear!','I’ll put that in the minutes.'],
  ['agnes','thirdFromTheLeft','You’re allowed a BREAK! It’s in the rules!','That’s an hour of paid rest, right there.'],
  ['hugo','nightOff','Growl at them!','That’ll keep me up. Wonderful.'],
  ['moll','everybodyOut','RAAAH! …Is that helping?','I should write that down. With my knees.'],
  ['corvin','nobodyMissesIt','Don’t throw that fight away! It’s still good!','I’ll keep that tooth, if nobody wants it.'],
  ['tansy','nobodyMissesIt','They haven’t noticed your left hand yet, {name}!','You missed a button.'],
  ['abel','sameMan','There’s buns if you win! There’s buns anyway!','That’s how you knead it!'],
  ['oddy','seventhHook','I was never here! HIT THEM!','I didn’t see a thing. It was lovely.'],
  ['cosima','mustStay','Leave something behind, {name}! Like a dent!','I have a shelf for that sound.'],
  ['otto','aQuestion','I know the answer! It’s DUCK!','Can they do that? I’m only asking.'],
  ['clementine','copied','Your elbow’s wrong by four degrees!','Correct.'],
  ['merry','absent','Three to one on the one who’s losing! It’s always been a good bet!','And that’s why I don’t bet on noses.'],
  ['lull','loudestSong','It’s all right, {name}. You can stop now.','…Well. Or not.'],
  ['basil','loudestSong','You’re not beaten! You’re resting!','The geranium felt that.'],
  ['mina','loudestSong','WHAT’S HAPPENING? SOMEBODY READ IT TO ME!','I’VE READ THIS PART!'],
  ['edda','goodbyeThen','One more round and then we really must go!','Well! That’s us, then! …Oh, look, another!'],
  ['joss','goodbyeThen','We shouldn’t keep you! HIT BACK!','I’ll get our coats. After this.'],
  ['pim','handleHead','If it’s broken, keep it on the left!','I can fix that. Probably.'],
  ['wat','handleHead','It’s all in the handle!','That was the handle.'],
  ['gil','handleHead','It’s all in the HEAD!','That was the head.'],
  ['seventeen','seventeenQuest','I’ve had worse. I’ve had eleven worse!','That sounded like my old elbow.'],
  ['dora','fridayPlate','Break something, {name}! It helps!','Twelve pieces!'],
  ['sim','fridayPlate','I’ll sweep up! Don’t you worry!','I’ve got the broom right here.'],
  ['nan','oneLetter','Throw a tomato! They’re the bad ones!','Squash.'],
  ['oskar','oneLetter','Is it today? It’s TODAY! GO ON!','I’ll remember that one.'],
  ['hector','dawnDuel','Courage, {name}! I’ve been about to do this for forty years!','A touch! A palpable… something!'],
  ['pym','dawnDuel','Would anyone care for tea during this?','Steady the pot, please.'],
  ['ansel','rooster','Do it like the rooster! …No. Do it differently.','He nearly did something!'],
  ['ambrose','halfStep','That’s one hundred and nine punches! To be exact!','A hundred and ten!'],
  ['bastian','ownLight','Go on.','Hm.'],
  ['livia','ownLight','You’re on the ropes! Like me with that laundry!','That’ll never come out in the wash.'],
  ['filomena','ladyOfTheHouse','There’s a bed made up for you, {name}! But not yet!','I’ll fetch a warm cloth.'],
  ['nello','refunds','I wished for this!','Not returned. Good sign.'],
  ['ines','wind','Wind’s turning, {name}!','Strong wind.'],
  ['wren','wind','Knock! Knock! Knock! NOT FOUR!','That was four. Show-off.'],
  ['rowan','wind','Eat your beans, {name}!','Beans. That’s beans, that is.'],
  ['ida','smallForHisAge','Straight back! Do as I say, not as I do!','Oh, MY back.'],
];
const man=(model,hair,main,trim,wear=[],o={})=>({look:{model,hair,dye:{main,trim,metal:'slate'},scale:o.scale||1.18},wear,build:o.build}),M='heroM',F='heroF',W='heroFRobe',O='heroMRobe';
export const LOCALS=[
  man(M,'#5b3a26','ember','bark',[['beard','#5b3a26'],['cap','#5e3b22']],{build:[1,1.16,1]}),man(F,'#2a2630','teal','snow',[['headscarf','#c75a8c']]),man(O,'#d9d3c6','slate','bark',[['strawHat','#b98a4a','#7a3b2a']]),
  man(M,'#a8683c','moss','bark',[['moustache','#a8683c'],['knitCap','#a3202c']]),man(W,'#e7e2d8','crimson','snow',[['shawl','#4f7a2c'],['bun','#e7e2d8']]),man(F,'#c78f4a','sunflower','bark',[],{scale:.86}),
  man(M,'#1f1a26','royal','snow',[['apron','#f3e9d8']],{build:[1,1.2,1]}),man(O,'#efeae0','violet','ink',[['beard','#efeae0'],['topHat','#3a2a5a','#e0a530']]),man(F,'#8a4a2a','rose','snow',[['scarf','#5fb8bd']]),
  man(M,'#d8b98a','teal','sunflower',[['cap','#7a1f2e'],['moustache','#d8b98a']],{build:[1,1.1,1]}),man(W,'#4a2f24','ember','snow',[['headscarf','#2a4fb8']]),man(M,'#6d4a2e','bark','moss',[['beard','#6d4a2e'],['knitCap','#1f6f74']],{scale:1.26}),
];
export const BACKS=[0,1,3,4,7,10];                        // of LOCALS
export const CELL=[128,160],WIDE=16,POSES=3;              // pixels of one person · people's poses in a row
export const PAINTED=GUESTS.length+LOCALS.length+BACKS.length;
// Shouts of people without a name
export const ANYBODY={you:['{name}! {name}!','Get up! That’s not nine yet!','You had it! You nearly had it!','My grandmother’s watching! Go on!','That’s all right! That’s only pain!','I’ve got soup on this!'],
  ohh:['OHHH!','Ooh, that’s a nail on the wall.','Somebody count!','Not the nose!','Did you see that?'],
  even:['Who’s losing? I can’t tell who to cheer for!','It’s even! I hate it when it’s even!','Somebody lose a little!'],
  won:['NINE! NINE! NINE!','Help them up, then!','And who’s paying for the floor?'],
  quiet:['Shh. It’s starting.','Is this seat taken? …It is now.','Pass the lemons.','I like the ones that fall well.']};
