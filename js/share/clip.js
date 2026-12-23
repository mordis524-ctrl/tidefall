// SAVE THE FIGHT: while a boss is up, the last moments are kept as a video in memory. After the kill a button saves them as a
// file you can send to friends. Nothing leaves the computer by itself, and nothing is kept once you leave the page.
// One recorder at a time, so it costs as little as it can: it starts over when the boss is down to each share of his health in
// `from`, so the video shows the end of the fight. It films the game picture with all its sound, without the bars and menus. Off on Low graphics, and when the browser can't record. Switch: bossClips.
import {NEW} from '../data/newLooks.js';
import {graphics} from '../graphics/preferences.js';
import {audioContext,mixOut} from '../audio.js';

const RULES={from:[.35,.18],least:9,after:2.6,offer:45,fps:30,bits:7e6,tall:900};
// Phones play mp4. Webm is the way out for browsers that can't write mp4.
const KINDS=['video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'];
export const clipKind=()=>typeof MediaRecorder==='undefined'?null:KINDS.find(k=>MediaRecorder.isTypeSupported(k))||null;
export function createBossClip(canvas,{toast,sfx}){
  const kind=clipKind();
  let stream=null,tapTo=null,now=null,next=0,name='',state='off',button=null,blob=null;
  const able=()=>NEW.bossClips&&graphics.high&&kind&&!!canvas.captureStream;
  function open(){
    stream=canvas.captureStream(RULES.fps);
    const ctx=audioContext(),mix=ctx&&mixOut();
    if(mix){tapTo=ctx.createMediaStreamDestination();mix.connect(tapTo);for(const t of tapTo.stream.getAudioTracks())stream.addTrack(t);}
  }
  function take(){
    if(now){now.drop=true;now.r.stop();}
    const parts=[],r=new MediaRecorder(stream,{mimeType:kind,videoBitsPerSecond:RULES.bits,audioBitsPerSecond:160000}),t={r,parts,at:performance.now()};
    r.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};
    r.start();now=t;
  }
  function close(){
    if(now&&now.r.state!=='inactive'){now.drop=true;now.r.stop();}now=null;
    try{if(tapTo)mixOut().disconnect(tapTo);}catch{/* already gone */}
    for(const t of stream?.getTracks()||[])t.stop();stream=tapTo=null;
  }
  function hide(){button?.remove();button=null;blob=null;if(state==='offer')state='off';}
  function offer(){
    state='offer';button=document.createElement('button');button.id='saveClip';button.type='button';button.textContent='Save this fight as a video';
    button.style.cssText='position:fixed;right:22px;bottom:26px;z-index:9;padding:11px 18px;border-radius:15px;border:1.5px solid #e8c784;color:#eafcff;cursor:pointer;font:700 16px Nunito,system-ui;background:linear-gradient(180deg,#2d6d8ee8,#173a5cf2);box-shadow:0 6px 22px #04122e99,inset 0 1px 0 #ffffff55';
    for(const ev of ['pointerdown','mousedown'])button.addEventListener(ev,e=>e.stopPropagation());
    button.onclick=()=>{
      const a=document.createElement('a'),url=URL.createObjectURL(blob),day=new Date().toISOString().slice(0,10);
      a.href=url;a.download=`Tidefall ${name.replace(/[^\p{L}\d ]/gu,'')} ${day}.${kind.startsWith('video/mp4')?'mp4':'webm'}`;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
      sfx('reveal2');toast('Saved to your downloads');hide();
    };
    document.body.append(button);setTimeout(()=>{if(state==='offer')hide();},RULES.offer*1000);
  }
  return {
    get state(){return state;},
    // called every frame with the boss that is up right now (or null)
    watch(boss){
      if(boss&&state!=='on'&&state!=='last'&&!boss.dead&&able()){
        hide();name=boss.def?.name||'boss';state='on';next=0;
        try{open();take();}catch(e){console.warn('No boss video',e);close();state='broken';}
      }else if(boss&&state==='on'){
        // closer to the end: start over, unless this take is still short
        const f=boss.hp/boss.max;if(next<RULES.from.length&&f<=RULES.from[next]){next++;if(performance.now()-now.at>RULES.least*1000)take();}
      }else if(!boss&&state==='on'){close();state='off';}              // he is gone without a win: nothing to keep
    },
    won(){
      if(state!=='on')return;state='last';
      setTimeout(()=>{
        const t=now;if(!t||t.r.state==='inactive'){close();state='off';return;}
        t.r.onstop=()=>{blob=new Blob(t.parts,{type:kind});now=null;close();if(blob.size>20000)offer();else state='off';};
        t.r.stop();
      },RULES.after*1000);
    },
    get blob(){return blob;}
  };
}
