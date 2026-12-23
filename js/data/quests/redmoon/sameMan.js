// THE UNMISSED, 2: SAME MAN, AGAIN. A baker who misses everything, within the hour, every single time.
// Shapes: js/quests/rules.js.
import {AT} from './places.js';
const B='redmoon.baker',bun={picked:[B,'bun']},him={picked:[B,'him']},chalk={picked:[B,'chalk']};
export const QUEST={
  id:'redmoon.sameMan',name:'Same Man, Again',giver:'tansy',land:'redmoon',kind:'guild',guild:'thieves',level:21,
  topic:'About the spoon',
  tale:'Nineteen things in nineteen weeks, and he’s missed every one.',
  needs:{member:'thieves'},
  steps:{
    start:{note:'Tansy is polishing a wooden spoon, and she isn’t happy about it.',at:'tansy',talk:'bake.tansy',next:'abel'},
    abel:{note:'Find out why nobody can steal from Abel Pinder, the baker on Upper Row.',at:'abel',talk:'bake.abel',next:'back'},
    back:{note:'Go back to Tansy.',at:'tansy',talk:'bake.back',next:[{when:bun,to:'bun'},{when:him,to:'him'},{to:'chalk'}]}
  },
  end:{
    bun:{memory:'You stole the bun that Abel Pinder had put out for a thief. He was so happy that he baked two.',reward:{gold:120,xp:500}},
    him:{memory:'You stole Abel Pinder, for one evening. He’s the only thing the Unmissed ever took that asked if there was tea.',reward:{gold:120,xp:500}},
    chalk:{memory:'You stole Abel Pinder’s chalk. He’s losing spoons now, like everybody else, and he’s borrowed one from next door.',reward:{gold:120,xp:500}}
  },
  trace:'bun: a plate outside the bakery’s back door, with a bun and a sign, FOR YOU, and later on two of them. him: once a week the bakery is dark, and he sits with the Unmissed. chalk: no outlines in the bakery anymore, and a neighbor’s blue spoon on the wall.'
};
export const SCENES=[
  {id:'bake.tansy',lines:[
    {who:null,text:'Tansy is polishing a wooden spoon as if she’d like to hurt it.'},
    {who:'tansy',text:'It’s Abel Pinder again. The baker. We’ve taken nineteen things from that man, dear, and he’s missed every one of them inside the hour. The rule’s the rule. We’re all worn out. We’ve run out of polish.'}],
   choices:[
    {text:'So stop stealing from him.',to:'bake.tansy.stop'},
    {text:'How does he notice?',to:'bake.tansy.how'},
    {text:'I’m busy, sorry.',do:{stay:true}}]},
  {id:'bake.tansy.stop',lines:[{who:'tansy',text:'We can’t. If there’s one person in the world you can’t steal from, you have to know why. It would bother you at night.'}],next:'bake.tansy.go'},
  {id:'bake.tansy.how',lines:[{who:'tansy',text:'I wish I knew. He’s not careful. He leaves the back door wide open, the fool.'}],next:'bake.tansy.go'},
  {id:'bake.tansy.go',lines:[{who:'tansy',text:'Go and take something from him. Anything at all. Only, make it something he’ll be glad to be rid of. For the sake of my wrists.'}]},

  {id:'bake.abel',lines:[
    {who:null,text:'The bakery is spotless, and there’s nobody in it. Every spoon hangs inside a chalk outline of itself. The baker is counting them.'},
    {who:'abel',text:'Eleven. Twelve. Good evening! Thirteen. …You’re the first today. You’re the first since Tuesday.'}],
   choices:[
    {text:'I hear that things go missing here.',to:'bake.abel.missing'},
    {text:'(Look around.)',to:'bake.abel.door'}]},
  {id:'bake.abel.missing',lines:[
    {who:'abel',text:'Every week! And then they come back! Clean!'},
    {who:null,text:'You’d expect him to look angry. He looks like a man telling you about his grandchildren.'}],next:'bake.abel.door'},
  {id:'bake.abel.door',lines:[
    {who:null,text:'The back door’s wide open. On the step stands a plate with a fresh bun on it, and a little card. FOR YOU. There’s a pile of older cards beside it. There are nineteen.'}],
   choices:[{text:'Who’s that for?',to:'bake.abel.for'}]},
  {id:'bake.abel.for',lines:[
    {who:'abel',text:'For whoever it is. I came in one morning, and a whisk was gone. And I thought, somebody was HERE. Somebody stood right there, and looked at my whisks.'},
    {who:'abel',text:'So I started counting. So that I’d know. People don’t really come in anymore, you see. They buy their bread farther down. I don’t know what I did. …They never take the bun.'}],
   choices:[
    {text:'(Steal the bun. Loudly.)',do:{pick:[B,'bun']},to:'bake.do.bun'},
    {text:'(Steal the chalk.)',do:{pick:[B,'chalk']},to:'bake.do.chalk'},
    {text:'(Steal the baker, for one evening.)',do:{pick:[B,'him']},to:'bake.do.him'}]},
  {id:'bake.do.bun',lines:[
    {who:null,text:'You say goodbye. You go around to the back, and you take the bun, and you knock over the plate. He comes running out, with flour up to his elbows.'},
    {who:null,text:'The plate’s empty. He stands there and looks at it the way you’d look at fireworks. “They LIKED it,” he says, to nobody. “I’ll do two.”'}]},
  {id:'bake.do.chalk',lines:[
    {who:null,text:'It’s one small white stump. It fits in your pocket. That night he hangs up his spoons, and there’s nothing to hang them in. He puts them any old where.'},
    {who:null,text:'By Saturday he’s one short, and can’t for the life of him say which. So he has to go next door and ask if he can borrow one. He’s never been next door. He’s gone for three hours.'}]},
  {id:'bake.do.him',lines:[
    {who:null,text:'You tell him to shut his eyes, and you lead him down the hill, and through a door that he’s walked past every day of his life.'},
    {who:'abel',text:'Oh! Is this where the whisks go? …Is there tea?'},
    {who:null,text:'He can’t help it. He counts the room. “Six chairs, no, seven. Seven coat hooks. Six coats.” He frowns. Then somebody gives him a cup, and he forgets.'}]},
  {id:'bake.back',lines:[
    {who:'tansy',when:bun,text:'He’s put out TWO. He’s written a new card. “Whichever one you like.” I went by to look, and I took one, dear. I’m not made of stone.'},
    {who:'tansy',when:chalk,text:'I took a whisk on Monday. A big one. It’s Friday. He hasn’t said a word! He’s got people in there! I didn’t know what to do with myself. I’ve kept the whisk.'},
    {who:'tansy',when:him,text:'You can’t STEAL a person, dear! He’s missed them all! He’s learned everyone’s name! He wants to come back on Sunday!'},
    {who:'tansy',text:'So that was it. He never wanted the spoons back. He wanted to know that somebody’d been. …Why does no one buy bread from him, though? It’s very good bread.'}],
   choices:[{text:'Somebody should find out.',to:'bake.back.end'}]},
  {id:'bake.back.end',lines:[{who:'tansy',when:him,text:'Yes. …He asked me who the seventh hook was for. I told him it’s the quiet one’s. He said, “I’d like to meet him.” Well, wouldn’t we all, dear.'},{who:'tansy',when:{not:him},text:'Yes. …Oh, look. The spoon’s done. The quiet one must have finished it while we were talking. He’s so good.'}]}
];
export const CHOICES={[B]:{answers:['bun','chalk','him'],at:'bake.abel.for'}};
