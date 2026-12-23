// LOSER'S CHOICE: whoever goes down picks the rule of the next round, out of three cards. Every rule holds for both sides, and everybody can see it.
//   text = what the card says      sign = what hangs over the ring while it holds      mod = what changes (js/ring/rules.js reads these; anything left out stays as it is)
//     pace (both walk this fast) · hurt (both hit this hard) · potions:false · roll:false · one (each has only the first ability or move they use)
//     ring (meters) · wet · dark · lemons (seconds between two) · rope (meters) · swap (seconds) · backward
//   who: which opponents like to pick it (they pick by character, not to be clever)
export const RULES=[
  {id:'dry',name:'No Potions',text:'Bottles stay corked. Both corners.',sign:'No potions',mod:{potions:false},who:['peg','bollard'],art:'bottle'},
  {id:'one',name:'One Trick',text:'You may use one ability. The first one you use is the one you’ve got. Same for them.',sign:'One trick each',mod:{one:true},who:['bollard','goat'],art:'one'},
  {id:'small',name:'Small Ring',text:'The chalk moves in. Outside of it, the floor bites. It bites everybody.',sign:'Stay inside the chalk',mod:{ring:5.4},who:['bollard','pinn'],art:'ring'},
  {id:'wet',name:'Somebody Mopped',text:'The floor is wet. Nobody stops where they wanted to stop.',sign:'Wet floor',mod:{wet:true},who:['quick','nobody'],art:'drop'},
  {id:'twice',name:'Twice as Hard',text:'Every blow counts double. In both directions.',sign:'Everything hits twice as hard',mod:{hurt:2},who:['peg','nobody'],art:'fist'},
  {id:'back',name:'Backward',text:'You both start with nothing. Every blow you land fills you up. First one full wins.',sign:'Backward: hit to fill up',mod:{backward:true,potions:false},who:['quick','ashgrove'],art:'back'},
  {id:'dark',name:'Lights Out',text:'The lamps go out. You can see them. They can see you. That’s it.',sign:'Lights out',mod:{dark:true},who:['ashgrove','nobody'],art:'lamp'},
  {id:'slow',name:'Sunday',text:'Nobody’s in a hurry. Everybody walks.',sign:'It’s Sunday',mod:{pace:.55},who:['ashgrove','pinn'],art:'slipper'},
  {id:'feet',name:'Feet on the Floor',text:'No rolling, no jumping. They have to warn you longer.',sign:'Feet on the floor',mod:{roll:false,warn:1.4},who:['peg','quick'],art:'foot'},
  {id:'lemon',name:'Lemons',text:'The crowd is allowed to throw lemons. They aren’t good at it, so watch your head. So will they.',sign:'Mind the lemons',mod:{lemons:.85},who:['goat','peg'],art:'lemon'},
  {id:'rope',name:'Tied Together',text:'One red rope, both ends taken. Nobody gets farther away than it reaches.',sign:'Tied together',mod:{rope:4.6},who:['bollard','pinn'],art:'rope'},
  {id:'swap',name:'Fair Trade',text:'Every ten seconds the gong rings, and you two trade health.',sign:'The gong trades your health',mod:{swap:10},who:['nobody','quick'],art:'swap'},
];
export const RULE=Object.fromEntries(RULES.map(r=>[r.id,r]));
export const PLAIN={pace:1,hurt:1,potions:true,roll:true,one:false,ring:9,wet:false,dark:false,lemons:0,rope:0,swap:0,backward:false,warn:1};
export const modOf=id=>({...PLAIN,...(RULE[id]?.mod||{})});
// Three cards for the loser: never one that was played already this evening, and never three of a kind of trouble
export const deal=(played,roll=Math.random,n=3)=>{const left=RULES.map(r=>r.id).filter(id=>!played.includes(id)),out=[];while(out.length<n&&left.length)out.push(left.splice(Math.floor(roll()*left.length),1)[0]);return out;};
// What an opponent takes out of the three: one they like, if it's there
export const theirPick=(cards,who,roll=Math.random)=>cards.find(id=>RULE[id].who.includes(who))||cards[Math.floor(roll()*cards.length)];
export const ROUNDS=3;                          // first to three
export const SHORT=.4;                          // how much of their health somebody has in one round of Loser's Choice, next to a whole duel
export const HARDER=2.3;                         // and how much harder a blow lands on the hero in one: both bars are short
export const LEMON={hero:.045,foe:.035,r:1.15,warn:1.0},EDGE={hero:.05,foe:.03};     // shares of health: a lemon, and a second outside the chalk
