// Item rarities, slots, stats, name tables and named items.
// Tiers the player sees (owner, 2026-12-18): Common, Uncommon, Rare, Legendary, then Epic on top.
// The keys stay the same so old saves and drop rates keep working:
//   magic = Uncommon; epic = a strong Rare (same name, color and frame as Rare);
//   named = Epic, the top tier for one-of-a-kind items like Last Watch (later: quest rewards with their own effects).
export const RAR={common:{n:'Common',c:'#e6e6e6',m:1,a:0},magic:{n:'Uncommon',c:'#6aa8ff',m:1.3,a:1},rare:{n:'Rare',c:'#ffd84a',m:1.7,a:2},
  epic:{n:'Rare',c:'#ffd84a',m:2.2,a:3},legendary:{n:'Legendary',c:'#ff9a2e',m:3,a:4},named:{n:'Epic',c:'#c77dff',m:3,a:0}};
export const SLOTS={weapon:{n:'Weapon',i:'🗡️',w:0,names:['Cutlass','Broadsword','Sabre','Greatsword','Warhammer','Battle Axe','Staff','Wand','Longbow','Dagger',
  'Runeblade','Claymore','Morningstar','Hand Axe','Crystal Staff','Moon Staff','Ember Wand','Shortbow','Recurve Bow','Kris','Stiletto','Owl Totem','Seed Totem']},head:{n:'Helmet',i:'🪖',w:1,names:['Helm','Sallet','Barbute','Circlet','Crown','Knight Helm']},
  chest:{n:'Chest',i:'🦺',w:1.4,names:['Breastplate','Hauberk','Cuirass','Robe','Knight Plate','Gilded Plate','Shadow Plate']},shoulders:{n:'Shoulders',i:'🎖️',w:.8,names:['Pauldrons','Spaulders','Mantle']},
  hands:{n:'Gloves',i:'🧤',w:.7,names:['Gauntlets','Grips','Wraps']},legs:{n:'Legs',i:'👖',w:1.1,names:['Greaves','Legplates']},feet:{n:'Boots',i:'🥾',w:.7,names:['Sabatons','Treads','Slippers']},
  // Jewelry and the off-hand. count = how many of that slot the hero has (ring count:2 gives a second ring slot, "Ring 2").
  ring:{n:'Ring',i:'💍',w:.5,base:'crit',count:1,names:['Band','Signet','Loop']},ear:{n:'Earring',i:'🦪',w:.5,base:'regen',count:1,names:['Stud','Pearl Drop','Hoop']},
  off:{n:'Off-hand',i:'🛡️',w:1,names:[]}};
// Knight Plate / Gilded Plate / Shadow Plate and Knight Helm change the hero's look when worn (armorFor in js/data/gear.js).
// Where each slot sits on the character sheet: L = left of the hero, R = right, B = under the feet. Order here = order on the page.
export const SHEET={L:['head','ear','shoulders','chest'],R:['hands','legs','feet','ring'],B:['weapon','off']};
// Weapons: every weapon is one- or two-handed. Names not listed in TWO_HANDED are one-handed.
export const TWO_HANDED=['Greatsword','Warhammer','Longbow','Claymore','Shortbow','Recurve Bow'];
// Weapon kinds: a weapon drop only rolls kinds the hero's class can use (weapons in js/data/classes.js).
export const WEAPON_KIND={Cutlass:'sword',Broadsword:'sword',Sabre:'sword',Greatsword:'sword',Warhammer:'mace','Battle Axe':'axe',
  Staff:'staff',Wand:'wand',Longbow:'bow',Dagger:'daggers',
  Runeblade:'sword',Claymore:'sword',Morningstar:'mace','Hand Axe':'axe','Crystal Staff':'staff','Moon Staff':'staff','Ember Wand':'wand',
  Shortbow:'bow','Recurve Bow':'bow',Kris:'daggers',Stiletto:'daggers','Owl Totem':'totemStaff','Seed Totem':'totemStaff'};
export const weaponNamesFor=kinds=>{const n=SLOTS.weapon.names.filter(x=>kinds?.includes(WEAPON_KIND[x]));return n.length?n:SLOTS.weapon.names;};
// Off-hand items. base = the main stat it rolls; which classes may hold each kind is in js/data/classes.js (offhand).
export const OFFHAND={shield:{n:'Shield',i:'🛡️',base:'hp',w:1.2,names:['Buckler','Kite Shield','Tower Shield']},
  orb:{n:'Orb',i:'🔮',base:'crit',w:1,names:['Orb','Scrying Orb']},
  skull:{n:'Skull',i:'💀',base:'dmg',w:.5,names:['Skull','Grinning Skull']},
  tome:{n:'Tome',i:'📖',base:'regen',w:1,names:['Tome','Codex','Grimoire']}};
// THE HANDS SETTINGS: tune the trade-offs here.
//  twoHandDamage: two-handed weapons roll this much more weapon damage than one-handed ones.
//  offHandWeapon: a weapon held in the off-hand (dual wield) gives this share of its stats.
//  titanGrip: with Titan's Grip and a two-handed weapon in each hand, both weapons give this share of their stats.
export const HANDS={twoHandDamage:1.6,offHandWeapon:.5,titanGrip:.8};
// Powers a hero can have: dualWield (a one-handed weapon in the off-hand), titanGrip (two-handed weapons in one hand each).
// Classes and class paths grant them in classes.js / classPaths.js; an item grants one with powers:['dualWield'];
// a pet grants one with a row here, for example pip:['dualWield'] (only while that pet is out).
export const PET_POWERS={};
export const POWER_NAMES={dualWield:'Dual Wield',titanGrip:"Titan's Grip"};
export const PREFIX={common:['Worn','Rusty','Plain'],magic:['Salted','Tidecaller\'s','Brined'],rare:['Coral-Forged','Stormwake','Gullwing'],epic:['Abyssal','Leviathan\'s','Moonlit'],legendary:['Drowned King\'s','Maelstrom','Starfall']};
export const STAT={dmg:{n:'Damage',f:v=>'+'+v},hp:{n:'Health',f:v=>'+'+v},crit:{n:'Crit chance',f:v=>'+'+Math.round(v*100)+'%'},ms:{n:'Move speed',f:v=>'+'+Math.round(v*100)+'%'},regen:{n:'Health regen',f:v=>'+'+v+'/s'}};
export const NAMED={lastWatch:{name:'Last Watch',rar:'named',slot:'weapon',icon:'⚔️',stats:{dmg:28,crit:.08,hp:40},flavor:'Sword of the Drowned Keep\'s night guard. It never sleeps.'}};
