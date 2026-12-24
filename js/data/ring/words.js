// WHAT IS SAID IN THE BIG RING, and by whom. Adelaide Softly was a librarian for forty years. She has a lot saved up.
// Shapes: js/quests/rules.js. The hub with its choices is put together in js/ring/ring.js (it changes with every evening).
import {inside} from '../land/redmoonRooms.js';
export const PEOPLE=[{id:'adelaide',name:'Adelaide Softly',job:'Calls the names',ring:true,color:'#7a1f2e',look:{model:'heroFRobe',hair:'#c9c2ba',dye:{main:'crimson',trim:'snow',metal:'sunGold'},scale:1.1},
  voice:{pitch:232,sway:.3,pace:7.2,size:.96,breath:.3,buzz:'soft',bounce:.1},lines:[
    {id:'adelaide.a',text:'(whispering) Who would you like?'},{id:'adelaide.b',text:'(whispering) Mind the books. Volume six is holding up volume nine.'}]}];
export const DRESS={adelaide:{wear:[['bun','#c9c2ba'],['glasses','#3a2030'],['cardigan','#8a2038','#ffe2a8'],'tallyBook'],build:[.95,1.02,1.06],idle:1.1}};
export const ringPeople=()=>{const s=inside('ring','maude');return s?PEOPLE.map(p=>({...p,at:[s[0],s[1]],face:s[2]})):[];};
export const SCENES=[
  {id:'ring.first',lines:[
    {who:null,text:'It used to be a cistern. It’s dry now, and it’s full of people. On a pile of very large books stands a very small woman.'},
    {who:'adelaide',text:'(whispering) Good evening. Adelaide Softly. I was a librarian for forty years.'},
    {who:null,text:'She takes a breath. The front row puts its fingers in its ears.'},
    {who:'adelaide',text:'AND I HAVE A LOT SAVED UP!'},
    {who:'adelaide',text:'(whispering) So. I call the names, and you do the rest. Nobody loses anything in here. Teeth, now and then. We count to nine, and then somebody gives you a hand.'}],
   choices:[
    {text:'Who do they cheer for?',to:'ring.first.cheer'},
    {text:'Why is there no ten?',to:'ring.first.ten'},
    {text:'Show me the board.',do:{signal:'ringBoard'}}]},
  {id:'ring.first.cheer',lines:[
    {who:'adelaide',text:'(whispering) Whoever’s losing. It’s the only rule we never had to write down.'},
    {who:'adelaide',text:'(whispering) Look at them. Half of them are here because of you, you know. They’ll shout for you as if you were their own nephew. Until you start winning.'}],
   choices:[{text:'Show me the board.',do:{signal:'ringBoard'}},{text:'I’ll look around first.'}]},
  {id:'ring.first.ten',lines:[
    {who:'adelaide',text:'(whispering) Count the numbers on the wall, dear. One to nine. And where ten would be?'},
    {who:null,text:'Where ten would be, there’s the stair you came down.'},
    {who:'adelaide',text:'(whispering) It’s the way out. Nobody’s ever been carried up it.'}],
   choices:[{text:'Show me the board.',do:{signal:'ringBoard'}},{text:'I’ll look around first.'}]},
  {id:'ring.library',lines:[
    {who:'adelaide',text:'(whispering) It was lovely. It was so quiet that you could hear people turn a page and be sorry about it.'},
    {who:'adelaide',text:'(whispering) On my last evening a man dropped a dictionary. All of it. Everybody looked at me. And I said, “OH, WELL DONE!”'},
    {who:'adelaide',text:'(whispering) I’d never felt so well in my life.'}]},
  {id:'ring.fair',lines:[
    {who:'adelaide',text:'(whispering) Best of five. Whoever goes down picks what happens next, out of three cards. So it pays to lose the right one.'},
    {who:'adelaide',text:'(whispering) The rule’s for both of you. If the floor is wet, it’s wet for everybody.'}],
   choices:[{text:'Show me the board.',do:{signal:'ringBoard'}},{text:'Good to know.'}]},
];
export const HUB={hello:['(whispering) Back again? Good. They’ve been so polite tonight, it’s terrible.','(whispering) Who would you like?','(whispering) They’re all in. Even the goat. ESPECIALLY the goat.','(whispering) I’ve had a lozenge. Go on, pick somebody.'],
  board:'Show me the board.',how:'How does Loser’s Choice go?',library:'What was it like, in the library?',bye:'Not tonight.'};
// What she calls out. {name} the hero, {foe} the other one
export const CALLS={
  name:['{NAME}!!!'],foe:['{FOE}!!!'],go:['Nobody counts to ten!','Mind the books!','AND… QUIETLY, PLEASE. NO! LOUDLY!'],
  won:['{NAME}! STILL STANDING!','{NAME}! WELL, WOULD YOU LOOK AT THAT!'],lost:['{FOE}! And somebody get {name} a cushion!','{FOE} it is! {name}, dear, that was lovely!'],
  half:['Page two hundred! We’re HALFWAY!','OH, THIS IS A GOOD ONE!'],low:['ONE MORE LIKE THAT!','SOMEBODY’S OVERDUE!'],
  pick:['{who} went down, so {who} picks!'],rule:['{rule}!!!'],round:['Round {n}!'],
  quiet:['(whispering) Volume three, please, somebody. My feet.','(whispering) Shh. …Force of habit.']};
// Who the hero is, called out before a duel. The last one that is true gets used half of the time, else any true one. A title of his own chair always comes first
export const TITLES=[
  {text:'Who walked in off the street'},{when:{picked:['redmoon.nine','soup']},text:'Who asked about the soup'},{when:{picked:['redmoon.nine','stay']},text:'Who stayed down for the ceiling'},{when:{picked:['redmoon.nine','hand']},text:'Who held up a hand'},{when:{picked:['redmoon.nine','up']},text:'Who got up with both hands and somebody’s boot'},{when:{picked:['redmoon.nine','won']},text:'Who sat Constance down'},
  {when:{quest:['redmoon.steps','done']},text:'Who climbed all four hundred and twelve'},{when:{quest:['redmoon.lights','done']},text:'Who writes to the moon'},{when:{quest:['redmoon.moor','done']},text:'Who can stand very still'},{when:{quest:['redmoon.supper','done']},text:'Who sat down with both sides'},{when:{quest:['redmoon.justForNow','done']},text:'Who found the way out of the Checkroom'},{when:{quest:['redmoon.sayWhen','done']},text:'Who asked the moon'}];
export const NOTES={shut:'Members only. Ask Constance',down:'Down to the Big Ring',up:'Up to the Count House',board:'Read the board',chair:'Sit down in your chair',locked:n=>n===1?'Beat somebody first':`Beat ${['','one','two','three','four'][n]||n} others first`,best:'My best evening',none:'Nothing yet. The chalk is ready.',again:'Once more',other:'Who else?',enough:'That’s enough',pickYou:'You went down. You pick.',pickThem:name=>`${name} went down. ${name} picks.`};
