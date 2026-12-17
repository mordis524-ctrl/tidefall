// Item rarities, slots, stats, name tables and named items.
export const RAR={common:{n:'Common',c:'#e6e6e6',m:1,a:0},magic:{n:'Magic',c:'#6aa8ff',m:1.3,a:1},rare:{n:'Rare',c:'#ffd84a',m:1.7,a:2},
  epic:{n:'Epic',c:'#c77dff',m:2.2,a:3},legendary:{n:'Legendary',c:'#ff9a2e',m:3,a:4},named:{n:'Named',c:'#3fe0d0',m:3,a:0}};
export const SLOTS={weapon:{n:'Weapon',i:'🗡️',w:0,names:['Cutlass','Broadsword','Sabre']},head:{n:'Helmet',i:'🪖',w:1,names:['Helm','Sallet','Barbute']},
  chest:{n:'Chest',i:'🦺',w:1.4,names:['Breastplate','Hauberk','Cuirass']},shoulders:{n:'Shoulders',i:'🎖️',w:.8,names:['Pauldrons','Spaulders']},
  hands:{n:'Gloves',i:'🧤',w:.7,names:['Gauntlets','Grips']},legs:{n:'Legs',i:'👖',w:1.1,names:['Greaves','Legplates']},feet:{n:'Boots',i:'🥾',w:.7,names:['Sabatons','Treads']}};
export const PREFIX={common:['Worn','Rusty','Plain'],magic:['Salted','Tidecaller\'s','Brined'],rare:['Coral-Forged','Stormwake','Gullwing'],epic:['Abyssal','Leviathan\'s','Moonlit'],legendary:['Drowned King\'s','Maelstrom','Starfall']};
export const STAT={dmg:{n:'Damage',f:v=>'+'+v},hp:{n:'Health',f:v=>'+'+v},crit:{n:'Crit chance',f:v=>'+'+Math.round(v*100)+'%'},ms:{n:'Move speed',f:v=>'+'+Math.round(v*100)+'%'},regen:{n:'Health regen',f:v=>'+'+v+'/s'}};
export const NAMED={lastWatch:{name:'Last Watch',rar:'named',slot:'weapon',icon:'⚔️',stats:{dmg:28,crit:.08,hp:40},flavor:'Sword of the Drowned Keep\'s night guard. It never sleeps.'}};
