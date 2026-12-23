import {open} from './harness.mjs';import fs from 'fs';
const g=await open(process.argv[2],'?bossTest=captain',{w:960,h:540});const p=g.p;
const r=await p.evaluate(async()=>{
 const m=await import(location.origin+'/js/talk/mumble.js'),{VOICES}=await import(location.origin+'/js/data/voices.js'),{LINES}=await import(location.origin+'/js/data/lines/index.js');const out=[];
 for(const who in VOICES){const v=VOICES[who];if(!v)continue;const line=(LINES.find(l=>l.who===who)||LINES[0]).text;const pl=m.plan(line,v);
  const c=new OfflineAudioContext(1,Math.ceil((pl.seconds+.5)*44100),44100),g=c.createGain();g.gain.value=.55*.5;g.connect(c.destination);const step=1/v.pace*pl.squeeze;
  pl.beats.forEach(b=>m.syllable(c,g,v,b,.02+b.t,Math.max(.06,Math.min(.24,step*1.12)),!!b.end));
  const d=(await c.startRendering()).getChannelData(0);let pk=0,sq=0;for(const x of d){pk=Math.max(pk,Math.abs(x));sq+=x*x;}
  out.push({who,letters:line.length,sec:+pl.seconds.toFixed(2),syll:pl.beats.length,peak:+pk.toFixed(3),rms:+Math.sqrt(sq/d.length).toFixed(4),pcm:who==='nim'||who==='wick'?Array.from(d.filter((_, i)=>i%2===0)).map(x=>Math.round(x*20000)):null});}
 const a=await import(location.origin+'/js/audio.js');const ref={};for(const n of ['coin','hit','reveal3','telegraph']){try{const b=await a.renderSound(n,1.5);const x=(b.left||b.getChannelData?.(0)||b[0]);let pk=0;for(const q of x)pk=Math.max(pk,Math.abs(q));ref[n]=+pk.toFixed(3);}catch(e){ref[n]=e.message;}}
 return {out,ref};});
for(const o of r.out){if(o.pcm){const b=Buffer.alloc(44+o.pcm.length*2);b.write('RIFF',0);b.writeUInt32LE(36+o.pcm.length*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(22050,24);b.writeUInt32LE(44100,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(o.pcm.length*2,40);o.pcm.forEach((v,i)=>b.writeInt16LE(Math.max(-32768,Math.min(32767,v)),44+i*2));fs.writeFileSync('/home/claude/work/v_'+o.who+'.wav',b);}delete o.pcm;console.log(JSON.stringify(o));}
console.log('other sounds peak',JSON.stringify(r.ref));
// ---- the clip: run the fight in real time
await g.load(240);await p.mouse.click(400,300);for(let i=0;i<40&&!(await p.evaluate(async()=>!!(await import(location.origin+'/js/game/index.js')).G.boss));i++){await g.step(5,true);await p.waitForTimeout(50);}
console.log('kind',await p.evaluate(async()=>(await import(location.origin+'/js/share/clip.js')).clipKind()));
const t0=Date.now();let frames=0,rendered=0;while(Date.now()-t0<9000){const a=await p.evaluate(()=>{window.__draw=true;const t=__real();window.__pump(33);return __real()-t;});rendered+=a;frames++;await p.waitForTimeout(15);}
console.log('frames',frames,'ms per frame',(rendered/frames).toFixed(1));
await p.evaluate(async()=>{const {G,killEnemy}=await import(location.origin+'/js/game/index.js');killEnemy(G.boss);});
for(let i=0;i<14;i++){await p.evaluate(()=>{window.__draw=true;window.__pump(33);});await p.waitForTimeout(400);console.log(await p.evaluate(async()=>{const {bossClip}=await import(location.origin+"/js/game/bossFight.js");return bossClip.state;}));}
console.log('button',await p.evaluate(()=>document.getElementById('saveClip')?.textContent));
const [d]=await Promise.all([p.waitForEvent('download',{timeout:15000}).catch(()=>null),p.evaluate(()=>document.getElementById('saveClip')?.click())]);
if(d){await d.saveAs('/home/claude/work/clip.out');console.log(d.suggestedFilename());}
console.log('errors',g.errs.filter(e=>!e.includes("'color' has")).slice(0,6));await g.close();
