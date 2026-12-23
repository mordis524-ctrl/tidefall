// THE NINTH COUNT, THE JOINING TEST: STAY DOWN. A fight nobody can win, and what you do on the floor afterwards.
// Shapes: js/quests/rules.js.
// WHAT THE ENGINE MUST DO FOR THIS ONE FIGHT: the hero is supposed to LOSE. hp:60 makes her as good as unbeatable. When his health runs out he
// drops to one knee at 1 health: no death screen, no lost gold, no restart. The fight promise gives back won:false, and the quest goes to `lost`.
// If the fight isn't over after about 40 seconds, her next hit should end it. Should somebody win anyway, `next` has a talk for it.
import {AT} from './places.js';
const N='redmoon.nine',won={picked:[N,'won']},stood={not:won};
export const QUEST={
  id:'redmoon.stayDown',name:'Stay Down',giver:'constance',land:'redmoon',kind:'guild',guild:'fighters',level:20,
  topic:'About the ring',
  tale:'A wall full of nails, and on every nail, the thing that beat somebody.',
  needs:{},
  steps:{
    start:{note:'It smells of onions in the big hall by the fountain.',at:'constance',talk:'down.hall',next:'fight'},
    fight:{note:'Step into the ring with Big Constance. She’s bringing the ladle.',at:AT.countRing,
      fight:{foe:'basaltBrute',n:1,at:AT.countRing,name:'Big Constance',boss:true,hp:60},next:'winner',lost:'count'},
    count:{note:'You’re on the floor. They’re counting.',at:AT.countRing,talk:'down.count',next:'nail'},
    winner:{note:'Big Constance is sitting on the floor of the ring. It’s very quiet.',at:'constance',talk:'down.winner',next:'nail'},
    nail:{note:'Talk to Big Constance at the wall.',at:'constance',talk:'down.nail',next:'joined'}
  },
  end:{
    joined:{memory:[
      {when:{picked:[N,'hand']},text:'Big Constance put you on the floor with a ladle. At nine, you held up a hand, and eleven people took it.'},
      {when:{picked:[N,'soup']},text:'Big Constance put you on the floor with a ladle. At nine, you asked about the soup.'},
      {when:{picked:[N,'stay']},text:'Big Constance put you on the floor with a ladle. You stayed there a while. She came down and looked at the ceiling with you.'},
      {when:won,text:'You put Big Constance on the floor of her own ring. She’d forgotten about the ceiling.'},
      {text:'Big Constance put you on the floor with a ladle. At nine, you got up.'}],
      join:'fighters',reward:{gold:150,xp:500}}
  },
  trace:'A dented ladle hangs on a nail in the Count House. For the city kit: the painted sun with eyebrows on the hall’s ceiling can only be seen while the hero lies on the floor (the one time the camera looks up).'
};
export const SCENES=[
  {id:'down.hall',lines:[
    {who:null,text:'The hall smells of onions. There’s a fighting ring in the middle, and beside it, a stove. A very wide woman is stirring a pot you could take a bath in.'},
    {who:'constance',text:'You here to fight, or to eat?'}],
   choices:[
    {text:'To fight.',to:'down.hall.fight'},
    {text:'To eat.',to:'down.hall.eat'},
    {text:'What is this place?',to:'down.hall.what'}]},
  {id:'down.hall.fight',lines:[{who:'constance',text:'That’s a pity. It’s nearly ready.'}],next:'down.wall'},
  {id:'down.hall.eat',lines:[{who:'constance',text:'Then you’ll be fighting first. Nobody fights on a full stomach. It’s for the sake of my floor.'}],next:'down.wall'},
  {id:'down.hall.what',lines:[{who:'constance',text:'The Ninth Count. Everybody in here has been beaten. Really beaten, once. That’s how you get in.'}],next:'down.wall'},
  {id:'down.wall',lines:[
    {who:null,text:'One whole wall is nails. On each nail hangs the thing that beat somebody: a spear, a horseshoe, a wedding ring, one very small spoon. The top one has a cloth over it.'},
    {who:'constance',text:'So what was yours? What beat you?'}],
   choices:[
    {text:'Nothing’s ever beaten me.',to:'down.wall.nothing'},
    {text:'The sea.',to:'down.wall.sea'},
    {text:'I’ve lost plenty of fights.',to:'down.wall.plenty'},
    {text:'I’ll come back when I’m hungry.',do:{stay:true}}]},
  {id:'down.wall.nothing',lines:[
    {who:null,text:'The whole hall goes quiet. They look at you the way you’d look at somebody who’s never been kissed.'},
    {who:'constance',text:'Oh, honey.'}],next:'down.ladle'},
  {id:'down.wall.sea',lines:[
    {who:'constance',text:'That’s a good one. Half the wall is the sea. But the way I heard it, you washed up. That’s not the same as getting up.'}],next:'down.ladle'},
  {id:'down.wall.plenty',lines:[
    {who:'constance',text:'Losing’s nothing. You drink a potion and go again. I mean flat on your back, with nobody in a hurry.'}],next:'down.ladle'},
  {id:'down.ladle',lines:[
    {who:'constance',text:'Never mind. We’ll do it here, where it’s warm. I have to keep stirring, so I’ll just use the ladle.'}],
   choices:[
    {text:'(Get in the ring.)',to:'down.ladle.go'},
    {text:'Against a ladle?',to:'down.ladle.go'}]},
  {id:'down.ladle.go',lines:[{who:'constance',text:'You’ll want to take that hat off, if it’s one you like.'}]},

  // ---- the count ----
  {id:'down.count',lines:[
    {who:null,text:'You don’t see it. You only hear it, and it sounds like soup.'},
    {who:null,text:'Then you’re on the floor. Everybody has come over to lean on the ropes, and they’re counting. Nobody’s counting fast.'},
    {who:null,text:'“One. Two. Three.”'}],
   choices:[
    {text:'Get up.',to:'down.three'},
    {text:'(Stay where you are.)',to:'down.six'}]},
  {id:'down.three',lines:[
    {who:null,text:'You get up. Constance waits politely until you’re all the way standing. Then she taps you on the forehead with the ladle, and you sit down.'},
    {who:'constance',text:'Too soon. You haven’t learned anything. You just don’t like it down there.'}],next:'down.six'},
  {id:'down.six',lines:[
    {who:null,text:'“Four. Five. Six.” Somebody has put a folded towel under your head. A boy in the second row is moving his lips: take your time.'}],
   choices:[
    {text:'Get up.',to:'down.legs'},
    {text:'(Look up.)',to:'down.ceiling'}]},
  {id:'down.legs',lines:[
    {who:null,text:'Your arms are for it. Your legs would like to talk it over first. You end up on your back again.'}],next:'down.ceiling'},
  {id:'down.ceiling',lines:[
    {who:null,text:'“Seven.” There’s a painting on the ceiling. You can’t see it from the door, or from the ring, or from anywhere that people stand. Only from here.'},
    {who:null,text:'It’s the sun. Whoever painted it had never seen one. It has eyebrows.'},
    {who:null,text:'“Eight.” It’s gone quiet. You look at their faces. You’d thought they were counting you out.'}],
   choices:[{text:'(Listen for nine.)',to:'down.nine'}]},
  {id:'down.nine',lines:[
    {who:null,text:'“Nine.” And then they wait. Nobody says ten. It’s like nobody in here ever learned the word.'}],
   choices:[
    {text:'Get up.',do:{pick:[N,'up']},to:'down.nine.up'},
    {text:'Hold up one hand.',do:{pick:[N,'hand']},to:'down.nine.hand'},
    {text:'“Is that soup ready?”',do:{pick:[N,'soup']},to:'down.nine.soup'},
    {text:'(Stay a while. It’s a good ceiling.)',do:{pick:[N,'stay']},to:'down.nine.stay'}]},
  {id:'down.nine.up',lines:[
    {who:null,text:'It isn’t pretty. It takes both hands and somebody’s boot. You stand there swaying, and the whole hall roars as if you’d won something.'}]},
  {id:'down.nine.hand',lines:[
    {who:null,text:'Eleven people take it.'},
    {who:'constance',text:'That counts. That’s the hard one. I’ve seen big men lie there till breakfast before they’d do that.'}]},
  {id:'down.nine.soup',lines:[
    {who:null,text:'The hall falls apart. Constance has to put the ladle down.'},
    {who:'constance',text:'That counts! Oh, that counts. That’s the best nine since the man who asked us to call his mother.'}]},
  {id:'down.nine.stay',lines:[
    {who:null,text:'The ropes creak. The floor shakes. Constance lies down next to you, all of her, and folds her hands on her apron.'},
    {who:'constance',text:'I painted that. I thought, the only people who’ll ever see it are the ones who need something to look at. …Take your time.'},
    {who:null,text:'After a while, you both get up. It takes about eight people.'}]},

  // ---- if somebody wins after all ----
  {id:'down.winner',lines:[
    {who:null,text:'Big Constance is sitting on the floor of her own ring. Nobody in the hall knows what to do with their hands.'},
    {who:'constance',text:'Well! That’s never happened before. Somebody watch the soup.'},
    {who:null,text:'She lies all the way back, and doesn’t move. Then she starts to laugh.'}],
   choices:[{text:'Are you all right?',do:{pick:[N,'won']},to:'down.winner.sun'}]},
  {id:'down.winner.sun',lines:[
    {who:'constance',text:'I’d forgotten about the ceiling. I painted that, for whoever’s down here. I haven’t seen it in eleven years. Come and look. You’re no use to me up there.'},
    {who:null,text:'You lie down. It’s the sun. Whoever painted it had never seen one. It has eyebrows.'}]},

  // ---- the nail ----
  {id:'down.nail',lines:[
    {who:null,when:stood,text:'She gives you a hammer, a nail, and the ladle. It has a new dent in it, in the shape of your forehead.'},
    {who:'constance',when:stood,text:'That’s what beat you. Hang it up. Next time something puts you down, you’ll know you’ve been there, and you’ll know what’s on the ceiling.'},
    {who:null,when:won,text:'She gives you a hammer, a nail, and the ladle. Then she takes the ladle back, and hangs it on the nail with her own name on it.'},
    {who:'constance',when:won,text:'That one’s mine now. You’ll get yours. Everybody does. And when you do, you come here and tell us about it, and there’ll be soup.'}],
   choices:[
    {text:'What’s under the cloth?',to:'down.nail.cloth'},
    {text:'Why don’t you fight anymore?',to:'down.nail.why'}]},
  {id:'down.nail.cloth',lines:[
    {who:'constance',text:'The founder’s. He never told anyone what it was, and he asked us not to look. So we don’t. We talk about it every single night, but we don’t look.'}],next:'down.nail.eat'},
  {id:'down.nail.why',lines:[
    {who:'constance',text:'I do! I just did! …I’ve been busy. There were onions today. Yesterday there were beans. It’s been about eleven years of beans.'}],next:'down.nail.eat'},
  {id:'down.nail.eat',lines:[
    {who:'constance',text:'You’re in the Count. Sit. Eat. The chair with the bad leg is yours, until somebody new comes.'}]}
];
export const CHOICES={[N]:{answers:['up','hand','soup','stay','won'],at:'down.nine'}};
