// GUILDS: name, colors, crest and ranks. Rules: js/quests/guilds.js. The page: js/quests/guildPage.js. Crests: js/quests/crests.js.
// Names, ranks and what each guild is about: docs/design/redmoon-stories.md. An id is never renamed once a hero can have it in a save.
//   members = what a group of them is called ("Only for ...")     colors: [bright, middle, deep]
//   ranks: need = guild stories finished (the joining one counts)  exclusive = guilds that can't be joined together with this one
export const GUILDS={
  fighters:{name:'The Ninth Count',members:'the Count',line:'You’re not beaten at nine.',colors:['#ffe2a8','#d9803a','#7a2f1c'],crest:'fighters',
    ranks:[{name:'Down Once',need:0},{name:'Up Twice',need:2},{name:'Corner',need:4},{name:'Bell',need:6}],exclusive:[]},
  thieves:{name:'The Unmissed',members:'the Unmissed',line:'You’d have noticed. Wouldn’t you?',colors:['#d9f7c6','#5aa86a','#1d4f42'],crest:'thieves',
    ranks:[{name:'Loose Button',need:0},{name:'Draft',need:2},{name:'Empty Hook',need:4},{name:'Who?',need:6}],exclusive:[]},
  mages:{name:'The Evening Class',members:'the Class',line:'Class isn’t over.',colors:['#e6dcff','#8b74e0','#3a2a86'],crest:'mages',
    ranks:[{name:'Late',need:0},{name:'Seated',need:2},{name:'Excused',need:4},{name:'Substitute',need:6}],exclusive:[]},
  monsters:{name:'Things That Go Bump, Local 13',members:'Local 13',line:'An injury to one is a Tuesday.',colors:['#d2fff0','#3fae9d','#155060'],crest:'monsters',
    ranks:[{name:'Other',need:0},{name:'Extra Chair',need:2},{name:'Night Shift',need:4},{name:'Point One',need:6}],exclusive:[]},
  keepers:{name:'Good as New',members:'the Menders',line:'There’s still some use in that.',colors:['#fff6cf','#f0b445','#8a4a14'],crest:'keepers',
    ranks:[{name:'Glue',need:0},{name:'Clamp',need:2},{name:'Stitch',need:4},{name:'Steady',need:6}],exclusive:['dark']},
  dark:{name:'The Kindly Dark',members:'the Dark',line:'It’s all right. You can stop now.',colors:['#ffc9d6','#b23a62','#3f0f33'],crest:'dark',
    ranks:[{name:'Dim',need:0},{name:'Low',need:2},{name:'Ember',need:4},{name:'Good Night',need:6}],exclusive:['keepers']}
};
export const GUILD_ORDER=['fighters','thieves','mages','monsters','keepers','dark'];
