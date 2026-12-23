// PASSERSBY: people who are only out for the evening. No quests, no clues, nothing about what you did. Two lines each, by turns.
// Same shapes as redmoon.js, which puts all lists together. To add one: a place, a look, a voice, and two lines that are good on their own.
import {AT} from '../quests/redmoon/places.js';
const by=(p,x,z)=>[p[0]+x,p[1]+z];
const one=(id,name,job,at,face,model,hair,main,trim,scale,prop,[pitch,sway,pace,buzz],a,b)=>({id,name,job,at,face,look:{model,hair,dye:{main,trim,metal:'slate'},scale,prop},
  voice:{pitch,sway,pace,size:scale>1?1.04:.82,breath:.16,buzz,bounce:.08},lines:[{id:id+'.a',text:a},{id:id+'.b',text:b}]});
export const PASSERSBY=[
  // Harbor Row
  one('lars','Lars','Fishing, more or less',by(AT.bumpDoor,7,3),3,'heroM','#d8d2c8','royal','bark',1.16,'fishingRod',[108,.08,4.8,'round'],
    'I don’t use a hook. If they want to come up, they can come up.','One came up last week. We looked at each other. I think that was enough for both of us.'),
  one('cyril','Cyril Ames','Umbrellas',by(AT.berth,3.4,1.6),.2,'heroM','#3a2a20','ink','violet',1.14,'umbrella',[170,.16,7.2,'reed'],
    'It hasn’t rained in weeks. I’ve never felt so alone.','An umbrella’s also a cane, a roof for two, and something to leave at a friend’s house so that you have to go back.'),
  // the lower steps and the market
  one('hettie','Hettie Bloom','Resting',by(AT.tideLine,4.6,-2.6),.6,'heroF','#e8e4dc','rose','snow',1,'basket',[214,.14,6.2,'reed'],
    'I live up there, and I shop down there. Whoever thought of that has never carried potatoes.','Go ahead, I’m only resting. I’ve been only resting since lunch.'),
  one('dot','Dot','Seven, with chalk',by(AT.marketSquare,4,3),2.4,'heroF','#c98a4a','sunflower','teal',.76,'chalk',[330,.26,8.4,'soft'],
    'That’s you. I haven’t done the face yet. What’s it going to be?','The yellow ran out, so now it’s night.'),
  one('emil','Emil Sutter','Barber',by(AT.marketSquare,-14,2.4),.8,'heroM','#2a2630','snow','crimson',1.12,'scissors',[160,.2,8,'round'],
    'Everybody says, “Just a little off.” Nobody’s ever told me which little.','I cut my own hair. You can see which hand I hold the mirror with.'),
  one('ivo','Ivo','Mail',by(AT.thrupps,-4,3),1.2,'heroMRobe','#8a5a34','teal','sunflower',1.14,'mailbag',[182,.18,8.2,'soft'],
    'I’ve got one here for “the man with the nice voice.” Say something. …No. Sorry.','It’s half bills and half cousins. You can tell from the weight. Cousins are heavier.'),
  // Upper Row
  one('walt','Walt Himmel','Carrying a door',by(AT.lowerSteps,-3.4,4),.4,'heroM','#6d4a2e','moss','bark',1.24,'door',[118,.12,6.4,'round'],
    'Could you get the door for me? …Thanks. No, it isn’t attached to anything yet.','I put it down for a minute, and somebody knocked. I said, “Come in.” What else can you say?'),
  one('tomas','Tomas Reyes','Has a baby',by(AT.greenDoor,5,3),.2,'heroM','#1f1a18','slate','rose',1.18,'baby',[130,.06,5,'soft'],
    'She’s asleep. Could you walk more quietly? No, more quietly than that. Could you stop wearing boots?','I’ve been up and down this street since midnight. If you put it all in a row, I’m in another country.'),
  one('wilma','Wilma Stroud','Learning the trumpet',by(AT.hugoBed,-2.6,3),.3,'heroF','#b0502e','ember','sunflower',1.04,'trumpet',[236,.24,8.6,'reed'],
    'That was a C. …It was very near a C.','For my birthday, my neighbors gave me a map. They’d marked all the nice places that are far away.'),
  one('odell','Odell','On vacation',by(AT.bakery,4,3.4),-.5,'heroM','#c9a26a','sunflower','royal',1.2,'suitcase',[146,.18,7,'round'],
    'Is it me, or does this street go up in both directions?','I came for a week. That was six years ago. Somebody told me about a little beach, and I’m not leaving till I’ve found it.'),
  // the Hanging Gardens
  one('prudence','Prudence Ott','Walking the dog',by(AT.gardenWalk,-4,2),1.4,'heroF','#8f8a84','crimson','ink',1.1,'leash',[198,.12,6.8,'reed'],
    'He’s around here somewhere. That’s the trouble with a very long leash.','Sit! …Not you. Well, if you’d like to.'),
  one('gustav','Gustav Lind','Feeds the birds',by(AT.fountain,4,4),-.8,'heroM','#f0ece4','bark','moss',1.06,'breadBag',[124,.14,5.4,'reed'],
    'That one’s called Captain. That one’s called Captain, too. They don’t get along.','I ran out of bread an hour ago. They haven’t noticed. Don’t say it out loud.'),
  // Bell Court
  one('fern','Fern Abbot','Cleans windows',by(AT.gate,-6,-3),.5,'heroF','#5c4632','teal','snow',1.12,'bucket',[208,.16,7.4,'round'],
    'I know what everybody here is having for dinner. It’s nearly always the same thing. I find it very comforting.','You’ve got a smudge there. No, the other side. …Oh. No, that’s just you. Sorry.'),
  one('maud','Maud Pelling','Forgot something',by(AT.gate,7,-5),-.6,'heroF','#d8d2c8','violet','snow',1.02,'handbag',[190,.12,6,'soft'],
    'I can’t think what I came out for. I’ll know when I’m back home. It always waits for me there.','If you see a woman who looks just like me, that’s my sister. Tell her I’m not speaking to her. And ask how her hip is.'),
  // outside the city
  one('burl','Burl Haskin','Sells a pumpkin',by(AT.eastFarm,-5,3),-.4,'heroM','#8a5a34','ember','bark',1.24,'pumpkin',[104,.1,5.2,'round'],
    'It’s the one pumpkin. I had two for sale, but then I got to know the other one.','You can pat it.')
];
