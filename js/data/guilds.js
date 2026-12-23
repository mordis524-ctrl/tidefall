// GUILDS: name, colors, crest and ranks. Rules: js/quests/guilds.js. The page: js/quests/guildPage.js. Crests: js/quests/crests.js.
// THE NAMES AND LINES ARE STAND-INS until the writer picks the real ones. An id is never renamed once a hero can have it in a save.
//   members = what a group of them is called ("Only for ...")     colors: [bright, middle, deep]
//   ranks: need = guild quests finished                           exclusive = guilds that can't be joined together with this one
export const GUILDS={
  fighters:{name:'The Fighters',members:'the Fighters',line:'Stand in front. Somebody has to.',colors:['#ffe2a8','#d9803a','#7a2f1c'],crest:'fighters',
    ranks:[{name:'New shield',need:0},{name:'Steady hand',need:2},{name:'Front line',need:4},{name:'Champion',need:6}],exclusive:[]},
  thieves:{name:'The Thieves',members:'the Thieves',line:'We only take what nobody is looking at.',colors:['#d9f7c6','#5aa86a','#1d4f42'],crest:'thieves',
    ranks:[{name:'Quiet feet',need:0},{name:'Quick fingers',need:2},{name:'Shadow',need:4},{name:'Nobody at all',need:6}],exclusive:[]},
  mages:{name:'The Mages',members:'the Mages',line:'Ask better questions. Stand further back.',colors:['#e6dcff','#8b74e0','#3a2a86'],crest:'mages',
    ranks:[{name:'Candle holder',need:0},{name:'Reader',need:2},{name:'Spellwright',need:4},{name:'Archmage',need:6}],exclusive:[]},
  dark:{name:'The Quiet Ones',members:'the Quiet Ones',line:'Some doors only open after dark.',colors:['#ffc9d6','#b23a62','#3f0f33'],crest:'dark',
    ranks:[{name:'Unnamed',need:0},{name:'Listener',need:2},{name:'Closed door',need:4},{name:'Last word',need:6}],exclusive:['keepers']},
  monsters:{name:'The Monsters',members:'the Monsters',line:'They have a club. They have snacks. They have rules.',colors:['#d2fff0','#3fae9d','#155060'],crest:'monsters',
    ranks:[{name:'Guest',need:0},{name:'Honorary fang',need:2},{name:'Hatchling',need:4},{name:'Big beast',need:6}],exclusive:[]},
  keepers:{name:'The Keepers',members:'the Keepers',line:'A light stays lit because somebody stays up.',colors:['#fff6cf','#f0b445','#8a4a14'],crest:'keepers',
    ranks:[{name:'Wick',need:0},{name:'Lamp bearer',need:2},{name:'Warden',need:4},{name:'Keeper',need:6}],exclusive:['dark']}
};
export const GUILD_ORDER=['fighters','thieves','mages','monsters','keepers','dark'];
