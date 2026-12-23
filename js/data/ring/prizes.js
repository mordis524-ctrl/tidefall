// WHAT ONE CAN WIN IN THE BIG RING: looks, songs, a chair of one's own with a title on it. Never power, and only a handful of gold, once per opponent.
//   needs {beat: how many of the seven · all: true · losers: how many evenings of Loser's Choice · one: 'id'}
export const GOLD=25;                             // the first time somebody is beaten, and never again
export const CHAIR=[
  {needs:{beat:1},name:'A stool on the first row',line:'It’s got your name on it. In chalk, but it’s got your name on it.'},
  {needs:{beat:4},name:'A chair, with a back',line:'Somebody has carved your name into it. Nobody will say who.'},
  {needs:{all:true},name:'The good armchair',line:'It’s where the Ninth Count used to sit. He’d want somebody to have it who gets up again.'}];
export const DYES=[
  {id:'cornerRed',needs:{beat:3},line:'Corner Red, for your wardrobe. It doesn’t show the stains. It IS the stains.'},
  {id:'ringChalk',needs:{losers:1},line:'Ring Chalk, for your wardrobe. It rubs off on people.'},
  {id:'lowTide',needs:{all:true},line:'Low Tide, for your wardrobe. Nobody wore it before you.'}];
// THE BAND KNOWS FOUR SONGS. bpm = eighths per minute · m = melody, b = bass, one number per eighth, in half steps (x = nothing) · every bar has `bar` eighths
const x=null;
export const SONGS=[
  {id:'nineAndUp',name:'Nine, and Up',needs:{},line:'The one everybody can stamp to.',bpm:300,bar:4,m:[0,x,3,5, 7,x,5,3, 0,x,3,0, -2,x,x,x, 0,x,3,5, 7,x,10,7, 5,3,2,3, 0,x,x,x],b:[-12,x,-5,x, -12,x,-5,x, -14,x,-7,x, -14,x,-7,x, -12,x,-5,x, -9,x,-2,x, -10,x,-5,x, -12,x,-12,x]},
  {id:'soup',name:'The Soup Is Ready',needs:{beat:2},line:'Peg hums it. Then everybody has to.',bpm:330,bar:6,m:[7,x,7,9,x,7, 4,x,4,5,x,4, 2,x,2,4,x,2, 0,x,x,x,x,x, 7,x,7,9,x,7, 12,x,11,9,x,7, 5,x,9,7,x,2, 0,x,x,x,x,x],b:[-12,x,x,-5,x,x, -12,x,x,-5,x,x, -10,x,x,-5,x,x, -12,x,x,-12,x,x, -12,x,x,-5,x,x, -8,x,x,-3,x,x, -7,x,x,-5,x,x, -12,x,x,-12,x,x]},
  {id:'whoever',name:'Whoever’s Losing',needs:{losers:1},line:'You sing it for the other one.',bpm:260,bar:4,m:[3,x,2,0, 3,x,5,x, 7,x,5,3, 2,x,x,x, 3,x,2,0, 7,x,8,x, 7,5,3,2, 0,x,x,x],b:[-12,x,-5,x, -9,x,-4,x, -9,x,-2,x, -5,x,-5,x, -12,x,-5,x, -4,x,-9,x, -7,x,-5,x, -12,x,-12,x]},
  {id:'nobodysWaltz',name:'Nobody’s Waltz',needs:{one:'nobody'},line:'It came up with the tide, too.',bpm:240,bar:3,m:[12,x,10, 7,x,5, 7,x,x, 3,x,5, 7,x,3, 2,x,0, 2,x,x, x,x,x, 12,x,10, 7,x,5, 8,x,7, 5,x,3, 2,x,-1, 0,x,x, 0,x,x, x,x,x],b:[-12,x,x, -5,x,x, -9,x,x, -5,x,x, -9,x,x, -5,x,x, -5,x,x, -5,x,x, -12,x,x, -5,x,x, -4,x,x, -7,x,x, -5,x,x, -12,x,x, -12,x,x, -12,x,x]},
];
export const has=(r,needs={})=>{const beat=Object.keys(r?.beat||{});return (!needs.beat||beat.length>=needs.beat)&&(!needs.all||beat.length>=7)&&(!needs.losers||(r?.losers||0)>=needs.losers)&&(!needs.one||beat.includes(needs.one));};
