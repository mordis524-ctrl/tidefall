// THE BLACKSMITH AND THE GAMBLER: prices, deeds and who stands where. Rules: js/smith/smithRules.js. Screens: js/smith/shopUi.js.
// Everything stays on a test link (switch `shops`) until the story says when each of them arrives.
export const SMITH={
  scrap:{common:1,magic:3,rare:8,epic:10,legendary:25},            // what breaking a weapon gives
  raise:{common:1,magic:2,rare:4,epic:4,legendary:8},gold:6,       // scrap per level, and gold per level times that level's share
  hold:.9                                                          // seconds to hold the button before an orange breaks
};
// WAKING AN ORANGE: he tells you what it wants. One small deed, done with the weapon in your hand, never a price. facts = what a won boss
// fight looked like: {boss, died, drinks, dodged, sinceUltimate, pet}. An awake power is stronger (AWAKE).
export const AWAKE={damage:1.4,wait:.65};
export const DEEDS={
  lastWatch:{ask:'It wants a night without a fall. Beat a boss and never go down on the way.',done:f=>!f.died,better:'The first hit you take every 5 seconds is halved.'},
  bellringer:{ask:'It wants the last word. Beat a boss within five seconds of your ultimate.',done:f=>f.sinceUltimate<=5,better:'The second ring hits for 224%.'},
  cometwick:{ask:'It likes things the hard way. Beat a boss without a drop of potion.',done:f=>!f.drinks,better:'The comet hits for 252%.'},
  winkBetween:{ask:'It wants to be missed. Dodge through three attacks in one run, then beat the boss.',done:f=>f.dodged>=3,better:'The strike after a dodge does 154% more.'},
  looseEnd:{ask:'It wants to see something let go. Beat a boss within five seconds of your ultimate.',done:f=>f.sinceUltimate<=5,better:'What hurts one of them hurts the others for 56%.'},
  nineLamps:{ask:'It wants to stay lit. Beat a boss and never go down on the way.',done:f=>!f.died,better:'The nine lamps hit for 98% each.'},
  justForNow:{ask:'It wants to be looked after. Beat a boss without a drop of potion.',done:f=>!f.drinks,better:'What falls hits for 308%, and it happens more often.'},
  sayWhen:{ask:'It wants to be asked nicely. Dodge through three attacks in one run, then beat the boss.',done:f=>f.dodged>=3,better:'Each splinter hits for 49%.'},
  pocketParade:{ask:'It wants company. Beat a boss with a pet at your side.',done:f=>!!f.pet,better:'The parade comes more often and hits for 42%.'}
};
export const FOLK=[
  {id:'smith',name:'The Blacksmith',at:[6.6,1.2],face:-1.2,look:{model:'heroMRobe',hair:'#5b3526',dye:{main:'bark',trim:'sunflower',metal:'sunGold'},weapon:'warhammer'},scale:1.1,
    hello:['Lay it on the anvil. Let’s see what it has been through.','Good weapon, tired edge. We can fix one of those.','I break them, I raise them, I wake them. In that order, usually.']},
  {id:'gambler',name:'Merry Copperluck',at:[-4.9,3.5],face:1.1,look:{model:'heroF',hair:'#d8582a',dye:{main:'violet',trim:'sunflower',metal:'sunGold'},weapon:null},scale:1.06,
    hello:['Three cards, all face down, all honest. Pick the one that looks back at you.','I never cheat. I don’t have to.','You brought Sigils. I brought surprises.']}
];
