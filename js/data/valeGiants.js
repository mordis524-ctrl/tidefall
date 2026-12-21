export const giants=[
  {name:'Brasscap the Burrower',base:'basaltBrute',color:'#ffbf58',at:[-62,-7],
    level:26,hp:1050,dmg:35,xp:255,size:2.7,scale:1.85,stone:'ember',rank:3,
    radius:4.6,pace:2.25,wind:1.32,warning:'Groundbreak · Leave the circle'},
  {name:'Mistralune',base:'frostColossus',color:'#cc98ff',at:[41,45],
    level:38,hp:1350,dmg:39,xp:380,size:3,scale:1.71,stone:'storm',rank:4,
    radius:3.7,pace:2.65,wind:1.05,warning:'Starfall · Move off the mark',target:true}
];
export const patrol=(spec,t)=>[spec.at[0]+7*Math.sin(t*.22),spec.at[1]+5*Math.cos(t*.22)];
