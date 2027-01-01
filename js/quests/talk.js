// THE CONVERSATION SCREEN. The world stays on the screen; the words are painted beside the people who say them.
//   const talk=createTalk({sfx});
//   talk.open({
//     scene,                          what sceneFor() gives (js/quests/rules.js): {lines, choices}
//     who(id) -> {name, job, color, voice, spot()->[x,y] on the window or null},       id 'hero' and null (the storyteller) too
//     side:'left'|'right',            where the panel stands (the people are on the other side)
//     look:'tide',                    a look in js/data/questLook.js
//     land:'redmoon',                 where to look for recorded lines (js/quests/recorded.js); ahead(scene id) -> ids of the talks that may follow
//     others(id) -> [[x,y],...],      where the other faces are, so the tail never points through one of them
//     onLine(id), onChoose(i), onOver(), onLeave() })      onLeave = he pressed Esc; leave it out where nobody may walk away
//   talk.show(scene)                  the next scene of the same talk: the panel stays where it is
//   talk.close(), talk.update(dt), talk.on
// A recorded line (js/quests/recorded.js, or a file in `sound`) plays instead of the mumble (js/talk/mumble.js); its words appear along with it.
import {TALK} from '../data/questLook.js';
import {windowUnit} from '../ui/size.js';
import {VOICES} from '../data/voices.js';
import {hush,speak} from '../talk/mumble.js';
import {lantern} from '../talk/lantern.js';
import {iconEl} from '../ui/icons.js';
import {canvas,cutOut,outline,seeded,stroke,tide,wash} from './paint.js';
import {crest} from './crests.js';
import {recorded} from './recorded.js';
import {FACTIONS} from '../data/factions.js';
import {GUILDS} from '../data/guilds.js';
import {TALK_NOW} from '../data/talkLook.js';
import {createTalk as createWords} from '../talk/window.js';

