// FACTIONS: who feuds with whom, and what your standing is called. Rules: js/quests/rules.js (changeRep). The bars: js/quests/guildPage.js.
// THE NAMES ARE STAND-INS until the writer picks the real ones. An id is never renamed once a hero can have it in a save.
//   rival = the other side of the two-sided bar, feud = the share of every change the rival feels the other way around
//   colors: [bright, middle, deep], crest = a drawing in js/quests/crests.js
export const FACTIONS={
  letgo:   {name:'The Open Hands',line:'What the sea gave back should be set free.',colors:['#bff8ff','#46b9d6','#125a82'],crest:'openHand',rival:'holdon',feud:.5},
  holdon:  {name:'The Closed Fists',line:'What the sea gave back belongs to whoever caught it.',colors:['#ffd2a6','#e2683f','#7c1d2f'],crest:'fist',rival:'letgo',feud:.5}
};
// Pairs in the order the page shows them (left side first).
export const FEUDS=[['letgo','holdon']];
// The name of a standing, from -100 to 100. A standing starts at `from`.
export const STANDINGS=[
  {from:-100,name:'Hated'},
  {from:-60,name:'Unwelcome'},
  {from:-20,name:'Frowned at'},
  {from:-5,name:'A stranger'},
  {from:10,name:'A friendly face'},
  {from:35,name:'A friend'},
  {from:70,name:'One of us'}
];
