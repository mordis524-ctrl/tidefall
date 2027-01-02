// QUESTS IN THE WORLD: plugs the rules (rules.js), the conversation (talk.js), the lights (lights.js), the tracker and the big moments (moments.js),
// the journal and the guild page (journal.js) into any zone.
//
//   const quests=createQuests({
//     scene, player, hero, camera,        THREE scene, the hero's body (needs .position), the saved hero, the THREE camera
//     sfx(name), toast(text), banner(text), save(),
//     walkTo(x,z),                        send him there (click to move); update() notices when he arrived
//     place(x,z)->[x,y,z],                where a flat spot is drawn (the land has hills)
//     fight(spec, quest)->Promise<won>,   start the fight a quest asks for; true = won. spec: A FIGHT in rules.js, plus who = the id of the
//                                         person he fights (that body is hidden meanwhile: start the enemy at quests.where(who))
//     give(reward),                       {gold, xp, ...}; gold can be negative (a price)
//     people, quests, scenes,             the data (js/data/people, js/data/quests)
//   // all of these may be left out:
//     zone:'redmoon', look:'redmoon',     the zone word of js/story/facts.js; the colors of the talk panel (js/data/questLook.js)
//     path(from,to,who)->[[x,z],...],         the way around walls for the lights on the ground (without it: straight)
//     busy()->bool,                       true while he is fighting or a menu is open: nobody can be talked to, the guide hides
//     host:true,                          CO-OP: false on a guest (his actions then go through `send(action)`)
//     turn(angle),                        while he talks: which way he should look (rotation.y)
//     through(a,b)->[x,z]|null,           rooms: a and b lie on two sides of a door, this is its near side
//     raise(x,z)->meters,                 how much higher than y = 0 the ground is drawn there, for names and the camera
//     apart(id,to,from)->[x,z]|null       where this person waits instead while a big fight needs the place
//     faces(id,toHero,rest)->angle        which way a body turns in a talk (left out: all the way to the hero)
//     lean(id)->[x,y,z]                   how far a head is from where it would be standing there: he sits (js/town/town.js)
//     gaze(id)->angle|null                where his face looks: the camera of a talk comes around until it sees it
//     seen([x,y,z],[x,y,z])->bool         with gaze: can the camera there see this head?
//     free(x,z)->bool,                    can somebody stand there? For people who join a talk
//     low(x,z)->bool,                     something hangs there at the height of a head (a paper lantern): nobody stops there for a talk
//     within(cam)                         keeps the talk's camera inside a room (js/land/story.js)
//     clear(a,b)->bool,                   can the camera at a=[x,y,z] see b? (js/land/story.js looks for houses in between)
//     sight:{yaw(...),end()},             the camera swings around the two until nothing hides a face (js/demo/talkView.js)
//     view:{back,low,aside,ease},         a camera of its own for this land's talks (TALK.view in js/data/questLook.js)
//     ownBody:true,                       a person he fights keeps their body on the street: fight() moves it (`who` in the spec)
//     greet(person, asking)->sceneId|null, away(person)->bool,   people with a talk of their own, or who aren't there (js/tower/tower.js)
//     shop(person)->{ask, sign, open(line)}|null,   somebody who sells: `ask` = what he says to see it, `sign` = the trade when there is something new
//     pages()->[{name, open()}],           more tabs for the journal that open a page of their own
//     pause(on),                          the journal opened or closed
//     now()->{hour}, tells(person)->{who,id,text,once}|null   TOWNS: the hour of the town's clock, and something this person says before their own lines (js/town/town.js)
//     onEvent(event) });                  every event of rules.js, for the world to answer (a lamp goes out...)
//
//   quests.update(dt)                     every frame
//   quests.clickAt({x,z,sx,sy})->bool     a click: the flat point under the mouse and/or window pixels. true = it was for a person
//   quests.body(id, object3d, {walk(on)}) a person's body: it is moved to where the person stands, turned, shown and hidden; walk tells it to play
//                                         its walking or standing clip (rising(): true while he still gets up from a seat). The talk points at its face.
//   quests.frame(camPos, lookAt)          put this last in the camera code: eases both vectors in while people talk
//   quests.camera(cam)                    the same for a camera that already has its place this frame (put it back yourself after drawing)
//   quests.openJournal(page), quests.state(), quests.talking, quests.dispose()
import * as THREE from 'three';
import {LIGHTS,MOMENTS,TALK} from '../data/questLook.js';
import {NEW} from '../data/newLooks.js';
import {hasNews,heard,know,lineFor} from '../story/facts.js';
import {act,active,available,makeBook,meanwhile,questState,record,sceneFor,settle,standsAt,stepOf,topics,words} from './rules.js';
import {createTalk} from '../talk/window.js';
import {recorded} from './recorded.js';
import {personLight,placeMark,trail} from './lights.js';
import {createMoments} from './moments.js';
import {createJournal} from './journal.js';

