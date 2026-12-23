// THE UNMISSED, 4: EVERYTHING MUST STAY. A guesthouse full of things that people left behind. Every one has a label.
// Shapes: js/quests/rules.js. The clue: nobody forgets a left shoe.
import {AT} from './places.js';
const M='redmoon.mustStay',own={picked:[M,'own']},told={picked:[M,'told']};
export const QUEST={
  id:'redmoon.mustStay',name:'Everything Must Stay',giver:'tansy',land:'redmoon',kind:'guild',guild:'thieves',level:23,
  topic:'About the house on the terraces',
  tale:'“One left shoe. Mr. Bell. He’ll be back for it.”',
  needs:{quest:['redmoon.seventhHook','done']},
  steps:{
    start:{note:'Tansy has heard of a house where nothing has ever been thrown out.',at:'tansy',talk:'stay.tansy',next:'cosima'},
    cosima:{note:'Visit Cosima Vale’s guesthouse, on the terraces west of the city.',at:'cosima',talk:'stay.cosima',next:'rooms'},
    rooms:{note:'Look around Cosima’s ten rooms. Take one thing that nobody’s coming back for.',at:AT.guesthouse,talk:'stay.rooms',next:'end'},
    end:{note:'Say goodbye to Cosima Vale.',at:'cosima',talk:'stay.end',next:[{when:own,to:'left'},{when:told,to:'told'},{to:'took'}]}
  },
  end:{
    left:{memory:'You left something of yours at Cosima Vale’s. She wrote you a label. She’ll look out for you.',reward:{gold:130,xp:600}},
    told:{memory:'You told Cosima Vale that nobody ever forgot anything at her house. They left it. She had to sit down.',reward:{gold:130,xp:600}},
    took:{memory:'You took one label off one shoe. A week later there was a new one on it, in the same handwriting.',reward:{gold:130,xp:600}}
  },
  trace:'left: on a shelf by the guesthouse door lies one of your buttons, with your name on a label. told: the door stands open, and the things are on tables outside, with chairs beside them. took: nothing at all has changed, and that’s the point.'
};
export const SCENES=[
  {id:'stay.tansy',lines:[
    {who:'tansy',text:'There’s a guesthouse up on the terraces, dear. Ten rooms, and they’re full. Not of guests. She’s kept every single thing that anybody ever forgot there. For FORTY years.'},
    {who:'tansy',text:'It’s all waiting for people who are never coming back. It’s the saddest thing I’ve ever heard. It’s also the easiest job in the world. Go and get me one. I’d like to see if she blinks.'}],
   choices:[
    {text:'All right.',to:'stay.tansy.go'},
    {text:'I’d rather not.',do:{stay:true}}]},
  {id:'stay.tansy.go',lines:[{who:'tansy',text:'And don’t let her tell you stories. You’ll be there all week.'}]},
  {id:'stay.cosima',lines:[
    {who:'cosima',text:'Come in, come in! Room four’s free, if you move the harp. Mr. Oddwell’s harp. He’ll be back for it.'},
    {who:null,text:'She’s about seventy, and she’s dressed for visitors. Behind her, the hall is full of umbrellas. Each one has a neat paper label.'}],
   choices:[
    {text:'Who leaves a harp?',to:'stay.cosima.harp'},
    {text:'When did he leave?',to:'stay.cosima.when'}]},
  {id:'stay.cosima.harp',lines:[{who:'cosima',text:'He was in a hurry! They’re all in such a hurry when they leave. But I know what he’s like. He takes his eggs soft, and he’s afraid of geese. I tell everybody about him.'}],next:'stay.cosima.look'},
  {id:'stay.cosima.when',lines:[{who:'cosima',text:'Thirty-one years ago. He’ll be along. He takes his eggs soft, and he’s afraid of geese. I tell everybody about him.'}],next:'stay.cosima.look'},
  {id:'stay.cosima.look',lines:[{who:'cosima',text:'Take a look around! Careful with Mrs. Fane’s hatbox. She’s got a laugh like a trumpet, that woman. I leave the light on for her.'}]},
  {id:'stay.rooms',lines:[
    {who:null,text:'Ten rooms, and in every one of them, a bed you can’t get to. A birdcage. Nine canes. A wedding hat. Each has its label: who, and when, and “back soon.”'}],
   choices:[
    {text:'Look at the shoes.',to:'stay.look.shoes'},
    {text:'Look at the oldest thing here.',to:'stay.look.old'},
    {text:'Look at the guest book.',to:'stay.look.book'}]},
  {id:'stay.look.shoes',lines:[{who:null,text:'“One left shoe. Mr. Bell.” It’s a good shoe. It’s been polished. You try to think how a man walks all the way down to the harbor, and doesn’t notice.'}],next:'stay.more'},
  {id:'stay.look.old',lines:[{who:null,text:'It’s a fishhook, on a cushion. The label’s in an older hand than hers. “The gentleman with the boat. Back soon.” It must have been here when she moved in. She’s dusted it, too.'}],next:'stay.more'},
  {id:'stay.look.book',lines:[
    {who:null,text:'People sign it when they go. “Lovely eggs.” “Best week of my life.” And then, next to the names, very small, as if they hoped that she wouldn’t see it:'},
    {who:null,text:'“Left the harp.” “Left my hat, the good one.” “Left a shoe. I’ll say I forgot it.”'}],
   choices:[{text:'(Turn back a few pages.)',to:'stay.why'}]},
  {id:'stay.more',lines:[{who:null,text:'Downstairs, you can hear her telling somebody about Mr. Oddwell and the geese. There’s nobody down there. She’s practicing.'}],
   choices:[
    {text:'Look at the shoes.',to:'stay.look.shoes'},
    {text:'Look at the guest book.',to:'stay.look.book'}]},
  {id:'stay.why',lines:[
    {who:null,text:'It’s the same on every page. One man wrote a little more. “I’ve got no one at home. She says she’ll keep the light on for me until I come and get it. So I’m not going to.”'}],
   choices:[
    {text:'(Pull off one of your own buttons. Leave it.)',do:{pick:[M,'own']},to:'stay.do.own'},
    {text:'(Take the book down to her.)',do:{pick:[M,'told']},to:'stay.do.told'},
    {text:'(Do the job. Take the label off the shoe.)',do:{pick:[M,'took']},to:'stay.do.took'}]},
  {id:'stay.do.own',lines:[{who:null,text:'You put it down on the windowsill, where she’ll find it. You’re halfway down the stairs before it hits you that you’re smiling.'}]},
  {id:'stay.do.told',lines:[{who:null,text:'You carry it down, with your finger in the page. It’s a heavy book. It’s forty years of people who couldn’t say it to her face.'}]},
  {id:'stay.do.took',lines:[{who:null,text:'It comes off easily. Without it, it’s only a shoe. You didn’t think that you’d be able to see the difference.'}]},
  {id:'stay.end',lines:[
    {who:'cosima',when:own,text:'You’ve dropped a… oh. You’ve gone and forgotten your button.'},
    {who:null,when:own,text:'She looks at it, and she looks at you. She’s got a label out before you’ve reached the gate. You hear her say it over to herself. “Brave face. Kind. Doesn’t like the harp. Back soon.”'},
    {who:'cosima',when:told,text:'“I’ll say I forgot it.” …All of them? The HARP? Mr. Bell hopped down that road on one FOOT!'},
    {who:null,when:told,text:'She has to sit down. She sits on a stranger’s trunk. “I thought that I was looking after their things,” she says.'},
    {who:'cosima',when:{not:{any:[own,told]}},text:'Leaving already? Did you see Mr. Bell’s shoe? Isn’t it a handsome one?'},
    {who:null,when:{not:{any:[own,told]}},text:'You’ve got his name in your pocket. She tells you all about him, there on the step. He sings when he’s nervous. She’s never needed the label.'}],
   choices:[{text:'Goodbye, Cosima.',to:'stay.end.bye'}]},
  {id:'stay.end.bye',lines:[{who:'cosima',text:'I’ll keep the light on.'}]}
];
export const CHOICES={[M]:{answers:['own','told','took'],at:'stay.why'}};
