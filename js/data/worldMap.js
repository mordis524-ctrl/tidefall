// Cartography only. World positions are chart coordinates. Local charts use game metres.
import { DOORS, VALE_ROUTE } from './bellwakeDoors.js';
import { APPLEBELL_GREEN } from '../zones/applebellGreen.js';

export const ink = {
  deep:'#082442', sea:'#10446a', teal:'#16798a', shoal:'#53cfc1', foam:'#a9ffea',
  night:'#081931', mist:['#243e65','#42688a','#779cb2','#a1c6cc','#d6dfdc'],
  text:'#fff4cf', gold:'#ffda81', pearl:'#f3ffff', mint:'#67fff1', rose:'#ff91a0',
  path:'#ffdc93', bank:'#224f62', brook:'#41def5', beam:'#ffe19c',
  timber:'#934c3d', land:'#3b847b', grass:'#7db890', grove:'#25605a', blossom:'#ffa5ad',
  room:'#347a8e', active:'#277b79', wall:'#9dd9df', shadow:'#122444', dusk:'#afa1ff'
};
const home=APPLEBELL_GREEN.id, vale=VALE_ROUTE.id;
const isles={
  drownedKeep:{at:[25,68],size:13}, iceCaverns:{at:[21,22],size:15}, emberDepths:{at:[81,33],size:14}
};
export const world={
  extent:[0,0,100,86],
  lands:[
    {id:home,name:APPLEBELL_GREEN.name,icon:'bell',at:[70,64],size:13,color:ink.gold},
    {...VALE_ROUTE,at:[49,39],size:21,color:ink.blossom,from:home},
    ...DOORS.map(d=>({...d,...isles[d.id],color:d.light,from:vale}))
  ]
};
// ISLAND: not one of the lands yet. It is added only while a hero stands on it (js/map/atlas.js), so nobody else sees it.
export const startIsland={id:'startIsland',name:'The Island',icon:'wheel',at:[49,72],size:9,color:ink.mint};
export const style={
  town:{cell:2,sight:14,span:35,focus:42,depth:25,tile:2.95},
  vale:{cell:5,sight:30,span:82,focus:103,bridge:13,width:4.4,water:7.8,road:2.6},
  arena:{cell:2,sight:15,span:40,focus:65},
  run:{cell:2,sight:15,span:40,focus:65},
  artSize:960, brush:128, worldPin:18, mini:208, refresh:.1, maxZoom:6,
  pin:12, smallPin:9, arrow:13, smallArrow:10, margin:28, history:4,
  rooms:{fight:'sword',elite:'iceCrown',horde:'claws',treasure:'chest',boss:'skull',calm:'bell',rest:'flame',strange:'sparkle',mini:'anchor'}
};
export const valeSites={
  village:'Twicewelcome',castle:'Larkglass Castle',vault:'Echo Vault',hoard:'The Foxfire Hoard',
  villageRange:16,castleRange:20,boss:'Orison'
};
export const districts={
  orchard:'Rosewater',honey:'Honeyfields',reef:'Kite Lagoon',hollow:'Starcap Woods',crown:'The High Roost'
};
export const townKeys={
  zonePortal:['Expedition Portal','wheel',ink.mint],townWishTree:['Wish Tree','flower',ink.blossom],
  townForge:['Forge','anvil',ink.gold],townHall:['Town Hall','shield',ink.text],
  townSanctuary:['Sanctuary','wing',ink.text],townGarden:['Garden','flower',ink.blossom],
  townKitchen:['Kitchen','flame',ink.gold],townAtelier:['Atelier','drop',ink.dusk],
  townPrintshop:['Printshop','star',ink.text]
};
