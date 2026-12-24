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
});
export const demoSfx=soundTable(table,{tip:.05,purr:.8});
