// SHORT STORY: SMALL FOR HIS AGE. A giant who stays indoors, a mother with a bad back, and nothing at all wrong with her back.
// Shapes: js/quests/rules.js.
import {AT} from './places.js';
const T='redmoon.tobb',truth={picked:[T,'truth']},send={picked:[T,'send']};
export const QUEST={
  id:'redmoon.smallForHisAge',name:'Small for His Age',giver:'ida',land:'redmoon',kind:'side',level:22,
  topic:'About Tobb',
  tale:'He’s ten. He’s small for his age. He’s about the size of a barn.',
  needs:{},
  steps:{
    start:{note:'A tiny old woman on the moor can’t lift a bucket. She’s making sure that everybody knows it.',at:'ida',talk:'tobb.ida',next:'window'},
    window:{note:'Talk to Tobb. He’s at the window. He’s most of the window.',at:'tobb',talk:'tobb.window',next:'say'},
    say:{note:'Ida Tobb wants to know what he said.',at:'ida',talk:'tobb.say',next:[{when:truth,to:'truth'},{when:send,to:'send'},{to:'stay'}]}
  },
  end:{
    truth:{memory:'Tobb went out in the moonlight, and took the doorframe with him. His mother needs a new roof. She’s never been so happy about a roof.',reward:{gold:100,xp:400}},
    send:{memory:'Ida Tobb’s back got better, all at once, where he could see it. Tobb went up over the hill to find the others.',reward:{gold:100,xp:400}},
    stay:{memory:'Ida Tobb has a bad knee now, too. There’s a candle in the window, and two people behind it who both know better.',reward:{gold:100,xp:400}}
  },
  trace:'truth: the hut has a hole for a door and a giant asleep around it like a cat. send: at the edge of the map, now and then, a very big hand waves over the hill. stay: the hut, a candle in the window, and one enormous sock on the line.'
};
export const SCENES=[
  {id:'tobb.ida',lines:[
    {who:null,text:'A tiny old woman is trying to lift a bucket. She could do it. She’s putting a lot of work into not doing it.'},
    {who:'ida',text:'Oh! Oh, my back! Tobb! Tobb, dear, I can’t manage!'},
    {who:null,text:'The door of the hut opens, and a hand comes out. Only the hand. There isn’t room for more. It takes the bucket between two fingers, very carefully, and goes back in.'}],
   choices:[
    {text:'Who was THAT?',to:'tobb.who'},
    {text:'There’s nothing wrong with your back.',to:'tobb.back'}]},
  {id:'tobb.who',lines:[
    {who:'ida',text:'That’s my son. He’s ten. He’s small for his age.'}],next:'tobb.moon'},
  {id:'tobb.back',lines:[
    {who:'ida',text:'Keep your voice down! I’ve had that going for six years!'}],next:'tobb.moon'},
  {id:'tobb.moon',lines:[
    {who:'ida',text:'Giants grow in the moonlight, you see. When I found him, he’d have fit in a wagon. He only goes out when there’s a cloud. If he gets any bigger, he won’t fit through my door.'},
    {who:'ida',text:'So I do the back. And sometimes a knee. That way he’s got a reason to stay in, and he doesn’t have to feel bad about it.'}],
   choices:[
    {text:'Does he want to stay in?',to:'tobb.want'},
    {text:'I hope your back gets better.',do:{stay:true}}]},
  {id:'tobb.want',lines:[
    {who:'ida',text:'He looks out of that window all night. …You talk to him. I can’t ask. He’d take one look at me and be nice.'}]},

  {id:'tobb.window',lines:[
    {who:null,text:'There’s an eye in the window. It’s just about the same size as the window.'},
    {who:'tobb',text:'Is she looking? No? Okay. Can you keep a secret? There’s nothing wrong with her back. I saw her carry the stove.'}],
   choices:[
    {text:'So why do you stay in?',to:'tobb.why'},
    {text:'Do you want to go out?',to:'tobb.out'}]},
  {id:'tobb.why',lines:[
    {who:'tobb',text:'Because she does the back! She only does it when I’ve been looking at the hill. She gets scared, by herself. So I carry the bucket.'}],next:'tobb.hill'},
  {id:'tobb.out',lines:[
    {who:'tobb',text:'I can’t. She does the back whenever I’ve been looking at the hill. I think she gets scared, by herself. So I carry the bucket.'}],next:'tobb.hill'},
  {id:'tobb.hill',lines:[
    {who:'tobb',text:'There’s others up there. You can hear them when they laugh. It sounds like somebody dropping a bridge.'}],
   choices:[
    {text:'You could go for just a little while.',to:'tobb.foot'}]},
  {id:'tobb.foot',lines:[
    {who:'tobb',text:'I tried a little while. I put one foot out.'},
    {who:null,text:'He shows you the foot. It takes some time to come past the window. It’s twice as big as the other one.'},
    {who:'tobb',text:'Don’t tell her. She thinks I like the big sock.'}]},

  {id:'tobb.say',lines:[
    {who:'ida',text:'Well? What did he say? Is he happy? Don’t be nice about it. I get plenty of nice.'}],
   choices:[
    {text:'He knows about your back. He saw the stove.',do:{pick:[T,'truth']},to:'tobb.truth'},
    {text:'He’d like to go. He won’t, while you need him.',do:{pick:[T,'send']},to:'tobb.send'},
    {text:'He’s fine. He likes carrying the bucket.',do:{pick:[T,'stay']},to:'tobb.stay'}]},
  {id:'tobb.truth',lines:[
    {who:'ida',text:'The STOVE? That was four years ago! …TOBB! Come out here!'},
    {who:'tobb',text:'But there’s no cloud!'},
    {who:'ida',text:'I can SEE there’s no cloud!'},
    {who:null,text:'He comes out on his hands and knees, and the doorframe comes with him. He stands up in the moonlight. Then he goes on standing up.'}],
   choices:[{text:'(Look up. More.)',to:'tobb.truth.roof'}]},
  {id:'tobb.truth.roof',lines:[
    {who:'tobb',text:'MOM! I can see the top of the house! You need a new roof!'},
    {who:'ida',text:'I KNOW I need a new roof!'},
    {who:null,text:'She’s got both arms around one of his toes. You can’t tell if she’s laughing. She’s saying “Look at you, look at you,” to the toe.'}]},
  {id:'tobb.send',lines:[
    {who:'ida',text:'Oh. …Well. Then I’ll have to get better.'},
    {who:null,text:'She stands up straight. It seems to surprise her, too. She picks up the full bucket and walks around the house with it, twice, where he can see her. She’s whistling.'},
    {who:'tobb',text:'Your back’s better.'},
    {who:'ida',text:'It’s a miracle! I don’t need a thing! Go on! I’m sick of the sight of you!'}],
   choices:[{text:'(Say nothing.)',to:'tobb.send.go'}]},
  {id:'tobb.send.go',lines:[
    {who:null,text:'The eye looks at her for a long time. He knows. She knows he knows. Neither of them is going to be the one to say it.'},
    {who:'tobb',text:'Okay, Mom.'},
    {who:null,text:'The door’s wide enough, just barely. She waves until he’s over the hill. Then she puts the bucket down, and holds on to her back with both hands, and it isn’t for anybody.'}]},
  {id:'tobb.stay',lines:[
    {who:'ida',text:'Does he? He does. Good. …He’s a good boy. I’d better have a knee tomorrow, then.'},
    {who:null,text:'That evening there’s a candle in the window. You can hear them in there, washing up. They’re both being very careful, and they’re both talking about the weather.'}]}
];
export const CHOICES={[T]:{answers:['truth','send','stay'],at:'tobb.say'}};
