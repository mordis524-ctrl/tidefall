// RECORDED VOICES for the talk screen. assets/audio/voices/<land>/lines.json: { "<scene id>.<line number>": [file, seconds] }, the number
// is the line's place in the scene's `lines`, before anything is left out. No recording, no sound, or the Voices slider off = one soft sound (js/talk/soft.js).
//   recorded.prepare(land, sceneIds)    load the files of these talks, so nobody has to wait
//   recorded.find(land, sceneId, line)  -> null, or a promise of a sound (null if it can't be loaded, or not in time)
//   recorded.play(sound, text, {onLetters, onDone}) -> {skip, stop, done}; onLetters = how far the voice is in the text
import {audioContext,getVolume,mixOut} from '../audio.js';
import {duckMusic} from '../music.js';
import {voiceLevel} from '../talk/level.js';
import {TALK} from '../data/questLook.js';
import {NEW} from '../data/newLooks.js';

const ROOT=new URL('../../assets/audio/voices/',import.meta.url).href,KEEP=48;
const lists=new Map(),sounds=new Map();                                 // land -> the list; file -> promise of {data} (then {buffer})
const wanted=()=>voiceLevel()>0&&getVolume()>0;
const MUTE=new Set(['hoist','newBellwake',...(NEW.threeDays?[]:['homeIsland'])]);   // TOWNS: nothing recorded there yet, so nothing is asked for
const listOf=land=>{if(MUTE.has(land))return Promise.resolve({});if(!lists.has(land))lists.set(land,fetch(ROOT+land+'/lines.json').then(r=>r.ok?r.json():{}).catch(()=>({})));return lists.get(land);};
function load(file){
  let s=sounds.get(file);if(s){sounds.delete(file);sounds.set(file,s);return s;}                                 // the last ones used stay
  s=fetch(/^(https?:|\/)/.test(file)?file:ROOT+file).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer();}).then(data=>({data})).catch(()=>null);
  sounds.set(file,s);while(sounds.size>KEEP)sounds.delete(sounds.keys().next().value);return s;
}
// Turning the file into sound needs the game's audio, which only exists after his first click.
async function ready(file,seconds){
  const s=await load(file),ctx=audioContext();if(!s||!ctx)return null;
  try{s.decoding??=ctx.decodeAudioData(s.data);s.buffer=await s.decoding;s.data=null;return {buffer:s.buffer,seconds:Math.min(seconds||s.buffer.duration,s.buffer.duration)};}catch{return null;}
}
export const recorded={
  async prepare(land,ids){
    if(!land||!wanted())return;const list=await listOf(land),want=new Set(ids.filter(Boolean));
    for(const k in list){const id=k.slice(0,k.lastIndexOf('.'));if(want.has(id))audioContext()?ready(land+'/'+list[k][0]):load(land+'/'+list[k][0]);}
  },
  find(land,scene,n,file=null){
    if(!wanted()||!audioContext()||!file&&!land)return null;
    const got=file?ready(file):listOf(land).then(l=>{const e=l[scene+'.'+n];return e?ready(land+'/'+e[0],e[1]):null;});
    return Promise.race([got,new Promise(r=>setTimeout(()=>r(null),TALK.voice.wait*1000))]);                  // a slow line goes on without its voice
  },
  play(sound,text,{onLetters=()=>{},onDone=()=>{}}={}){
    const ctx=audioContext(),src=ctx.createBufferSource(),g=ctx.createGain(),t0=ctx.currentTime,w0=performance.now(),long=sound.seconds;let over=false,frame=0,dip=0;
    src.buffer=sound.buffer;g.gain.value=voiceLevel()*getVolume()*TALK.voice.volume;src.connect(g);g.connect(mixOut());src.start();
    const quiet=()=>{if(!src)return;g.gain.setTargetAtTime(0,ctx.currentTime,.03);try{src.stop(ctx.currentTime+.2);}catch{/* already over */}setTimeout(()=>g.disconnect(),350);};
    const finish=()=>{if(over)return;over=true;cancelAnimationFrame(frame);clearInterval(slice);onLetters(text.length);onDone();};
    // the music steps back in short slices, so it comes back right away when he skips
    const down=()=>duckMusic(1.2,TALK.voice.music),slice=setInterval(()=>over?clearInterval(slice):down(),450);down();
    // the letters follow the sound; if the sound clock stands still (a sleeping tab), the wall clock goes on
    const tick=()=>{if(over)return;const t=Math.max(ctx.currentTime-t0,(performance.now()-w0)/1000-.6);onLetters(Math.min(text.length,Math.round(text.length*t/(long*.93))));
      if(t>=long)finish();else frame=requestAnimationFrame(tick);};
    frame=requestAnimationFrame(tick);
    return {skip(){quiet();finish();},stop(){if(over){quiet();return;}over=true;cancelAnimationFrame(frame);clearInterval(slice);quiet();},get done(){return over;},get time(){return over?null:Math.max(0,ctx.currentTime-t0);}};
  }
};
