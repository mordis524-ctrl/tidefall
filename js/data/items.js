// Item rarities, the weapon slot, weapon stats, name tables and named weapons.
// Tiers the player sees (owner, 2026-12-18): Common, Uncommon, Rare, Legendary, then Epic on top.
// The keys stay the same so old saves and drop rates keep working:
//   magic = Uncommon; epic = a strong Rare (same name, color and frame as Rare);
//   named = Epic, the top tier for one-of-a-kind items like Last Watch (later: quest rewards with their own effects).
// STONES redesign (2026-12-19): the only gear is ONE weapon with Tidestone sockets. No armor, rings, earrings or off-hand loot.
// A weapon's base gives damage and attack speed only; everything else comes from Tidestones (js/data/tidestones.js).
export const RAR={common:{n:'Common',c:'#e6e6e6',m:1,a:0},magic:{n:'Uncommon',c:'#6aa8ff',m:1.1,a:1},rare:{n:'Rare',c:'#ffd84a',m:1.2,a:2},
  epic:{n:'Rare',c:'#ffd84a',m:1.2,a:3},legendary:{n:'Legendary',c:'#ff9a2e',m:1.35,a:4},named:{n:'Epic',c:'#c77dff',m:1.5,a:0}};
// How far apart the colors used to be. Only the one-time change of old weapons reads this (js/stones/migrate.js).
export const OLD_M={common:1,magic:1.3,rare:1.7,epic:2.2,legendary:3,named:3};
// Sockets by rarity key (REDESIGN: Common 1, Magic 2, Rare 3, Epic 3, Legendary 4). Named weapons set their own (NAMED.sockets).
export const SOCKETS={common:1,magic:2,rare:3,epic:3,legendary:4,named:3};
export const SLOTS={weapon:{n:'Weapon',i:'sword',names:['Cutlass','Broadsword','Sabre','Greatsword','Warhammer','Battle Axe','Staff','Wand','Longbow','Dagger',
  'Runeblade','Claymore','Morningstar','Hand Axe','Crystal Staff','Moon Staff','Ember Wand','Shortbow','Recurve Bow','Kris','Stiletto','Owl Totem','Seed Totem']}};
// Old gear slots (before the Tidestones redesign). Only the one-time save conversion reads this (js/stones/migrate.js).
export const OLD_SLOTS=['head','chest','shoulders','hands','legs','feet','ring','ear','off'];
// Weapons: every weapon is one- or two-handed. Names not listed in TWO_HANDED are one-handed.
export const TWO_HANDED=['Greatsword','Warhammer','Longbow','Claymore','Shortbow','Recurve Bow','Riftbound','Second Pulse','Walking Kiln','Moon Antler','Unpaid Toll','Stolen Morning','Honey Stinger','Drillhead'];   // the giant swords count as two-handed (the owner, Dec 25: "big weapons should be two-handed anyways")
// Weapon kinds: a weapon drop only rolls kinds the hero's class can use (weapons in js/data/classes.js).
export const WEAPON_KIND={Cutlass:'sword',Broadsword:'sword',Sabre:'sword',Greatsword:'sword',Warhammer:'mace','Battle Axe':'axe',
  Staff:'staff',Wand:'wand',Longbow:'bow',Dagger:'daggers',
  Runeblade:'sword',Claymore:'sword',Morningstar:'mace','Hand Axe':'axe','Crystal Staff':'staff','Moon Staff':'staff','Ember Wand':'wand',
  Shortbow:'bow','Recurve Bow':'bow',Kris:'daggers',Stiletto:'daggers','Owl Totem':'totemStaff','Seed Totem':'totemStaff'};
export const weaponNamesFor=kinds=>{const n=SLOTS.weapon.names.filter(x=>kinds?.includes(WEAPON_KIND[x]));return n.length?n:SLOTS.weapon.names;};
// WEAPON NUMBERS: tune drops here.
//  damage: base = (base + perLevel*level) * rarity m, two-handed weapons x twoHand.
//  speed: attack speed by weapon kind (+ faster, - slower), two-handed adds twoHand, rarity adds byRarity.
//  Attack speed shortens the basic attack's interval: interval / (1 + speed).
export const WEAPON={damage:{base:4,perLevel:1.5,twoHand:1.6},
  speed:{sword:0,mace:-.05,axe:-.03,staff:0,wand:.08,bow:0,daggers:.12,totemStaff:0,twoHand:-.1,
    byRarity:{common:0,magic:.02,rare:.04,epic:.06,legendary:.08,named:0}}};
