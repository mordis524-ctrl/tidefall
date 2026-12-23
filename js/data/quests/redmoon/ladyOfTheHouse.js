// SHORT STORY: TO THE LADY OF THE HOUSE. Ten beds, made fresh every day, for a family that isn't coming.
// Shapes: js/quests/rules.js. Everything you need to know is lying around in the hall.
import {AT} from './places.js';
const L='redmoon.lady';
export const QUEST={
  id:'redmoon.ladyOfTheHouse',name:'To the Lady of the House',giver:'filomena',land:'redmoon',kind:'side',level:20,
  topic:'About the house',
  tale:'There’s a letter on the hall table. It isn’t for her, she says.',
  needs:{},
  steps:{
    start:{note:'Somebody is shaking out sheets at the villa where nobody lives.',at:'filomena',talk:'lady.meet',next:'hall'},
    hall:{note:'Carry the last sheets inside. Filomena says not to touch the letter.',at:AT.villaHall,talk:'lady.hall',next:'letter'},
    letter:{note:'Talk to Filomena about the letter.',at:'filomena',talk:'lady.letter',
      next:[{when:{picked:[L,'read']},to:'read'},{when:{picked:[L,'chair']},to:'chair'},{to:'beds'}]}
  },
  end:{
    read:{memory:'You read Filomena Strand her letter. It was forty years old. The lady of the house would like a cup of tea now.',reward:{gold:90,xp:350}},
    chair:{memory:'You left the letter on the chair by the stove, where nobody could help picking it up.',reward:{gold:90,xp:350}},
    beds:{memory:'You made ten beds with Filomena Strand. The family is expected any day now.',reward:{gold:90,xp:350}}
  },
  trace:'read: a light in the biggest window, and one bed that isn’t made. chair: a light in the biggest window, sometimes. beds: ten sheets on the line, and an eleventh, small one.'
};
export const SCENES=[
  {id:'lady.meet',lines:[
    {who:null,text:'A woman is shaking out a bedsheet in front of a house where nobody lives. She has nine more over her arm.'},
    {who:'filomena',text:'You’re early! They’re not here yet. Wipe your feet, please. And then wipe them again.'}],
   choices:[
    {text:'Who’s not here yet?',to:'lady.who'},
    {text:'I thought this house was empty.',to:'lady.empty'}]},
  {id:'lady.who',lines:[{who:'filomena',text:'The family. They’ll be along any day now, and they’ll want clean sheets.'}],next:'lady.long'},
  {id:'lady.empty',lines:[{who:'filomena',text:'Empty? It’s got me in it.'}],next:'lady.long'},
  {id:'lady.long',lines:[
    {who:'filomena',text:'Filomena Strand. I look after the place while they’re away. Ten beds, twelve cups, and I do the stairs on Wednesdays.'}],
   choices:[
    {text:'How long have they been away?',to:'lady.forty'},
    {text:'I won’t keep you, then.',do:{stay:true}}]},
  {id:'lady.forty',lines:[
    {who:'filomena',text:'Forty years in the spring. It’s a long way.'},
    {who:'filomena',text:'You could take these in for me. My knees aren’t what they were. Just inside, on the chest. And don’t touch the letter. It’s for the lady of the house. I dust around it.'}]},

  {id:'lady.hall',lines:[
    {who:null,text:'The hall shines. You could eat off any part of it. On the table there’s one letter, gone brown at the edges: “To the Lady of the House.” Nobody has ever opened it.'}],
   choices:[
    {text:'Look at the pictures.',to:'lady.pictures'},
    {text:'Look at the tin marked WAGES.',to:'lady.wages'},
    {text:'Look into the kitchen.',to:'lady.kitchen'},
    {text:'(Put down the sheets and go back out.)',to:'lady.out'}]},
  {id:'lady.pictures',lines:[
    {who:null,text:'Nine painted people, all with the same nose. Beside them hangs a tenth frame, with nothing in it. It’s dusted, too. There’s a brass plate at the bottom: F. STRAND.'}],next:'lady.hall2'},
  {id:'lady.wages',lines:[
    {who:null,text:'There’s a little book in it. “Paid to F. Strand, by the family, with thanks.” Every month, for forty years. It’s in the same handwriting as the shopping list.'}],next:'lady.hall2'},
  {id:'lady.kitchen',lines:[
    {who:null,text:'By the stove there’s a hard chair, with a blanket, folded, and a pillow with a dent in it. Upstairs there are ten beds. This is where she sleeps.'}],next:'lady.hall2'},
  {id:'lady.hall2',lines:[
    {who:null,text:'Outside, you can hear her humming, and the snap of a sheet.'}],
   choices:[
    {text:'Look at the pictures.',to:'lady.pictures'},
    {text:'Look at the tin marked WAGES.',to:'lady.wages'},
    {text:'Look into the kitchen.',to:'lady.kitchen'},
    {text:'(Go back out.)',to:'lady.out'}]},
  {id:'lady.out',lines:[{who:null,text:'The letter doesn’t have a speck on it. There’s a clean square of table all the way around it, as if it were a very small garden.'}]},

  {id:'lady.letter',lines:[
    {who:'filomena',text:'All done? You’re very kind. You didn’t touch it.'}],
   choices:[
    {text:'Who is the lady of the house?',to:'lady.whois'}]},
  {id:'lady.whois',lines:[
    {who:'filomena',text:'Well, whoever they left it to. She’ll turn up. The family’s always been so good to me. They said, “We’ll take care of you, Filomena.” And they have! It comes every month.'},
    {who:'filomena',text:'I put it in the tin myself. It saves them the trouble.'}],
   choices:[
    {text:'I think that letter’s for you.',to:'lady.silly'}]},
  {id:'lady.silly',lines:[
    {who:'filomena',text:'For me? Don’t be silly. It’s addressed to the lady of the house.'},
    {who:null,text:'She says it the way you’d explain to a child which one is the horse.'}],
   choices:[
    {text:'(Get the letter. Read it to her.)',do:{pick:[L,'read']},to:'lady.read'},
    {text:'(Put it on her chair, by the stove.)',do:{pick:[L,'chair']},to:'lady.chair'},
    {text:'You’re right. Let’s do the beds.',do:{pick:[L,'beds']},to:'lady.beds'}]},
  {id:'lady.read',lines:[
    {who:null,text:'“Dear Filomena, we’re not coming back. It’s yours. All of it. It should have been years ago. Please take the big room. You can see the whole bay from the bed.”'},
    {who:null,text:'She looks at the ten sheets over her arm.'},
    {who:'filomena',text:'Forty years. Then somebody should have TOLD her! I’d have given her the good pillows!'}],
   choices:[{text:'(Wait.)',to:'lady.read.tea'}]},
  {id:'lady.read.tea',lines:[
    {who:null,text:'She goes in, and up the stairs. You hear her walk all the way around the big room. It takes a while. Then a window opens, one that’s been stuck since before you were born.'},
    {who:'filomena',text:'The lady would like a cup of tea. And she’d like somebody else to make it.'}]},
  {id:'lady.chair',lines:[
    {who:null,text:'You prop it up against the pillow, by the stove. Nobody could sit down there without picking it up first.'},
    {who:null,text:'You wait outside. The kitchen light goes on. It stays on for a long time. Then it goes out, and another one comes on. It’s upstairs, in the biggest window.'},
    {who:'filomena',text:'I’m only airing the room! In case she comes!'}]},
  {id:'lady.beds',lines:[
    {who:null,text:'You make ten beds. She shows you how to do the corners. She tells you about each of them while you work: who snored, who read under the covers, who cried when the wagon left.'},
    {who:'filomena',text:'There. They’ll be so pleased.'},
    {who:null,text:'On the way out, you see her stop at the hall table. She lifts the letter, dusts under it, and puts it back. She looks at the front of it for a little longer than it takes to dust.'}]}
];
export const CHOICES={[L]:{answers:['read','chair','beds'],at:'lady.silly'}};
