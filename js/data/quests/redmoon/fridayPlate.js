// GOOD AS NEW, 2: THE FRIDAY PLATE. It came in every Saturday, in pieces. Then Pim did his best work ever, and ruined a marriage.
// Shapes: js/quests/rules.js.
import {AT} from './places.js';
const P='redmoon.plate',crack={picked:[P,'crack']},two={picked:[P,'two']};
export const QUEST={
  id:'redmoon.fridayPlate',name:'The Friday Plate',giver:'pim',land:'redmoon',kind:'guild',guild:'keepers',level:22,
  topic:'About the blue plate',
  tale:'It bounced.',
  needs:{quest:['redmoon.seventeenQuest','mend']},
  steps:{
    start:{note:'There’s an unhappy customer at the Mendery, and nothing’s broken.',at:'pim',talk:'plate.pim',next:'dora'},
    dora:{note:'Talk to Dora Lusk. She’s the one with the plate.',at:'dora',talk:'plate.dora',next:'sim'},
    sim:{note:'Go and see her husband, Sim, at the east end of Upper Row.',at:'sim',talk:'plate.sim',next:'end'},
    end:{note:'Tell Pim how it went.',at:'pim',talk:'plate.end',next:[{when:crack,to:'crack'},{when:two,to:'two'},{to:'said'}]}
  },
  end:{
    crack:{memory:'You had Pim un-mend his best work. The Friday plate breaks again, and Sim Lusk sweeps it up.',reward:{gold:120,xp:500}},
    two:{memory:'You gave Sim Lusk a plate of his own. He’s a terrible shot. He has thirty years of catching up to do.',reward:{gold:120,xp:500}},
    said:{memory:'You sat between Dora and Sim Lusk until somebody finished a sentence. He hums because he noticed.',reward:{gold:120,xp:500}}
  },
  trace:'crack: every Friday evening you can hear a plate go, and then a broom. two: two plates go, and there’s laughing. said: a blue plate with a bird on it hangs on the wall, whole, and somebody’s humming.'
};
export const SCENES=[
  {id:'plate.pim',lines:[
    {who:'pim',text:'It was the same plate! Every Saturday! Blue, with a bird on it! I’ve glued it FORTY times! So last week I did it really, really well! It can’t break now! It can’t EVER break!'},
    {who:null,text:'He looks over at the counter. A woman’s standing there, holding a blue plate. It’s in perfect condition. She looks as if somebody’s died.'},
    {who:'pim',text:'She hasn’t said thank you.'}],
   choices:[
    {text:'I’ll talk to her.',to:'plate.pim.go'},
    {text:'I have something on the stove.',do:{stay:true}}]},
  {id:'plate.pim.go',lines:[{who:'pim',text:'Ask her if it’s the bird! I may have made the bird a little happier!'}]},
  {id:'plate.dora',lines:[
    {who:'dora',text:'It bounced.'}],
   choices:[
    {text:'Isn’t that good?',to:'plate.dora.fridays'},
    {text:'What did you do to it?',to:'plate.dora.fridays'}]},
  {id:'plate.dora.fridays',lines:[
    {who:'dora',text:'We’re not shouters, Sim and me. We’ve never had a fight in thirty years. On Fridays I throw a plate. And he sweeps it up, and then it’s all right again.'},
    {who:'dora',text:'So I threw it, and it BOUNCED. He laughed. I laughed. And then we stopped, and it was still there. The thing. We’ve been sitting and looking at it since Friday.'}],
   choices:[{text:'What thing?',to:'plate.dora.thing'}]},
  {id:'plate.dora.thing',lines:[
    {who:'dora',text:'I don’t KNOW! We never got that far! It was always in pieces by then!'}]},
  {id:'plate.sim',lines:[
    {who:null,text:'A man sits at a kitchen table, with a broom across his knees. The floor is very clean. It’s so quiet that you can hear the clock deciding.'},
    {who:'sim',text:'Is she all right? Tell her that I swept. There wasn’t anything. But I swept.'}],
   choices:[
    {text:'What does she get angry about?',to:'plate.sim.what'},
    {text:'Don’t you ever get angry?',to:'plate.sim.never'}]},
  {id:'plate.sim.what',lines:[{who:'sim',text:'…Plates? I always thought that it was the plates.'}],next:'plate.sim.never'},
  {id:'plate.sim.never',lines:[
    {who:'sim',text:'I’ve never thrown one. I wouldn’t know how to hold it. I’m the one who sweeps. I’ve been sweeping it up for thirty years. …There’s quite a lot of it, now that I look.'},
    {who:null,text:'Behind you, Dora has come in. She puts the plate on the table, between them. It’s a very happy bird.'}],
   choices:[
    {text:'(Have Pim un-mend it.)',do:{pick:[P,'crack']},to:'plate.do.crack'},
    {text:'(Hand the plate to Sim.)',do:{pick:[P,'two']},to:'plate.do.two'},
    {text:'(Sit down between them, and wait.)',do:{pick:[P,'said']},to:'plate.do.said'}]},
  {id:'plate.do.crack',lines:[
    {who:null,text:'It takes Pim two hours to make one small crack in it. You can hear him saying “sorry” to the bird. On Friday it goes off against the wall like a bell, in a dozen pieces.'},
    {who:'sim',text:'There we are.'},
    {who:null,text:'He gets the broom. She puts the kettle on. When he goes by with the dustpan, she touches his sleeve. It isn’t anything. They’ve always done that, too.'}]},
  {id:'plate.do.two',lines:[
    {who:null,text:'He holds it like a baby. He looks at his wife. Then he throws it. He’s terrible. It goes straight out of the window.'},
    {who:'sim',text:'YOU NEVER ASK ME ABOUT MY DAY!'},
    {who:null,text:'It’s so loud that they both turn around to see who said it.'},
    {who:'dora',text:'…How was your day?'}],
   choices:[{text:'(Hold your breath.)',to:'plate.do.two.fine'}]},
  {id:'plate.do.two.fine',lines:[{who:'sim',text:'IT WAS FINE!'},{who:null,text:'And then they’re both laughing, and he goes out in his socks to look for the plate, so that it can be her turn.'}]},
  {id:'plate.do.said',lines:[
    {who:null,text:'You put your hands flat on the table. “She’s angry,” you say, “because…” And then you don’t say anything else. It takes until dessert.'},
    {who:'dora',text:'…because you HUM. You hum when I’m sad. As if you hadn’t even noticed.'},
    {who:'sim',text:'I hum BECAUSE I noticed.'},
    {who:null,text:'It’s the longest silence that you’ve ever sat in. It’s a completely different one from before.'}]},
  {id:'plate.end',lines:[
    {who:'pim',when:crack,text:'I broke it. On PURPOSE. I feel awful. It’s the best crack I’ve ever done. You can’t even see where it’ll go.'},
    {who:'pim',when:two,text:'They came in together! They want a dozen! They want them to break DIFFERENTLY! She wants a big smash, and he’d like something that sort of goes “tink”!'},
    {who:'pim',when:{not:{any:[crack,two]}},text:'They hung it on the WALL! They don’t need it anymore! I fixed it so well that they stopped using it! Is that good? That’s good, isn’t it? …Why do I want to cry?'},
    {who:null,text:'He writes it down in the big book of repairs. He gets as far as “Plate, one,” and then he thinks for a while about what to put under “Fault.”'}]}
];
export const CHOICES={[P]:{answers:['crack','two','said'],at:'plate.sim.never'}};
