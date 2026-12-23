// LOCAL 13, 4: DUES. One member pays on time every year, and has never once come to a meeting. It's his birthday.
// Shapes: js/quests/rules.js. The member is the Longlegs Arch, the world boss of the gorge: his fight sleeps while this quest is on. He isn't cruel.
// He's shy, and he's been holding very still. Clue: Ambrose's number, or anybody who counts the arches.
import {AT} from './places.js';
const D='redmoon.dues',meeting={picked:[D,'meeting']},told={picked:[D,'told']};
export const QUEST={
  id:'redmoon.dues',name:'Dues',giver:'agnes',land:'redmoon',kind:'guild',guild:'monsters',level:23,
  topic:'About a birthday',
  tale:'“L. Arch. Paid in full. Never seen him.”',
  needs:{quest:['redmoon.everybodyOut','done']},
  steps:{
    start:{note:'Agnes Pinch has found somebody in the books who’s paid up for ninety-nine years.',at:'agnes',talk:'dues.agnes',next:'count'},
    count:{note:'“The gorge, third arch.” Go and look at the aqueduct from below.',at:AT.gorgeView,talk:'dues.count',next:'arch'},
    arch:{note:'One of the arches is trying very hard not to breathe.',at:'larch',talk:'dues.arch',next:'end'},
    end:{note:'Tell Agnes Pinch.',at:'agnes',talk:'dues.end',next:[{when:meeting,to:'meeting'},{when:told,to:'told'},{to:'secret'}]}
  },
  end:{
    meeting:{memory:'Local 13 holds its meetings in the gorge now, under somebody’s stomach. He’s never missed one since.',reward:{gold:130,xp:600}},
    told:{memory:'You told the people in the gorge what they’ve been sitting under. They asked if he’d like some shade, too.',reward:{gold:130,xp:600}},
    secret:{memory:'You kept his secret. You ate half of a very small cake with a very large arch.',reward:{gold:130,xp:600}}
  },
  trace:'meeting: forty-one fish crates stand in a circle under one arch of the aqueduct. told: somebody has hung a long striped awning from one arch to the next, and it’s for him. secret: on one arch, very high up, there’s a small paper hat.'
};
export const SCENES=[
  {id:'dues.agnes',lines:[
    {who:'agnes',text:'Point one, L. Arch. Member number two. He’s paid his dues every year, to the day, for ninety-nine years. Point two, nobody’s ever met him. Point three, it’s his birthday.'},
    {who:'doris',text:'I’ve made him a cake. It’s a small one, dear, I didn’t know how much he eats.'}],
   choices:[
    {text:'Where does he live?',to:'dues.agnes.where'},
    {text:'Send it with the dues book.',do:{stay:true}}]},
  {id:'dues.agnes.where',lines:[{who:'agnes',text:'“The gorge, third arch.” That’s the aqueduct. He must be living under it. Ask him if he’s all right. Ask him if it’s something we said.'}]},
  {id:'dues.count',lines:[
    {who:null,text:'You’ve never looked at it from down here. Arch after arch after arch. There are people under one of them. They’ve got a table out, and washing on a line. It’s cool, and there’s some nice shade, even from the moon.'},
    {who:null,text:'You count. The plan on the toll house wall says that there are nine. You count again.'}],
   choices:[
    {text:'“…Ten.”',to:'dues.count.ten'},
    {text:'(Look for the third one.)',to:'dues.count.ten'}]},
  {id:'dues.count.ten',lines:[{who:null,text:'The third one from the left doesn’t have any moss at the bottom. It’s got its feet placed very neatly next to each other. It’s holding its breath.'}]},
  {id:'dues.arch',lines:[
    {who:null,text:'“Mr. Arch?” you say, quietly, to a pillar as thick as a house. “It’s about your birthday.”'},
    {who:null,text:'Nothing happens. Then, very high up, about forty feet of old stone goes pink.'},
    {who:'larch',text:'Shhh. They’re having their LUNCH.'}],
   choices:[
    {text:'You’re alive.',to:'dues.arch.shade'},
    {text:'They don’t know?',to:'dues.arch.shade'}]},
  {id:'dues.arch.shade',lines:[
    {who:'larch',text:'I was only going to stop here for a minute. I wanted to look at the river. And some people came, and sat down, and one of them said, “What a nice spot.” I’d never been a nice spot.'},
    {who:'larch',text:'That was a long time ago. They got married under me! Two of them did! If I move, they’ll scream. People always scream. It’s the legs.'}],
   choices:[{text:'Why don’t you come to the meetings?',to:'dues.arch.door'}]},
  {id:'dues.arch.door',lines:[
    {who:'larch',text:'I went once. I walked over at night, when they were asleep. I looked at the door.'},
    {who:null,text:'You think of the red door at the harbor. It’s about as high as his ankle.'},
    {who:'larch',text:'I put the money through the mail slot, and I came back. It’s fine. It’s nice to know that they’re in there. Is that a CAKE?'}],
   choices:[
    {text:'(I’ll bring the meeting to you.)',do:{pick:[D,'meeting']},to:'dues.do.meeting'},
    {text:'(Go and talk to the people at the table.)',do:{pick:[D,'told']},to:'dues.do.told'},
    {text:'(Climb up. Share the cake. Tell no one.)',do:{pick:[D,'secret']},to:'dues.do.secret'}]},
  {id:'dues.do.meeting',lines:[
    {who:null,text:'They come up the gorge after dark, all forty-one of them, carrying their own crates. Agnes bangs her mug on a rock. “Is everybody here?” she says. She looks up. She looks up some more.'},
    {who:'larch',text:'…Here.'},
    {who:null,text:'It’s a whisper. It shakes the stones out of the riverbed. Forty-one monsters put their hands together, or whatever they’ve got. He goes pink all the way to the top.'}]},
  {id:'dues.do.told',lines:[
    {who:null,text:'You tell them as gently as you can. There’s a silence. An old woman puts down her fork. She walks over, and lays her hand flat against the stone.'},
    {who:null,text:'“We were married under you,” she says. “It rained, and we stayed dry. You leaned, didn’t you? I always TOLD him that you leaned.”'},
    {who:'larch',text:'Only a little. You had such a nice dress.'}]},
  {id:'dues.do.secret',lines:[
    {who:null,text:'It takes you half an hour to get up there. You sit on top of him, with your legs hanging down. You give him his half, and it’s gone before you see where it went.'},
    {who:'larch',text:'Lemon! …It’s my first one. Don’t tell them that I’m crying. They’ll think there’s a leak.'}]},
  {id:'dues.end',lines:[
    {who:'agnes',when:meeting,text:'Point one, he’s asked for the minutes. ALL of the minutes. Point two, he’s offered to hold the door. Point three, we don’t have a door that… Point four, we’re thinking about it.'},
    {who:'agnes',when:told,text:'They’ve sent us a LETTER. The people in the gorge. They want to know what he likes. They’re putting up an awning, so that HE’S got some shade. I’ve got nothing to complain about. I don’t know what to do.'},
    {who:'agnes',when:{not:{any:[meeting,told]}},text:'He’s all right? And it’s nothing that we said? …You’ve got frosting on your ear. Hm. I won’t ask. But if you ever see him again, say that member number one says hello.'},
    {who:'doris',text:'Did he like it, dear? I’ll make him a bigger one next year. How big IS he?'}]}
];
export const CHOICES={[D]:{answers:['meeting','told','secret'],at:'dues.arch.door'}};
