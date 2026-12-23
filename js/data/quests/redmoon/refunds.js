// SHORT STORY: REFUNDS. The only honest fountain in the world, and the one coin it could never send back.
// Shapes: js/quests/rules.js. Whose coin it is can be worked out: a red coat, sixty-five years, "it" (the first main quest).
import {AT} from './places.js';
const C='redmoon.coin',back={picked:[C,'back']},yes={picked:[C,'true']},again={picked:[C,'again']};
export const QUEST={
  id:'redmoon.refunds',name:'Refunds',giver:'nello',land:'redmoon',kind:'side',level:20,
  topic:'About the coins',
  tale:'“One coin returned. Wish: a horse. Sorry, not possible. We’re a fountain.”',
  needs:{quest:['redmoon.steps','done']},
  steps:{
    start:{note:'Coins are coming out of the fountain in the Hanging Gardens.',at:'nello',talk:'coin.nello',next:'throw'},
    throw:{note:'Throw in a coin, and ask the fountain what’s wrong.',at:'fountain',talk:'coin.throw',
      next:[{when:back,to:'crane'},{when:again,to:'crane'},{to:'warm'}]},
    crane:{note:'Go up to the bell tower and see Ottavia Crane.',at:'crane',talk:'coin.crane',next:[{when:back,to:'returned'},{to:'twice'}]},
    warm:{note:'Something is happening to the fountain. Nello wants you to look at it.',at:'nello',talk:'coin.warm',next:'granted'}
  },
  end:{
    returned:{memory:'You brought Ottavia Crane a coin she threw into a fountain when she was nine. “Sorry. We really did try.”',reward:{gold:90,xp:350}},
    twice:{memory:'You wished for somebody else, and the fountain had to look up if that was allowed.',reward:{gold:90,xp:350}},
    granted:{memory:'You told the fountain that its oldest wish came true. It’s been warm ever since.',reward:{gold:90,xp:350}}
  },
  trace:'returned: a thin copper coin on a red string around Crane’s wrist. twice: two coins at the bottom of the fountain that never come back out. granted: the fountain steams, and there are ducks in it.'
};
export const SCENES=[
  {id:'coin.nello',lines:[
    {who:null,text:'Coins are hopping out of the fountain, one at a time, with a small wet sound. A man with a broom is sweeping them into a pile. Each one has a bit of paper stuck to it.'},
    {who:'nello',text:'Don’t stand there, you’ll get paid. Here, this one’s from Monday.'},
    {who:null,text:'“One coin returned. Wish: a horse. Sorry, not possible. We’re a fountain.”'}],
   choices:[
    {text:'Can I read another one?',to:'coin.another'},
    {text:'Has it always done this?',to:'coin.always'},
    {text:'(Step over the coins and walk on.)',do:{stay:true}}]},
  {id:'coin.another',lines:[
    {who:null,text:'“One coin returned. Wish: for Elsa to notice me. She has. She says you could start by saying something.”'}],next:'coin.gulp'},
  {id:'coin.always',lines:[
    {who:'nello',text:'My mother swept here before me. It’s the only honest fountain there is. People hate it. They want to throw in a coin, not have a conversation.'}],next:'coin.gulp'},
  {id:'coin.gulp',lines:[
    {who:'nello',text:'But it’s been making a noise all week. A kind of gulp. Like somebody with something to say. I can’t ask it, I work here. Would you?'}],
   choices:[{text:'I’ll ask it.',to:'coin.gulp.go'}]},
  {id:'coin.gulp.go',lines:[{who:'nello',text:'Throw in a coin first. It gets shy if you don’t.'}]},

  {id:'coin.throw',lines:[
    {who:null,text:'You stand at the edge with a coin in your hand. The water looks at you. That’s the only way to put it.'}],
   choices:[
    {text:'“I wish I were stronger.”',to:'coin.wish.strong'},
    {text:'“I wish I knew what happens next.”',to:'coin.wish.next'},
    {text:'“I wish you’d tell me what’s wrong.”',to:'coin.wish.wrong'}]},
  {id:'coin.wish.strong',lines:[
    {who:null,text:'Plop. “One coin returned. Not possible. Have you tried lunch?”'}],next:'coin.throw2'},
  {id:'coin.wish.next',lines:[
    {who:null,text:'Plop. “One coin returned. Not possible. We don’t know, either. We only go around.”'}],next:'coin.throw2'},
  {id:'coin.throw2',lines:[
    {who:null,text:'You wipe off the coin. The fountain gulps.'}],
   choices:[
    {text:'“I wish you’d tell me what’s wrong.”',to:'coin.wish.wrong'}]},
  {id:'coin.wish.wrong',lines:[
    {who:null,text:'This one doesn’t come back. The water goes flat and still. When it talks, it sounds like someone with a mouth full of change.'},
    {who:'fountain',text:'Oh. Nobody’s ever… Thank you for your wish. One moment, please.'},
    {who:'fountain',text:'There’s one we can’t send back. We’ve had it for sixty-five years. We wrote “not possible” on the paper, like we’re supposed to. We couldn’t get it to stick.'}],
   choices:[
    {text:'What was the wish?',to:'coin.wish.hold'}]},
  {id:'coin.wish.hold',lines:[
    {who:null,text:'A small copper coin comes up, and lies on the water without sinking. It’s as thin as a leaf. It’s been turned over and over.'},
    {who:'fountain',text:'“I want it to hold my hand again.” She was nine. She had a red coat on. She didn’t cry at all. We’d have known what to do if she’d cried.'}],
   choices:[
    {text:'I think I know who she is.',to:'coin.who'}]},
  {id:'coin.who',lines:[
    {who:'fountain',text:'Is she well? Did she get taller?'},
    {who:'fountain',text:'If it can’t be done, she should have her coin back. That’s the rule. But if it came true, it isn’t ours to give. You’ve been up there. Did it?'}],
   choices:[
    {text:'No. I’ll take the coin to her.',do:{pick:[C,'back']},to:'coin.take'},
    {text:'Yes. It came true.',do:{pick:[C,'true']},to:'coin.true'},
    {text:'(Throw in one of yours. Wish it for her.)',do:{pick:[C,'again'],give:{gold:-1}},to:'coin.again'}]},
  {id:'coin.take',lines:[
    {who:'fountain',text:'There’s a paper with it. We’ve written it over a few times. Tell her it’s late. She’ll see that it’s late.'}]},
  {id:'coin.true',lines:[
    {who:'fountain',text:'It did? It DID?'},
    {who:null,text:'The little coin goes down, slowly, turning, all the way to the bottom. Then every bit of water in the fountain jumps about a foot in the air.'}]},
  {id:'coin.again',lines:[
    {who:'fountain',text:'But that one’s not for you. That’s for somebody else. Is that… are people allowed to do that? We’ll have to look it up.'},
    {who:null,text:'The two coins go down together. Neither one comes back. High up over the roofs, the red rope gives a small jump, like someone who’s just remembered something.'}]},

  {id:'coin.crane',lines:[
    {who:'crane',when:back,text:'Where did you get that?'},
    {who:null,when:back,text:'She hasn’t turned it over. She doesn’t need to. You give her the paper: “One coin returned, sixty-five years late. Sorry. We really did try.”'},
    {who:'crane',when:back,text:'I used my lunch money. I told no one. I told a FOUNTAIN.'},
    {who:null,when:again,text:'Ottavia Crane is standing very straight, with her face to the wall. Her hand is on the rope.'},
    {who:'crane',when:again,text:'Go away, please. …No. Don’t. Stay there, and don’t look at me.'}],
   choices:[
    {text:'(Stay.)',to:'coin.crane.end'}]},
  {id:'coin.crane.end',lines:[
    {who:'crane',when:back,text:'It never has, you know. Not in fifty years. It did it once when I was small, and then it did it to you.'},
    {who:null,when:back,text:'She reads the paper again. She has the coin in one hand, and the rope in the other.'},
    {who:'crane',when:back,text:'It tried, though. Look at that. It’s been written over so many times. Somebody tried.'},
    {who:'crane',when:again,text:'There was something in my hand, just now. I’m not going to say what.'},
    {who:null,when:again,text:'You don’t look. You can hear it in her voice, though. She sounds about nine.'}]},

  {id:'coin.warm',lines:[
    {who:'nello',text:'What did you SAY to it? It’s warm! It’s warm all the way through! There’s a duck in there. I don’t know where it came from. It’s got its eyes closed.'},
    {who:null,text:'Steam goes up over the gardens. Down at the bottom, a coin as thin as a leaf lies all by itself, shining.'}],
   choices:[
    {text:'I told it some good news.',to:'coin.warm.end'},
    {text:'(Put your hand in the water.)',to:'coin.warm.end'}]},
  {id:'coin.warm.end',lines:[
    {who:null,text:'Plop. A coin lands on your boot. It isn’t yours. The paper says: “For your trouble. We don’t usually.”'}]}
];
export const CHOICES={[C]:{answers:['back','true','again'],at:'coin.who'}};
