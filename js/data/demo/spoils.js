// DEMO: what the camps of the Vale carried off from Hattie's supper table. The first time a camp falls you get its thing back, and in the end it stands on
// the long table in Applebell Green. Key = the camp's number (js/zones/bellwake.js); at = where it stands on the table (js/demo/spoils.js draws it).
export const SPOILS={
  1:{id:'gravy',name:'The gravy boat',line:'It still has gravy in it. Hot gravy. Nobody can explain that.',at:[-4.5,.3]},
  2:{id:'candles',name:'The good candlesticks',line:'One of them was being used as a club.',at:[-5.35,0]},
  3:{id:'salt',name:'The salt',line:'A sailor had been licking it. He says he was homesick.',at:[-2.7,.3]},
  4:{id:'pie',name:'A plum pie',line:'One slice is gone, and nobody looks guilty.',at:[-.9,.3]},
  5:{id:'napkins',name:'Forty napkins',line:'Folded into forty little hats. They were wearing them.',at:[.9,.3]},
  6:{id:'teapot',name:'The teapot',line:'Somebody had moved in. There’s a tiny rug in it.',at:[2.7,.3]},
  7:{id:'cheese',name:'A whole cheese',line:'It took four of them to carry it. They named it Gerald.',at:[4.5,.3]},
  10:{id:'flowers',name:'The flowers from the table',line:'They put them in water. They put everything in water.',at:[5.35,0]}
};
export const ALL_SPOILS=Object.values(SPOILS);
