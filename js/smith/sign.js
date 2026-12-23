// THE SIGN OF A SHOP, one for the whole game: a round shining sea blue sign with the trade on it = something new for you here.
// Over the heads in town: townFolk.js. Over the stalls of a land: js/quests/lights.js.   shopSign(g, SIGNS.smith) paints it around 0,0, 260 wide.
import {paintPiece} from '../fx/paintAtlas.js';

// trade -> [painted piece (js/fx/paintAtlas.js, or `awning` below), dark color, bright color]
export const SIGNS={smith:['hammer',[120,52,20],[255,176,64]],gambler:['dice',[176,96,60],[255,226,170]],stones:['gem',[20,92,110],[190,255,240]],wares:['awning']};
// a market stall: striped awning over a counter
function awning(g){
  const roof=new Path2D('M-52 -44H52L64 -4H-64Z'),post=new Path2D('M-50 -6V52M50 -6V52'),bench=new Path2D('M-62 22H62V46H-62Z'),hem=new Path2D();
  for(let i=0;i<4;i++){hem.moveTo(-64+i*32,-6);hem.arc(-48+i*32,-6,16,Math.PI,0,true);}
  g.lineJoin=g.lineCap='round';g.strokeStyle='#06142b';g.lineWidth=20;g.stroke(post);g.lineWidth=13;for(const p of [roof,hem,bench])g.stroke(p);
  g.strokeStyle='#ffcf7e';g.lineWidth=9;g.stroke(post);let f=g.createLinearGradient(0,20,0,48);f.addColorStop(0,'#ffe2a0');f.addColorStop(1,'#c9752a');g.fillStyle=f;g.fill(bench);
  g.fillStyle='#fff4dc';g.fill(roof);g.fill(hem);g.save();const all=new Path2D();all.addPath(roof);all.addPath(hem);g.clip(all);g.fillStyle='#ff6a4d';for(const i of [0,2]){g.beginPath();g.moveTo(-52+i*26,-46);g.lineTo(-26+i*26,-46);g.lineTo(-32+i*32,-4);g.lineTo(-32+i*32,14);g.lineTo(-64+i*32,14);g.lineTo(-64+i*32,-4);g.fill();}
  g.fillStyle='#ffffff55';g.fillRect(-60,-44,120,9);g.restore();
}
export function shopSign(g,[what,low,high]){
  let f=g.createRadialGradient(0,0,70,0,0,130);f.addColorStop(0,'#6fd8ff');f.addColorStop(.35,'#4ab8ff99');f.addColorStop(1,'#4ab8ff00');g.fillStyle=f;g.fillRect(-130,-130,260,260);
  f=g.createRadialGradient(-24,-38,8,0,0,100);f.addColorStop(0,'#5fdcff');f.addColorStop(.55,'#1a83e6');f.addColorStop(1,'#0b3b96');for(const [r,k] of [[98,'#06142b'],[91,'#e9f9ff'],[82,f]]){g.beginPath();g.arc(0,0,r,0,7);g.fillStyle=k;g.fill();}
  what==='awning'?awning(g):paintPiece(g,what,low,high,-74,-74,148);
}