export const PREFIX={common:['Worn','Rusty','Plain'],magic:['Salted','Tidecaller\'s','Brined'],rare:['Coral-Forged','Stormwake','Gullwing'],epic:['Abyssal','Leviathan\'s','Moonlit'],legendary:['Drowned King\'s','Maelstrom','Starfall']};
const signed=v=>(v<0?'−':'+')+Math.round(Math.abs(v)*100)+'%';
export const STAT={dmg:{n:'Damage',f:v=>'+'+v},as:{n:'Attack speed',f:signed},hp:{n:'Health',f:v=>'+'+v},def:{n:'Defense',f:v=>Math.round(v*100)+'%'},
  crit:{n:'Crit chance',f:v=>'+'+Math.round(v*100)+'%'},ms:{n:'Move speed',f:v=>'+'+Math.round(v*100)+'%'},regen:{n:'Health regen',f:v=>'+'+v+'/s'},
  cdr:{n:'Cooldown speed',f:v=>'+'+Math.round(v*100)+'%'},gold:{n:'Gold found',f:v=>'+'+Math.round(v*100)+'%'},heal:{n:'Healing received',f:v=>'+'+Math.round(v*100)+'%'}};
// THE ORANGES (owner, Dec 22): one-of-a-kind weapons with their own look and one power that never changes, plus two random Tidemarks.
// Damage follows the level they drop at, like any weapon. as = extra attack speed on top of its kind. Powers: js/data/oranges.js
// (neverSleeps: js/stones/stoneCombat.js). Which boss drops which: BOSS_TABLES in js/data/oranges.js.
const orange=o=>({rar:'legendary',slot:'weapon',icon:'sword',hands:1,sockets:4,...o});
export const NAMED={
  lastWatch:orange({name:'Last Watch',kind:'sword',as:.05,power:'neverSleeps',powerName:'Never Sleeps',powerText:'The first hit you take every 8 seconds is halved.',
    flavor:'Sword of the Drowned Keep\'s night guard. It never sleeps.'}),
  bellringer:orange({name:'Bellringer',kind:'mace',as:0,power:'secondBell',powerName:'Second Bell',powerText:'A moment after your ultimate the hammer rings by itself: 160% damage all around you, and ordinary enemies stagger.',
    flavor:'Hammer of Applebell Green\'s midnight watch. It rings when courage is near.'}),
  cometwick:orange({name:'Cometwick',kind:'wand',as:.02,power:'slowComet',powerName:'The Scenic Route',powerText:'Every fourth ability lights a slow little comet. It circles you, then dives at an enemy for 180% damage.',
    flavor:'Wand of the wandering comet. It takes the scenic route through trouble.'}),
  winkBetween:orange({name:'The Wink Between',kind:'daggers',as:.03,power:'decoyWink',powerName:'Already Behind You',powerText:'Your first strike after a dodge does 110% more and leaves a wink of light. Ordinary enemies chase it.',
    flavor:'Dagger of the last laugh. It is already behind you.'}),
  pocketParade:orange({name:'Pocket Parade',kind:'totemStaff',as:0,power:'parade',powerName:'Pocket Parade',powerText:'Now and then a blow from your pet or your helpers starts a tiny parade. It marches around the enemy and hits six times for 30%.',
    flavor:'Horn of the wandering helpers. It always saves room for one more.'}),
  // THE REDMOON COAST (land = only there, js/data/oranges.js LAND_ORANGES). kind 'any': it comes in the shape the hero fights with.
  looseEnd:orange({name:'Loose End',land:'redmoon',kind:'any',as:.04,power:'tied',powerName:'Tied Together',powerText:'Now and then a strike ties two more enemies to the one you hit. What hurts one of them hurts the others for 40%.',
    flavor:'It was part of a very important knot. It’s much happier now.'}),
  nineLamps:orange({name:'Nine Lamps',land:'redmoon',kind:'any',as:.03,power:'nineLamps',powerName:'One More Light',powerText:'Every ability and every kill lights a small lamp around you. The ninth one sends them all out, for 70% damage each.',
    flavor:'They hate losing. They’re very good at waiting.'}),
  justForNow:orange({name:'Just for Now',land:'redmoon',kind:'any',as:0,power:'putAway',powerName:'Checked In',powerText:'Now and then a strike puts an ordinary enemy away for a moment. Then it falls from above for 220% to everyone below. On a boss, a trunk falls.',
    flavor:'ITEM: ONE WEAPON. SLIGHTLY DAMP. It was never picked up, so it picked you.'}),
  sayWhen:orange({name:'Say When',land:'redmoon',kind:'any',as:.05,power:'sayWhen',powerName:'Say When',powerText:'Your strikes leave a red splinter hanging in the air. Dodge, and all of them let go at once for 35% each. It holds eight.',
    flavor:'Nobody had said the word in a hundred years. It turns out it’s a good word.'})};