const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('../../css/quests.css',import.meta.url).href;document.head.append(css);
export const styled=new Promise(r=>{css.onload=css.onerror=r;});
const REACH=2.3,HEAD=1.5;                                         // meters: how close to talk; where a mouth is
export function createQuests(o){
  const {scene,player,hero,camera,sfx=()=>{},toast=()=>{},save=()=>{},walkTo=()=>{},place=(x,z)=>[x,0,z],give=()=>{}}=o;
  questState(hero);
  const book=makeBook(o),now=()=>({zone:o.zone,t:Date.now(),coop:!!o.coop,...o.now?.()/* TOWNS: the hour of its clock */}),lines=(o.people||[]).flatMap(p=>(p.lines||[]).map((l,i)=>({who:p.id,id:p.id+'.'+i,...(typeof l==='string'?{text:l}:l)})));
  const bodies=new Map(),lights=new Map(),guide=trail(scene),ring=placeMark(scene),talk=createTalk();
  const journal=createJournal({book,hero,sfx,now,pause:o.pause,pages:o.pages,track(id){hero.questsTracked=id;save();refresh(true);}});
  const moments=createMoments({sfx,banner:o.banner,toast,openJournal:()=>api.openJournal()});
  let going=null,with_=null,quest=null,waiting=[],calm=0,k=0,news=0,step='',arrived=null,fighting=false,rival=null,settled=false,lag=0,peek=0,climb=0,lowNow=0,swing=0,lookOut=0,pickAt=0,pickOf=null,calmAt=null;const eyeAt=new THREE.Vector3();
  for(const p of o.people||[])lights.set(p.id,personLight(scene));
  const v=new THREE.Vector3(),at=new THREE.Vector3(),aim=new THREE.Vector3(),gaze=new THREE.Vector3();

  // ---- people ----
  const inTalk=()=>talk.on,seen=new Map(),legs=new Map(),stand=new Map(),called=new Map(),held=new Map();   // held: he fell here in a fight and stays until somebody has talked to him   // who is there and where: kept as it was while people talk
  const here=p=>p.id===rival||o.away?.(p)?false:inTalk()&&seen.has(p.id)?seen.get(p.id):know(hero,p.when,now());
  const flat=p=>{const b=bodies.get(p.id);return b?[b.position.x,b.position.z]:(stand.get(p.id)||standsAt(hero,p,now())).at;};
  const spot=p=>{const f=flat(p);return place(...f);};
  const dist=p=>{const [x,z]=flat(p);return Math.hypot(player.position.x-x,player.position.z-z);};
  const tall=p=>p.look?.scale||1;
  // A place has something to tell and its speakers stand far off: they come over for the talk (out of sight they are simply there), and go home after.
  const castOf=scene=>{const ids=new Set(),done=new Set(),todo=[scene];while(todo.length){const x=book.scenes.get(todo.pop());if(!x||done.has(x))continue;done.add(x);for(const l of x.lines)if(l.who&&l.who!=='hero'&&!l.off)ids.add(l.who);todo.push(x.next,...(x.choices||[]).map(c=>c.to));}return ids;};
  let cast=new Set();                                                       // who has words in the talk that is going on: they stay, everybody else may walk on
  function call(scene){
    let n=0;for(const id of cast){const p=book.people.get(id),b=bodies.get(id);if(!b||!p.at||p.floor||p.stays/* THREEDAYS: she calls from where she is */||!here(p)||dist(p)<6)continue;
      const a=[-.75,.55,-1.7,1.5][n++%4],P=player.position,to=[P.x+Math.sin(a)*2.5,P.z-Math.cos(a)*2.5],s=onScreen(b.position.x,1,b.position.z);called.set(id,to);
      if(s[0]<-40||s[0]>innerWidth+40||s[1]<-40||s[1]>innerHeight+40||dist(p)>40){b.position.x=to[0];b.position.z=to[1];b.rotation.y=a+Math.PI;}}
  }
  // Somebody speaks who isn't here (a knock at the door, a window that opens): they step into the picture for this talk.
  function bring(p){
    const b=p&&bodies.get(p.id);if(!b||!p.at||p.floor||p.stays||giant(p)||called.has(p.id)||here(p)&&dist(p)<9)return;
    const P=player.position,free=o.free||(()=>true);let to=null,from=null;
    for(const a of [.75,-.75,1.7,-1.7,.1,2.6,-2.6]){const x=P.x+Math.sin(a)*2.4,z=P.z-Math.cos(a)*2.4;if(!free(x,z)||(o.people||[]).some(q=>q!==p&&q.at&&here(q)&&Math.hypot(flat(q)[0]-x,flat(q)[1]-z)<1.1))continue;
      to=[x,z];from=to;for(let d=2.9;d<8;d+=.5){const u=P.x+Math.sin(a)*d,w=P.z-Math.cos(a)*d;if(!free(u,w))break;from=[u,w];}break;}
    if(!to)return;called.set(p.id,to);seen.set(p.id,true);b.position.x=from[0];b.position.z=from[1];b.rotation.y=Math.atan2(P.x-from[0],P.z-from[1]);b.visible=true;b.userData.new=false;
  }
  const expects=id=>Object.keys(hero.quests).some(k=>{const q=book.quests.get(k),s=q&&stepOf(q,record(hero,k));return s?.at===id&&s.talk;});
  // Somebody who walks along is always near the mouse: a click there means the ground, unless they have a story to tell.
  const comes=id=>Object.keys(hero.quests).some(k=>{const q=book.quests.get(k),s=q&&stepOf(q,record(hero,k));return s?.with===id;});
  // Someone who comes along with him on this step.
  function follows(p){if(p.waits)return false;                                // THREEDAYS: she doesn't come along before the picture is black (js/evershore/dayOne/)
    for(const id in hero.quests){const q=book.quests.get(id),s=q&&stepOf(q,record(hero,id));if(s?.with!==p.id)continue;
      return !Array.isArray(s.at)||Math.hypot(player.position.x-s.at[0],player.position.z-s.at[1])>7;}
    return false;
  }
  // He is far away and the place he is wanted at is right in front of the hero: he comes walking in from the edge of the picture instead of
  // popping up out of nothing. true = taken care of (or the way isn't known yet)
  const inView=(x,z)=>{const s=onScreen(x,hill(x,z)+1,z);return Math.hypot(player.position.x-x,player.position.z-z)<19&&s[2]&&s[0]>-60&&s[0]<innerWidth+60&&s[1]>-60&&s[1]<innerHeight+90;};
  function unseen(b,p,x,z,to,dt){
    const u=b.userData;if(!o.path||!inView(...to)||(u.wait=(u.wait||0)+dt)>3){u.wait=0;return false;}
    const way=o.path([x,z],to,p.id);if(!way||way.length<2)return true;u.wait=0;
    for(let i=way.length-1;i>0;i--){const a=way[i],c=way[i-1],l=Math.hypot(c[0]-a[0],c[1]-a[1]);for(let d=0;d<l;d+=1){const q=[a[0]+(c[0]-a[0])*d/l,a[1]+(c[1]-a[1])*d/l];if(!inView(...q)){b.position.x=q[0];b.position.z=q[1];u.late=true;return true;}}}
    return false;
  }
  function people(dt){
    const P=player.position;
    for(const p of o.people||[]){
      if(!inTalk()){seen.set(p.id,know(hero,p.when,now()));stand.set(p.id,o.detour?.(p.id)||standsAt(hero,p,now()));}
      const call=called.get(p.id)||(held.has(p.id)&&(expects(p.id)?held.get(p.id):held.delete(p.id)&&null))||null;
      const b=bodies.get(p.id),st=stand.get(p.id)||standsAt(hero,p,now());if(!b)continue;b.userData.stand=st;
      if(p.id===rival&&o.ownBody){b.visible=true;b.userData.fought=true;continue;}                // js/land/duels.js moves them now
      const was=b.visible;b.visible=here(p);let x=b.position.x,z=b.position.z;const along=!inTalk()&&b.visible&&follows(p);
      let to=call||st.at,speed=call?4.2:p.pace||(expects(p.id)?4.2:2.3)/* TOWNS: a stroll */,stop=.08;if(along){const d=Math.hypot(P.x-x,P.z-z);to=[P.x,P.z];stop=1.9;speed=Math.min(6.5,2.3+Math.max(0,d-2.4)*1.6);}
      const off=o.apart?.(p.id,to,[x,z]);if(off){to=off;speed=5;stop=.08;}                                  // a big fight: everybody steps back
      b.userData.along=along;
      // the other side of a door: walk to it when he can see that, then be there
      const door=o.through?.([x,z],to);if(door){if(Math.hypot(P.x-x,P.z-z)>22||Math.hypot(door[0]-x,door[1]-z)<.7||!was){b.position.x=x+=to[0]-x;b.position.z=z+=to[1]-z;b.rotation.y=st.face;}else{to=door;stop=.5;}}
      let dx=to[0]-x,dz=to[1]-z,l=Math.hypot(dx,dz),walking=false,rises=false;
      if(l>stop&&(!inTalk()||call||p!==with_&&!cast.has(p.id))){
        const lost=l>(along?18:26)&&Math.hypot(P.x-x,P.z-z)>16;               // far away and nobody looks: simply be there
        if(!lost&&legs.get(p.id)?.rising?.())rises=true;                                  // TOWNMOTIONS: he sits, and gets up before he goes or turns
        else if(lost&&was&&!along&&!b.userData.new&&unseen(b,p,x,z,to,dt)){}
        else if(!was&&!b.userData.fromDoor/* TOWNS: he was at home and comes out of his door */||lost||b.userData.new){b.position.x=along?P.x-1.6:to[0];b.position.z=along?P.z+1.2:to[1];b.rotation.y=st.face;}
        else{const way=o.path?.([x,z],to,p.id)?.[1];if(b.userData.late)speed=Math.max(speed,4.4);if(way){dx=way[0]-x;dz=way[1]-z;l=Math.hypot(dx,dz)||1;}const s=Math.min(l,speed*dt);b.position.x+=dx/l*s;b.position.z+=dz/l*s;walking=true;}
      }
      if(!walking)b.userData.late=false;b.userData.new=false;b.position.y=place(b.position.x,b.position.z)[1];
      // Nobody turns because you walk by (the owner, Dec 30). Only who talks with you, or walks along with you. still: he sits and looks at something else
      const mine=!p.still&&(along||inTalk()&&(with_===p||cast.has(p.id))),you=Math.atan2(P.x-b.position.x,P.z-b.position.z),a=walking?Math.atan2(dx,dz):mine?along||!o.faces?you:o.faces(p.id,you,st.face):st.face,turn=a-b.rotation.y;b.userData.wants=walking?undefined:a/* he turns with real steps (js/town/bodies.js) */;
      if(!rises&&!(p.held&&!walking)/* BIGTALK: a scene says which way he faces (js/evershore/dayOne/) */)b.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*(walking?9:5)));
      if(legs.get(p.id)?.on!==walking){const g=legs.get(p.id);if(g){g.on=walking;g.walk?.(walking);}}
    }
  }
  const hill=(x,z)=>o.raise?.(x,z)||0;                                        // how high the ground is drawn there (js/land/lift.js)
  const lens=new THREE.PerspectiveCamera();let lensOn=false;                 // the camera as the last talk picture was taken, so the answers know where the faces really are
  const onShot=(x,y,z)=>{if(!lensOn)return onScreen(x,y,z);v.set(x,y,z).project(lens);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight,v.z<1];};
  const onScreen=(x,y,z)=>{v.set(x,y,z).project(camera);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight,v.z<1];};
  const heads=id=>{if(id==='hero')return [player.position.x,player.position.y+HEAD+hill(player.position.x,player.position.z),player.position.z];const p=book.people.get(id);if(!p||!p.at&&!bodies.has(id))return null;const [x,y,z]=spot(p),s=o.lean?.(id)||[0,0,0];return [x+s[0],y+(p.head||HEAD*tall(p))+hill(x,z)+s[1],z+s[2]];};
  const wide=()=>({far:()=>api.big?.on?.92:0});                               // BIGTALK: whoever speaks is big on the screen (js/talk/stage/follow.js, `big` below), his name may stand farther to the right
  const speaker=id=>{
    if(id===null)return {name:'',voice:'letter',spot:()=>null};
    if(id==='hero')return {name:hero.name,color:'#2f7fc0',voice:hero.voice??'anyone',...wide(),spot:()=>api.big?.spot('hero')||onShot(...heads('hero'))};
    const p=book.people.get(id)||{name:id};return {...p,...wide(),spot:()=>{const b=api.big?.spot(id);if(b)return b;const h=heads(id);return h&&here(p)&&dist(p)<(giant(p)?30:14)?onShot(...h):null;}};
  };
  // What this person can talk about now. A story waits until they are where they belong: nobody tells it on the way there.
  const home=p=>{const b=bodies.get(p.id),st=stand.get(p.id);return !b||!st?.at||called.has(p.id)||held.has(p.id)||Math.hypot(b.position.x-st.at[0],b.position.z-st.at[1])<6;};
  const says=p=>home(p)||comes(p.id)?topics(book,hero,p.id,now()):[];
  // A shop is where the counter is: nobody opens it on the road.
  const sells=p=>home(p)?o.shop?.(p)||null:null;
  // What light a person carries: his current step beats a new quest beats something new to say.
  function lightOf(p){
    if(!here(p))return null;if(o.greet?.(p,true))return 'gold';const l=says(p);
    if(l.some(t=>t.kind==='step'))return 'step';if(l.length)return 'gold';
    return hasNews(lines,hero,p.id,now())?'blue':sells(p)?.sign||null;
  }

  // ---- doing things: everything goes through act() and comes back as events ----
  function send(a){a={quest,...a};if(o.host===false&&o.send){o.send(a);return;}take(act(book,hero,a,now()));}
  function take(ev){
    let moved=false;const open=ev.filter(e=>e.type==='scene').at(-1),fight=ev.find(e=>e.type==='fight');
    for(const e of ev){
      o.onEvent?.(e);
      if(e.type==='give')give(e.reward);
      if(['begin','step','end','rep','join','rank'].includes(e.type)){moved=true;waiting.push(e);}
      if(e.type==='begin'){const t=book.quests.get(hero.questsTracked);if(!t||!active(hero,t.id)||t.kind!=='main'||o.now&&!stepOf(t,record(hero,t.id))?.at/* TOWNS: the big one only waits right now */)hero.questsTracked=e.quest;}   // a new story is followed, unless he is on the big one
    }
    if(fight)waiting.push(fight);
    if(open&&talk.on)talk.show(view(open.id));else if(open){begin(null,{quest:open.quest,scene:open.id});}else if(ev.some(e=>e.type==='close'))stop();
    if(moved||ev.length){save();refresh();}
  }
  const view=id=>sceneFor(book,hero,id,now());
  function stop(){talk.close();called.clear();if(with_&&!waiting.some(e=>e.type==='fight'))held.delete(with_.id);with_=null;calm=.25;}
  // After a talk: the moments one after the other, then the fight.
  function flush(){
    const list=waiting;waiting=[];if(!list.length)return;
    moments.tell(list,book,hero,words,now());
    const f=list.find(e=>e.type==='fight');if(f)brawl(f);
  }
  async function brawl(f){
    if(fighting)return;fighting=true;let won=true;const name=f.spec.name&&words(f.spec.name,hero,now()),who=name&&(o.people||[]).find(p=>name.includes(p.name))||null;
    rival=who?.id||null;                                                  // he fights as an enemy now: the person himself steps out of the picture
    try{won=o.fight?await o.fight({...f.spec,name,who:rival},f.quest):true;}catch(e){console.warn('Quest fight',e);won=false;}
    if(rival){const b=bodies.get(rival);if(b)held.set(rival,[b.position.x,b.position.z]);}
    fighting=false;rival=null;quest=f.quest;if(won===null){arrived=null;return;}take(act(book,hero,{type:won===false||won?.won===false?'lost':'won',quest:f.quest,then:f.then},now()));arrived=null;
  }

  // ---- talking ----
  // The talks that may follow this one: loaded early, so recorded voices never make him wait.
  const ahead=id=>{const s=book.scenes.get(id),q=book.quests.get(quest),r=q&&record(hero,q.id),n=q&&(r?stepOf(q,r)?.next:null);return s?[s.next,...(s.choices||[]).map(c=>c.to),q?.steps[typeof n==='string'?n:'']?.talk]:[];};
  // Who the camera looks at: whoever speaks, if he stands close by.
  const giant=p=>p?.head>3,nearby=id=>{const p=id&&book.people.get(id);return p&&p.at&&here(p)&&dist(p)<(giant(p)?26:9)?p:null;};   // giant: as tall as a house, seen from farther away
  function options(p){
    return {who:speaker,onLeave:stop,onLine(id,l){if(id&&id!=='hero'&&!l?.off)bring(book.people.get(id));const n=nearby(id);if(n)with_=n;}};
  }
  // p = the person he talks to, or null when a place itself has something to tell
  function begin(p,topic){
    calmAt=null;going=null;quest=topic?.quest||null;cast=topic?castOf(topic.scene):new Set(p?[p.id]:[]);
    const first=topic&&view(topic.scene);if(topic&&!p)call(topic.scene);p??=nearby(first?.lines.find(l=>nearby(l.who))?.who);p??=(o.people||[]).filter(x=>x.at&&here(x)&&dist(x)<5).sort((x,y)=>dist(x)-dist(y))[0]||null;with_=p;
    const opts=options(p);
    if(topic){
      talk.open({...opts,...(book.scenes.get(topic.scene)?.stays?{onLeave:null}:{})/* THREEDAYS: nobody walks out of the middle of it */,land:book.quests.get(topic.quest)?.land||o.zone,ahead,scene:first,onChoose:i=>send({type:'choose',scene:talk.state.scene,choice:i}),onOver:()=>send({type:'over',scene:talk.state.scene})});
      return;
    }
    const m=meanwhile(book,hero,p.id),l=m?null:o.tells?.(p)/* TOWNS: what they have heard about you */||lineFor(lines,hero,p.id,now()),text=m||l?.text,shop=sells(p);
    // a shop: what they always say is the greeting at the counter; something new is told here first, and then he may look
    if(shop&&!m&&!l?.once){if(l){heard(hero,l);save();}stop();shop.open(l?words(l.text,hero):null);return;}
    if(!text)return stop();if(l){heard(hero,l);save();}
    talk.open({...opts,scene:{id:null,lines:[{who:p.id,text:words(text,hero),sound:l?.sound,voice:l?.voice}],choices:shop?[{i:0,text:shop.ask,open:true,ask:null},{i:-1,text:'Another time.',open:true,ask:null}]:[]},onChoose:i=>{stop();refresh();if(!i)shop.open();},onOver:()=>{stop();refresh();}});
  }
  // Someone with more than one story asks which one he means.
  function openHub(p,l,shop){
    const hello=p.hello||'Well? Which is it?';
    with_=p;going=null;
    talk.open({...options(p),scene:{id:null,lines:[{who:p.id,text:words(hello,hero)}],
      choices:[...l.slice(0,3).map((t,i)=>({i,text:t.topic,open:true,ask:null})),...(shop?[{i:-2,text:shop.ask,open:true,ask:null}]:[]),{i:-1,text:'Nothing. Take care.',open:true,ask:null}]},onChoose:i=>{if(i>=0)return begin(p,l[i]);stop();if(i===-2)shop.open();}});
  }
  const greet=p=>{const own=o.greet?.(p);if(own){begin(p,{scene:own});return;}const l=says(p);const shop=sells(p);l.length>1||shop&&l[0]?.kind==='new'?openHub(p,l,shop):begin(p,l[0]);};

  // ---- the next step on the ground ----
  // Between two parts of the big story: who has the next one. The tracker and the light lead there, unless he follows something else.
  function calling(){
    if(active(hero,hero.questsTracked))return null;const main=[...book.quests.values()].filter(q=>q.kind==='main'&&(!o.zone||q.land===o.zone));if(main.some(q=>active(hero,q.id)))return null;
    const q=main.find(q=>available(hero,q,now())),p=q&&book.people.get(q.giver);return p&&know(hero,p.when,now())?{quest:q,person:p,note:words(q.call||p.name+' would like a word with you.',hero,now())}:null;
  }
  const wanted=()=>{const c=calling();if(!c)return null;const st=stand.get(c.person.id)||standsAt(hero,c.person,now());return {at:home(c.person)?flat(c.person):st.at,person:true};};
  function tracked(){
    if(calling())return null;const open=[...book.quests.values()].filter(q=>active(hero,q.id));
    return open.find(q=>q.id===hero.questsTracked)||open.sort((a,b)=>(record(hero,b.id).t||0)-(record(hero,a.id).t||0))[0]||null;
  }
  function goal(q){if(!q)return wanted();const s=q&&stepOf(q,record(hero,q.id)),P=player.position;if(s?.zone&&s.zone!==o.zone)return null;if(s?.lead&&!s.at)return o.through?.([P.x,P.z],s.lead)==null?{at:s.lead,person:false}:null;if(!s?.at||s.guide===false)return null;
    if(typeof s.at==='string'){const p=book.people.get(s.at);if(!p)return null;return {at:home(p)||comes(p.id)?flat(p):(stand.get(p.id)||standsAt(hero,p,now())).at,person:true};}return {at:s.at,person:false};}
  function refresh(loud){
    for(const p of o.people||[])lights.get(p.id).show(lightOf(p));
    const q=tracked(),s=q&&stepOf(q,record(hero,q.id)),c=q?null:calling(),is=q?q.id+'/'+record(hero,q.id).step:c?'next/'+c.quest.id:'';
    moments.track(q?{name:q.name,note:words(s.note,hero,now()),kind:q.kind,guild:q.guild}:c?{name:MOMENTS.next,note:c.note,kind:'main'}:null,is!==step);
    if(is!==step)recorded.prepare(q?.land,[s?.talk]);
    if(is!==step||loud)guide.wake();step=is;journal.refresh();
  }

  // Walk up to the one he clicked, and again when they have moved.
  let aimed=null,stuck=0,px=0,pz=0;
  // Never right in front of somebody: from the camera he would hide the one who speaks. Then he takes the last steps around to their side.
  const near=p=>p.reach||REACH;                                     // reach: he stands somewhere he can't be walked up to
  const hides=p=>{const [x,z]=flat(p),dx=player.position.x-x,dz=player.position.z-z;return !!o.free&&(Math.abs(dx)<Math.hypot(dx,dz)*.5||!!o.low?.(player.position.x,player.position.z));};
  let beside=null;
  function approach(){const [px,,pz]=spot(going),dx=player.position.x-px,dz=player.position.z-pz,l=Math.hypot(dx,dz)||1,to=near(going)-.7;aimed=[px,pz];beside=null;
    if(hides(going)||o.low?.(px+dx/l*to,pz+dz/l*to))for(const [r,u] of [[to,.8],[to+.55,.8],[to+.6,.6],[to+.65,.7]])for(const s of dx<0?[-1,1]:[1,-1]){const x=px+s*u*r,z=pz+(dz<0?-1:1)*Math.sqrt(1-u*u)*r;if(!beside&&o.free(x,z)&&!o.low?.(x,z))beside=[x,z];}
    walkTo(...(beside||[px+dx/l*to,pz+dz/l*to]));}
  const api={
    get talking(){return talk.on;},talk,book,big:null,                       // big = createFollow(...) of js/talk/stage/follow.js: the big people of this land's talks. Whoever makes it also calls its update
    get focusOn(){return talk.on&&with_?with_.id:null;},                       // who the hero talks with right now (js/town/town.js)
    body(id,b,{walk,rising}={}){bodies.set(id,b);legs.set(id,{on:false,walk,rising});b.userData.new=true;people(0);refresh();},
    // CURSOR: who a click there would reach, or null. Nothing happens
    under({x,z,sx,sy}={}){
      let best=null,least=1e9;      // 45 m: the people inside the halls stand far off the land, all of them behind one spot of the screen
      for(const p of o.people||[]){if(!p.at&&!bodies.has(p.id)||!here(p)||dist(p)>45||(comes(p.id)||p.mute/* THREEDAYS: nothing to say right now */)&&!topics(book,hero,p.id,now()).length)continue;const [px,py,pz]=spot(p);let d=1e9;
        if(x!==undefined)d=Math.hypot(px-x,pz-z)/1.15;
        if(sx!==undefined){const h0=py+hill(px,pz),a=onScreen(px,h0+.1,pz),b=onScreen(px,h0+LIGHTS.height*tall(p),pz),h=Math.max(20,a[1]-b[1]),cy=(a[1]+b[1])/2;if(a[2]&&b[2]&&a[1]<innerHeight*1.4/* not somebody under or behind the camera */)d=Math.min(d,Math.max(Math.abs(sx-a[0])/(h*.3),Math.abs(sy-cy)/(h*.6)));}
        if(d<1&&d<least){least=d;best=p;}}
      return best;
    },
    clickAt(where={}){
      if(talk.on)return true;if(o.busy?.())return false;const {x,z}=where,best=api.under(where);
      going=best;
      if(!best){                                                              // the place of the next step can be clicked too, once he stands on it
        const g=goal(tracked());if(g&&!g.person&&x!==undefined&&Math.hypot(g.at[0]-x,g.at[1]-z)<1.4&&Math.hypot(g.at[0]-player.position.x,g.at[1]-player.position.z)<3)arrived=null;
        return false;}
      if(dist(best)<=near(best)&&!hides(best))greet(best);
      else approach();
      return true;
    },
    // CONTROLLER: the closest one within r meters who would answer a click {id,name,x,z}, or null (js/game/pad.js)
    near(r){if(!hero||talk.on||o.busy?.())return null;let best=null,least=r;for(const p of o.people||[]){if(!p.at&&!bodies.has(p.id)||!here(p)||(comes(p.id)||p.mute)&&!topics(book,hero,p.id,now()).length)continue;const d=dist(p);if(d<least){least=d;best=p;}}if(!best)return null;const [x,z]=flat(best);return {id:best.id,name:best.name,x,z};},
    show(scene,id=null){const p=id&&book.people.get(id)||null;if(!talk.on)begin(p,{scene,quest:null});},          // for checks by script (tools/evershore/townTalks.mjs): one talk, whether it is its time or not
    talkTo(id){const p=book.people.get(id);if(p&&!talk.on)greet(p);},
    goal:()=>goal(tracked()),                                                // {at:[x,z], person} of the next step, or null
    where(id){return flat(book.people.get(id));},                             // [x,z] of a person right now
    openJournal(page){if(!talk.on&&!o.film?.()/* THREEDAYS: not in the middle of a film */)journal.open(page);},
    tell(list){take(list);},                                                  // CO-OP: events that came from the host
    update(dt){
      const p=player.position,busy=!!o.busy?.()||fighting;
      stuck=going&&Math.hypot(p.x-px,p.z-pz)<.02?stuck+dt:0;px=p.x;pz=p.z;                         // a table is in the way: he talks across it
      if(going&&!talk.on){if(busy)going=null;else if(dist(going)<=near(going)&&(!beside||Math.hypot(p.x-beside[0],p.z-beside[1])<.35)||stuck>.35&&dist(going)<near(going)+1.6)greet(going);else if(aimed){const [x,z]=flat(going);if(Math.hypot(x-aimed[0],z-aimed[1])>1.1)approach();}}
      if(!talk.on){if(calm>0)calm-=dt;else if(waiting.length)flush();}
      if((news-=dt)<0){news=.5;const ev=settle(book,hero,now());if(ev.length)take(ev);else for(const q of o.people||[]){lights.get(q.id).show(lightOf(q));if(!talk.on&&here(q)&&dist(q)<14)for(const t of topics(book,hero,q.id,now()))recorded.prepare(book.quests.get(t.quest).land,[t.scene]);}}
      const q=tracked(),g=goal(q);
      // he got to a place the step names
      for(const id in hero.quests){const x=book.quests.get(id),s=x&&stepOf(x,record(hero,id));if(!s||!Array.isArray(s.at)||s.zone&&s.zone!==o.zone/* TOWNS: a story in two places */||busy||talk.on||waiting.length||calm>0)continue;
        const far=Math.hypot(p.x-s.at[0],p.z-s.at[1]),key=id+'/'+record(hero,id).step;if(far>(s.near||3)*1.4&&arrived===key)arrived=null;
        if(far<=(s.near||3)&&arrived!==key){arrived=key;quest=id;take(act(book,hero,{type:'at',quest:id},now()));}}
      people(dt);
      for(const x of o.people||[])lights.get(x.id).update(dt,spot(x),Math.min(1,Math.max(0,(LIGHTS.near-dist(x))/6)),talk.on,tall(x));
      if(talk.on&&with_&&o.turn){const w=heads(with_.id)||spot(with_);o.turn(Math.atan2(w[0]-p.x,w[2]-p.z),dt);}
      const way=g&&!talk.on&&!busy&&!NEW.demoFix/* the owner: no yellow trail, the blue butterfly will show the way */?(o.path?o.path([p.x,p.z],g.at,'guide'):[[p.x,p.z],g.at]):null;
      guide.update(dt,way,place,!!way);const door=g&&o.through?.([p.x,p.z],g.at);ring.update(dt,g&&door!==false&&(door||!g.person)&&!busy&&!talk.on?place(...(door||g.at)):null);
      let close=null,least=REACH+.9;if(!talk.on&&!busy)for(const x of o.people||[])if(here(x)&&!x.unnamed/* THREEDAYS: nobody has told him the name yet */&&dist(x)<least){least=dist(x);close=x;}
      if(close){const h=heads(close.id),s=onScreen(h[0],h[1]+(lights.get(close.id).kind?(LIGHTS.height-HEAD)*tall(close)+.85:.95),h[2]);moments.name(close,s);}else moments.name(null);
      talk.update(dt);moments.update(dt,{hide:talk.on||journal.on});
      const want=talk.on?1:0;k+=(want-k)*(1-Math.exp(-dt*TALK.view.ease));if(k<.001)k=0;if(!k){lensOn=false;settled=false;lowNow=0;peek=0;swing=lookOut=0;pickOf=null;o.sight?.end();}lag=dt;
    },
    camera(cam){
      if(!k){calmAt=null;return;}const f=v.set(0,0,-1).applyQuaternion(cam.quaternion),t=f.y<-.05?(1-cam.position.y)/f.y:14;gaze.copy(cam.position).addScaledVector(f,Math.min(40,Math.max(2,t)));api.frame(cam.position,gaze);cam.lookAt(gaze);
    },
    frame(cam,look){
      if(!k){calmAt=null;return false;}
      // TOWNTALK: big people are on the screen. Behind them one calm picture: the camera finds its place when the talk begins, a little farther away, and stays there whoever speaks
      const calm_=!!api.big?.calm&&(!!calmAt||talk.on&&api.big.covers(talk.state?.scene));if(calm_){calmAt??={who:with_,t:0,still:null};calmAt.who??=with_;calmAt.t+=lag;}const wh=calm_?calmAt.who:with_;
      const seen_=()=>{lens.projectionMatrix.copy(camera.projectionMatrix);lens.projectionMatrixInverse.copy(camera.projectionMatrixInverse);lens.position.copy(cam);lens.lookAt(look);lens.updateMatrixWorld();lensOn=true;return true;};
      if(calmAt?.still){const e=k*k*(3-2*k);look.lerp(calmAt.still[1],e);cam.lerp(calmAt.still[0],e);return seen_();}
      const a=k*k*(3-2*k),big=giant(wh),V0=big?{...TALK.view,...TALK.giant}:o.view||TALK.view,V=calm_?{...V0,back:V0.back*TALK.calm.back,low:V0.low*TALK.calm.low,aside:V0.aside*TALK.calm.aside}:V0,m=big?TALK.giant.near:.72,P=player.position,w=wh?heads(wh.id):talk.on?heads('hero'):null,rise=w?w[1]-HEAD:0;
      if(w){aim.set(w[0]*m+P.x*(1-m),rise*m+hill(P.x,P.z)*(1-m)+HEAD*.6,w[2]*m+P.z*(1-m));settled?at.lerp(aim,1-Math.exp(-lag*3.4)):at.copy(aim);settled=true;}
      const off=v.copy(cam).sub(look),far=Math.min(calm_?TALK.calm.far:1e9,off.length()*V.back*(o.view&&!big?1+.3*Math.max(0,(wh?.look?.scale||1)-1):1))/* somebody big needs room */,flatL=Math.hypot(off.x,off.z)||1;
      if(o.sight&&w&&!big){const x0=off.x,z0=off.z,turned=t=>[x0*Math.cos(t)-z0*Math.sin(t),x0*Math.sin(t)+z0*Math.cos(t)];
        const t=o.sight.yaw({key:wh?.id,dt:lag,heads:[w,heads('hero')],spot:t=>{const [x,z]=turned(t),up=off.y*V.back*(lowNow||V.low),out=Math.sqrt(Math.max(.1,far*far-up*up))*.92,q=2*Math.hypot(out,up)*Math.tan(camera.fov*Math.PI/360)*camera.aspect*V.aside;return [aim.x+x/flatL*out+z/flatL*q,aim.y+.25+up,aim.z+z/flatL*out-x/flatL*q];}});
        [off.x,off.z]=turned(t);}
      // he can't turn around to the camera on his bench, so the camera comes around to his face, and not where the hero hides him
      // and to where no wall, post or person stands in between (js/town/town.js seen). It picks a place, and another one only when that one gets bad.
      const face=w&&wh/* THREEDAYS: he talks and nobody stands close */&&!big&&o.gaze?o.gaze(wh.id):null;if(face!=null){const wrap=t=>Math.atan2(Math.sin(t),Math.cos(t)),c=Math.atan2(off.x,off.z),h=Math.atan2(P.x-w[0],P.z-w[2]),hero_=heads('hero');
        const cost=t=>{const up=off.y*V.back*V.low,out=Math.sqrt(Math.max(.1,far*far-up*up))*.92,sx=Math.sin(t),cz=Math.cos(t),q=2*Math.hypot(out,up)*Math.tan(camera.fov*Math.PI/360)*camera.aspect*V.aside,e=eyeAt.set(aim.x+sx*out+cz*q,aim.y+.25+up,aim.z+cz*out-sx*q);o.within?.(e);
          const b=Math.atan2(e.x-w[0],e.z-w[2]),C=[e.x,e.y,e.z];return Math.max(0,Math.abs(wrap(b-face))-1.1)*2+Math.max(0,.45-Math.abs(wrap(b-h)))*3+(o.seen(C,w)?0:3)+(o.seen(C,hero_)?0:1);};
        if((lookOut-=lag)<0){lookOut=.35;if(pickOf!==wh.id||cost(pickAt)>1){pickOf=wh.id;let least=cost(c);pickAt=c;for(let n=1;n<=10;n++)for(const t of [c+n*.3,c-n*.3]){const k_=cost(t)+n*.08+.2;if(k_<least){least=k_;pickAt=t;}}}}
        const to=wrap(pickAt-c-swing);swing+=to*(1-Math.exp(-lag*3.2));const x=off.x,z=off.z;off.x=x*Math.cos(swing)+z*Math.sin(swing);off.z=z*Math.cos(swing)-x*Math.sin(swing);}
      // low is beautiful, but not when a house stands between: then the camera climbs until it sees both of them
      if((peek-=lag)<0){peek=.35;const see=l=>{const up=off.y*V.back*l,out=Math.sqrt(Math.max(.1,far*far-up*up))*.92,c=[aim.x+off.x/flatL*out,aim.y+.25+up,aim.z+off.z/flatL*out];return [w||[P.x,P.y+HEAD,P.z],heads('hero')].every(h=>o.clear(c,h));};
        climb=o.clear?[V.low,V.low*1.35,V.low*1.75,V.low*2.2].find(see)??V.low*2.2:V.low;if(!lowNow)lowNow=climb;}
      lowNow+=(climb-lowNow)*(1-Math.exp(-lag*2.6));const up=off.y*V.back*lowNow,out=Math.sqrt(Math.max(.1,far*far-up*up))*.92;
      const nx=off.x/flatL*out,nz=off.z/flatL*out,wide=2*Math.hypot(out,up)*Math.tan(camera.fov*Math.PI/360)*camera.aspect*V.aside,rx=off.z/flatL,rz=-off.x/flatL;
      const tx=at.x+rx*wide,tz=at.z+rz*wide,ty=at.y+.25;
      if(calm_&&calmAt.t>TALK.calm.settle){const C=new THREE.Vector3(tx+nx,ty+up,tz+nz);o.within?.(C);calmAt.still=[C,new THREE.Vector3(tx,ty,tz)];}
      look.set(look.x+(tx-look.x)*a,look.y+(ty-look.y)*a,look.z+(tz-look.z)*a);cam.set(cam.x+(tx+nx-cam.x)*a,cam.y+(ty+up-cam.y)*a,cam.z+(tz+nz-cam.z)*a);o.within?.(cam);
      return seen_();
    },
    // THREEDAYS: the picture was taken by somebody else's camera (js/evershore/dayOne/): the name and the answers have to know where the faces are in it
    shot(cam){lens.copy(cam);lens.updateMatrixWorld();lensOn=true;},
    state(){const q=tracked();return {talk:talk.state,tracked:q&&{id:q.id,...record(hero,q.id)},quests:hero.quests,rep:hero.rep,guilds:hero.guilds,lights:Object.fromEntries([...lights].map(([id,l])=>[id,l.kind])),fighting,journal:journal.on};},
    // TOWNS: something to read (the story rope in a tavern): the storyteller says it line by line, nothing in a quest moves
    tale(list){if(talk.on||!list.length)return;with_=null;talk.open({...options(null),scene:{id:null,lines:list.map(text=>({who:null,text})),choices:[]},onOver:()=>{stop();refresh();}});},
    act:send,refresh,get focus(){return k>.02?at:null;},                       // what the camera looks at while people talk
    dispose(){talk.close();for(const l of lights.values())l.dispose();guide.dispose();ring.dispose();moments.dispose();journal.dispose();talk.dispose();}
  };
  refresh();return api;
}
