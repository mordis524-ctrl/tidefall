// A short film inside the game: a camera on keys, a title, a little sound, and any key or click skips it.
//   filmPose(film, second) -> {x,y,z,yaw,up}      pure
//   createFilm({film, drive, onEnd, hold}) -> {start(), update(dt), playing}
// drive(pose | null, blend) moves the camera (js/land/views.js): blend 0 = the film's camera, 1 = the game's own.
import { filmSounds } from './filmSounds.js';
const RAD=Math.PI/180;
// a smooth curve through uneven keys (time-aware tangents, so it neither stops nor overshoots at a key)
function curve(keys,i,c,t){
  const K=n=>keys[Math.max(0,Math.min(keys.length-1,n))],a=K(i),b=K(i+1),h=b[0]-a[0]||1,k=(t-a[0])/h;
  const slope=n=>{const p=K(n-1),q=K(n+1);return n<=0||n>=keys.length-1?0:(q[c]-p[c])/(q[0]-p[0]);};
  const m0=slope(i)*h,m1=slope(i+1)*h,k2=k*k,k3=k2*k;return (2*k3-3*k2+1)*a[c]+(k3-2*k2+k)*m0+(-2*k3+3*k2)*b[c]+(k3-k2)*m1;
}
export function filmPose(film,t){
  const K=film.keys;t=Math.max(0,Math.min(film.seconds,t));let i=0;while(i<K.length-2&&t>K[i+1][0])i++;
  const [x,y,z,yaw,up]=[1,2,3,4,5].map(c=>curve(K,i,c,t));return {x,y,z,yaw,up};
}
export const toward=p=>[p.x+Math.sin(p.yaw*RAD)*Math.cos(p.up*RAD)*50,p.y+Math.sin(p.up*RAD)*50,p.z-Math.cos(p.yaw*RAD)*Math.cos(p.up*RAD)*50];

function stage(film){
  const css=document.createElement('style');css.textContent=`
  .landFilm{position:fixed;inset:0;z-index:60;pointer-events:auto;cursor:pointer;color:#fff3dc;font-family:Fraunces,Georgia,serif}
  .landFilm i{position:absolute;left:0;right:0;height:9vh;background:#07040f;transition:transform 1.1s cubic-bezier(.6,0,.2,1)}
  .landFilm i:first-child{top:0}.landFilm i:nth-child(2){bottom:0}.landFilm.out i:first-child{transform:translateY(-100%)}.landFilm.out i:nth-child(2){transform:translateY(100%)}
  .landFilm .dark{position:absolute;inset:0;background:#05030c;pointer-events:none}
  .landFilm h1{position:absolute;left:50%;top:39%;margin:0;transform:translate(-50%,-50%);font-weight:700;font-size:clamp(54px,9.4vw,148px);letter-spacing:.012em;white-space:nowrap;opacity:0;
    background:linear-gradient(178deg,#fffaf0 18%,#ffd9a0 48%,#ff8a63 78%,#d63a4e);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 #3b0f2e) drop-shadow(0 10px 26px #14061ecc)}
  .landFilm h1 s{position:absolute;left:4%;right:4%;top:97%;height:3px;border-radius:3px;background:linear-gradient(90deg,#e01f3d00,#ff5b6b 12%,#e01f3d 88%,#e01f3d00);transform-origin:right;transform:scaleX(0);text-decoration:none}
  .landFilm p{position:absolute;left:50%;top:53%;margin:0;transform:translateX(-50%);font:600 clamp(16px,1.9vw,28px) Nunito,system-ui;letter-spacing:.34em;text-indent:.34em;text-transform:uppercase;opacity:0;text-shadow:0 2px 10px #14061e}
  .landFilm small{position:absolute;right:26px;bottom:calc(4.5vh - 9px);font:600 14px Nunito,system-ui;opacity:.55}`;
  const el=document.createElement('div');el.className='landFilm';el.innerHTML='<i></i><i></i><div class="dark"></div><h1></h1><p></p><small>Any key skips</small>';
  el.querySelector('h1').append(film.title.name,document.createElement('s'));el.querySelector('p').textContent=film.title.under;document.head.append(css);document.body.append(el);
  const q=s=>el.querySelector(s);return {el,dark:q('.dark'),name:q('h1'),line:q('s'),under:q('p'),remove(){el.remove();css.remove();}};
}
const ramp=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a))),soft=k=>k*k*(3-2*k);
export function createFilm({film,drive,onEnd,hold,volume=()=>1}){
  let t=0,ui=null,sound=null,playing=false,leaving=0;
  const skip=e=>{if(!playing||t<.4)return;e.preventDefault();e.stopPropagation();if(!leaving)leaving=1e-6;};
  function start(){if(playing)return;playing=true;t=leaving=0;ui=stage(film);sound=filmSounds(film,volume);hold?.(true);
    for(const ev of ['keydown','pointerdown'])addEventListener(ev,skip,true);drive(filmPose(film,0),0);}
  function end(){playing=false;for(const ev of ['keydown','pointerdown'])removeEventListener(ev,skip,true);ui.el.classList.add('out');ui.el.style.pointerEvents='none';ui.name.style.opacity=ui.under.style.opacity=0;ui.dark.style.opacity=0;ui.el.querySelector('small').remove();
    const old=ui;setTimeout(()=>old.remove(),1300);ui=null;sound?.stop();sound=null;drive(null,1);hold?.(false);onEnd?.();}
  function update(dt){
    if(!playing)return;t+=dt;const T=film.title.at,s=film.seconds;
    if(leaving){leaving+=dt;const k=leaving/.55;ui.dark.style.opacity=k<1?k:Math.max(0,2-k);if(k>=1&&t<s)t=s;if(k>=1){drive(null,1);if(k>=2)end();}return;}
    ui.dark.style.opacity=1-soft(ramp(t,.15,film.black+.15));
    const show=soft(ramp(t,T,T+1.5))*(1-soft(ramp(t,T+5.2,T+6.4)));ui.name.style.opacity=ui.under.style.opacity=show;
    ui.name.style.letterSpacing=(.05-.038*soft(ramp(t,T,T+5)))+'em';ui.line.style.transform=`scaleX(${soft(ramp(t,T+.5,T+1.9))})`;ui.under.style.opacity=show*soft(ramp(t,T+1,T+2));
    sound?.update(t);drive(filmPose(film,t),soft(ramp(t,s-3.6,s)));if(t>=s)end();
  }
  return {start,update,get playing(){return playing;}};
}
