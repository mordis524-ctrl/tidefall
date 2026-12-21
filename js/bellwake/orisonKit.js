import {den} from '../zones/bellwake.js';

// Registered only for ?play&zone=bellwake. No editor, codex or menu entries elsewhere.
export const whale={name:'Orison, the Bellwhale',hp:1420,hpW:0,spd:[1.6,1.6],dmg:15,dmgW:0,
  reach:2.8,atkCd:1.8,xp:440,size:2.8,boss:true,kbMul:0,bossText:{rise:'Orison descends'}};
export const song={
  name:whale.name,arena:{x:den[0],z:den[1],radius:15},phases:{at:[.68,.34]},
  colors:{deep:'#23305e',back:'#295295',ridge:'#349fab',fin:'#63eee2',belly:'#ffe5ac',
    coral:'#f36169',metal:'#e69935',trim:'#ffde77',eye:'#fffbbc',pupil:'#281947',
    danger:'#ff264b',edge:'#ff985e',safe:'#58ffe0',pearl:'#fffacf',echo:'#c198ff'},
  pause:[1.42,1.14,.93],aid:{health:.075,warning:.085},freeHits:{seconds:3.6,damageTaken:1.55},
  Q:{name:'Split Current',windup:1.12,spread:.47,width:1.65,length:18,damage:19},
  W:{name:'Hollow Chime',windup:1.36,inner:3.35,outer:9.25,damage:24},
  E:{name:'Comet Rain',windup:1.24,count:[2,3,4],radius:2.05,interval:.46,damage:14},
  R:{name:'Hush of Heaven',windup:3.05,offset:5.6,safe:2.65,damage:42},
  order:[['Q','W','E'],['E','W','Q','E','R'],['Q','E','W','Q','R']]
};
