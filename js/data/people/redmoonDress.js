// WHAT THE PEOPLE OF THE REDMOON COAST WEAR AND HOLD, so that no two of them look the same from the game camera.
//   wear: pieces from js/land/dress.js. A piece can carry its own colors: ['cap', '#a33'].
//   build: [height, width, head size] next to an ordinary grown-up of that body          idle: how fast they breathe and shift (1 = normal)
//   poses: [{when, pose, y}]  the first that fits: 'sit' (y = height of the seat), 'floor', 'kneel', 'lie', else they stand
//   model: another body than the people files name (theirs was a stand-in)
//   bodies: people whose `look.model` is a stand-in, or who need a body made in code
// SIZE: the people files were written next to Bellwake's big villagers; this brings a grown-up to the hero's own height.
import {SEAT} from './seats.js';
export const SIZE=.84;
const q=(id,s)=>({quest:[id,s]});
export const DRESS={
  wendell:  {wear:[['strawHat','#8d8a6c','#4c5a66'],['beard','#d9dcdd'],'fishingRod'],build:[1,1.12,1.02],idle:.6},
  fishman:  {wear:[['cap','#23606b'],['apron','#dfe8e6'],['moustache','#2b211c'],'fishBasket'],build:[1,1.22,1],idle:1.1},
  bastian:  {wear:[['knitCap','#39465a'],['beard','#8c7a68'],'netOnShoulder'],build:[.99,1.02,1],idle:.55,poses:[{pose:'sit',y:SEAT.crate}],seat:'crate'},
  livia:    {wear:[['headscarf','#d9a827']],build:[1,.98,1]},
  doris:    {wear:[['cardigan','#d98fa6','#fff1e0'],['bun','#cfc9d8'],['glasses','#3c2a55']],build:[.96,1,1.04],idle:.8},
  agnes:    {wear:['crabGlasses'],build:[1.02,1.02,1]},
  oswin:    {wear:[],poses:[{when:q('redmoon.thirdFromTheLeft','knee'),pose:'kneel'}]},
  linnet:   {wear:[['cap','#a8452a'],'ladderOnBack','lampPole'],build:[.96,.94,1.12],idle:1.35},
  bet:      {model:'heroFRobe',wear:[['strawHat','#d9b35c','#4f7a2c'],'lemonBasket'],build:[1,1.04,1]},
  tansy:    {wear:[['shawl','#7a4a68'],['bun','#b9b2a8'],'buttonTray'],build:[.98,1,1],idle:.8},
  thole:    {wear:[['sash','#a3202c'],'halberd'],build:[1,1.06,1],idle:.7},
  quill:    {wear:[['scarf','#d9a827'],['badge','#f2d64a']],build:[1,.95,1.02],idle:1.25},
  corvin:   {wear:[['glasses','#2a2622'],['bowTie','#7a2f3c'],'keyRing'],build:[1.02,.92,1]},
  ambrose:  {wear:[['topHat','#2a3f8a','#e0a530'],['beard','#efeae0'],'tallyBook'],build:[.97,1.06,1.03],poses:[{when:{not:q('redmoon.halfStep','done')},pose:'sit',y:SEAT.step}],seat:null},
  ansel:    {model:'heroM',wear:[['strawHat','#b98a4a','#6e3b2a'],'cane'],build:[1,1.02,1],poses:[{pose:'sit',y:SEAT.wall}],seat:'wall'},
  hector:   {wear:[['moustache','#efece4'],['bowTie','#f3efe6'],['sash','#d9b35c'],'duelSword'],build:[1.02,1.08,1]},
  pym:      {wear:[['glasses','#d9c27a'],['beard','#d9d3c6'],['scarf','#c8d6ec'],'teapot'],build:[.98,1.02,1]},
  crane:    {wear:[['circlet','#e0a530'],['shawl','#5a1626'],'bellStaff'],build:[1.02,1,1],idle:.55},
  hazel:    {wear:[['apron','#f0e0c4'],['headscarf','#c75a8c'],'lampBoat'],build:[1,1,1]},
  marl:     {model:'heroF',wear:[['headscarf','#8b8f98'],['apron','#6e5442'],'hammer'],build:[.96,1.16,.96],idle:.75},
  josiah:   {wear:[['sash','#a3202c']]},
  dill:     {wear:[['bun','#dcd8d2'],['glasses','#2f2740'],['scarf','#8b74e0'],'chalkAndSlate'],build:[1,.95,1],idle:.6},
  otto:     {wear:[['scarf','#d9a827'],['cap','#2a4fb8']],build:[1,1.02,1.2],idle:1.4},
  merry:    {model:'heroM',wear:[['tricorn','#7a1f2e','#e0a530'],['scarf','#e0a530'],'dice'],build:[1,1,1],idle:1.3},
  constance:{model:'heroF',wear:[['bun','#8a5a3a'],['apron','#f3e9d8'],'ladle'],build:[1.02,1.34,.92],idle:.8,poses:[{when:q('redmoon.stayDown','winner'),pose:'floor'}]},
  lull:     {wear:[['hood','#241d2b'],['shawl','#2e2436'],'candleSnuffer'],build:[1,.95,1],idle:.45,poses:[{when:{not:q('redmoon.seventeenQuest','bench')},pose:'sit',y:SEAT.bench}],seat:'bench'},
  basil:    {wear:[['cap','#6b7a52'],['glasses','#5a4a38'],'geranium'],build:[.97,1.02,1]},
  mina:     {wear:[['bun','#d8d2c8'],['shawl','#a3202c'],['glasses','#3a2a20'],'openBook'],build:[.98,1,1],idle:.7},
  pim:      {model:'heroM',wear:[['goggles','#c98a3a'],['apron','#7a5634'],'gluePot'],build:[1,.95,1.04],idle:1.4},
  seventeen:{body:'brassMan',idle:.5},
  wat:      {wear:[['beard','#6d4a2e'],'axe'],build:[1,1.2,.97]},
  gil:      {wear:[['moustache','#6d4a2e'],['cap','#4f7a2c'],'axe'],build:[1.02,1.12,.97],idle:1.15},
  grandpa:  {wear:[['beard','#f0ece4'],['knitCap','#a3202c'],'blankets'],build:[.96,1,1],idle:.4,poses:[{pose:'lie',y:.62}],seat:'handcart'},
  nello:    {wear:[['cap','#1f6f74'],'broom'],build:[.98,1,1]},
  filomena: {wear:[['bun','#cfc8be'],['apron','#f4f0ea'],'sheets'],build:[1,.96,1],idle:.65},
  ines:     {wear:[['bun','#6a5444'],['glasses','#3a2e28'],'openBook'],build:[1,.98,1]},
  wren:     {wear:[['headscarf','#d2601e']],build:[1,.96,1.12],idle:1.35},
  rowan:    {wear:[['strawHat','#c9a35c','#4f7a2c'],['beard','#f2eee6'],'cane'],build:[.96,1.02,1.02],idle:.6},
  ida:      {wear:[['headscarf','#7c8f5a'],['shawl','#8a6a4a'],['apron','#e9e0cc'],'bucket'],build:[.86,1.08,1.12],idle:.7},
  tobb:     {body:'giantAtWindow'},
  ewan:     {wear:[['strawHat','#8c7a55','#5e3b22'],['beard','#d8d2c6'],'crook'],build:[1,1.04,1],beside:'sheepInHats',poses:[{pose:'sit',y:SEAT.stool}],seat:'stool'},
  shepherd: {body:'shepherdOfNoSheep'}
};
