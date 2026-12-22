// WORLD BOSSES of Bellwake: one entry each, every number tunable. Brain: js/boss/valeGiants.js.
// hp, dmg, xp = level 1 values (js/scaling.js raises them to `level`, fixed whatever the hero's level is).
// moves: played in turn. shape 'circle' (r) or 'ring' (inner..r, safe in the middle); at 'self' or 'hero'; wind = seconds
// of warning; hit = share of dmg; count + gap = repeats, each on the hero's new spot; dive = he goes under and comes up there.
// fury = the second phase from half health: its own move list, shorter pauses.
export const giants=[
  {id:'brasscap',name:'Brasscap the Burrower',look:'brasscap',base:'basaltBrute',color:'#ffbf58',at:[-62,-7],
    level:26,hp:7300,dmg:50,xp:760,size:2.7,scale:1.85,stone:'ember',rank:3,pace:2.6,pause:1.5,
    moves:[
      {name:'Groundbreak',shape:'circle',at:'self',r:4.6,wind:1.3,hit:1,reach:5},
      {name:'Burrow',shape:'circle',at:'hero',r:3.5,wind:1.45,hit:1.2,dive:true}],
    fury:{pause:.85,line:'Brasscap’s shell glows white-hot!',moves:[
      {name:'Burrow',shape:'circle',at:'hero',r:3.5,wind:1.15,hit:1.2,dive:true},
      {name:'Aftershock',shape:'ring',at:'self',inner:3.4,r:9,wind:1.35,hit:1},
      {name:'Groundbreak',shape:'circle',at:'self',r:5.4,wind:1.1,hit:1.1,reach:6}]}},
  {id:'mistralune',name:'Mistralune',look:'mistralune',base:'frostColossus',color:'#cc98ff',at:[41,45],
    level:38,hp:9500,dmg:56,xp:1150,size:3,scale:1.71,stone:'storm',rank:4,pace:2.9,pause:1.35,
    moves:[
      {name:'Starfall',shape:'circle',at:'hero',r:3.7,wind:1.1,hit:1},
      {name:'Moon halo',shape:'ring',at:'self',inner:3.2,r:9,wind:1.4,hit:1.1}],
    fury:{pause:.8,line:'Mistralune calls down the whole sky!',moves:[
      {name:'Falling stars',shape:'circle',at:'hero',r:3.3,wind:1,hit:.9,count:4,gap:.5},
      {name:'Moon halo',shape:'ring',at:'self',inner:3.2,r:10,wind:1.2,hit:1.1},
      {name:'Starfall',shape:'circle',at:'hero',r:4.4,wind:1.1,hit:1.2}]}}
];
export const giantRules={
  notice:16,wake:8,          // warns at 16 m, fights when the hero comes within 8 m (or hits it)
  grace:1.6,                 // seconds between the warning and its first move
  leash:27,                  // metres from its home before it gives up and walks back
  mend:.12,                  // share of its health it regains per second on the walk home
  marker:5.5,                // the memorial stands this far south of its patrol centre
  // first win: everything sure. Rematches (from the memorial, as often as you like): a chance.
  first:{gold:[420,560],potions:3,stones:2,weapon:{rare:.45,epic:.45,legendary:.1},soul:1},
  again:{gold:[155,215],potions:2,stones:1,weapon:{rare:.22,epic:.07,legendary:.01},soul:.1}
};
export const patrol=(spec,t)=>[spec.at[0]+7*Math.sin(t*.22),spec.at[1]+5*Math.cos(t*.22)];
