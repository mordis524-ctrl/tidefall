// One entry per enemy type. Change a value here and every copy of that enemy changes.
export const ENEMIES={
  sailor:{name:'Drowned Sailor',hp:40,hpW:8,spd:[2.8,3.8],dmg:6,dmgW:1.5,reach:1.25,atkCd:1.2,xp:12,size:1},
  archer:{name:'Drowned Archer',hp:30,hpW:6,spd:[2.4,3],dmg:10,dmgW:2,range:8.5,atkCd:2.4,xp:18,size:1,ranged:true,
    // LOOK: tint can be a color or look overrides on the model (js/fx/enemyGlow.js): ghostly violet archers, apart from the teal sailors
    tint:{recolor:[{from:'#635b5c',to:'#7c6cc8',range:.24}],glow:{color:'#b9a0ff',strength:.5,pulse:.5,lo:.7,hi:.9,rim:.35},sparkles:{count:6,color:'#d8c8ff',size:.14,spread:.28}}},
  captain:{name:'The Drowned Captain',hp:1500,hpW:0,spd:[2.3,2.3],dmg:16,dmgW:0,reach:2.8,atkCd:1.6,xp:400,size:2,boss:true,kbMul:0,model:'captain'},
  // Ice Caverns boss: a Meshy troll with an ice mace (js/iceMace.js). rig:'troll' = custom animation (js/trollMotion.js).
  // bossText = the lines the fight shows; crew = what the boss calls in when hurt.
  iceTroll:{name:'The Frost Troll',hp:1800,hpW:0,spd:[2.1,2.1],dmg:18,dmgW:0,reach:3.3,atkCd:1.8,xp:450,size:2.4,boss:true,kbMul:0,model:'iceTroll',rig:'troll',
    bossText:{rise:'The Frost Troll rises!',crew:'The cold answers its roar!',final:'The ice cracks!',tide:'Frost wave incoming! Dodge (Space) through the waves'},crew:['sailor','archer']},
  // Ember Depths boss. STAND-IN look: the troll tinted molten with a magma mace, until the owner's Meshy fire boss arrives.
  emberTyrant:{name:'The Forge Tyrant',hp:2000,hpW:0,spd:[2.2,2.2],dmg:18,dmgW:0,reach:3.2,atkCd:1.8,xp:500,size:2.4,boss:true,kbMul:0,model:'iceTroll',tint:'#c95a3c',rig:'troll',
    mace:{ice:'#ffc46b',deep:'#d9480f',haft:'#3b2a2a',glow:[2.6,1,.2]}},
  // Ice Caverns enemies (owner's Meshy models). idleSpeed: their idle is a slowed walk (no Idle clip).
  frostTitan:{name:'Frost Titan',hp:170,hpW:26,spd:[1.5,1.9],dmg:16,dmgW:3,reach:2.3,atkCd:2,xp:42,size:1.9,kbMul:.3,model:'frostTitan',rig:'clips',idleSpeed:.25},
  frostColossus:{name:'Frostshard Colossus',hp:230,hpW:34,spd:[1.6,2],dmg:22,dmgW:4,reach:2.5,atkCd:2.4,xp:58,size:2.1,kbMul:.2,model:'frostColossus',rig:'clips',idleSpeed:.25},
  // rig:'clips' = plays the model's own Idle / Running / Attack clips (js/enemyMotion.js).
  skeleton:{name:'Rattling Skeleton',hp:32,hpW:7,spd:[3.2,4.2],dmg:7,dmgW:1.6,reach:1.3,atkCd:1.1,xp:14,size:1,model:'skeleton',rig:'clips'},
  crab:{name:'Crimson Crab',hp:130,hpW:24,spd:[1.4,1.8],dmg:14,dmgW:2.5,reach:1.9,atkCd:1.8,xp:32,size:1.5,frontArmor:.5,kbMul:.3}};
