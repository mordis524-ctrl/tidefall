// FACTIONS: who feuds with whom, and what your standing is called. Rules: js/quests/rules.js (changeRep). The bars: js/quests/feud.js.
// Names, lines and what each side is about: docs/design/redmoon-stories.md. An id is never renamed once a hero can have it in a save.
//   rival = the other side of the two-sided bar, feud = the share of every change the rival feels the other way around
//   colors: [bright, middle, deep], crest = a drawing in js/quests/crests.js
export const FACTIONS={
  holdon:{name:'The Grip',line:'Somebody has to have a grip.',colors:['#ffd3a8','#c8443c','#6a1630'],crest:'grip',rival:'letgo',feud:.5},
  letgo: {name:'The Slack',line:'You can put it down now.',colors:['#fff7c2','#e3b52c','#6b6a1f'],crest:'slack',rival:'holdon',feud:.5}
};
// Pairs in the order the page shows them (left side first).
export const FEUDS=[['holdon','letgo']];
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
