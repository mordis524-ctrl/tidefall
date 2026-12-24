// WORLD BOSSES of Bellwake: one entry each, every number tunable. Brain: js/boss/valeGiants.js.
// hp, dmg, xp = level 1 values (js/scaling.js raises them to `level`, fixed whatever the hero's level is).
// moves: played in turn. shape 'circle' (r) or 'ring' (inner..r, safe in the middle); at 'self' or 'hero'; wind = seconds
// of warning; hit = share of dmg; count + gap = repeats, each on the hero's new spot; dive = he goes under and comes up there.
// GIANTS (switch `giantBlows` in js/data/newLooks.js): what comes out of the ground or the sky with a move. look = its id in js/data/animations.js,
// size = more settings for it, shake = how hard the camera jumps when it lands, hum = a low tremble before that, after = seconds the look stays
// after the blow, sound = [when it starts, when it lands, seconds the second one starts early (its own boom comes late)].
// warn = the color of the warning. The hit is always r (and inner), never more.
// fury = the second phase from half health: its own move list, shorter pauses.
export const giants=[
  {id:'brasscap',name:'Brasscap the Burrower',look:'brasscap',base:'basaltBrute',color:'#ffbf58',at:[-62,-7],
    warn:'brassTelegraph',level:26,hp:7300,dmg:50,xp:760,size:2.7,scale:1.85,stone:'ember',rank:3,pace:2.6,pause:1.5,
    moves:[
      {name:'Groundbreak',shape:'circle',at:'self',r:4.6,wind:1.3,hit:1,reach:5,
        look:'brassSpikes',after:1.75,shake:.62,hum:.05,sound:['','spikesUp']},
      {name:'Burrow',shape:'circle',at:'hero',r:3.5,wind:1.45,hit:1.2,dive:true,
        look:'brassBreakout',after:1.9,shake:.72,hum:.11,sound:['digDown','digOut']}],
    fury:{pause:.85,line:'Brasscap’s shell glows white-hot!',moves:[
      {name:'Burrow',shape:'circle',at:'hero',r:3.5,wind:1.15,hit:1.2,dive:true,
        look:'brassBreakout',after:1.9,shake:.72,hum:.11,sound:['digDown','digOut']},
      {name:'Aftershock',shape:'ring',at:'self',inner:3.4,r:9,wind:1.35,hit:1,
        look:'brassPlates',after:1.75,shake:.78,hum:.07,sound:['','platesUp']},
      {name:'Groundbreak',shape:'circle',at:'self',r:5.4,wind:1.1,hit:1.1,reach:6,
        look:'brassSpikes',after:1.75,shake:.62,hum:.05,sound:['','spikesUp']}]}},
  {id:'mistralune',name:'Mistralune',look:'mistralune',base:'frostColossus',color:'#cc98ff',at:[41,45],
    warn:'moonTelegraph',level:38,hp:9500,dmg:56,xp:1150,size:3,scale:1.71,stone:'storm',rank:4,pace:2.9,pause:1.35,
    moves:[
      {name:'Starfall',shape:'circle',at:'hero',r:3.7,wind:1.1,hit:1,
        look:'moonStar',size:{size:1.6},after:1.8,shake:.75,sound:['starCall','starEnd',.5]},
      {name:'Moon halo',shape:'ring',at:'self',inner:3.2,r:9,wind:1.4,hit:1.1,
        look:'moonHalo',after:1.35,shake:.5,sound:['haloCall','bloomOpen']}],
    fury:{pause:.8,line:'Mistralune calls down the whole sky!',moves:[
      {name:'Falling stars',shape:'circle',at:'hero',r:3.3,wind:1,hit:.9,count:4,gap:.5,
        look:'moonStar',size:{size:1.2,stand:.3,lit:.26,puff:.6},after:.95,shake:.38,sound:['','starHit']},
      {name:'Moon halo',shape:'ring',at:'self',inner:3.2,r:10,wind:1.2,hit:1.1,
        look:'moonHalo',after:1.35,shake:.5,sound:['haloCall','bloomOpen']},
      {name:'Starfall',shape:'circle',at:'hero',r:4.4,wind:1.1,hit:1.2,
        look:'moonStar',size:{size:1.95},after:1.8,shake:.85,sound:['starCall','starEnd',.5]}]}}
];
export const giantRules={
  notice:16,wake:8,          // warns at 16 m, fights when the hero comes within 8 m (or hits it)
  grace:1.6,                 // seconds between the warning and its first move
  leash:27,                  // metres from its home before it gives up and walks back
  dig:{dive:.34,from:.46,to:.86},   // GIANTS: his dive, as shares of the warning: he is in the ground, sets off, is under the hero
  mend:.12,                  // share of its health it regains per second on the walk home
  marker:5.5,                // the memorial stands this far south of its patrol centre
  // first win: everything sure. Rematches (from the memorial, as often as you like): a chance.
  first:{gold:[420,560],potions:3,stones:2,weapon:{rare:.45,epic:.45,legendary:.1},soul:1},
  again:{gold:[155,215],potions:2,stones:1,weapon:{rare:.22,epic:.07,legendary:.01},soul:.1}
};
export const patrol=(spec,t)=>[spec.at[0]+7*Math.sin(t*.22),spec.at[1]+5*Math.cos(t*.22)];