const CLASS_ICON={warrior:'sword',rogue:'daggers',ranger:'bow',mage:'staff',summoner:'orb'};
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
// The small badge on an answer that asks for something: a crest, a class sign, a coin.
export function badge(ask){
  if(!ask)return null;const s=el('span','qBadge');
  const g=ask.kind==='guild'&&GUILDS[ask.id]||ask.kind==='faction'&&FACTIONS[ask.id];
  if(g)s.innerHTML=crest(g.crest,g.colors);
  else s.append(iconEl(ask.kind==='cls'?CLASS_ICON[ask.id]||'star':ask.kind==='gold'?'coin':'star'));
  return s;
}
export function createTalk({sfx=()=>{},root=document.body}={}){
  if(TALK_NOW.on)return createWords({sfx,root});                          // NEWTALK
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box=el('section');box.id='qTalk';box.hidden=true;box.setAttribute('aria-label','Conversation');
  const dim=el('div','qDim'),panel=el('div','qPanel'),art=el('canvas','qArt'),sea=el('canvas','qSea'),name=el('div','qName'),line=el('p','qLine'),more=el('span','qMore'),list=el('div','qAnswers');
  const said=el('span'),rest=el('span','qRest'),heard=el('span','qHeard');heard.setAttribute('aria-live','polite');rest.setAttribute('aria-hidden','true');said.setAttribute('aria-hidden','true');
  line.append(said,rest);panel.append(art,sea,name,line,more);box.append(dim,panel,list,heard);root.append(box);
  let o=null,scene=null,at=0,voice=null,person=null,look=null,tex=null,t=0,lift=TALK.calm,tip=null,path=null,W=0,H=0,key='',busy=false,out=0,turn=0;
  const MARGIN=300;                                                     // room around the panel for its tail

  // ---- painting ----
  const unit=windowUnit;
  function measure(){W=panel.offsetWidth;H=panel.offsetHeight;}
  function paint(){
    if(!look||!W)return;
    const spot=person?.spot?.(),b=panel.getBoundingClientRect(),u=unit();let tail=null;
    if(spot){                                                           // the tail leaves the edge nearest the speaker and stops just short of the face
      const sx=spot[0]-b.left,sy=spot[1]-b.top,left=sx<W/2,side=sx>W*.08&&sx<W*.92?(sy<H/2?'top':'bottom'):left?'left':'right',flat=side==='top'||side==='bottom';
      const along=flat?Math.min(.8,Math.max(.2,sx/W)):Math.min(.74,Math.max(.3,sy/H)),from=flat?[W*along,side==='top'?0:H]:[left?0:W,H*along];
      const dx=sx-from[0],dy=sy-from[1],l=Math.hypot(dx,dy)||1,go=Math.max(20*u,l-58*u);
      // no tail when it would be too long or cross somebody else's face: the name says who speaks
      const crossed=(o.others?.(person.id)||[]).some(p=>{const px=p[0]-b.left-from[0],py=p[1]-b.top-from[1],on=(px*dx+py*dy)/l;return on>0&&on<go&&Math.abs(px*dy-py*dx)/l<72*u;});
      if(go<MARGIN-16&&!crossed)tail={side,at:along,wide:78*u,tip:[from[0]+dx/l*go,from[1]+dy/l*go]};
    }
    const want=(tail?tail.side+tail.at.toFixed(3)+tail.tip.map(v=>Math.round(v)).join():'')+W+'x'+H+look.rim+name.textContent;
    if(want===key)return;key=want;tip=tail;
    const [,g]=canvas(W+MARGIN*2,H+MARGIN*2,art);g.translate(MARGIN,MARGIN);
    const cut={seed:'talk',corners:[40*u,64*u,46*u,70*u],wob:1.7};
    path=outline(W,H,{...cut,tail});
    cutOut(g,path,tex,look,{w:W,h:H,ink:3.4,rim:3,inner:outline(W,H,{...cut,inset:11*u,wob:1.2})});
    if(name.textContent){                                               // one stroke of a wide brush under the name
      const r=seeded(name.textContent),w=name.offsetWidth,x=name.offsetLeft,y=name.offsetTop+name.offsetHeight*.56,h=name.offsetHeight*.92,c=person?.color||look.name;
      stroke(g,r,[x-26*u,y+3],[x+w+34*u,y-3],h+7,look.ink,1,-3);stroke(g,r,[x-20*u,y+2],[x+w+27*u,y-4],h-1,c,1,-3);stroke(g,r,[x-10*u,y-h*.2],[x+w*.8,y-h*.26],h*.3,'#ffffff',.2,-2);
    }
    canvas(W,H,sea);
  }
  function drawSea(){
    if(!path||!W)return;const g=sea.getContext('2d');g.save();g.clearRect(0,0,W,H);g.clip(path);tide(g,W,H,look,t,lift,{deep:34*unit()+6});g.restore();
  }

  // ---- one line ----
  function say(){
    const l=scene.lines[at];if(!l)return after();
    person=o.who(l.who??null)||{};look=TALK.looks[l.who?o.look||'tide':'story'];tex=null;
    box.classList.toggle('story',!l.who);name.textContent=l.who?person.name||'':'';name.hidden=!name.textContent;
    said.textContent='';rest.textContent=l.text;heard.textContent=(name.textContent?name.textContent+': ':'')+l.text;
    line.classList.toggle('short',l.text.length<38);more.hidden=true;list.replaceChildren();key='';place();
    tex=wash(W,H,look,'talk'+(l.who||''),{motes:9});paint();
    panel.classList.remove('in');void panel.offsetWidth;panel.classList.add('in');
    o.onLine?.(l.who??null,l);
    let last=0;const hooks={onLetters(n){if(n===last)return;last=n;said.textContent=l.text.slice(0,n);rest.textContent=l.text.slice(n);if(!calm)lift=Math.min(TALK.splash,lift+TALK.splash*.55);},onDone:lineDone};
    let v=l.voice??person.voice??(l.who?'anyone':'letter');
    if(v&&typeof v==='object'){const id='person:'+(l.who||'story');VOICES[id]=v;v=id;}
    busy=true;hush();voice?.stop();voice=null;const mine=++turn,mumble=()=>{voice=speak(l.text,v,hooks);};
    const file=recorded.find(o.land,scene.id,l.n,l.sound&&(/[/:]/.test(l.sound)?new URL(l.sound,document.baseURI).href:l.sound));
    if(!file)return mumble();
    voice={skip(){turn++;hooks.onLetters(l.text.length);lineDone();},stop(){turn++;}};                              // until the file is here
    file.then(f=>{if(mine!==turn||!o)return;f?voice=recorded.play(f,l.text,hooks):mumble();});
  }
  function lineDone(){
    busy=false;
    if(at<scene.lines.length-1||!scene.choices.length)more.hidden=false;
    else answers();
  }
  function next(){
    if(!o||out)return;if(busy){voice?.skip();return;}
    if(at<scene.lines.length-1){at++;sfx('uiMove|cardTick');say();}
    else if(!scene.choices.length)after();
  }
  function after(){if(!o)return;const f=o.onOver;f?.();}

  // ---- the answers ----
  const lift_=y=>{for(const e of [panel,list])e.style.translate=y?`0 ${-y}px`:'';};
  function answers(){
    const paints=[];lift_(0);list.classList.remove('tight');list.replaceChildren();list.style.top=panel.offsetTop+panel.offsetHeight+20*unit()+'px';
    scene.choices.slice(0,9).forEach((c,n)=>{
      const b=el('button','qAnswer'+(c.open?'':' shut'));b.type='button';b.style.setProperty('--n',n);
      const num=el('span','qNum',String(n+1)),words=el('span','qWords'),mark=badge(c.ask);
      if(c.open&&c.ask)words.append(Object.assign(el('em','qTag'),{textContent:c.ask.tag}));
      words.append(c.text);
      if(!c.open){words.append(el('small','qWhy',c.why));b.setAttribute('aria-disabled','true');}
      const back=el('canvas','qBack'),lit=el('canvas','qLit');b.append(back,lit,num);if(mark)b.append(mark);b.append(words);
      if(c.counts&&c.open)b.append(lantern());
      b.onclick=()=>pick(n);b.onpointerenter=()=>{if(c.open)sfx('uiMove|cardTick');};list.append(b);
      paints.push(()=>{const w=b.offsetWidth,h=b.offsetHeight,cut={seed:'answer'+n,corners:[h*.5,h*.34,h*.46,h*.5],wob:1.3};
      const draw=(cv,k)=>{const [,g]=canvas(w+24,h+24,cv);g.translate(12,12);const lk={...look,...k};cutOut(g,outline(w,h,cut),wash(w,h,lk,'answer'+n+k.rim),lk,{w,h,ink:2.6,rim:2.2,shadow:k!==TALK.chosen});};
      draw(back,c.open?look.answer||(TALK.looks[o.look]||{}).answer||TALK.answer:TALK.shut);if(c.open)draw(lit,TALK.chosen);});
    });
    // many long answers in a small window: closer together first, then the whole talk moves up
    const over=()=>list.offsetTop+list.offsetHeight-innerHeight+12;if(over()>0)list.classList.add('tight');if(over()>0)lift_(Math.min(over(),panel.offsetTop-44*unit()));
    for(const f of paints)f();
    document.activeElement?.blur?.();                                  // nothing is chosen until he chooses
  }
  function pick(n){
    const b=list.children[n],c=scene.choices[n];if(!o||!c||!b||out)return;
    if(!c.open){b.classList.remove('no');void b.offsetWidth;b.classList.add('no');sfx('uiNo|block');return;}
    sfx(c.counts?'soulChime':'comboReady');list.classList.add('picked');b.classList.add('mine');
    out=calm?.05:c.counts?.62:.3;const f=o.onChoose,i=c.i;later=()=>f?.(i,c);
  }
  let later=null;

  // ---- where it stands ----
  function place(){
    box.dataset.side=o.side||'right';measure();
  }

  // ---- hands ----
  box.addEventListener('pointerdown',e=>e.stopPropagation());box.addEventListener('mousedown',e=>e.stopPropagation());
  box.addEventListener('click',e=>{e.stopPropagation();if(!e.target.closest('.qAnswer'))next();});
  box.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation();});
  const keys=e=>{
    if(!o||e.ctrlKey||e.metaKey||e.altKey)return;
    const n=/^(Digit|Numpad)([1-9])$/.exec(e.code)?.[2];
    if(e.code==='Tab'){e.stopImmediatePropagation();return;}                                      // Tab still walks through the answers
    e.stopImmediatePropagation();
    if(e.code==='Escape'){e.preventDefault();if(o.onLeave&&!out){sfx('uiBack|dodge');o.onLeave();}return;}
    if(e.repeat)return e.preventDefault();
    if(n){e.preventDefault();list.children.length?pick(n-1):next();return;}
    if(e.code==='ArrowDown'||e.code==='ArrowUp'){e.preventDefault();const b=[...list.children],i=b.indexOf(document.activeElement),up=e.code==='ArrowUp';b[i<0?up?b.length-1:0:(i+(up?-1:1)+b.length)%b.length]?.focus();return;}
    if(e.code==='Space'||e.code==='Enter'){if(document.activeElement?.classList.contains('qAnswer')&&!busy)return;e.preventDefault();list.children.length===1?pick(0):next();}
  };
  addEventListener('keydown',keys,true);
  addEventListener('resize',()=>{if(!o)return;measure();tex=wash(W,H,look,'talk'+(person?.name||''),{motes:9});key='';paint();if(list.children.length)answers();});

  const api={
    get on(){return !!o;},
    get state(){return o?{scene:scene.id,line:at,n:scene.lines[at]?.n??at,speaking:busy,answers:[...list.children].map(b=>b.querySelector('.qWords').textContent),side:o.side}:null;},
    open(opts){o=opts;later=null;out=0;box.hidden=false;document.documentElement.classList.add('qTalking');requestAnimationFrame(()=>box.classList.add('on'));api.show(opts.scene);},
    show(s){scene=s;at=0;out=0;later=null;list.classList.remove('picked');lift_(0);say();
      if(s.id&&o)recorded.prepare(o.land,[s.id]).then(()=>o&&recorded.prepare(o.land,o.ahead?.(s.id)||[]));},
    close(){if(!o)return;o=null;turn++;voice?.stop();hush();voice=null;busy=false;out=0;box.classList.remove('on');document.documentElement.classList.remove('qTalking');list.replaceChildren();setTimeout(()=>{if(!o)box.hidden=true;},260);},
    next,pick,dispose(){api.close();removeEventListener('keydown',keys,true);box.remove();},
    open_:()=>scene?.choices.map((c,i)=>c.open?i:-1).filter(i=>i>=0)||[],     // for checks: which answers can be picked
    update(dt){
      if(!o)return;t+=dt;lift+=(TALK.calm-lift)*(1-Math.exp(-dt*5));
      if(out>0&&(out-=dt)<=0){out=0;const f=later;later=null;f?.();if(!o)return;}
      if(tex)paint();drawSea();
    }
  };
  return api;
}
