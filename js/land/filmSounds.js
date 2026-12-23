// The sound of a film: the sea, her low note, a rope that creaks. All made in code, so nothing has to load.
export function filmSounds(film,volume){
  const A=globalThis.AudioContext||globalThis.webkitAudioContext;if(!A)return null;let c;try{c=new A();}catch{return null;}
  if(c.state==='suspended')c.resume().catch(()=>{});
  const out=c.createGain();out.gain.value=.0001;const wall=c.createDynamicsCompressor();out.connect(wall).connect(c.destination);
  const len=c.sampleRate*4,buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);let b=0;for(let i=0;i<len;i++){b=.985*b+.15*(Math.random()*2-1);d[i]=b;}
  // the sea: two slow swells that never quite meet
  for(const [f,rate,g] of [[420,.09,.34],[900,.061,.15]]){const s=c.createBufferSource();s.buffer=buf;s.loop=true;s.playbackRate.value=.8+rate;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=f;const a=c.createGain();a.gain.value=g*.6;
    const o=c.createOscillator(),og=c.createGain();o.frequency.value=rate;og.gain.value=g*.45;o.connect(og).connect(a.gain);s.connect(lp).connect(a).connect(out);s.start();o.start();}
  // her note: too low to be sure of, with a fifth that leans in and out of tune
  const hum=c.createGain();hum.gain.value=0;hum.connect(out);for(const [f,g] of [[49,.5],[73.6,.28],[98.4,.16],[147.5,.06]]){const o=c.createOscillator(),a=c.createGain();o.type=f<60?'sine':'triangle';o.frequency.value=f;a.gain.value=g;o.connect(a).connect(hum);o.start();}
  let pulls=0;
  function creak(when,deep){const o=c.createOscillator(),n=c.createGain(),bp=c.createBiquadFilter(),w=c.createWaveShaper();w.curve=Float32Array.from({length:256},(_,i)=>Math.tanh((i/128-1)*7));o.type='sawtooth';
    o.frequency.setValueAtTime(19*deep,when);o.frequency.linearRampToValueAtTime(34*deep,when+.5);o.frequency.linearRampToValueAtTime(15*deep,when+1.15);bp.type='bandpass';bp.frequency.setValueAtTime(360*deep,when);bp.frequency.linearRampToValueAtTime(620*deep,when+.6);bp.Q.value=6;
    n.gain.setValueAtTime(0,when);n.gain.linearRampToValueAtTime(.16,when+.12);n.gain.setValueAtTime(.13,when+.7);n.gain.linearRampToValueAtTime(0,when+1.2);o.connect(w).connect(bp).connect(n).connect(out);o.start(when);o.stop(when+1.3);}
  return {
    update(t){const v=Math.max(.0001,volume());out.gain.setTargetAtTime(v*Math.min(1,t/2)*Math.min(1,Math.max(0,(film.seconds-t)/2.5)),c.currentTime,.1);
      const [a,b]=film.hum;hum.gain.setTargetAtTime(Math.max(0,Math.min(1,(t-a+2)/2.4,(b+2-t)/2.4))*.30,c.currentTime,.25);
      const [p,q]=film.creak;while(pulls<3&&t>p+(q-p)*pulls/2.4){creak(c.currentTime+.02,1+pulls*.13);pulls++;}},
    stop(){out.gain.setTargetAtTime(.0001,c.currentTime,.15);setTimeout(()=>c.close().catch(()=>{}),900);}
  };
}
