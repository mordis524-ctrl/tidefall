// A trail starts on an existing road, bends through the control point and ends at the arch.
// Stone ramps run from the buried courses to the sunlit crown.
export const VALE_ROUTE={id:'bellwake',name:'Bellwake Vale',icon:'flower',
  line:'Follow the paths to dungeon doors. Light each lamp to unlock a shortcut.'};
export const DOORS=[
  {id:'drownedKeep',name:'Drowned Keep',icon:'anchor',line:'Storm-worn ruins and the Drowned Captain.',open:true, // open to everyone from the town portal, lamp or no lamp
    at:[19,74],trail:[25,98,17,91],style:'tide',
    stone:['#192d50','#285773','#428995','#80c1b4','#c5f6d4'],light:'#36ffe2',accent:'#ff8057'},
  {id:'iceCaverns',name:'Ice Caverns',icon:'snowflake',line:'Frozen passages lit by ancient crystals.',
    at:[-67,-62],trail:[-71,-51,-67,-54],style:'frost',
    stone:['#242053','#38419b','#527fd9','#88d7ff','#ebffff'],light:'#7aeaff',accent:'#cb89ff'},
  {id:'emberDepths',name:'Ember Depths',icon:'flame',line:'An obsidian foundry above rivers of fire.',
    at:[75,7],trail:[86,42,72,29],style:'forge',
    stone:['#301b42','#502748','#81394a','#bc5641','#ffa955'],light:'#ff7727',accent:'#ffda54'}
];
export const lit=(hero,id)=>hero?.doorLights?.[id]===true;
// Can this hero travel there from town? (its lamp is lit, or the dungeon is open to all)
export const reachable=(hero,id)=>lit(hero,id)||DOORS.some(d=>d.id===id&&d.open);
