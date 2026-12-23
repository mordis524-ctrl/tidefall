// THE KINDLY DARK, A FIRST FAVOR: THE LOUDEST SONG IN STAIRWATER. A tune that has been stuck in a street for eleven years.
// Shapes: js/quests/rules.js. Lull leaves the last word of a sentence to you. It isn't a joining quest yet: that is "Seventeen".
import {AT} from './places.js';
const S='redmoon.song',mina={picked:[S,'mina']},you={picked:[S,'you']},basil={picked:[S,'basil']};
export const QUEST={
  id:'redmoon.loudestSong',name:'The Loudest Song in Stairwater',giver:'lull',land:'redmoon',kind:'side',level:20,
  topic:'About the note',
  tale:'“Please come. I’ve been going on for eleven years. Yours, the Song.”',
  needs:{quest:['redmoon.steps','done']},
  steps:{
    start:{note:'Somebody is sitting in the part of the gardens where the lamps don’t reach.',at:'lull',talk:'song.lull',next:'corvin'},
    corvin:{note:'Everyone on Upper Row is humming the same tune. Follow it back to where it started. Corvin Hale has it.',at:'corvin',talk:'song.corvin',next:'thole'},
    thole:{note:'Corvin got it from Sergeant Thole.',at:'thole',talk:'song.thole',next:'linnet'},
    linnet:{note:'The sergeant got it from Linnet.',at:'linnet',talk:'song.linnet',next:'basil'},
    basil:{note:'It comes out of a window on Upper Row, by the alley. There’s a dead geranium in it.',at:'basil',talk:'song.basil',next:'mina'},
    mina:{note:'The other half of the song lives across the alley.',at:'mina',talk:'song.mina',next:[{when:basil,to:'tell'},{to:'quiet'}]},
    tell:{note:'Tell Basil that Mina can’t hear.',at:'basil',talk:'song.tell',next:'quiet'},
    quiet:{note:'Go back to the bench in the dark.',at:'lull',talk:'song.quiet',next:[{when:mina,to:'mina_sang'},{when:you,to:'you_sang'},{to:'lamps'}]}
  },
  end:{
    mina_sang:{memory:'Mina sang the second half. It was the worst singing you’ve ever heard. The song is over.',reward:{gold:110,xp:400}},
    you_sang:{memory:'You hummed the second half yourself, from under Mina’s window. Basil thinks it was her. The song is over.',reward:{gold:110,xp:400}},
    lamps:{memory:'Basil asked with a lamp, and Mina answered with one. The song is over, and nobody heard the end of it.',reward:{gold:110,xp:400}}
  },
  trace:'Nobody on Upper Row hums anymore. mina_sang: once an hour, a terrible voice from a window. you_sang: fresh flowers under Mina’s shutters. lamps: two lamps in two windows, going up and down.'
};
export const SCENES=[
  {id:'song.lull',lines:[
    {who:null,text:'A woman in soft black sits on a bench the lamps don’t quite reach. You’d have walked right by. She’s eating a slice of cake, without a sound.'},
    {who:'lull',text:'There’s a note in your left pocket. I’d read it soon, if I were'}],
   choices:[
    {text:'“…me?”',to:'song.note'},
    {text:'(Check your pocket.)',to:'song.note'}]},
  {id:'song.note',lines:[
    {who:null,text:'“Please come. I’ve been going on for eleven years, and I’m so tired. I never get to my second half. Yours, the Song.”'},
    {who:'lull',text:'We end things that can’t end by themselves. Never people. Nothing that could ever ask you for'}],
   choices:[
    {text:'“…breakfast?”',to:'song.humming'},
    {text:'“…mercy?”',to:'song.mercy'},
    {text:'(Put the note back.)',do:{stay:true}}]},
  {id:'song.mercy',lines:[{who:'lull',text:'I was going to say breakfast. But that was very nice.'}],next:'song.humming'},
  {id:'song.humming',lines:[
    {who:'lull',text:'It’s all over Upper Row. You’ve been humming it yourself, ever since you sat down.'},
    {who:null,text:'You stop humming.'}],
   choices:[
    {text:'What do I do when I find it?',to:'song.find'}]},
  {id:'song.find',lines:[{who:'lull',text:'Find out how it was supposed to go. Then let it. Corvin Hale has it very badly. You could start'},{who:null,text:'“…there,” you say. She nods, and gives you the rest of her cake.'}]},

  // ---- from mouth to mouth ----
  {id:'song.corvin',lines:[
    {who:'corvin',text:'Hm hm hm-hm, hm hm… Oh! Hello! Was I? Good tune, isn’t it? Still good!'},
    {who:null,text:'He takes a breath for the next part. There isn’t a next part. He looks a little let down, and starts again from the top.'}],
   choices:[{text:'Where did you pick that up?',to:'song.corvin.from'}]},
  {id:'song.corvin.from',lines:[{who:'corvin',text:'Same place I pick up everything. It was just lying around. …The sergeant! The sergeant had it. I don’t think he was using it.'}]},
  {id:'song.thole',lines:[
    {who:'thole',text:'I don’t hum on duty.'},
    {who:null,text:'He hums. It’s nine notes, and it stops, and he frowns at the place where it stops.'}],
   choices:[{text:'Who did you get it from, Sergeant?',to:'song.thole.from'}]},
  {id:'song.thole.from',lines:[{who:'thole',text:'…The lamp girl. It fits the stairs, is what it is. I’ve marched to it. We’ve all marched to it. I’ve had eleven men in step, going up to nothing.'}]},
  {id:'song.linnet',lines:[
    {who:'linnet',text:'That one? I’ve had it since I was THREE. It goes around and around and it never gets anywhere. Like me!'},
    {who:'linnet',text:'I got it out of a window. Upper Row, by the alley, the one with the dead geranium. He does it every single night, right when I get to that lamp.'}]},

  // ---- Basil ----
  {id:'song.basil',lines:[
    {who:null,text:'A man stands at his window, behind a very dead geranium. He hums nine notes into the alley. Then he stops, and waits, with his head to one side.'},
    {who:null,text:'Nothing comes back. He moves the geranium a little, as if that’s what he came for.'},
    {who:'basil',text:'Oh. Good evening. Was it too loud?'}],
   choices:[
    {text:'What are you waiting for?',to:'song.basil.half'}]},
  {id:'song.basil.half',lines:[
    {who:'basil',text:'The other half. It’s not a song for one person. I do this part, and then Mina, across the alley, does the end. She did. She sang like a bucket falling down the stairs. It was the best part of my day.'},
    {who:'basil',text:'One evening I did my half, and nothing came back. I thought, well, she’s busy. …She’s been busy for eleven years.'}],
   choices:[
    {text:'Did you ever ask her why?',to:'song.basil.ask'}]},
  {id:'song.basil.ask',lines:[
    {who:'basil',text:'You can’t ask a person that. What if she tells you?'},
    {who:null,text:'Across the alley, one shutter is open, about as wide as a hand. There’s a light on behind it.'}]},

  // ---- Mina ----
  {id:'song.mina',lines:[
    {who:null,text:'A woman is reading beside her window. You say good evening. You say it again. She turns a page.'},
    {who:null,text:'You step in front of the lamp, and she jumps a foot in the air.'},
    {who:'mina',text:'DON’T DO THAT! Who are you? YOU’LL HAVE TO FACE ME WHEN YOU TALK! I haven’t heard a thing in eleven years!'}],
   choices:[
    {text:'(Point across the alley.)',to:'song.mina.basil'}]},
  {id:'song.mina.basil',lines:[
    {who:'mina',text:'BASIL? He used to hum to me. Nine notes. I could never wait for my part! Then one evening there wasn’t any humming. There wasn’t any anything.'},
    {who:'mina',text:'He still stands there! Every night! He just LOOKS at me. He’d stopped, you see. So I stopped. I wasn’t going to be the old woman who sings at a man who’s stopped.'},
    {who:null,text:'She has no idea how loud she is. She has no idea about any of it.'}],
   choices:[
    {text:'(Show her that he never stopped.)',do:{pick:[S,'mina']},to:'song.show'},
    {text:'(Get her half, and hum it to him yourself.)',do:{pick:[S,'you']},to:'song.learn'},
    {text:'(Go and tell Basil that she can’t hear.)',do:{pick:[S,'basil']},to:'song.gotell'}]},
  {id:'song.show',lines:[
    {who:null,text:'You put her hand flat against your throat, and you hum it. Nine notes. She looks at the window, and then at you, and then at the window.'},
    {who:'mina',text:'HE’S STILL DOING IT?'},
    {who:null,text:'She throws both shutters open. Across the alley, she watches his chest go up and down. Seven. Eight. Nine.'},
    {who:null,text:'And she sings. It’s a bucket falling down four hundred and twelve steps. It’s the loudest thing you’ve ever heard, and it goes all the way to the end.'}]},
  {id:'song.learn',lines:[
    {who:null,text:'She writes it down for you, and slaps the table to show you how it goes. She doesn’t ask what you want it for. You wait outside, under her window, until he hums. Then you hum the rest.'},
    {who:null,text:'Across the alley, a man puts his hand on the window frame. He stays like that. Then he closes the window very softly, the way you close a book.'},
    {who:'mina',text:'WHAT’S HE CRYING FOR?'}]},
  {id:'song.gotell',lines:[
    {who:'mina',text:'WHERE ARE YOU GOING? YOU HAVEN’T SAID WHAT YOU WANTED!'}]},
  {id:'song.tell',lines:[
    {who:'basil',text:'She can’t… hear? She can’t HEAR? I’ve been standing here for eleven years, going over every word I ever said to that woman.'},
    {who:'basil',text:'How do you hum to somebody who can’t hear you?'},
    {who:null,text:'He looks around the room. Then he picks up the lamp, and holds it in the window, and lifts it. Long, short, short. Nine times.'},
    {who:null,text:'For a while, nothing. Then, across the alley, a second lamp goes up. It does the rest.'}]},

  // ---- quiet ----
  {id:'song.quiet',lines:[
    {who:null,text:'All along Upper Row, people stop in the middle of whatever they’re doing, and look up. No one’s humming. You can hear the water running down the steps.'},
    {who:'lull',text:'Listen to'}],
   choices:[
    {text:'“…that.”',to:'song.quiet.end'},
    {text:'(Listen.)',to:'song.quiet.end'}]},
  {id:'song.quiet.end',lines:[
    {who:'lull',text:'It got to the end. Most things don’t mind stopping, if they get to the end first.'},
    {who:'lull',text:'There’ll be another note, someday. Try not to change your'},
    {who:null,text:'“…coat,” you say. But there’s nobody on the bench. There’s a plate, with a few crumbs on it.'}]}
];
export const CHOICES={[S]:{answers:['mina','you','basil'],at:'song.mina.basil'}};
