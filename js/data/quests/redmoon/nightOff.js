// LOCAL 13, 2: NIGHT OFF. The thing under Hugo Penn's bed has been on duty for sixty-six years. Somebody has to cover his shift.
// Shapes: js/quests/rules.js.
import {AT} from './places.js';
const G='redmoon.grub',meet={picked:[G,'meet']},cover={picked:[G,'cover']};
export const QUEST={
  id:'redmoon.nightOff',name:'Night Off',giver:'agnes',land:'redmoon',kind:'guild',guild:'monsters',level:21,
  topic:'About a vacation',
  tale:'One breath every four seconds. One growl at the second bell. If he gets up, take him by the ankle. Gently. There’s a rug.',
  needs:{member:'monsters'},
  steps:{
    start:{note:'Local 13 has a member who’s never taken a day off.',at:'agnes',talk:'grub.agnes',next:'grub'},
    grub:{note:'Talk to Grub, on the quay. He’s wearing a hat, for his vacation.',at:'grub',talk:'grub.grub',next:'shift'},
    shift:{note:'Get under Hugo Penn’s bed, on Upper Row, before he comes in.',at:AT.hugoBed,talk:'grub.shift',next:'after'},
    after:{note:'Find Grub, and tell him how it went.',at:'grub',talk:'grub.after',next:[{when:meet,to:'met'},{when:cover,to:'covered'},{to:'told'}]}
  },
  end:{
    met:{memory:'You opened the window, and Hugo Penn met the thing that’s lived under his bed since he was four. They were both very shy.',reward:{gold:120,xp:500}},
    covered:{memory:'You covered for Grub. Hugo Penn thinks he has a cold. He’s left some cough drops under the bed.',reward:{gold:120,xp:500}},
    told:{memory:'You told Hugo Penn that even the thing under the bed needs a night off. He’d never thought to offer.',reward:{gold:120,xp:500}}
  },
  trace:'met: two chairs at Hugo’s window, one of them very low and very strong. covered: a small dish of cough drops beside the bed, always empty. told: a sign on Hugo’s door on Mondays, NOBODY’S UNDER HERE TONIGHT, I’M FINE.'
};
export const SCENES=[
  {id:'grub.agnes',lines:[
    {who:'agnes',text:'Point one, every member gets a night off. Point two, Grub’s never had one. Sixty-six years, same bed. Point three, I looked it up, and it’s my fault.'}],
   choices:[
    {text:'What do you need?',to:'grub.agnes.cover'},
    {text:'I’m already on a night off.',do:{stay:true}}]},
  {id:'grub.agnes.cover',lines:[{who:'agnes',text:'Somebody to cover the shift. It’s easy. You lie there. You’re the only one of us who’ll fit without bending the slats.'}]},
  {id:'grub.grub',lines:[
    {who:null,text:'Something large and lumpy stands on the quay, in a straw hat, holding a bucket and a little shovel. It hasn’t moved for some time.'},
    {who:'grub',text:'I don’t know what you do. On a vacation. Do you just go and STAND somewhere?'}],
   choices:[
    {text:'Tell me about the job.',to:'grub.grub.job'},
    {text:'Pretty much, yes.',to:'grub.grub.job'}]},
  {id:'grub.grub.job',lines:[
    {who:'grub',text:'Hugo Penn. I got him when he was four. One breath every four seconds, so he knows you’re there. One growl, at the second bell. Not a big one. He likes it a little bored.'},
    {who:'grub',text:'If he gets up, you grab his ankle. GENTLY. It’s because of the rug. He’d trip on it. He’s seventy.'}],
   choices:[{text:'He’s SEVENTY?',to:'grub.grub.seventy'}]},
  {id:'grub.grub.seventy',lines:[{who:'grub',text:'I know. They get so big. …You will breathe, won’t you? He can’t sleep if it’s quiet.'}]},

  {id:'grub.shift',lines:[
    {who:null,text:'It’s clean under there. There’s a blanket, and a sock that’s been darned. The bed creaks. An old man sighs, and lies down, right above your nose.'}],
   choices:[
    {text:'(Breathe.)',to:'grub.shift.breathe'},
    {text:'(Growl.)',to:'grub.shift.early'}]},
  {id:'grub.shift.early',lines:[{who:'hugo',text:'…It’s not even first bell.'},{who:null,text:'You breathe instead. In. Out. You count to four.'}],next:'grub.shift.night'},
  {id:'grub.shift.breathe',lines:[{who:null,text:'In. Out. You count to four. Above you, the old man turns over. He goes very still.'}],next:'grub.shift.night'},
  {id:'grub.shift.night',lines:[
    {who:'hugo',text:'You’re not him.'},
    {who:'hugo',text:'He breathes through his nose. …It’s all right. You can stay. Is he sick?'}],
   choices:[
    {text:'(Growl, a little bored.)',to:'grub.shift.growl'},
    {text:'(Say nothing. Breathe.)',to:'grub.shift.growl'}]},
  {id:'grub.shift.growl',lines:[
    {who:'hugo',text:'I was so scared of him. When I was little. And then my dad left, and it got very quiet in the house, and there was still somebody breathing. So.'},
    {who:'hugo',text:'My wife knew. She used to say good night to him, too. I’ve never seen him. I’ve never looked. I thought it might not be polite.'},
    {who:null,text:'Something large goes past the window. It has a straw hat on. It looks in, worried, and ducks. It’s the fourth time.'}],
   choices:[
    {text:'(Come out. Open the window.)',do:{pick:[G,'meet']},to:'grub.do.meet'},
    {text:'“He’s got a cold. He’ll be back tomorrow.”',do:{pick:[G,'cover']},to:'grub.do.cover'},
    {text:'“He needed a night off. He didn’t like to ask.”',do:{pick:[G,'told']},to:'grub.do.told'}]},
  {id:'grub.do.meet',lines:[
    {who:null,text:'You crawl out, and open the window. On one side of it there’s an old man in a nightshirt. On the other side there’s Grub, with his bucket.'},
    {who:'hugo',text:'…You’re smaller than you sound.'},
    {who:'grub',text:'You’re TALLER.'},
    {who:null,text:'They look at each other’s feet. Only one of them is wearing slippers. Then Hugo Penn holds up the corner of the blanket. “It’s damp out there,” he says. “Come in. Watch the rug.”'}]},
  {id:'grub.do.cover',lines:[
    {who:'hugo',text:'A cold! I KNEW it. He’s been sniffing since Tuesday. I should have closed that window.'},
    {who:null,text:'He goes back to sleep in the end. You breathe until your ears ring. Toward the end of the night, a wrinkled hand comes down over the edge of the bed, and leaves a paper bag there. It’s cough drops.'}]},
  {id:'grub.do.told',lines:[
    {who:'hugo',text:'A night OFF? But he can… has he never… Sixty-six YEARS?'},
    {who:null,text:'The bed shakes. You’re afraid he’s upset. He’s laughing.'},
    {who:'hugo',text:'I’ve been lying here all this time, thinking that he needed ME.'}]},
  {id:'grub.after',lines:[
    {who:'grub',when:meet,text:'He’s got a CHAIR for me. He had it made. We sit in the window. He tells me what everything is. That’s a chimney. Did you know? I only ever knew the floor.'},
    {who:'grub',when:cover,text:'Cough drops! He got me COUGH drops! Now I’ve got to have a cold. I’ve been practicing. Listen. Hhhem. Is that a cold?'},
    {who:'grub',when:{not:{any:[meet,cover]}},text:'I’ve got Mondays now. He made a sign for the door. I didn’t know what to do with a Monday. So I go and see him. Through the front. I KNOCK.'},
    {who:'grub',text:'I went to the beach. I dug a hole, and I got in it. It was nice. It wasn’t the same.'}]}
];
export const CHOICES={[G]:{answers:['meet','cover','told'],at:'grub.shift.growl'}};
