// DEMO: sounds of the things to find in Bellwake Vale, made in code like all the others: demoSfx('name').
import {soundTable} from './giantSounds.js';
const hz=(n,base=523)=>base*2**(n/12);
const table=({tone,noise,boom,crack,vary})=>({
  // the one sound of "you found something": a harp that climbs and a warm chord under it
  found(){[0,4,7,11,14,19].forEach((n,i)=>{tone({type:'triangle',f:hz(n),dur:1.1,a:.006,peak:.10,delay:i*.075});tone({f:hz(n+12),dur:.8,a:.006,peak:.03,delay:i*.075});});for(const n of [-12,-5,2])tone({type:'triangle',f:hz(n),dur:2.2,a:.25,peak:.055,delay:.3});},
  knock(){for(const d of [0,.17,.34]){tone({type:'triangle',f:vary(250,.05),f2:150,dur:.11,peak:.32,delay:d});noise({dur:.035,peak:.26,f:1100,q:3,delay:d});}},
  tumble(){[0,.09,.21,.27,.4,.58,.63,.9].forEach((d,i)=>{noise({dur:.06,peak:.20-.01*i,f:vary(900,.5),q:2.5,delay:d});tone({type:'triangle',f:vary(300-i*14,.3),f2:110,dur:.12,peak:.16,delay:d});});boom(90,50,.3,.4,.3);[1.05,1.16,1.24,1.3,1.35].forEach((d,i)=>tone({type:'triangle',f:1700+i*60,dur:.07,peak:.05,delay:d}));},
  lampOff(){noise({dur:.07,peak:.18,f:2400,q:3});tone({f:700,f2:300,dur:.1,peak:.08});},
  lampOn(){noise({dur:.05,peak:.14,f:3000,q:3});tone({f:420,f2:760,dur:.12,peak:.08});},
  paper(){noise({long:true,dur:.5,a:.2,peak:.16,f:3200,f2:5200,q:1.2});noise({dur:.12,peak:.10,f:2200,q:2,delay:.42});},
  meow(){tone({type:'sawtooth',f:560,f2:880,dur:.22,a:.06,peak:.045});tone({type:'triangle',f:560,f2:880,dur:.22,a:.06,peak:.12});tone({type:'triangle',f:880,f2:470,dur:.42,a:.03,peak:.12,delay:.19});tone({type:'sawtooth',f:880,f2:470,dur:.4,a:.03,peak:.035,delay:.19});},
  mrr(){for(let i=0;i<7;i++)tone({type:'triangle',f:vary(430+i*22,.02),dur:.05,a:.01,peak:.09,delay:i*.035});},
  purr(){for(let i=0;i<18;i++)noise({dur:.045,a:.012,peak:.055,type:'lowpass',f:vary(210,.1),q:2,delay:i*.052});},
  snap(){tone({f:300,f2:1200,dur:.16,peak:.16});[1175,1568,2349].forEach((f,i)=>tone({type:'triangle',f,dur:.6,peak:.06,delay:.1+i*.05}));},
  peep(){tone({f:vary(1500,.08),f2:2100,dur:.09,a:.01,peak:.12});tone({f:2050,f2:1650,dur:.08,a:.01,peak:.08,delay:.09});},
  eep(){tone({f:2100,f2:2900,dur:.10,a:.006,peak:.13});},
  tip(){tone({type:'triangle',f:vary(820,.12),f2:600,dur:.05,peak:.08});noise({dur:.02,peak:.05,f:2600,q:3});},
  bonk(){tone({type:'triangle',f:520,f2:240,dur:.13,peak:.25});noise({dur:.03,peak:.14,f:1700,q:2});},
  gasp(){for(let i=0;i<7;i++){const f=vary(900,.35);tone({type:'triangle',f,f2:f*1.5,dur:.18,a:.05,peak:.035,delay:i*.03});}noise({dur:.25,a:.1,peak:.08,f:1800,f2:3200});},
  hurray(){for(let j=0;j<4;j++)for(let i=0;i<6;i++){const f=vary(980,.4);tone({type:'triangle',f,f2:f*1.3,dur:.22,a:.05,peak:.022,delay:j*.28+i*.03});}noise({long:true,dur:1.4,a:.2,peak:.08,f:2300,f2:3400,q:.7});[0,4,7,12].forEach((n,i)=>tone({type:'sawtooth',f:hz(n),dur:i===3?.7:.12,a:.01,peak:.05,delay:.1+i*.12}));},
  hop(){tone({f:380,f2:900,dur:.14,a:.01,peak:.16});},
  scatter(){for(let i=0;i<16;i++)noise({dur:.03,peak:.09,f:vary(2600,.4),q:4,delay:i*.028});},
  kiss(){tone({f:900,f2:1700,dur:.07,a:.02,peak:.16});noise({dur:.05,peak:.10,f:2600,q:3,delay:.05});[1047,1319,1568].forEach((f,i)=>tone({type:'triangle',f,dur:.7,peak:.05,delay:.15+i*.07}));},
  cheers(){for(let i=0;i<12;i++){const f=vary(1300,.4);tone({type:'triangle',f,f2:f*1.4,dur:.2,a:.05,peak:.02,delay:.2+i*.07});}},
  // the crabs' wedding march: n = which eighth, fast = the party, wrong = how often they had to begin again (one player never found back)
  tune([n,fast,wrong]){const M=[[0,4,7,4,5,9,7,null],[5,9,12,9,7,4,0,null],[2,5,9,5,7,11,14,null],[12,11,9,7,5,2,0,null]],m=M[Math.floor(n/8)%4][n%8];if(n%2===0)tone({type:'triangle',f:hz([0,5,7,0][Math.floor(n/8)%4]-(n%4?5:12)),dur:.16,a:.006,peak:.07});if(m==null)return;tone({type:'triangle',f:hz(m+(wrong&&n%8===4?1:0)),dur:fast?.18:.26,a:.01,peak:.085});tone({type:'square',f:hz(m+12),dur:.1,a:.01,peak:.010});if(fast&&n%2)noise({dur:.03,peak:.05,f:5200,q:2});},
  rodBell(){for(const d of [0,.11,.2,.3])tone({type:'triangle',f:vary(2300,.02),dur:.16,peak:.055,delay:d});},
  reel(){for(let i=0;i<3;i++)noise({dur:.018,peak:.12,f:vary(2400,.1),q:6,delay:i*.035});},
  bigSplash(){noise({long:true,dur:1.1,a:.02,peak:.42,type:'lowpass',f:2600,f2:300});noise({long:true,dur:.8,a:.06,peak:.18,f:1600,f2:3600,q:.7});boom(90,46,.5,.5);for(let i=0;i<9;i++){const f=vary(700,.4);tone({f,f2:f*1.9,dur:.07,peak:.05,delay:.25+i*.06});}},
  flop(){boom(120,58,.25,.5);noise({dur:.14,peak:.3,f:900,f2:400,q:1});noise({dur:.1,peak:.16,f:1500,q:1.5,delay:.13});},
  // under water: dull, a little higher each time. Then the real one
  bellWet(n=1){boom(105+n*14,80,.5,.5);tone({type:'triangle',f:196*(1+n*.12),dur:1.1,a:.004,peak:.14});tone({f:392*(1+n*.12),dur:.7,a:.004,peak:.05*n});noise({dur:.5,a:.02,peak:.14,type:'lowpass',f:900,f2:200});for(let i=0;i<5;i++){const f=vary(480,.4);tone({f,f2:f*1.8,dur:.08,peak:.05,delay:.12+i*.07});}},
  bellBig(){crack(.25,2600);for(const [r,p,d] of [[.5,.16,3.6],[1,.2,3.2],[1.2,.11,2.6],[1.5,.09,2.2],[2,.10,2],[2.74,.05,1.4],[4.1,.025,.9]])for(const w of [1,1.003])tone({f:262*r*w,dur:d,a:.003,peak:p*.6});},
  pant(){for(const d of [0,.28,.56])noise({dur:.16,a:.05,peak:.08,f:1500,f2:900,q:1.5,delay:.15+d});},
  meep(){tone({f:900,f2:1300,dur:.14,a:.01,peak:.1});tone({f:1300,f2:1000,dur:.18,a:.01,peak:.08,delay:.14});},
  croak(){for(let i=0;i<9;i++)noise({dur:.03,peak:.2,f:vary(260+i*14,.05),q:6,delay:i*.034});tone({type:'sawtooth',f:82,f2:118,dur:.34,a:.03,peak:.10});},
  tongue(){tone({type:'triangle',f:300,f2:1200,dur:.09,a:.004,peak:.2});tone({type:'triangle',f:1200,f2:260,dur:.14,peak:.14,delay:.18});noise({dur:.04,peak:.2,f:1500,q:2,delay:.13});},
  boing(){tone({type:'triangle',f:150,f2:420,dur:.3,a:.01,peak:.24});tone({f:300,f2:840,dur:.28,a:.01,peak:.06});},
  thump(){boom(80,40,.4,.7);noise({dur:.2,peak:.22,type:'lowpass',f:700,f2:150});},
  hum(){tone({type:'triangle',f:131,f2:124,dur:1.1,a:.3,peak:.12});tone({f:262,f2:247,dur:1,a:.3,peak:.04});},
  right(n=1){[0,4,7].forEach((k,i)=>tone({type:'triangle',f:hz(k+(n-1)*2),dur:.5,peak:.1,delay:i*.07}));},
  wrong(){tone({type:'triangle',f:294,f2:247,dur:.2,peak:.13});tone({type:'triangle',f:233,f2:185,dur:.3,peak:.13,delay:.18});},
  yawn(){tone({type:'sawtooth',f:92,f2:176,dur:1.0,a:.5,peak:.08});tone({type:'triangle',f:176,f2:78,dur:1.3,a:.1,peak:.16,delay:.9});noise({long:true,dur:2.1,a:.9,peak:.12,f:380,f2:900,q:1});},
  pop(){tone({f:260,f2:1000,dur:.08,a:.002,peak:.34});noise({dur:.05,peak:.18,f:1700,q:1});},
  dive(){noise({long:true,dur:1.2,a:.9,peak:.2,type:'lowpass',f:300,f2:1400});[0,3,7,10,14].forEach((n,i)=>tone({f:hz(n,262),dur:1.2,a:.1,peak:.05,delay:i*.13}));},
  hall(){[0,7,12,16,19].forEach((n,i)=>{tone({type:'triangle',f:hz(n,131),dur:5,a:1.4,peak:.035,delay:i*.5});});for(let i=0;i<9;i++){const f=vary(420,.4);tone({f,f2:f*1.8,dur:.1,peak:.03,delay:1+i*.8+Math.random()*.3});}[2.1,4.3,6.2].forEach(d=>{tone({f:vary(2600,.05),dur:.5,peak:.03,delay:d});});},
  // the six instruments of the Vale: each has its own voice and its own little line
  instrument(i=0){const L=[[0,4,7,12,11,7,4,7],[7,7,9,7,4,5,2,0],[0,3,7,10,12,10,7,3],[12,11,9,7,5,4,2,0],[0,7,14,16,14,7,4,0],[4,5,7,11,12,16,14,12]][i%6],pipe=i===1||i===2;L.forEach((n,k)=>{const d=k*(pipe?.22:.16);if(pipe){tone({type:'square',f:hz(n-12),dur:.26,a:.03,peak:.03,delay:d});tone({type:'triangle',f:hz(n-12),dur:.3,a:.03,peak:.11,delay:d});noise({dur:.08,a:.01,peak:.03,f:2400,delay:d});}else{tone({type:'triangle',f:hz(n),dur:1.2,a:.003,peak:.10,delay:d});tone({f:hz(n+12),dur:.7,a:.003,peak:.03,delay:d});}});},
});
export const demoSfx=soundTable(table,{tip:.05,purr:.8,reel:.1,scatter:.5,tune:.1});
