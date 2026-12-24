// DEMO: the moment something is found: its name, its line, what you got, and a letter if there is one. High in the window, over the hero's head,
// never over him or the bars. It stays long enough to read; a letter stays until it is read or he clicks it. Look: css/demo-finds.css
const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('../../../css/demo-finds.css',import.meta.url).href;document.head.append(css);
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
export const showTime=s=>Math.max(5.5,2.6+[s.name,s.line,s.letter,s.got].filter(Boolean).join(' ').split(/\s+/).length*.4);
export function findCard(){
  const box=el('section','fdCard');box.hidden=true;box.setAttribute('role','status');document.body.append(box);
  const queue=[];let left=0,now=null;
  for(const type of ['pointerdown','click'])box.addEventListener(type,e=>{if(e.target.closest('.fdPaper')){e.stopPropagation();if(type==='click')left=Math.min(left,.45);}});
  function open(s){
    now=s;left=showTime(s);box.replaceChildren();
    const h=el('h2','',s.name);box.append(h);
    if(s.line)box.append(el('p','fdLine',s.line));
    if(s.letter){const p=el('div','fdPaper');for(const part of [].concat(s.letter))p.append(el('p','',part));box.append(p);}
    if(s.got){const g=el('p','fdGot');g.append(el('i'),el('span','',s.got));box.append(g);}
    box.hidden=false;box.classList.remove('on','off');void box.offsetWidth;box.classList.add('on');
  }
  return {
    show(s){if(now&&now.name===s.name)return;if(now){queue.push(s);left=Math.min(left,1.2);}else open(s);},
    update(dt){
      if(!now)return;left-=dt;
      if(left<.45)box.classList.add('off');
      if(left<=0){box.hidden=true;now=null;if(queue.length)open(queue.shift());}
    },
    get showing(){return now;}
  };
}
