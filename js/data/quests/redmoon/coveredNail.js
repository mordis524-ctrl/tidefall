// THE NINTH COUNT, 4: THE COVERED NAIL. Everybody talks about it every night, and nobody looks.
// Shapes: js/quests/rules.js. The Shepherd's boss fight sleeps on the step `count`, as in main quest 4. What the Count is really named after.
import {AT} from './places.js';
const N='redmoon.nail',lift={picked:[N,'lift']},soft={picked:[N,'whisper']};
export const QUEST={
  id:'redmoon.coveredNail',name:'The Covered Nail',giver:'constance',land:'redmoon',kind:'guild',guild:'fighters',level:23,
  topic:'About the cloth',
  tale:'“The night I learned to count.”',
  needs:{quest:['redmoon.thursdayQuest','done'],any:[{quest:['redmoon.moor','done']}]},
  steps:{
    start:{note:'Big Constance can’t stand it anymore. She wants to know what’s under the cloth, and she’s promised not to look.',at:'constance',talk:'nail.constance',next:'ewan'},
    ewan:{note:'Ask Ewan Marsh, at the Moor Gate, about a man who came down from the moor.',at:'ewan',talk:'nail.ewan',next:'count'},
    count:{note:'Stand at the edge of the quiet pasture. Let the Shepherd count you.',at:AT.quietPasture,talk:'nail.count',next:'rock'},
    rock:{note:'There are old footprints beside yours. Follow them.',at:AT.founderRock,talk:'nail.rock',next:'wall'},
    wall:{note:'Everybody is at the Count House. They can tell that you know.',at:'constance',talk:'nail.wall',next:[{when:lift,to:'lifted'},{when:soft,to:'whispered'},{to:'left'}]}
  },
  end:{
    lifted:{memory:'You lifted the cloth in front of everyone. The founder ran away, at nine. Then they all said what they had run from.',reward:{gold:130,xp:600}},
    whispered:{memory:'You told only Big Constance. The founder ran away, at nine. She told you something, too.',reward:{gold:130,xp:600}},
    left:{memory:'You left the cloth where it was. You said, “It’s nothing worse than ours.” Big Constance looked at you for a long time.',reward:{gold:130,xp:600}}
  },
  trace:'lifted: the cloth is gone. On the top nail hangs a small sheep bell, and under it people have started to pin bits of paper with one word on each. whispered: the cloth is still there, and it’s been washed. left: a second nail beside it has a cloth on it, too.'
};
export const SCENES=[
  {id:'nail.constance',lines:[
    {who:'constance',text:'I can’t sleep. I’ve cooked under that thing for thirty years. He asked us not to look, so I won’t. But he never said that we couldn’t find out.'},
    {who:null,text:'She turns over the little brass plate under the nail. There’s something scratched on the back, where nobody would see it. “Up on the moor. The night I learned to count.”'}],
   choices:[
    {text:'I’ll go up there.',to:'nail.constance.go'},
    {text:'Maybe he had a good reason.',do:{stay:true}}]},
  {id:'nail.constance.go',lines:[{who:'constance',text:'Whatever it was, it beat HIM. He was the strongest man in this city, honey. If it’s still there, don’t you try to be brave.'}]},
  {id:'nail.ewan',lines:[
    {who:'ewan',text:'A big man? My grandfather told me about one. He came down off the moor one night with no hat and one shoe. He said, “I was counted.” Then he sat right here till it stopped raining.'}],
   choices:[{text:'Counted? By the Shepherd?',to:'nail.ewan.go'}]},
  {id:'nail.ewan.go',lines:[{who:'ewan',text:'If you want to know what it’s like, you go and stand there. From one. You’ve only ever come in at the end. …It’s worse from the front.'}]},
  {id:'nail.count',lines:[
    {who:null,text:'He’s just starting over. The great lantern swings around, and stops, and it’s on you.'},
    {who:'shepherd',text:'One.'},
    {who:null,text:'It isn’t loud. But he means you. No one has ever meant you that much. It’s like being picked up.'}],
   choices:[{text:'(Stay.)',to:'nail.count.four'}]},
  {id:'nail.count.four',lines:[
    {who:'shepherd',text:'Two. Three. Four.'},
    {who:null,text:'The grass lies down around your feet. It would be so easy. You’d be warm, and you’d be looked after, and you’d never have to decide anything again.'},
    {who:'shepherd',text:'Five. Six. Seven.'}],
   choices:[{text:'(Stay.)',to:'nail.count.nine'}]},
  {id:'nail.count.nine',lines:[
    {who:'shepherd',text:'Eight. …Nine.'}],
   choices:[
    {text:'(Run!)',to:'nail.count.run'},
    {text:'(Stay.)',to:'nail.count.legs'}]},
  {id:'nail.count.legs',lines:[{who:null,text:'You mean to. You really do. You tell your legs so. They’re already over there.'}],next:'nail.count.run'},
  {id:'nail.count.run',lines:[
    {who:null,text:'When you can think again, you’re behind a bank of heather, and you’ve lost your hat. Next to your boot prints there’s another set. They’re very old, and very big, and very far apart. They start exactly where yours do.'}]},
  {id:'nail.rock',lines:[
    {who:null,text:'The big footprints end at a flat rock, out of the wind. Somebody sat here for a long time. He scratched nine lines into it, neatly, side by side.'},
    {who:null,text:'Under the nine lines, it says: “I ran.” Under that, much smaller: “If they ask, I’ll tell them.”'}],
   choices:[{text:'(Sit down for a minute.)',to:'nail.rock.sit'}]},
  {id:'nail.rock.sit',lines:[{who:null,text:'So it was never about the ring. Nine is where a big man got scared, and ran for his life. He named a hall after it, and hung up a cloth, so that somebody would ask him. And they were all much too polite.'}]},
  {id:'nail.wall',lines:[
    {who:null,text:'Nobody’s fighting. Nobody’s eating. They’re all trying hard not to look at you.'},
    {who:'constance',text:'Well? Was it terrible?'}],
   choices:[
    {text:'(Go to the wall. Lift the cloth.)',do:{pick:[N,'lift']},to:'nail.do.lift'},
    {text:'(Tell her alone, over by the stove.)',do:{pick:[N,'whisper']},to:'nail.do.whisper'},
    {text:'It’s nothing worse than ours. Leave it be.',do:{pick:[N,'left']},to:'nail.do.left'}]},
  {id:'nail.do.lift',lines:[
    {who:null,text:'It’s a bell. A small tin one, off a sheep’s collar. You tell them. Nobody makes a sound. The strongest man that this city ever had.'},
    {who:null,text:'Then the boy from the second row says, “I ran from a dog, once.” A man with a neck like a barrel says, “My father.” Someone says, “A girl called Rose,” and people laugh, but kindly. It goes around the hall.'}],
   choices:[{text:'(It stops at Constance.)',to:'nail.secret'}]},
  {id:'nail.do.whisper',lines:[
    {who:null,text:'She listens to all of it. She doesn’t stir. That’s how you know.'},
    {who:'constance',text:'He WANTED us to ask. All that time. The poor man.'}],
   choices:[{text:'(She isn’t finished.)',to:'nail.secret'}]},
  {id:'nail.do.left',lines:[
    {who:null,text:'There’s a kind of sigh. Somebody picks up a spoon. Constance goes on looking at you.'},
    {who:'constance',text:'Ours. …You can see it on a person, can you?'}],
   choices:[{text:'(Say nothing.)',to:'nail.secret'}]},
  {id:'nail.secret',lines:[
    {who:'constance',text:'Rufus Dale. Twelve years ago. He was nineteen. I hit him, in that ring, and I counted, and I got to nine, and he didn’t get up. He didn’t get up until the next day.'},
    {who:'constance',text:'He was fine. They told me he was fine. I never went to look. I put on some soup.'},
    {who:null,text:'The soup boils over. It’s the first time that you’ve ever seen it do that.'}]}
];
export const CHOICES={[N]:{answers:['lift','whisper','left'],at:'nail.wall'}};
