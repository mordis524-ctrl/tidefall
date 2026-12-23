// SHORT STORY: YOUR TURN. Two men agreed to fight to the death at dawn. There hasn't been one.
// Shapes: js/quests/rules.js.
import {AT} from './places.js';
export const QUEST={
  id:'redmoon.dawnDuel',name:'Your Turn',giver:'hector',land:'redmoon',kind:'side',level:20,
  topic:'About the duel',
  tale:'Two old men, two swords, one card table.',
  needs:{},
  steps:{
    start:{note:'Two old men are playing cards in the gardens, between two swords.',at:'hector',talk:'duel.meet',next:'pym'},
    pym:{note:'Lucius Pym has gone to the fountain to fill the teapot. Ask him what the duel was about.',at:AT.fountain,talk:'duel.pym',next:'back',meanwhile:{hector:'He’s by the fountain. Don’t say I sent you. Say you were thirsty.'}},
    back:{note:'Go back to the card table.',at:'hector',talk:'duel.back',
      next:[{when:{picked:['redmoon.duel','truth']},to:'truth'},{when:{picked:['redmoon.duel','dreadful']},to:'dreadful'},{to:'now'}]}
  },
  end:{
    truth:{memory:'You told them what the duel was about. It took them fifty-four years and about a minute.',reward:{gold:90,xp:350}},
    dreadful:{memory:'You told Hector the insult was too dreadful to repeat. He was delighted. They fight at dawn.',reward:{gold:90,xp:350}},
    now:{memory:'You had two old men fight their duel at last. It lasted four seconds.',reward:{gold:90,xp:350}}
  },
  trace:'truth: one sword is left in the ground, with the rose on it, and it holds up an umbrella. dreadful: both swords stand where they were, freshly oiled. now: the swords are crossed over the table as a hat stand. If the moon is ever let go, both men stand here in their best coats at the first dawn, and what happens depends on this answer.'
};
export const SCENES=[
  {id:'duel.meet',lines:[
    {who:null,text:'Two very old men sit at a card table on the grass. Behind each chair a sword stands in the ground. A rose has grown all the way up one of them.'},
    {who:'hector',text:'Don’t mind us. We’re about to fight to the death.'},
    {who:'pym',text:'At dawn.'},
    {who:'hector',text:'At dawn. Is it my turn, or yours?'}],
   choices:[
    {text:'There isn’t any dawn here.',to:'duel.nodawn'},
    {text:'How long have you been waiting?',to:'duel.long'},
    {text:'(Leave them to it.)',do:{stay:true}}]},
  {id:'duel.nodawn',lines:[
    {who:'pym',text:'We did notice. Around the second year.'}],
   next:'duel.chairs'},
  {id:'duel.long',lines:[
    {who:'hector',text:'Fifty-three years.'},
    {who:'pym',text:'Fifty-four. He cheats at that, too.'}],
   next:'duel.chairs'},
  {id:'duel.chairs',lines:[
    {who:'pym',text:'You can’t go home before dawn. That’d be running away. So my wife brought us sandwiches. Then she brought us chairs.'},
    {who:'hector',text:'Wonderful woman. She said if we were going to be idiots, we could at least be comfortable ones.'}],
   choices:[
    {text:'And if they let the moon go?',to:'duel.moon'},
    {text:'What was the fight about?',to:'duel.what'}]},
  {id:'duel.moon',lines:[
    {who:'hector',text:'Then there’d be a dawn.'},
    {who:null,text:'Neither of them looks at the swords. Pym picks up the teapot. “It’s empty,” he says, and goes off with it. It sloshes.'}],
   next:'duel.secret'},
  {id:'duel.what',lines:[
    {who:'pym',text:'He knows what it was about.'},
    {who:null,text:'Pym picks up the teapot. “It’s empty,” he says, and goes off with it. It sloshes.'}],
   next:'duel.secret'},
  {id:'duel.secret',lines:[
    {who:'hector',text:'Listen, quickly. I’ve forgotten. I have no idea what I said to him. It must have been dreadful.'},
    {who:'hector',text:'He’d tell you. I can’t ask him, it would hurt his feelings. And there’s all this talk about the moon. I’d hate to kill him over nothing.'}],
   choices:[
    {text:'I’ll ask him.',to:'duel.ok'},
    {text:'You two work it out.',do:{stay:true}}]},
  {id:'duel.ok',lines:[{who:'hector',text:'Good. Don’t let him make the tea. He’s a dear man, and he makes it with cold water.'}]},

  {id:'duel.pym',lines:[
    {who:null,text:'Pym is sitting on the edge of the fountain, with the teapot in his lap. He isn’t filling it.'},
    {who:'pym',text:'He sent you to ask. He’s forgotten, hasn’t he? I could tell, about thirty years ago.'}],
   choices:[
    {text:'What did he say to you?',to:'duel.gate'},
    {text:'Do you still want to fight him?',to:'duel.want'}]},
  {id:'duel.want',lines:[
    {who:'pym',text:'I couldn’t lift the thing if I did.'}],
   next:'duel.gate'},
  {id:'duel.gate',lines:[
    {who:'pym',text:'It was at my wedding. He said my wife sang like a gate.'},
    {who:'pym',text:'She did sing like a gate. She laughed so hard she had to sit down. I was the only one there who minded.'}],
   choices:[
    {text:'Then just tell him that.',to:'duel.tomorrow'}]},
  {id:'duel.tomorrow',lines:[
    {who:'pym',text:'She’s been gone three years. He’s come every single night. He has never once been late.'},
    {who:'pym',text:'If I tell him how small it was, he’ll say he’s sorry, and we’ll shake hands, and it’ll be settled. And what do I do tomorrow night?'}],
   choices:[
    {text:'I’ll think of something.',to:'duel.water'}]},
  {id:'duel.water',lines:[{who:'pym',text:'Do. I’ll be along. I have to find some water that’s cold enough.'}]},

  {id:'duel.back',lines:[
    {who:null,text:'They’re both at the table. The cards are dealt. Hector gives you a look like a man waiting for the doctor.'},
    {who:'hector',text:'Well? How bad was it?'},
    {who:null,text:'Pym studies his cards. He’s holding them upside down.'}],
   choices:[
    {text:'You said his wife sang like a gate.',do:{pick:['redmoon.duel','truth']},to:'duel.truth'},
    {text:'I can’t repeat it. It was monstrous.',do:{pick:['redmoon.duel','dreadful']},to:'duel.dreadful'},
    {text:'Forget dawn. Fight now, and be done.',do:{pick:['redmoon.duel','now']},to:'duel.now'}]},
  {id:'duel.truth',lines:[
    {who:'hector',text:'…Like a gate.'},
    {who:null,text:'It starts in his shoulders. He laughs until the cards slide off the table, and then he’s not quite laughing.'},
    {who:'hector',text:'She did, though. Oh, she really did. I’m sorry, Lucius.'},
    {who:'pym',text:'Well. That’s that, then.'}],
   choices:[{text:'(Say nothing.)',to:'duel.truth2'}]},
  {id:'duel.truth2',lines:[
    {who:null,text:'Nobody moves. The teapot steams a little, or it would, if somebody else had made it.'},
    {who:'hector',text:'Same time tomorrow?'},
    {who:'pym',text:'…What for?'},
    {who:'hector',text:'You owe me eleven thousand hands of cards.'}]},
  {id:'duel.dreadful',lines:[
    {who:'hector',text:'I knew it! I knew I had it in me. Then there’s no way around it, Lucius. To the death.'},
    {who:'pym',text:'To the death. At dawn.'},
    {who:null,text:'He turns his cards right side up. While Hector’s busy looking proud, Pym pours you a cup of tea. It’s awful. You drink all of it.'},
    {who:'hector',text:'Your turn.'}]},
  {id:'duel.now',lines:[
    {who:null,text:'It takes Hector three pulls to get his sword out of the ground, and then it’s mostly holding him up. Pym’s comes with the rose on.'},
    {who:null,text:'They hit each other once, very gently. Hector sits down on the grass.'},
    {who:'pym',text:'I think I’ve won.'},
    {who:'hector',text:'You have. Well done. Help me up, it’s wet.'}],
   choices:[{text:'So… what now?',to:'duel.now2'}]},
  {id:'duel.now2',lines:[
    {who:null,text:'Then there’s nothing left to wait for. They stand there and look at the two chairs.'},
    {who:'hector',text:'Best of three?'}]}
];
export const CHOICES={'redmoon.duel':{answers:['truth','dreadful','now'],at:'duel.back'}};
