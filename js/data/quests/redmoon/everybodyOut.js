// LOCAL 13, 3: EVERYBODY OUT. A strike. No monster near the city jumps out at anybody, and it turns out that everyone hates it.
// Shapes: js/quests/rules.js.
import {AT} from './places.js';
const S='redmoon.strike',eve={picked:[S,'evening']},look={picked:[S,'look']};
export const QUEST={
  id:'redmoon.everybodyOut',name:'Everybody Out',giver:'agnes',land:'redmoon',kind:'guild',guild:'monsters',level:22,
  topic:'About the strike',
  tale:'“What do we want?” “A CHAIR WITH A BACK!” “When do we want it?” “WHENEVER’S GOOD!”',
  needs:{quest:['redmoon.nightOff','done']},
  steps:{
    start:{note:'All of Local 13 is standing outside with signs.',at:'agnes',talk:'out.agnes',next:'gate'},
    gate:{note:'Someone is jumping out at travelers by the market gate. It isn’t one of ours.',at:'moll',talk:'out.moll',next:'crane'},
    crane:{note:'Take Local 13’s list to Ottavia Crane.',at:'crane',talk:'out.crane',next:'end'},
    end:{note:'Tell Agnes Pinch what you got.',at:'agnes',talk:'out.end',next:[{when:eve,to:'evening'},{when:look,to:'look'},{to:'boo'}]}
  },
  end:{
    evening:{memory:'It’s the law now: heroes say good evening first. You got it for them.',reward:{gold:120,xp:500}},
    look:{memory:'It’s the law now: heroes look at who it is, before they swing. You got it for them.',reward:{gold:120,xp:500}},
    boo:{memory:'It’s the law now: if a monster jumps out at you, and it’s good, you have to say so. You got it for them.',reward:{gold:120,xp:500}}
  },
  trace:'A new brass sign beside the market gate, under the old laws. evening: HEROES SAY GOOD EVENING FIRST. look: LOOK AT WHO IT IS. boo: IF IT WAS GOOD, SAY SO. Now and then a traveler stops under it, thinks, and does it.'
};
export const SCENES=[
  {id:'out.agnes',lines:[
    {who:null,text:'Forty-one monsters are walking in a circle, with signs. NOT TONIGHT. JUMP OUT YOURSELF. One just says MOM, in case she sees it.'},
    {who:'agnes',text:'Point one, we’re on strike. Point two, it’s going very badly. Nobody’s noticed. Point three, somebody HAS noticed, and they’ve hired other people to do it. FAKES.'}],
   choices:[
    {text:'What do you want?',to:'out.agnes.want'},
    {text:'Good luck!',do:{stay:true}}]},
  {id:'out.agnes.want',lines:[
    {who:'agnes',text:'Here’s the list. There’s thirty-four points. Take it up to the Bellwarden. And on the way, go and look at the market gate, and see who it is that’s taking our jobs. Don’t hit them. I want to know how good they are.'}]},
  {id:'out.moll',lines:[
    {who:null,text:'A sheet jumps out from behind a wall. It has two holes in it. One of them isn’t over an eye.'},
    {who:'moll',text:'RAAAH! …Sorry. Was that all right? I’m supposed to be a ghoul. I’ve only played queens.'}],
   choices:[
    {text:'Who hired you?',to:'out.moll.who'},
    {text:'Honestly? No.',to:'out.moll.no'}]},
  {id:'out.moll.no',lines:[{who:'moll',text:'I KNOW. I don’t know what it WANTS. Why does it jump out? What does it feel?'}],next:'out.moll.who'},
  {id:'out.moll.who',lines:[
    {who:'moll',text:'The innkeepers did. The travelers were complaining. They’d walked all the way here over the terraces, and nothing happened to them. One man asked for his money back.'},
    {who:'moll',text:'Then a real hero came through. He didn’t say a word. He just ran at me with an axe. He didn’t even look. …Is it always like that? Being one of them?'}],
   choices:[{text:'Yes. I think it is.',to:'out.moll.end'}]},
  {id:'out.moll.end',lines:[
    {who:null,text:'She takes off the sheet, and folds it up. She’s got a bruise the size of a plate.'},
    {who:'moll',text:'Tell them that I’m sorry. Tell them it’s a very difficult part.'}]},

  {id:'out.crane',lines:[
    {who:'crane',text:'Thirty-four points. “Point nine, a chair with a back. Point ten, the back should be at the back.” I can’t put all of these into law. I’ve got room for one line on the wall.'}],
   choices:[
    {text:'Then make it the right one.',to:'out.crane.one'}]},
  {id:'out.crane.one',lines:[
    {who:null,text:'She holds out the pen. She’s still got the rope in her other hand, or she’s left it where it is and hopes that you haven’t noticed.'},
    {who:'crane',text:'You’ve been on both ends of this. What do they really want?'}],
   choices:[
    {text:'“Heroes say good evening first.”',do:{pick:[S,'evening']},to:'out.crane.sign'},
    {text:'“Look at who it is, before you swing.”',do:{pick:[S,'look']},to:'out.crane.sign'},
    {text:'“If it was a good one, say so.”',do:{pick:[S,'boo']},to:'out.crane.sign'}]},
  {id:'out.crane.sign',lines:[
    {who:'crane',when:eve,text:'That’s all? It’s only manners. …I suppose that’s what makes it hard. Sign here.'},
    {who:'crane',when:look,text:'Hm. I’ve met people I should have used that on. Sign here.'},
    {who:'crane',when:{not:{any:[eve,look]}},text:'One jumped out at me when I was seven. It was behind the coal. It was magnificent. I never told it. Sign here.'}]},

  {id:'out.end',lines:[
    {who:null,text:'Agnes reads it. She takes off her very small glasses, and wipes them, and puts them on, and reads it again.'},
    {who:'agnes',when:eve,text:'“Good evening.” …Out of thirty-four, you picked Oswin’s. It was point thirty-one. He wrote it on there in pencil. He said, “It’s fine if not.”'},
    {who:'agnes',when:look,text:'“Look at who it is.” That’s not even on the list. That’s… that’s what the list is FOR.'},
    {who:'agnes',when:{not:{any:[eve,look]}},text:'“If it was a good one, say so.” Point one, I’m not crying. Point two, crabs can’t. Point three, get me a cloth.'}],
   choices:[{text:'What about the fakes?',to:'out.end.moll'}]},
  {id:'out.end.moll',lines:[
    {who:'agnes',text:'Her? I went and had a look. She’s dreadful. I’ve given her a sofa, and Doris is showing her how to stand. She’s asked us twenty questions about our mothers. Nobody’s ever asked about our mothers.'}]}
];
export const CHOICES={[S]:{answers:['evening','look','boo'],at:'out.crane.one'}};
