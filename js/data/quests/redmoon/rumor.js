// THE KINDLY DARK, 3: A RUMOR OF SOME SIZE. It has filled up a whole alley, and it's eating a baker.
// Shapes: js/quests/rules.js. It hangs together with "Same Man, Again" (the Unmissed), but each works alone.
import {AT} from './places.js';
const R='redmoon.rumorEnd',over={picked:[R,'over']},round={picked:[R,'round']};
export const QUEST={
  id:'redmoon.rumor',name:'A Rumor of Some Size',giver:'lull',land:'redmoon',kind:'guild',guild:'dark',level:23,
  topic:'About what I’ve heard',
  tale:'“HAVE YOU HEARD? I’m much too big. Don’t tell anyone. Yours, a Rumor.”',
  needs:{quest:['redmoon.goodbyeThen','done']},
  steps:{
    start:{note:'Another note. This one’s in capitals.',at:'lull',talk:'rum.lull',next:'alley'},
    alley:{note:'Something’s stuck in the alley west of the market. You can hear it from here.',at:'rumor',talk:'rum.alley',next:'fish'},
    fish:{note:'Follow the rumor back to where it started. The Fish Man told it.',at:'fishman',talk:'rum.fish',next:'hazel'},
    hazel:{note:'The Fish Man heard it from Hazel Thrupp.',at:'hazel',talk:'rum.hazel',next:'linnet'},
    linnet:{note:'Hazel heard it from Linnet.',at:'linnet',talk:'rum.linnet',next:'tell'},
    tell:{note:'Go back to the alley, and tell it what it used to be.',at:'rumor',talk:'rum.tell',next:'end'},
    end:{note:'See how Abel Pinder is getting on. He’s the baker on Upper Row.',at:'abel',talk:'rum.end',next:[{when:over,to:'over'},{when:round,to:'round'},{to:'kept'}]}
  },
  end:{
    over:{memory:'You told the rumor it could stop. Linnet buys a roll every evening now, and says so, loudly.',reward:{gold:120,xp:500}},
    round:{memory:'You sent the rumor around once more, the right way. Abel Pinder is supposed to have baked a horse.',reward:{gold:120,xp:500}},
    kept:{memory:'You gave the rumor to Abel Pinder. He keeps it in a jar, with holes in the lid.',reward:{gold:120,xp:500}}
  },
  trace:'The alley is free again. There’s a line outside the bakery. round: it goes around the corner. kept: a jar on the counter that says one nice thing, over and over, in a very small voice.'
};
export const SCENES=[
  {id:'rum.lull',lines:[
    {who:null,text:'“HAVE YOU HEARD? I’m much too big. I don’t fit in the alley. Don’t tell anyone. Yours, a Rumor.”'},
    {who:'lull',text:'They’re like bread. They’re quite small when they go in. And then nobody'}],
   choices:[
    {text:'“…checks.”',to:'rum.lull.go'},
    {text:'“…asks.”',to:'rum.lull.go'},
    {text:'(I never read notes in capitals.)',do:{stay:true}}]},
  {id:'rum.lull.go',lines:[{who:'lull',text:'It’s eating somebody, that one. You can’t put out a rumor by blowing on it. You have to walk it all the way back to where it was still'},{who:null,text:'“…true,” you say.'}]},
  {id:'rum.alley',lines:[
    {who:null,text:'It’s gray, and soft, and as big as a house, and it’s jammed in the alley up to its shoulders. It’s got about thirty mouths. It’s delighted to see you.'},
    {who:'rumor',when:{picked:['redmoon.knife','girl']},text:'I HEARD YOU TOLD ON A GIRL! OVER A KNIFE! I HEARD THAT IT WASN’T EVEN HERS!'},
    {who:'rumor',when:{not:{picked:['redmoon.knife','girl']}},text:'I HEARD YOU CAME HERE IN A BATHTUB! I HEARD THAT YOU SMELL OF ROOSTER!'},
    {who:'rumor',text:'DO YOU WANT TO HEAR THE BIG ONE? NOBODY LIKES ABEL PINDER! NOBODY! HE BITES!'}],
   choices:[
    {text:'Who’s Abel Pinder?',to:'rum.alley.who'},
    {text:'Who told you that?',to:'rum.alley.who'}]},
  {id:'rum.alley.who',lines:[
    {who:'rumor',text:'THE BAKER! EVERYBODY KNOWS IT! I GOT IT FROM THE FISH MAN, AND HE’S VERY LOUD!'},
    {who:null,text:'Then one of the smaller mouths, down near the ground, says, “I don’t feel good.”'}]},
  {id:'rum.fish',lines:[
    {who:'fishman',text:'NOBODY LIKES ABEL PINDER! THAT’S WHAT SHE SAID! HAZEL! I THOUGHT IT WAS A SHAME! I TOLD EVERYBODY WHAT A SHAME IT WAS!'}],
   choices:[{text:'And you don’t buy bread there anymore?',to:'rum.fish.oh'}]},
  {id:'rum.fish.oh',lines:[{who:'fishman',text:'WELL, NO, IF NOBODY… …Oh. Oh, no.'}]},
  {id:'rum.hazel',lines:[
    {who:'hazel',text:'I never said that! I said nobody’s LIKE Abel Pinder. I thought it was sort of nice. I got it from Linnet, she was up on her ladder. It was windy.'}],
   choices:[{text:'When was this?',to:'rum.hazel.when'}]},
  {id:'rum.hazel.when',lines:[{who:'hazel',text:'Two years ago? …I haven’t seen him in the shop since then. I thought he was busy. With his friends.'}]},
  {id:'rum.linnet',lines:[
    {who:'linnet',text:'I said, “Nobody BAKES like Abel Pinder!” Because it’s TRUE! He gave me a cinnamon thing once, and I nearly fell off the ladder! …Why? What did they think that I said?'}],
   choices:[{text:'(Tell her.)',to:'rum.linnet.oh'}]},
  {id:'rum.linnet.oh',lines:[
    {who:null,text:'It’s the first time you’ve ever seen her with nothing to say. She counts back on her fingers. Two years. She sits down on her ladder.'},
    {who:'linnet',text:'That was ME?'}]},
  {id:'rum.tell',lines:[
    {who:'rumor',text:'HAVE YOU HEARD? ABEL PINDER ATE A CUSTOMER! NOBODY LIKES…'}],
   choices:[
    {text:'“Nobody bakes like Abel Pinder.”',to:'rum.tell.small'}]},
  {id:'rum.tell.small',lines:[
    {who:'rumor',text:'NOBODY LIKES… NOBODY’S LIKE… nobody bakes like…'},
    {who:null,text:'It goes down like a bad cake. Mouth after mouth closes. The alley gets lighter. In the end there’s only a small gray thing on the stones, about as big as a cat.'},
    {who:'rumor',text:'Oh. That’s what I WAS. I was NICE.'}],
   choices:[
    {text:'You were. You can stop now.',do:{pick:[R,'over']},to:'rum.do.over'},
    {text:'Go around once more. The right way.',do:{pick:[R,'round']},to:'rum.do.round'},
    {text:'(Pick it up. Take it to Abel.)',do:{pick:[R,'kept']},to:'rum.do.kept'}]},
  {id:'rum.do.over',lines:[{who:null,text:'It turns around three times, and lies down, and says it once more to itself, very quietly. Then there’s only an alley, with some yellow light in it, from somebody’s window.'}]},
  {id:'rum.do.round',lines:[{who:null,text:'Its ears go up. It shoots off between your feet and around the corner. You hear it hit the market. A moment later, you hear the Fish Man.'}]},
  {id:'rum.do.kept',lines:[{who:null,text:'It fits under your arm. It’s warm. All the way up the hill it practices, under its breath, so that it won’t get it wrong.'}]},
  {id:'rum.end',lines:[
    {who:null,when:over,text:'The bakery’s empty. Then the bell over the door goes, and Linnet’s standing there, as red as a beet, with a copper in her hand.'},
    {who:'abel',when:over,text:'Good evening! What… what would you like? What does anyone LIKE? I’ve forgotten what I say!'},
    {who:null,when:round,text:'There’s a line outside the bakery. It goes around the corner. People are telling each other that he can bake anything, that he once baked a horse, that he bakes for the moon.'},
    {who:'abel',when:round,text:'They want a HORSE! I don’t know how to… How big is a horse? HOW BIG’S YOUR OVEN, they said! I haven’t been this frightened in years! It’s marvelous!'},
    {who:null,when:{not:{any:[over,round]}},text:'You put it on the counter. It clears its throat. “Nobody bakes like Abel Pinder,” it says.'},
    {who:'abel',when:{not:{any:[over,round]}},text:'…Who said that? Somebody SAID that? About… Would it say it again? If it isn’t too much trouble?'}]}
];
export const CHOICES={[R]:{answers:['over','round','kept'],at:'rum.tell.small'}};
