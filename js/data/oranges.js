// THE POWERS OF THE ORANGE WEAPONS. One each, always the same. Words and models: NAMED in js/data/items.js. Rules: js/items/markCombat.js
// (Last Watch's neverSleeps is older and lives in js/stones/stoneCombat.js). Damage is a share of the hero's own damage.
export const POWERS={
  secondBell:{after:.9,radius:6,damage:1.6,stagger:1.1},
  slowComet:{every:4,seconds:1.7,reach:11,radius:2.2,damage:1.8},
  decoyWink:{damage:1.1,seconds:1.6,reach:7},
  parade:{wait:7,count:6,gap:.22,damage:.3},
  // the Redmoon Coast
  tied:{wait:6,seconds:4,reach:6,more:2,share:.4,damage:.4},
  nineLamps:{full:9,reach:12,gap:.07,damage:.7},
  putAway:{wait:8,seconds:1.5,radius:2.4,damage:2.2},
  sayWhen:{most:8,damage:.35,gap:.05,reach:18}
};
// Weapons that only one land has. Each world boss there has its own: chance per win, certain by that many wins without one.
// A story or a dungeon may simply hand one over: landOrange('redmoon', 'justForNow').
export const LAND_ORANGES={redmoon:{longlegs:'nineLamps',vinegar:'looseEnd',shepherd:'sayWhen',onHold:'justForNow'}},LAND_RULE={chance:.04,sure:25}/* the same as in dungeons: these bosses can be fought again right away */;
// WHO DROPS WHAT. pool = the weapon colors besides the first card; oranges = his own. chance = per win; sure = certain by that many wins
// without one. Room for later: `own` = the boss's own weapon, certain by the 100th win; `luck` = the one very rare thing, never certain.
export const ORANGE_RULE={chance:.04,sure:25,ownSure:100};
export const BOSS_TABLES={
  captain:{oranges:['lastWatch','bellringer'],own:null,luck:null},
  tollkeeper:{oranges:['lastWatch','bellringer'],own:null,luck:null},
  iceTroll:{oranges:['winkBetween'],own:null,luck:null},
  hush:{oranges:['winkBetween'],own:null,luck:null},
  emberTyrant:{oranges:['cometwick'],own:null,luck:null},
  unfinished:{oranges:['cometwick'],own:null,luck:null},
  vesperlock:{oranges:['winkBetween','cometwick','bellringer'],own:null,luck:null},
  orren:{oranges:['lastWatch','cometwick','winkBetween','bellringer','pocketParade'],own:null,luck:null},   // THE GUARDIAN
  glimmergut:{oranges:['pocketParade'],own:null,luck:null},
  lighthouseCrab:{oranges:['lastWatch','winkBetween'],own:null,luck:null}
};
// Colors of a boss weapon. Bosses never drop white ones. Kills and a run without dying move weight up, never the number of cards.
export const BOSS_COLORS={magic:.52,rare:.34,epic:.14};
export const BETTER={perKill:.0022,flawless:.06,most:.18};
