// THE NINTH COUNT, 2: THE BEST LOSER IN STAIRWATER. He's lost three hundred and twelve fights, for money. It takes real talent.
// Shapes: js/quests/rules.js.
import {AT} from './places.js';
const L='redmoon.loser',win={picked:[L,'win']},lose={picked:[L,'lose']},tell={picked:[L,'tell']};
export const QUEST={
  id:'redmoon.bestLoser',name:'The Best Loser in Stairwater',giver:'constance',land:'redmoon',kind:'guild',guild:'fighters',level:21,
  topic:'About Timo',
  tale:'He knows nine ways to fall down, and every one of them looks like an accident.',
  needs:{member:'fighters'},
  steps:{
    start:{note:'Big Constance has somebody who’d like to win a fight.',at:'constance',talk:'loser.constance',next:'timo'},
    timo:{note:'Timo Ferrant is practicing beside the ring.',at:'timo',talk:'loser.timo',next:'friday'},
    friday:{note:'It’s Friday. Everybody’s at the ring, and there’s a girl in the third row.',at:AT.countRing,talk:'loser.friday',next:'after'},
    after:{note:'Talk to Timo.',at:'timo',talk:'loser.after',next:[{when:win,to:'won'},{when:tell,to:'told'},{to:'lost'}]}
  },
  end:{
    won:{memory:'Timo Ferrant won one. Three hundred and twelve people did the math, and stood up.',reward:{gold:120,xp:500}},
    told:{memory:'Timo Ferrant told his daughter what he really does. She gave him a nine.',reward:{gold:120,xp:500}},
    lost:{memory:'Timo Ferrant lost his three hundred and thirteenth fight. His daughter saw how he did it.',reward:{gold:120,xp:500}}
  },
  trace:'won: a tin cup with a dent stands on the wall of nails, under the name FERRANT. told and lost: a girl practices falling down beside the ring, over and over, very seriously.'
};
export const SCENES=[
  {id:'loser.constance',lines:[
    {who:'constance',text:'You know how to go down now. There’s somebody here who’s better at it than anyone. Talk to Timo. He wants to win one, poor man.'}],
   choices:[
    {text:'What’s wrong with winning?',to:'loser.constance.go'},
    {text:'After supper.',do:{stay:true}}]},
  {id:'loser.constance.go',lines:[{who:'constance',text:'For him? Three hundred and twelve things.'}]},
  {id:'loser.timo',lines:[
    {who:null,text:'A thin man with a nose that’s been broken in several directions is falling down. He gets up, and he falls down differently. Every one of them looks like an accident.'},
    {who:'timo',text:'Three hundred and twelve fights, and I’ve lost every one. Do you know how hard that is?'}],
   choices:[
    {text:'On purpose?',to:'loser.timo.job'},
    {text:'Can you fight at all?',to:'loser.timo.hat'}]},
  {id:'loser.timo.hat',lines:[
    {who:null,text:'Something happens. You couldn’t say what. He’s holding your weapon, and you’re sitting on the floor.'},
    {who:'timo',text:'A little. Here you go, sorry.'}],next:'loser.timo.job'},
  {id:'loser.timo.job',lines:[
    {who:'timo',text:'Somebody’s getting married, and he’s scared to death. Somebody’s boy gets pushed around at school. They need to win one. So I start something with them, out where people can see. And then I lose.'},
    {who:'timo',text:'They never know. It wouldn’t work if they knew. …My girl’s coming on Friday. Bea, she’s eight. She’s never seen me work. She thinks I’m a fighter.'}],
   choices:[{text:'And you’d like to win.',to:'loser.timo.count'}]},
  {id:'loser.timo.count',lines:[
    {who:'timo',text:'Only one. Only so that she sees it. But if I do it right, if they see what I can really do… there’ll be a baker sitting there, thinking about his wedding day. They’ll all be thinking. They can count.'}],
   choices:[
    {text:'Win. I’ll be the one who goes down.',do:{pick:[L,'win']},to:'loser.plan'},
    {text:'Lose. Let her see how good you are at it.',do:{pick:[L,'lose']},to:'loser.plan'},
    {text:'Tell her what you do. Then let her watch.',do:{pick:[L,'tell']},to:'loser.plan'}]},
  {id:'loser.plan',lines:[
    {who:'timo',when:win,text:'You’d do that? In front of everybody? …Bend your knees when you go over the rope. And think of something sad. It helps the face.'},
    {who:'timo',when:lose,text:'She’ll be so disappointed. …Good at it. Huh. Nobody’s ever said that. Nobody’s ever KNOWN.'},
    {who:'timo',when:tell,text:'Tell her that her father falls down for a living? …You’re right. I hate that you’re right. Friday, then.'}]},

  {id:'loser.friday',lines:[
    {who:null,when:win,text:'He hits you once. It’s the most beautiful thing that’s ever been done to you. You go over the rope, and you bend your knees, and you think of something sad.'},
    {who:null,when:win,text:'The hall goes quiet. In the second row, a baker’s stopped chewing. You can see him counting back, all the way to his wedding.'},
    {who:null,when:lose,text:'He’s fighting a boy tonight, all elbows and red ears. Timo snarls. Timo swings, and misses by a hair. And then Timo Ferrant walks into the boy’s fist as if it were a door, and goes down like a tree.'},
    {who:null,when:lose,text:'In the third row, a small face falls. Then she looks at the boy. He’s walking out through the crowd, with his chin up. He’s about a foot taller.'},
    {who:null,when:tell,text:'He told her out on the steps. You saw her ask him something, and you saw him show her, with two fingers on his palm: a little man, falling over. Now he’s in the ring, losing to somebody’s nervous uncle.'},
    {who:null,when:tell,text:'Every time he hits the floor, someone in the third row giggles. She’s trying so hard not to.'}],
   choices:[{text:'(Watch the third row.)',to:'loser.friday.row'}]},
  {id:'loser.friday.row',lines:[
    {who:null,when:win,text:'Then the baker stands up. He starts to clap. The man with the boy stands up. A whole row stands up. They all know now, three hundred and twelve of them, and not one of them sits back down.'},
    {who:'bea',when:win,text:'He WON! …Why are they all crying?'},
    {who:null,when:lose,text:'She looks at the ring. Her father’s lying flat on his back with one eye open. He winks.'},
    {who:'bea',when:lose,text:'…You LET him.'},
    {who:null,when:tell,text:'Then he does the big one. He goes over backward, takes the bucket with him, and a chair, and somebody’s hat. The nervous uncle roars like a lion. The hall roars with him.'},
    {who:null,when:tell,text:'In the third row, a small girl holds up nine fingers.'}]},
  {id:'loser.after',lines:[
    {who:'timo',when:win,text:'They all came up to me afterward. The baker’s been married for twenty years. He said, “I walked in there like a king because of you.” He KNEW, and he said thank you.'},
    {who:'timo',when:win,text:'I can’t ever do it again, of course. Everyone knows. …I’m going to have to learn how to do something else. What else is there?'},
    {who:'timo',when:lose,text:'She said, “It was really GOOD, Papa.” She made me show her the one with the bucket. Then she did it herself, and she broke a lamp.'},
    {who:'timo',when:tell,text:'Nine! She gave me a NINE! I asked her what was wrong with it, and she said, “Your left foot knew.” She’s eight! It’s taken me forty years to find out about that foot!'}]}
];
export const CHOICES={[L]:{answers:['win','lose','tell'],at:'loser.timo.count'}};
