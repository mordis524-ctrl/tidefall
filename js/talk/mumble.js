// Little voice sounds made in code while a line of text appears. A person's voice is one line in js/data/voices.js.
//   const talk = speak(text, 'pella', { onLetters(n){...}, onDone(){...} });   talk.skip() shows the whole line at once.
// The words come with the sound: letters appear as they are mumbled. Without sound (muted, or no click yet) they still do.
import {audioContext,getVolume,mixOut} from '../audio.js';
import {SPEECH,VOICES,VOWELS} from '../data/voices.js';
import {setVoiceLevel,voiceLevel} from './level.js';
import {TALK_NOW} from '../data/talkLook.js';
import {soft} from './soft.js';

export {setVoiceLevel,voiceLevel};

// ---- the plan (pure): which syllable sounds when, and how many letters are out by then ----
const hash=t=>{let h=7;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967296;};
export function plan(text,voice){
  const beats=[];let t=0,i=0;
  const words=text.split(/(\s+)/);
  for(const w of words){
    const start=i;i+=w.length;
    if(!w.trim())continue;
    const plain=w.toLowerCase().replace(/[^a-z']/g,''),groups=plain.match(/[^aeiouy]*[aeiouy]+[^aeiouy]*$|[^aeiouy]*[aeiouy]+/g)||(plain?[plain]:[]);
    groups.forEach((g,k)=>{
      const v=(g.match(/[aeiou]/)||[g.includes('y')?'i':'u'])[0];
      beats.push({t,v,tone:(hash(plain+k)-.5)*2,first:k===0,loud:/[A-Z]{2}/.test(w)?1.35:1,hard:/^[ptkbdgcq]/.test(g),upto:start+Math.round(w.length*(k+1)/groups.length)});
      t+=1/voice.pace*(.86+.3*hash(g+k));
    });
    if(!groups.length)beats.push({t,quiet:true,upto:i});
    beats.at(-1).upto=i;
    if(/[,;:…]["”’]?$/.test(w))t+=SPEECH.comma;
    if(/[.!?]["”’]?$/.test(w)){t+=SPEECH.stop;beats.at(-1).end=/\?/.test(w)?'ask':/!/.test(w)?'shout':'stop';}
  }
  // a long line hurries instead of going on forever
  const k=Math.min(1,SPEECH.longest/Math.max(.01,t));for(const b of beats)b.t*=k;
  return {beats,seconds:t*k,squeeze:k};
}

// ---- the sound of one syllable ----
function wave(ctx,buzz){
  const n=16,re=new Float32Array(n),im=new Float32Array(n);
  for(let i=1;i<n;i++)im[i]=buzz==='reed'?1/i**.75:buzz==='soft'?1/i**1.7:1/i**1.2;
  return ctx.createPeriodicWave(re,im);
}
const waves=new WeakMap(),airs=new WeakMap();
function air(ctx){
  if(!airs.has(ctx)){const b=ctx.createBuffer(1,ctx.sampleRate*.5,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;airs.set(ctx,b);}
  return airs.get(ctx);
}
export function syllable(ctx,out,voice,b,at,long,last){
  if(b.quiet)return;
  if(!waves.has(ctx))waves.set(ctx,{});const set=waves.get(ctx),w=set[voice.buzz]??=wave(ctx,voice.buzz);
  const [f1,f2,open]=VOWELS[b.v],rise=b.end==='ask'?1.28:b.end==='shout'?1.12:b.end==='stop'?.84:1;
  const base=voice.pitch*(1+voice.sway*b.tone*.5+(b.first?voice.bounce:0))*(last?rise**.5:1);
  const o=ctx.createOscillator(),g=ctx.createGain();o.setPeriodicWave(w);
  o.frequency.setValueAtTime(base*.96,at);o.frequency.linearRampToValueAtTime(base*1.03,at+long*.35);o.frequency.exponentialRampToValueAtTime(base*rise,at+long);
  const peak=.34*open*b.loud;
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(peak,at+(b.hard?.012:.03));g.gain.setTargetAtTime(peak*.62,at+.05,.05);g.gain.setTargetAtTime(.0001,at+long*.72,long*.12);
  for(const [f,q,k] of [[f1,5,1],[f2,8,.55],[2900,6,.16]]){
    const p=ctx.createBiquadFilter(),m=ctx.createGain();p.type='bandpass';p.frequency.value=f/voice.size;p.Q.value=q;m.gain.value=k*2.1;o.connect(p);p.connect(m);m.connect(g);
  }
  const body=ctx.createBiquadFilter(),bm=ctx.createGain();body.type='lowpass';body.frequency.value=f1/voice.size*.9;bm.gain.value=.28;o.connect(body);body.connect(bm);bm.connect(g);
  g.connect(out);o.start(at);o.stop(at+long+.12);
  if(voice.breath||b.hard){                                            // air, and the small knock of a p, t or k
    const s=ctx.createBufferSource(),h=ctx.createBiquadFilter(),a=ctx.createGain();s.buffer=air(ctx);h.type='bandpass';h.frequency.value=(b.hard?2600:1900)/voice.size;h.Q.value=.8;
    a.gain.setValueAtTime(.0001,at);a.gain.exponentialRampToValueAtTime(.05+.16*voice.breath,at+.008);a.gain.exponentialRampToValueAtTime(.0001,at+(b.hard?.05:long));
    s.connect(h);h.connect(a);a.connect(out);s.start(at,Math.random()*.3,long+.05);
  }
}
let now=null;                                                          // one voice at a time
export function hush(){now?.stop();now=null;}
export function speak(text,who,{onLetters=()=>{},onDone=()=>{}}={}){
  hush();
  if(TALK_NOW.on){soft.play();onLetters(text.length);onDone();return {skip(){},stop(){},done:true};}      // NEWTALK: nobody mumbles any more, the words are there at once
  const voice=VOICES[who]===undefined?VOICES.anyone:VOICES[who],p=plan(text,voice||VOICES.anyone),ctx=audioContext();
  let over=false,frame=0,out=null;const t0=performance.now();
  if(ctx&&voice&&voiceLevel()>0&&getVolume()>0){
    out=ctx.createGain();out.gain.value=voiceLevel()*getVolume()*.5;out.connect(mixOut());
    const at=ctx.currentTime+.04,step=1/voice.pace*p.squeeze;
    p.beats.forEach((b,i)=>syllable(ctx,out,voice,b,at+b.t,Math.max(.06,Math.min(.24,step*1.12)),!!b.end));
  }
  function finish(){if(over)return;over=true;cancelAnimationFrame(frame);onLetters(text.length);onDone();if(now===me)now=null;}
  function tick(){
    if(over)return;const t=(performance.now()-t0)/1000;
    let n=0;for(const b of p.beats)if(b.t<=t)n=b.upto;else break;
    if(!voice)n=Math.round(text.length*t/Math.min(1.2,p.seconds));      // paper: no voice, just quick
    onLetters(Math.min(n,text.length));
    if(t>=p.seconds+.05||n>=text.length)finish();else frame=requestAnimationFrame(tick);
  }
  function quiet(){if(out){out.gain.setTargetAtTime(0,ctx.currentTime,.025);const o=out;setTimeout(()=>o.disconnect(),200);out=null;}}
  const me={skip(){quiet();finish();},stop(){quiet();over=true;cancelAnimationFrame(frame);},get done(){return over;}};
  now=me;frame=requestAnimationFrame(tick);return me;
}
