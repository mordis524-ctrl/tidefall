// THE SCENE PLAYER: people act a story out where it happens, in the game's own picture. It joins what was there already: the land's camera
// (js/land/views.js), its people (js/land/people.js), recorded voices (js/quests/recorded.js) and the conversation window for his answers.
//   const player=createScenePlayer(stage)      the stage comes from the land (js/land/story.js):
//     folk, hero (the hero's body), look(shot|null, opt), ground(x,z), clear(from,to), way(from,to), name(id) -> {name,color,voice}, words(text),
//     talk (js/quests/talk.js), sfx, world(what), pick([id, answer]), hold(on), land
//   player.play(scene, onEnd), player.update(dt), player.playing, player.stop()
// What a scene may hold: js/scenes/run.js. One press = next line. Esc = straight to his next answer, or to the end.
import {createRun} from './run.js';
import {framing} from './camera.js';
import {MOVES,createGestures} from './gestures.js';
import * as THREE from 'three';
import {recorded} from '../quests/recorded.js';
import {hush,speak} from '../talk/mumble.js';

const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('../../css/scenes.css',import.meta.url).href;document.head.append(css);
const EYES=1.56,AFTER=.45,READ=15;                                   // how high eyes are; the breath after a line; letters read in a second
const turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;

export function createScenePlayer(S){
  const el=document.createElement('div');el.id='storyScene';el.hidden=true;el.innerHTML='<div class="dark"></div><i></i><i></i><p class="words" aria-live="polite"><b></b><span></span></p><small>Click for the next line, Esc skips</small>';document.body.append(el);
  const q=s=>el.querySelector(s),dark=q('.dark'),words=q('.words'),who=q('.words b'),line=q('.words span');
  let run=null,scene=null,over=null,voice=null,turns=0,black=0,blackTo=0,blackIn=.8,since=0;const moves=new Map(),faces=new Map(),was=new Map();

  // ---- people ----
  const body=id=>id==='hero'?S.hero:S.folk.get(id)?.root||null;
  const tall=id=>id==='hero'?1:S.folk.get(id)?.person.look?.scale||1;
  const find=id=>{if(Array.isArray(id)){const [x,h,z]=id.length>2?id:[id[0],1,id[1]];return {x,z,y:S.ground(x,z),eyes:h,yaw:0};}   // a place, not a person
    if(id==='boss'){const o=S.boss?.();if(o)return {...o,y:S.ground(o.x,o.z)};}   // whoever he is fighting
    const b=body(id);if(!b)return {x:S.hero.position.x,z:S.hero.position.z,y:S.ground(S.hero.position.x,S.hero.position.z),eyes:EYES,yaw:0};
    return {x:b.position.x,z:b.position.z,y:S.ground(b.position.x,b.position.z),eyes:EYES*tall(id)*(S.folk.get(id)?.force?.67:1),yaw:b.rotation.y};};
  const spot=(to,me)=>{if(Array.isArray(to))return to;const t=body(to).position,m=body(me).position,dx=m.x-t.x,dz=m.z-t.z,l=Math.hypot(dx,dz)||1;return [t.x+dx/l*1.35,t.z+dz/l*1.35];};
  const keep=id=>{if(id!=='hero'&&!was.has(id)){const b=body(id);if(b)was.set(id,{visible:b.visible});}};
  // ---- small moves (js/scenes/gestures.js): heads, hands, the body of somebody who is talking ----
  const small=createGestures();let talker=null;
  const skin=id=>{if(id!=='hero')return S.folk.get(id)?.mdl?.body||null;let o=null;S.hero.traverse(x=>{if(!o&&x.userData?.modelKey&&x.visible)o=x;});return o;};
  // what a look or a hand goes to: a person (the eyes; `hand` = chest height), or a place [x, z] or [x, height above the ground, z]
  const mark=(t,low=0)=>{const v=new THREE.Vector3(),base=S.hero.position.y-S.ground(S.hero.position.x,S.hero.position.z);return ()=>{if(Array.isArray(t)){const [x,h,z]=t.length>2?t:[t[0],1,t[1]];return v.set(x,S.ground(x,z)+base+h,z);}const p=find(t);return v.set(p.x,p.y+base+p.eyes-low,p.z);};};
  const speaks=id=>{if(talker)small.talk(talker,false);talker=id?skin(id):null;if(talker)small.talk(talker,true);};

  function act(b){
    const id=b.who,o=body(id);if(!o)return null;keep(id);const me=S.folk.get(id);
    if('show' in b)o.visible=b.show;
    if(b.put){moves.delete(id);me?.walk(false);o.position.x=b.put[0];o.position.z=b.put[1];o.visible=true;}
    if('pose' in b)me?.as(b.pose);
    if('face' in b){faces.set(id,b.face);if(b.put||b.cut){const a=angle(id,b.face);o.rotation.y=a;}}
    if('look' in b)small.look(skin(id),b.look==null?null:mark(b.look));
    if(b.drop)small.drop(skin(id));
    if(b.do){const sec=small.do(skin(id),b.do,{at:b.at?mark(b.at,.45):null,hold:b.stay,seconds:b.seconds});if(!b.walk){let t=0;const j={tick(d){t+=d;},done:()=>t>=sec,cut(){t=1e9;}};clocks.add(j);return j;}}
    if(!b.walk)return null;
    const to=spot(b.walk,id),way=(S.way?.([o.position.x,o.position.z],to)||[null,to]).slice(1),m={way,speed:b.speed||1.7,over:false};moves.set(id,m);faces.delete(id);
    return {done:()=>m.over,cut(){if(m.over)return;m.over=true;moves.delete(id);me?.walk(false);o.position.x=to[0];o.position.z=to[1];}};
  }
  const angle=(id,f)=>{if(typeof f==='number')return f;const o=body(id).position,t=Array.isArray(f)?{x:f[0],z:f[1]}:body(f)?.position;return t?Math.atan2(t.x-o.x,t.z-o.z):body(id).rotation.y;};
  function people(dt){
    for(const [id,m] of moves){const o=body(id),me=S.folk.get(id);if(!m.way.length){m.over=true;moves.delete(id);me?.walk(false);continue;}
      const [x,z]=m.way[0],dx=x-o.position.x,dz=z-o.position.z,l=Math.hypot(dx,dz),s=m.speed*dt;if(me){me.speed=m.speed;me.walk(true);}
      if(l<=s){o.position.x=x;o.position.z=z;m.way.shift();}else{o.position.x+=dx/l*s;o.position.z+=dz/l*s;o.rotation.y=turn(o.rotation.y,Math.atan2(dx,dz),1-Math.exp(-dt*8));}}
    for(const [id,f] of faces)if(!moves.has(id)){const o=body(id);if(o)o.rotation.y=turn(o.rotation.y,angle(id,f),1-Math.exp(-dt*5));}
  }

  // The hero talks with empty hands and without the ring on the ground. Looked up anew every frame: a class or a blade may load late.
  const away=new Set();
  function empty(on){
    if(!on){for(const o of away)o.visible=true;away.clear();return;}
    S.hero.traverse(o=>{if(o.visible&&(o.userData.weapon&&!o.userData.armor||o.geometry?.type==='RingGeometry')){o.visible=false;away.add(o);}});
  }

  // ---- a line ----
  function quiet(){turns++;speaks(null);voice?.stop?.();voice=null;hush();words.classList.remove('in');}
  function say(b,n){
    const p=S.name(b.say),text=S.words(b.text);quiet();if(!b.off)speaks(b.say);
    if(b.choices){el.classList.add('asking');const l={who:b.say,text,n};
      S.talk.open({scene:{id:scene.id,lines:[l],choices:b.choices.map((c,i)=>({i,text:S.words(c.text),open:true,ask:null,counts:!!c.pick}))},side:b.side||'right',look:S.talkLook||'tide',land:S.land,who:()=>({...p,spot:()=>null}),
        onChoose(i){S.talk.close();el.classList.remove('asking');run?.answer(i);}});
      return {done:()=>false,cut(){}};}
    let left=1e9,ended=false;const mine=turns,done=()=>{if(!ended){ended=true;if(mine===turns)speaks(null);left=AFTER+(b.after||0);}},hooks={onDone:done};
    who.textContent=p.name||'';who.style.color=p.color||'#ffd98a';line.textContent=text;words.classList.add('in');
    const mumble=()=>{voice=speak(text,p.voice??'anyone',hooks);},least=text.length/READ+.6;let t=0;
    const file=recorded.find(S.land,scene.id,n);if(!file)mumble();else file.then(f=>{if(mine!==turns||!run)return;f?voice=recorded.play(f,text,hooks):mumble();});
    return {tick(dt){t+=dt;if(ended)left-=dt;if(left<=0&&t>=least&&mine===turns)words.classList.remove('in');},done:()=>left<=0&&t>=least,cut(){left=0;t=1e9;quiet();}};
  }
  let speaking=null;
  const stage={
    begin(b,k){
      if(k==='shot'){const {from,to}=framing(b.shot,find,S.clear);const s=b.cut?0:b.seconds??1.6;let t=0;S.look({from,to,seconds:s,cut:!!b.cut});const j={tick(d){t+=d;},done:()=>t>=s,cut(){t=1e9;S.look({from,to,cut:true});}};clocks.add(j);return j;}
      if(k==='say')return speaking=say(b,run.beat);
      if(k==='fade'){blackTo=b.fade;blackIn=b.seconds??.8;return {done:()=>black===blackTo,cut(){black=blackTo;}};}
      if(k==='sfx'){S.sfx(b.sfx);return null;}
      if(k==='world'){S.world?.(b.world);return null;}
      return act(b);
    },
    pick(c){if(c.pick)S.pick?.(c.pick);}
  };
  const clocks=new Set();

  // ---- hands ----
  const press=e=>{if(!run||run.asking||since<.25)return;e.preventDefault();e.stopPropagation();run.next();};
  const keys=e=>{if(!run||run.asking||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(e.code==='Escape')run.skip();else if(e.code==='Space'||e.code==='Enter')run.next();};
  el.addEventListener('pointerdown',press);addEventListener('keydown',keys,true);

  function end(){
    quiet();S.talk.close();moves.clear();faces.clear();clocks.clear();speaking=null;run=null;scene=null;
    for(const [id,o] of was){const m=S.folk.get(id);m?.walk(false);m?.as(null);if(m)m.root.visible=o.visible;}was.clear();small.clear();empty(false);   // the land puts everybody back where they belong
    el.classList.remove('on','may','asking');blackTo=0;blackIn=.6;S.look(null,{seconds:1.4});S.hold(false);setTimeout(()=>{if(!run)el.hidden=true;},900);
    const f=over;over=null;f?.();
  }
  return {
    play(s,onEnd){if(run)return false;scene=s;over=onEnd;since=0;el.hidden=false;S.hold(true);recorded.prepare(S.land,[s.id]);
      requestAnimationFrame(()=>el.classList.add('on'));run=createRun(s,stage,end);run.start();return true;},
    update(dt){
      if(!el.hidden&&black!==blackTo){const d=dt/Math.max(.01,blackIn);black=blackTo>black?Math.min(blackTo,black+d):Math.max(blackTo,black-d);}dark.style.opacity=black.toFixed(3);
      if(!run)return;since+=dt;if(since>1.2)el.classList.add('may');people(dt);empty(true);for(const c of clocks){c.tick(dt);if(c.done())clocks.delete(c);}speaking?.tick?.(dt);run.update(dt);
    },
    // once the clips have moved the bodies in this frame
    after(dt){if(run)small.update(dt);},
    // how fast a fight goes on behind the scene: 0 = it stands still, 1 = as always
    get fight(){return run?scene.fight??0:1;},
    stop(){if(run){over=null;end();}},
    get playing(){return !!run;},get state(){return run?{scene:scene.id,beat:run.beat,asking:run.asking}:null;},run:()=>run,
    dispose(){removeEventListener('keydown',keys,true);el.remove();}
  };
}
