// SHORT STORY: ELEVEN YEARS OF OIL. A lamp for the dead that has burned eleven years too long.
// Shapes: js/quests/rules.js.
import {AT} from './places.js';
export const QUEST={
  id:'redmoon.ownLight',name:'Eleven Years of Oil',giver:'bastian',land:'redmoon',kind:'side',level:20,
  topic:'About the lamp',
  tale:'One of the lamps on the bay won’t go out.',
  needs:{},
  steps:{
    start:{note:'A man is mending a net on the quay without looking at it.',at:'bastian',talk:'oil.meet',next:'boat'},
    boat:{note:'Go around to the rowboats, where Bastian can’t see you, and watch his wife’s lamp.',at:AT.rowboat,talk:'oil.boat',next:'back',meanwhile:{bastian:'Go by the rowboats. She won’t bite. …It won’t. I meant the lamp.'}},
    back:{note:'Go back to Bastian.',at:'bastian',talk:'oil.back',
      next:[{when:{picked:['redmoon.livia','truth']},to:'truth'},{when:{picked:['redmoon.livia','tired']},to:'tired'},{to:'miracle'}]}
  },
  end:{
    truth:{memory:'You told Bastian Reed who fills the lamp. He’s known for ten years.',reward:{gold:90,xp:350}},
    miracle:{memory:'You told Bastian Reed it was a miracle. He was glad that’s what you said.',rep:{holdon:3},reward:{gold:90,xp:350}},
    tired:{memory:'You told Bastian Reed that Livia is tired. He put the lamp out himself.',rep:{letgo:3},reward:{gold:90,xp:350}}
  },
  trace:'truth: two rowboats float side by side where the lamp was, and the lamp hangs on his, for fishing. miracle: the lamp burns, and there are fresh flowers on the quay. tired: there’s one dark gap in the lights on the bay, and seven soup bowls beside Bastian’s net.'
};
export const SCENES=[
  {id:'oil.meet',lines:[
    {who:null,text:'A man is mending a net on the edge of the quay. He isn’t looking at it. He’s looking at the bay, where hundreds of little lamps float on little boats.'},
    {who:'bastian',text:'When somebody dies here, we put a lamp on the water. It’s meant to go out with the tide. We haven’t got a tide. So they stay.'},
    {who:'bastian',text:'Past the broken post. The yellowish one. That’s my wife, Livia.'}],
   choices:[
    {text:'It’s very bright.',to:'oil.bright'},
    {text:'I’m sorry.',to:'oil.sorry'}]},
  {id:'oil.bright',lines:[
    {who:'bastian',text:'It is. That’s the thing about it.'}],
   next:'oil.nine'},
  {id:'oil.sorry',lines:[
    {who:'bastian',text:'People are. They’ve been very good about it.'}],
   next:'oil.nine'},
  {id:'oil.nine',lines:[
    {who:'bastian',text:'A lamp like that burns a week. Hers has been burning for eleven years. People call it a miracle. They bring their kids to see it.'}],
   choices:[
    {text:'What do you call it?',to:'oil.call'},
    {text:'Why are you telling me?',to:'oil.tellme'},
    {text:'(Leave him with his net.)',do:{stay:true}}]},
  {id:'oil.call',lines:[
    {who:'bastian',text:'I fish. I think lamps need oil.'},
    {who:'bastian',text:'I can’t go and look. You’ve got a stranger’s face. Go around by the rowboats, when it’s quiet. Only look. You don’t have to bring me anything.'}]},
  {id:'oil.tellme',lines:[
    {who:'bastian',text:'You’ve got a stranger’s face. Everybody else here has been at my house, holding soup.'},
    {who:'bastian',text:'Go around by the rowboats, when it’s quiet. Only look. You don’t have to bring me anything.'}]},

  {id:'oil.boat',lines:[
    {who:null,text:'Somebody is there before you. A woman in a yellow scarf leans out of a rowboat with an oil can. She fills the lamp, trims it, and wipes the glass with her sleeve.'},
    {who:'livia',text:'You’re standing on my rope.'}],
   choices:[
    {text:'Whose lamp is that?',to:'oil.mine'},
    {text:'I don’t think you’re supposed to do that.',to:'oil.supposed'}]},
  {id:'oil.supposed',lines:[
    {who:'livia',text:'I’ve done a few things I’m not supposed to. Dying’s the only one I got flowers for.'}],
   next:'oil.livia'},
  {id:'oil.mine',lines:[
    {who:'livia',text:'Mine.'},
    {who:null,text:'She screws the cap back on the can. She doesn’t say it like a joke.'}],
   next:'oil.livia'},
  {id:'oil.livia',lines:[
    {who:'livia',text:'I left him. That’s all it was. There’s a farm up on the terraces, and a man who laughs at my jokes. It isn’t even a good story.'},
    {who:'livia',text:'I put it in a letter. The next night there was a lamp out here with my name on it, and the whole street was at his door in black.'}],
   choices:[
    {text:'He told them you were dead?',to:'oil.dead'},
    {text:'And you just let him?',to:'oil.dead'}]},
  {id:'oil.dead',lines:[
    {who:'livia',text:'He couldn’t say the other thing. So I thought, fine. He can have that. It’s the last thing I had to give him that he wanted.'},
    {who:'livia',text:'If it goes out, they’ll all come back with their soup, and he’ll have to do it over again. So on Tuesdays I go to the market, and then I come here.'}],
   choices:[
    {text:'He asked me who fills it.',to:'oil.asked'}]},
  {id:'oil.asked',lines:[
    {who:null,text:'The oil can stops moving.'},
    {who:'livia',text:'He asked? He’s never asked. …I’m tired of Tuesdays, if you want to know. But I’d do eleven more years of them.'}],
   choices:[
    {text:'What should I tell him?',to:'oil.what'}]},
  {id:'oil.what',lines:[
    {who:'livia',text:'You’re the one with the stranger’s face. Get off my rope.'}]},

  {id:'oil.back',lines:[
    {who:null,text:'Bastian has stopped mending. The net’s been finished for some time.'},
    {who:'bastian',text:'Well?'}],
   choices:[
    {text:'It’s Livia. She fills it herself.',do:{pick:['redmoon.livia','truth']},to:'oil.truth'},
    {text:'It’s a miracle.',do:{pick:['redmoon.livia','miracle']},to:'oil.miracle'},
    {text:'I think she’s tired, Bastian.',do:{pick:['redmoon.livia','tired']},to:'oil.tired'}]},
  {id:'oil.truth',lines:[
    {who:'bastian',text:'Yes. You can see the scarf from here, if you know. I’ve known for ten years.'},
    {who:'bastian',text:'I thought, as long as nobody else sees her, I don’t have to do anything about it.'},
    {who:null,text:'He picks up a second oar. He stands there holding it, like he’s not sure how he got it.'},
    {who:'bastian',text:'She’ll say I took my time. …Well. I did.'}]},
  {id:'oil.miracle',lines:[
    {who:null,text:'He looks at you for a long time.'},
    {who:'bastian',text:'You’re kind. So’s she.'},
    {who:null,text:'He undoes the last knot in the net, so there’s something left to mend.'}]},
  {id:'oil.tired',lines:[
    {who:'bastian',text:'…She would be. She always did the lamps, at home. I never once thought to ask.'},
    {who:null,text:'He rows out by himself. You see him lean over. One light on the bay goes dark.'},
    {who:null,text:'By the time he’s back, half the street is on the quay with soup. He holds up his hand. “Sit down,” he tells them. “She isn’t dead. I’ve got something to say, and it’s embarrassing.”'}]}
];
export const CHOICES={'redmoon.livia':{answers:['truth','miracle','tired'],at:'oil.back'}};
