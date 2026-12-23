// LOCAL 13, THE JOINING TEST: THIRD FROM THE LEFT. The monsters have a union, a sunken red door at the harbor, and a book with your name in it.
// Shapes: js/quests/rules.js. The fight's `name` is a list like a step's note: the first that fits is shown over his head, big, like a boss.
import {AT} from './places.js';
const TITLE=[
  {when:{picked:['redmoon.oswinTitle','terror']},text:'Oswin Pell, Terror of the Tide'},
  {when:{picked:['redmoon.oswinTitle','evening']},text:'Oswin Pell, Who Says Good Evening'},
  {text:'Oswin Pell, Third from the Left'}
];
export const QUEST={
  id:'redmoon.thirdFromTheLeft',name:'Third from the Left',giver:'doris',land:'redmoon',kind:'guild',guild:'monsters',level:20,
  topic:'About the red door',
  tale:'You’re in the monsters’ book. You’re in it quite a lot.',
  needs:{},
  steps:{
    start:{note:'There’s a red door under the harbor, and somebody in a cardigan behind it.',at:'doris',talk:'bump.door',next:'hearing'},
    hearing:{note:'Your name is in the monsters’ book. Go in and hear what they have to say.',at:'agnes',talk:'bump.hearing',next:'ring'},
    ring:{note:'Oswin Pell would like one proper fight. The ring is chalked on the old fish dock.',at:AT.ring,talk:'bump.ring',next:'fight'},
    fight:{note:'Fight Oswin Pell. Just him.',at:AT.ring,
      fight:{foe:'sailor',n:1,at:AT.ring,name:TITLE,boss:true,hp:14,until:'knee'},next:'knee',lost:'lost'},
    lost:{note:'He knocked you over. Everyone is being very nice about it.',at:'oswin',talk:'bump.lost',next:'fight'},
    knee:{note:'He’s down on one knee.',at:'oswin',talk:'bump.knee',next:'closed'},
    closed:{note:'Agnes Pinch is closing the case.',at:'agnes',talk:'bump.closed',next:'joined'}
  },
  end:{
    joined:{memory:[
      {when:{picked:['redmoon.oswin','up']},text:'You fought Oswin Pell, by name, and helped him up. Local 13 gave you the human seat.'},
      {when:{picked:['redmoon.oswin','fell']},text:'You lost to Oswin Pell in front of everyone he knows. Local 13 gave you the human seat.'},
      {text:'You gave Oswin Pell a proper fight and a proper end. They found all of him but a foot. Local 13 gave you the human seat.'}],
      join:'monsters',reward:{gold:150,xp:500}}
  },
  trace:'A painted poster of Oswin, with the title you gave him, hangs by the sunken door. He stands under it and says good evening to people. Later, in any fight with Drowned Sailors, about one in thirty says “Good evening” before he swings.'
};
export const SCENES=[
  // ---- the door ----
  {id:'bump.door',lines:[
    {who:null,text:'Three steps go down into the harbor, under the water, to a red door. A lamp is on behind the glass. Beside it sits a skeleton in a cardigan.'},
    {who:null,text:'The sign says: THINGS THAT GO BUMP, LOCAL 13. NO HEROES WITHOUT AN APPOINTMENT.'},
    {who:'doris',text:'Good evening. Are you here to hit anybody?'}],
   choices:[
    {text:'Not tonight.',to:'bump.door.no'},
    {text:'You’re a skeleton.',to:'bump.door.bones'},
    {text:'Depends who’s inside.',to:'bump.door.who'},
    {text:'Wrong door. Sorry.',do:{stay:true}}]},
  {id:'bump.door.no',lines:[
    {who:'doris',text:'Lovely. Wipe your feet. I know we’re under water, dear. It’s the thought.'}],
   next:'bump.door.book'},
  {id:'bump.door.bones',lines:[
    {who:'doris',text:'And you’re full of one. I don’t make a thing of it.'}],
   next:'bump.door.book'},
  {id:'bump.door.who',lines:[
    {who:'doris',text:'Forty-one members, a sofa and a cake. So I’ll put you down as “no,” shall I?'}],
   next:'bump.door.book'},
  {id:'bump.door.book',lines:[
    {who:'doris',text:'Name? …{name}. Oh. Oh, my.'},
    {who:null,text:'She turns a page. She turns another one. She turns several at once.'},
    {who:'doris',text:'Take a seat, dear. You’re in the book. You’re in it quite a lot.'}]},

  // ---- the hearing ----
  {id:'bump.hearing',lines:[
    {who:null,text:'A very large crab in very small glasses bangs a mug on a crate until the room is quiet.'},
    {who:'agnes',text:'Brothers, sisters and others. Case two hundred and six. Member hurt at work by a hero.'},
    {who:'agnes',text:'Point one, the hero is {name}. Point two, the hero has turned up. That’s never happened, so I haven’t got a point three.'},
    {who:'agnes',text:'The member was hit from the front, very hard, before he’d finished saying good evening.'}],
   choices:[
    {text:'He came at me with a sword!',to:'bump.hearing.sword'},
    {text:'Which one was he?',to:'bump.hearing.which'},
    {text:'I’m sorry.',to:'bump.hearing.sorry'}]},
  {id:'bump.hearing.sword',lines:[
    {who:'oswin',text:'No, it’s fine. I did. That’s the job. I just like to say good evening as well.'}],
   next:'bump.oswin'},
  {id:'bump.hearing.which',lines:[
    {who:null,text:'Nobody breathes. Half of them don’t anyway, but now you can tell.'},
    {who:'oswin',text:'Second wave. Third from the left.'}],
   next:'bump.oswin'},
  {id:'bump.hearing.sorry',lines:[
    {who:'agnes',text:'Write that down, Doris.'},
    {who:'doris',text:'How are we spelling “sorry”? We’ve never had one.'}],
   next:'bump.oswin'},
  {id:'bump.oswin',lines:[
    {who:'oswin',text:'Oswin Pell. No, it’s fine, you wouldn’t know it. There were eight of us, and you did all eight in one go. It was very good.'},
    {who:'oswin',when:{beat:'drownedKeep'},text:'Then you went in and did the Captain. His name came up over his head. In big letters. I could read it from the floor.'},
    {who:'oswin',when:{not:{beat:'drownedKeep'}},text:'When it’s somebody important, their name comes up. In big letters, right over the head. I’ve seen it from the floor.'}],
   choices:[
    {text:'What is it you want, Oswin?',to:'bump.want'},
    {text:'I could pay for the damage.',to:'bump.pay'}]},
  {id:'bump.pay',lines:[
    {who:'oswin',text:'No, it’s fine. I’ve got a chest. I’ve got loads of chests. It’s mostly chests down there.'}],
   next:'bump.want'},
  {id:'bump.want',lines:[
    {who:'oswin',text:'I’ve been in a hundred and ninety fights. I’d like to be in one. Just me. And with my name first.'},
    {who:'agnes',text:'The member wants a rematch, one against one, announced. That’s unusual. Doris, is that unusual?'},
    {who:'doris',text:'It’s lovely, is what it is.'}],
   choices:[
    {text:'All right. How should I announce him?',to:'bump.title'}]},
  {id:'bump.title',lines:[
    {who:'oswin',text:'Could you pick? If I do it, I’ll only pick something short.'}],
   choices:[
    {text:'Oswin Pell, Terror of the Tide',do:{pick:['redmoon.oswinTitle','terror']},to:'bump.title.terror'},
    {text:'Oswin Pell, Who Says Good Evening',do:{pick:['redmoon.oswinTitle','evening']},to:'bump.title.evening'},
    {text:'Oswin Pell, Third from the Left',do:{pick:['redmoon.oswinTitle','third']},to:'bump.title.third'}]},
  {id:'bump.title.terror',lines:[
    {who:'oswin',text:'Terror. …Me. I’ll have to stand differently.'}]},
  {id:'bump.title.evening',lines:[
    {who:'oswin',text:'That’s, no, that’s very… I need to go and stand by the wall for a minute.'}]},
  {id:'bump.title.third',lines:[
    {who:'oswin',text:'So you do remember. …No, it’s fine. I’ve got something in my eye. It’s a barnacle.'}]},

  // ---- the ring ----
  {id:'bump.ring',lines:[
    {who:null,text:'Forty-one monsters sit around a chalk ring on fish crates. One is selling snacks. One has nine eyes and nine tiny flags.'},
    {who:'agnes',text:'Brothers, sisters and others! In this corner, somebody you’ve all met. And in this corner, for the first time ever by name…'},
    {who:null,text:'She reads out the whole title. It comes up over his head in big letters. He looks up at it, and forgets to look down.'},
    {who:'oswin',text:'Good evening.'}],
   choices:[
    {text:'Good evening, Oswin.',to:'bump.ring.nice'},
    {text:'(Raise your weapon.)',to:'bump.ring.hard'}]},
  {id:'bump.ring.nice',lines:[
    {who:null,text:'A sigh goes all the way around the ring. Something huge at the back blows its nose.'}]},
  {id:'bump.ring.hard',lines:[
    {who:'oswin',text:'Right. Yes. Straight in. That’s how the Captain does it.'}]},
  {id:'bump.lost',lines:[
    {who:'oswin',text:'Are you hurt? I’m so sorry. I’ve never won one. What happens next? Do I say something?'},
    {who:'agnes',text:'The hero gets another go. That’s in the rules. It’s always been in the rules, and I’d like to talk about it some other time.'}],
   choices:[{text:'Again. Properly.',to:'bump.lost.go'}]},
  {id:'bump.lost.go',lines:[{who:'oswin',text:'From the good evening?'}]},

  // ---- on one knee ----
  {id:'bump.knee',lines:[
    {who:null,text:'He’s down on one knee, propped on a sword that’s mostly rust. He’s grinning. It goes up on one side, because his jaw has come loose.'},
    {who:'oswin',text:'That’s the longest I’ve ever been in one.'},
    {who:'agnes',text:'Does the hero wish to finish it?'}],
   choices:[
    {text:'Hold out your hand.',do:{pick:['redmoon.oswin','up']},to:'bump.knee.up'},
    {text:'He asked for a proper one. Finish it.',do:{pick:['redmoon.oswin','fair']},to:'bump.knee.fair'},
    {text:'Clutch your chest. Fall over.',do:{pick:['redmoon.oswin','fell']},to:'bump.knee.fell'}]},
  {id:'bump.knee.up',lines:[
    {who:'oswin',text:'No, it’s…'},
    {who:null,text:'He looks at your hand for a while. Then he takes it.'},
    {who:'oswin',text:'It is fine, actually.'}]},
  {id:'bump.knee.fair',lines:[
    {who:null,text:'You give him the last blow the way you’d give it to a captain. He comes apart beautifully. The crowd is on its feet, the ones with feet.'},
    {who:null,text:'Two crabs go around with a bucket.'},
    {who:'oswin',text:'Wonderful. Thank you. Has anybody seen my left foot?'}]},
  {id:'bump.knee.fell',lines:[
    {who:null,text:'You drop your weapon. You say something about a light. You take much too long about it. Then you lie on a wet dock and look at the moon.'},
    {who:null,text:'It’s dead quiet. Then forty-one monsters make a noise that no one on this harbor has ever heard before.'},
    {who:'oswin',text:'I know what you did. …I’m never going to tell a soul. And I know a lot of souls.'}]},

  // ---- the seat ----
  {id:'bump.closed',lines:[
    {who:'agnes',text:'Case two hundred and six is closed, member satisfied. Doris, what do we do when a case is closed?'},
    {who:'doris',text:'I don’t know, dear. I’ll cut the cake.'},
    {who:'agnes',text:'Local 13 has one human seat. It’s been empty since we bought the chair. Point one, you say good evening. Point two, you still hit whoever needs hitting. Some of us are awful.'}],
   choices:[
    {text:'I’d be honored.',to:'bump.join'},
    {text:'What do I get?',to:'bump.get'},
    {text:'Let me think about it.',do:{stay:true}}]},
  {id:'bump.get',lines:[
    {who:'agnes',text:'A chair. A say. Cake on the first of the month. And nobody from Local 13 jumps out at you when you’re on the way to the bathroom.'}],
   choices:[
    {text:'I’m in.',to:'bump.join'},
    {text:'Let me think about it.',do:{stay:true}}]},
  {id:'bump.join',lines:[
    {who:null,text:'Doris pins something on you. It used to say HERO. That’s crossed out, and somebody has written OTHER.'},
    {who:'doris',text:'There. Now you’re in the front of the book, too.'}]}
];
export const CHOICES={
  'redmoon.oswinTitle':{answers:['terror','evening','third'],at:'bump.title'},
  'redmoon.oswin':{answers:['up','fair','fell'],at:'bump.knee'}
};
